const express = require("express");
const { User, HistoricalPlace } = require("../Models");

const guideRouter = express.Router();

// ================= GET ALL GUIDES (WITH LANGUAGE & CITY FILTER) =================
guideRouter.get(["/guides", "/api/guides"], async (req, res) => {
    try {
        const { language, city, placeId } = req.query;
        let guides = await User.find({ role: "guide" }, { password: 0 });

        if (language && language.toLowerCase() !== "all") {
            const langLower = language.toLowerCase();
            guides = guides.filter(g =>
                Array.isArray(g.languages) && g.languages.some(l => l.toLowerCase() === langLower)
            );
        }

        if (placeId) {
            guides = guides.filter(g =>
                g.guideProfile &&
                Array.isArray(g.guideProfile.placesCovered) &&
                g.guideProfile.placesCovered.some(p => String(p) === String(placeId))
            );
        }

        if (city && city.toLowerCase() !== "all") {
            const cityLower = city.toLowerCase();
            guides = guides.filter(g => {
                const bio = (g.bio || "").toLowerCase();
                const country = (g.country || "").toLowerCase();
                return bio.includes(cityLower) || country.includes(cityLower);
            });
        }

        res.json(guides);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ================= GET GUIDE BY ID =================
guideRouter.get(["/guides/:id", "/api/guides/:id"], async (req, res) => {
    try {
        const guideId = req.params.id;
        const guide = await User.findOne(
            { _id: guideId, role: "guide" },
            { password: 0 }
        );

        if (!guide) {
            return res.status(404).json({ error: "Guide not found" });
        }

        res.json(guide);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = guideRouter;
