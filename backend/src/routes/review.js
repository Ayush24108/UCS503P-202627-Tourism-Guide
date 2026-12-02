const express = require("express");
const mongoose = require("mongoose");
const { Review, Booking, User } = require("../Models");
const { userAuth } = require("../middleware/auth");

const reviewRouter = express.Router();

// ================= ADD REVIEW (TOURIST SUBMITS REVIEW FOR GUIDE) =================
reviewRouter.post(["/reviews", "/api/reviews"], userAuth, async (req, res) => {
    try {
        const { bookingId, rating, comment, guideId: bodyGuideId } = req.body;

        if (req.user.role !== "tourist" && req.user.role !== "admin") {
            return res.status(403).json({ error: "Only tourists can submit guide reviews" });
        }

        let booking = null;
        if (bookingId && mongoose.Types.ObjectId.isValid(bookingId)) {
            booking = await Booking.findById(bookingId);
        }
        if (!booking && bodyGuideId) {
            booking = await Booking.findOne({
                tourist: req.user._id,
                guide: bodyGuideId,
                status: { $in: ["accepted", "completed"] }
            }).sort({ createdAt: -1 });
        }
        if (!booking) {
            return res.status(404).json({ error: "No matching confirmed booking found to review." });
        }

        const touristId = String(booking.tourist._id || booking.tourist);
        if (req.user.role !== "admin" && touristId !== String(req.user._id)) {
            return res.status(403).json({ error: "You can only review your own booking." });
        }

        // Allow review if tour was accepted or completed
        if (booking.status !== "completed" && booking.status !== "accepted") {
            return res.status(400).json({
                error: "Reviews can be submitted once your tour has been confirmed by the guide."
            });
        }

        const numRating = Number(rating);
        if (!numRating || numRating < 1 || numRating > 5) {
            return res.status(400).json({ error: "Rating must be an integer between 1 and 5." });
        }

        if (!comment || comment.trim().length < 3) {
            return res.status(400).json({ error: "Comment must be at least 3 characters long." });
        }

        const existingReview = await Review.findOne({ booking: booking._id });
        if (existingReview) {
            return res.status(400).json({ error: "You have already submitted a review for this booking." });
        }

        const guideId = booking.guide._id || booking.guide;

        const review = new Review({
            tourist: req.user._id,
            guide: guideId,
            booking: booking._id,
            rating: numRating,
            comment: comment.trim()
        });

        await review.save();

        // Automatically set booking status to completed once reviewed
        booking.status = "completed";
        await booking.save();

        // Dynamically recalculate and update guide's average rating & review count in User profile
        try {
            const allReviews = await Review.find({ guide: guideId });
            if (allReviews.length > 0) {
                const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
                const avgRating = Math.round((totalRating / allReviews.length) * 10) / 10;
                await User.findByIdAndUpdate(guideId, {
                    "guideProfile.rating": avgRating,
                    "guideProfile.reviewCount": allReviews.length
                });
            }
        } catch (updateErr) {
            console.warn("Could not update guide profile aggregate rating:", updateErr.message);
        }

        res.status(201).json({
            message: "Thank you! Your guide review has been published successfully.",
            data: review
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= GET REVIEWS FOR CURRENT LOGGED-IN GUIDE =================
reviewRouter.get(["/reviews/my", "/api/reviews/my"], userAuth, async (req, res) => {
    try {
        const guideId = req.user._id;
        const query = mongoose.Types.ObjectId.isValid(guideId)
            ? { $or: [{ guide: guideId }, { guide: new mongoose.Types.ObjectId(guideId) }, { guide: String(guideId) }] }
            : { guide: guideId };

        const reviews = await Review.find(query)
            .populate("tourist", "firstName lastName emailId country profilePhoto")
            .populate("booking", "bookingDate startTime historicalPlace status");

        res.json(reviews || []);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ================= GET REVIEWS OF A SPECIFIC GUIDE =================
reviewRouter.get(["/reviews/guide/:guideId", "/api/reviews/guide/:guideId"], async (req, res) => {
    try {
        const { guideId } = req.params;
        const query = mongoose.Types.ObjectId.isValid(guideId)
            ? { $or: [{ guide: guideId }, { guide: new mongoose.Types.ObjectId(guideId) }, { guide: String(guideId) }] }
            : { guide: guideId };

        const reviews = await Review.find(query)
            .populate("tourist", "firstName lastName country profilePhoto")
            .populate("guide", "firstName lastName");

        res.json(reviews || []);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= GET ALL REVIEWS =================
reviewRouter.get(["/reviews", "/api/reviews"], async (req, res) => {
    try {
        const reviews = await Review.find({})
            .populate("tourist", "firstName lastName country profilePhoto")
            .populate("guide", "firstName lastName");

        res.json(reviews || []);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = reviewRouter;
