const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });
require("dotenv").config({ path: path.join(__dirname, "../.env") });
require("dotenv").config();

const { store, loadFromDisk, saveToDisk } = require("../Models/dataStore");
const { getSeedData } = require("../Models/seedData");

async function seedDatabase(mode) {
    const seed = await getSeedData();

    if (mode === "mongo") {
        const User = require("../Models/user");
        const HistoricalPlace = require("../Models/historicalPlaces");
        const Booking = require("../Models/booking");
        const Review = require("../Models/review");
        const Story = require("../Models/story");

        // 1. Seed historical places if none exist in MongoDB Atlas
        const placeCount = await HistoricalPlace.countDocuments();
        if (placeCount === 0) {
            console.log("🌱 Seeding historical places into MongoDB Atlas...");
            await HistoricalPlace.insertMany(seed.places);
            console.log("✅ Seeded 10+ historical monuments into MongoDB Atlas!");
        }

        // 2. Keep user's existing users from MongoDB Compass, and ensure demo guides/admin exist
        for (const u of seed.users) {
            const exists = await User.findOne({ emailId: u.emailId.toLowerCase() });
            if (!exists) {
                try {
                    await User.create(u);
                } catch (e) {
                    // Ignore duplicate key errors if already exists with minor difference
                }
            }
        }

        // 3. Seed stories if none exist
        const storyCount = await Story.countDocuments();
        if (storyCount === 0) {
            await Story.insertMany(seed.stories);
        }

        // 4. Seed sample bookings if none exist
        const bookingCount = await Booking.countDocuments();
        if (bookingCount === 0) {
            await Booking.insertMany(seed.bookings);
        }

        // 5. Seed sample reviews if none exist
        const reviewCount = await Review.countDocuments();
        if (reviewCount === 0) {
            await Review.insertMany(seed.reviews);
        }

        // Sync Atlas users and places to memory store cache
        const allAtlasUsers = await User.find({}, { password: 0 });
        store.users = allAtlasUsers;
        const allAtlasPlaces = await HistoricalPlace.find({});
        store.historicalPlaces = allAtlasPlaces;
        saveToDisk();

        console.log(`✅ MongoDB Atlas connected with ${await User.countDocuments()} users and ${await HistoricalPlace.countDocuments()} places.`);
    } else {
        const hasData = loadFromDisk();
        if (!hasData || store.historicalPlaces.length === 0 || store.users.length === 0) {
            console.log("🌱 Seeding embedded local data store...");
            store.users = seed.users;
            store.historicalPlaces = seed.places;
            store.bookings = seed.bookings;
            store.reviews = seed.reviews;
            store.stories = seed.stories;
            saveToDisk();
            console.log("✅ Embedded data store seeded with 10 historical monuments, 4 guides, and sample data!");
        } else {
            console.log(`📦 Loaded existing local database (${store.historicalPlaces.length} places, ${store.users.length} users, ${store.bookings.length} bookings).`);
        }
    }
}

const connectDB = async () => {
    const connStr = process.env.DB_CONNECTION_STRING || process.env.MONGODB_URI;

    if (connStr) {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                console.log(`Connecting to MongoDB Atlas (Attempt ${attempt})...`);
                await mongoose.connect(connStr, {
                    serverSelectionTimeoutMS: 6000,
                    retryWrites: true,
                    maxPoolSize: 10
                });
                console.log("✅ Connected to MongoDB Atlas successfully!");
                await seedDatabase("mongo");
                return { mode: "mongo" };
            } catch (error) {
                console.warn(`⚠️ MongoDB connection attempt ${attempt} failed: ${error.message}`);
                if (attempt < 3) {
                    await new Promise(r => setTimeout(r, 1000));
                }
            }
        }
        console.log("ℹ️ Switching to self-contained embedded database mode...");
    } else {
        console.log("ℹ️ No DB_CONNECTION_STRING provided in .env.");
        console.log("ℹ️ Running in self-contained embedded database mode.");
    }

    await seedDatabase("embedded");
    return { mode: "embedded" };
};

module.exports = connectDB;
