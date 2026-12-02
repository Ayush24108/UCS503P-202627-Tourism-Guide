const express = require("express");
const mongoose = require("mongoose");
const { Booking, User, HistoricalPlace } = require("../Models");
const { userAuth } = require("../middleware/auth");

const bookingRouter = express.Router();

// ================= CREATE BOOKING =================
bookingRouter.post(["/bookings", "/api/bookings"], userAuth, async (req, res) => {
    try {
        const {
            startTime,
            endTime,
            message,
            notes
        } = req.body;

        const rawGuideId = req.body.guideId || req.body.guide;
        const rawPlaceId = req.body.historicalPlaceId || req.body.placeId || req.body.historicalPlace || req.body.place;
        const rawDate = req.body.bookingDate || req.body.date || new Date();

        const tourist = req.user;

        if (tourist.role !== "tourist" && tourist.role !== "admin") {
            return res.status(403).json({ error: "Only tourists can book a guide" });
        }

        // Check if guide exists
        let guide = null;
        if (rawGuideId) {
            const guideQuery = mongoose.Types.ObjectId.isValid(rawGuideId)
                ? { _id: new mongoose.Types.ObjectId(rawGuideId), role: "guide" }
                : { _id: rawGuideId, role: "guide" };
            guide = await User.findOne(guideQuery);
        }
        if (!guide) {
            guide = await User.findOne({ role: "guide" });
        }
        if (!guide) {
            return res.status(404).json({ error: "No guides available at this moment." });
        }

        // Check if historical place exists
        let historicalPlace = null;
        if (rawPlaceId) {
            if (mongoose.Types.ObjectId.isValid(rawPlaceId)) {
                historicalPlace = await HistoricalPlace.findById(rawPlaceId);
            }
            if (!historicalPlace) {
                historicalPlace = await HistoricalPlace.findOne({
                    name: { $regex: new RegExp(rawPlaceId, "i") }
                });
            }
        }
        if (!historicalPlace) {
            historicalPlace = await HistoricalPlace.findOne();
        }
        if (!historicalPlace) {
            return res.status(404).json({ error: "Selected historical place was not found." });
        }

        // Create booking with sensible time defaults
        const booking = new Booking({
            tourist: tourist._id,
            guide: guide._id,
            historicalPlace: historicalPlace._id,
            bookingDate: new Date(rawDate),
            startTime: startTime || "09:30 AM",
            endTime: endTime || "01:00 PM",
            message: message || notes || "Tour request from tourist platform",
            status: "pending"
        });

        await booking.save();

        const populated = await Booking.findById(booking._id)
            .populate("guide", "firstName lastName emailId languages profilePhoto guideProfile")
            .populate("tourist", "firstName lastName emailId profilePhoto")
            .populate("historicalPlace", "name city image");

        res.status(201).json({
            message: "Guide booking request submitted successfully!",
            booking: populated,
            data: populated,
            _id: populated._id
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= GET MY BOOKINGS =================
bookingRouter.get(["/bookings", "/api/bookings"], userAuth, async (req, res) => {
    try {
        const user = req.user;
        let bookings;

        if (user.role === "tourist") {
            const tId = user._id;
            const query = mongoose.Types.ObjectId.isValid(tId)
                ? { $or: [{ tourist: tId }, { tourist: new mongoose.Types.ObjectId(tId) }, { tourist: String(tId) }] }
                : { tourist: tId };

            bookings = await Booking.find(query)
                .populate("guide", "firstName lastName emailId country languages profilePhoto guideProfile")
                .populate("historicalPlace", "name location images category");
        } else if (user.role === "guide") {
            const gId = user._id;
            const query = mongoose.Types.ObjectId.isValid(gId)
                ? { $or: [{ guide: gId }, { guide: new mongoose.Types.ObjectId(gId) }, { guide: String(gId) }] }
                : { guide: gId };

            bookings = await Booking.find(query)
                .populate("tourist", "firstName lastName emailId country profilePhoto")
                .populate("historicalPlace", "name location images category");
        } else if (user.role === "admin") {
            bookings = await Booking.find({})
                .populate("guide", "firstName lastName emailId country languages profilePhoto")
                .populate("tourist", "firstName lastName emailId country profilePhoto")
                .populate("historicalPlace", "name location images category");
        } else {
            return res.status(403).json({ error: "Invalid user role" });
        }

        res.json(bookings || []);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= UPDATE BOOKING STATUS =================
bookingRouter.patch(["/bookings/:bookingId/status", "/api/bookings/:bookingId/status"], userAuth, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { status } = req.body;

        const allowedStatus = ["pending", "accepted", "rejected", "cancelled", "completed"];
        if (!allowedStatus.includes(status)) {
            return res.status(400).json({ error: `Invalid status. Allowed values: ${allowedStatus.join(", ")}` });
        }

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({ error: "Booking not found" });
        }

        const bookingGuideId = String(booking.guide._id || booking.guide);
        const bookingTouristId = String(booking.tourist._id || booking.tourist);
        const currentUserId = String(req.user._id);

        const isGuide = req.user.role === "guide" && bookingGuideId === currentUserId;
        const isTourist = req.user.role === "tourist" && bookingTouristId === currentUserId;
        const isAdmin = req.user.role === "admin";

        if (isGuide) {
            if (!["accepted", "rejected", "completed"].includes(status)) {
                return res.status(403).json({ error: "Guides can only accept, reject, or mark bookings as completed." });
            }
        } else if (isTourist) {
            if (!["cancelled", "completed"].includes(status)) {
                return res.status(403).json({ error: "Tourists can only cancel bookings or mark them as completed." });
            }
        } else if (!isAdmin) {
            return res.status(403).json({ error: "You do not have permission to update this booking." });
        }

        booking.status = status;
        await booking.save();

        res.json({
            message: `Booking status updated to '${status}' successfully!`,
            status: booking.status,
            data: booking
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = bookingRouter;
