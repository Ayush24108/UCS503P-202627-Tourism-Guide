const express = require("express");
const { userAuth } = require("../middleware/auth");
const { HistoricalPlace } = require("../Models");

const placeRouter = express.Router();

// ================= GET ALL HISTORICAL PLACES (WITH SEARCH & FILTER) =================
placeRouter.get(["/places", "/api/places"], async (req, res) => {
    try {
        const { city, category, q } = req.query;
        let places = await HistoricalPlace.find({});

        if (city && city.toLowerCase() !== "all") {
            places = places.filter(p => (p.location && p.location.city || "").toLowerCase() === city.toLowerCase());
        }

        if (category && category.toLowerCase() !== "all") {
            places = places.filter(p => (p.category || "").toLowerCase() === category.toLowerCase());
        }

        if (q && q.trim()) {
            const query = q.toLowerCase().trim();
            places = places.filter(p => {
                const name = (p.name || "").toLowerCase();
                const desc = (p.description || "").toLowerCase();
                const pCity = (p.location && p.location.city || "").toLowerCase();
                const arch = (p.architecture || "").toLowerCase();
                return name.includes(query) || desc.includes(query) || pCity.includes(query) || arch.includes(query);
            });
        }

        res.json(places);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ================= GET HISTORICAL PLACE BY ID =================
placeRouter.get(["/places/:id", "/api/places/:id"], async (req, res) => {
    try {
        const placeId = req.params.id;
        const place = await HistoricalPlace.findById(placeId);

        if (!place) {
            return res.status(404).json({ error: "Historical place not found" });
        }

        res.json(place);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= GET AUDIO GUIDE FOR PLACE =================
placeRouter.get(["/places/:id/audio", "/api/places/:id/audio"], async (req, res) => {
    try {
        const placeId = req.params.id;
        const place = await HistoricalPlace.findById(placeId);

        if (!place) {
            return res.status(404).json({ error: "Historical place not found" });
        }

        const audioScript = place.audioGuideText || `Welcome to ${place.name} in ${place.location.city}. ${place.description} Constructed around ${place.establishedYear || "the historic era"}, it stands as an enduring symbol of cultural architecture. ${place.culturalImportance}`;

        res.json({
            placeId: place._id,
            name: place.name,
            city: place.location.city,
            audioScript,
            durationEstimateSeconds: Math.round(audioScript.split(" ").length / 2.5)
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= ADD HISTORICAL PLACE =================
placeRouter.post(["/places", "/api/places"], userAuth, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ error: "Only platform administrators can add historical places" });
        }

        const historicalPlace = new HistoricalPlace(req.body);
        await historicalPlace.save();

        res.status(201).json({
            message: "Historical place added successfully!",
            data: historicalPlace
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= UPDATE HISTORICAL PLACE =================
placeRouter.patch(["/places/:id", "/api/places/:id"], userAuth, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ error: "Only administrators can update historical places" });
        }

        const updatedPlace = await HistoricalPlace.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedPlace) {
            return res.status(404).json({ error: "Historical place not found" });
        }

        res.json({
            message: "Historical place updated successfully",
            data: updatedPlace
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= DELETE HISTORICAL PLACE =================
placeRouter.delete(["/places/:id", "/api/places/:id"], userAuth, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ error: "Only administrators can delete historical places" });
        }

        const deletedPlace = await HistoricalPlace.findByIdAndDelete(req.params.id);
        if (!deletedPlace) {
            return res.status(404).json({ error: "Historical place not found" });
        }

        res.json({ message: "Historical place deleted successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = placeRouter;
