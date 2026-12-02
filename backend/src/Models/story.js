const mongoose = require("mongoose");

const storySchema = new mongoose.Schema(
    {
        tourist: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        historicalPlace: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "HistoricalPlace"
        },
        placeName: {
            type: String,
            required: true
        },
        title: {
            type: String,
            required: true,
            maxlength: 120
        },
        imageUrl: {
            type: String,
            required: true
        },
        caption: {
            type: String,
            required: true,
            maxlength: 1000
        },
        travelTip: {
            type: String,
            maxlength: 500
        },
        likes: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const Story = mongoose.model("Story", storySchema);

module.exports = Story;
