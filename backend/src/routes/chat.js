const express = require("express");
const { handleChatbotMessage } = require("../services/chatbotService");

const chatRouter = express.Router();

// POST /api/chat or POST /chat
chatRouter.post(["/api/chat", "/api/chatbot", "/chat"], async (req, res) => {
    try {
        const { message, context } = req.body;
        if (!message) {
            return res.status(400).json({
                success: false,
                message: "A message string is required."
            });
        }

        const result = await handleChatbotMessage(message, context || {});
        res.json({
            ...result,
            reply: result.answer || result.reply || result.message,
            answer: result.answer || result.reply || result.message
        });
    } catch (err) {
        console.error("Chatbot router error:", err);
        res.status(500).json({
            success: false,
            message: "Error processing chatbot request: " + err.message
        });
    }
});

// GET /api/chat/presets - useful prompt suggestions for the UI
chatRouter.get(["/api/chat/presets", "/chat/presets"], (req, res) => {
    res.json({
        success: true,
        presets: [
            { label: "Taj Mahal History", query: "Who built the Taj Mahal and why?" },
            { label: "Jaipur 2-Day Plan", query: "Plan a 2-day trip to Jaipur with top monuments" },
            { label: "Delhi Travel Time", query: "How far is Red Fort to Qutub Minar?" },
            { label: "Amer Fort Secrets", query: "Tell me an interesting fact about Amer Fort" },
            { label: "Temple Etiquette", query: "What should I wear when visiting historical temples?" }
        ]
    });
});

module.exports = chatRouter;
