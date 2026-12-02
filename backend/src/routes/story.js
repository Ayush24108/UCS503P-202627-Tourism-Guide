const express = require("express");
const { Story, HistoricalPlace } = require("../Models");
const { userAuth } = require("../middleware/auth");

const storyRouter = express.Router();

// GET /api/stories or GET /stories
storyRouter.get(["/api/stories", "/stories"], async (req, res) => {
    try {
        const stories = await Story.find({})
            .populate("tourist", "firstName lastName country profilePhoto")
            .populate("historicalPlace", "name location images");
        res.json(stories);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/stories or POST /stories
storyRouter.post(["/api/stories", "/stories"], userAuth, async (req, res) => {
    try {
        const { placeName, historicalPlaceId, title, imageUrl, caption, travelTip } = req.body;

        if (!title || !imageUrl || !caption) {
            return res.status(400).json({ error: "Title, image URL, and caption are required." });
        }

        const story = new Story({
            tourist: req.user._id,
            historicalPlace: historicalPlaceId || null,
            placeName: placeName || "Historical Destination",
            title,
            imageUrl,
            caption,
            travelTip: travelTip || "",
            likes: 0
        });

        await story.save();
        res.status(201).json({
            message: "Travel story shared successfully!",
            data: story
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// POST /api/stories/:id/like
storyRouter.post(["/api/stories/:id/like", "/stories/:id/like"], async (req, res) => {
    try {
        const story = await Story.findById(req.params.id);
        if (!story) {
            return res.status(404).json({ error: "Story not found" });
        }
        story.likes = (story.likes || 0) + 1;
        await story.save();
        res.json({ message: "Liked!", likes: story.likes });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = storyRouter;
