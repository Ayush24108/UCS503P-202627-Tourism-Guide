const mongoose = require("mongoose");
const {
    store,
    loadFromDisk,
    saveToDisk,
    UserStore,
    HistoricalPlaceStore,
    BookingStore,
    ReviewStore,
    StoryStore
} = require("./dataStore");

// Try loading Mongoose models
let MongooseUser, MongooseHistoricalPlace, MongooseBooking, MongooseReview, MongooseStory;
try {
    MongooseUser = require("./user");
    MongooseHistoricalPlace = require("./historicalPlaces");
    MongooseBooking = require("./booking");
    MongooseReview = require("./review");
    MongooseStory = require("./story");
} catch (e) {
    // Models may be in parent Models folder
    MongooseUser = require("../Models/user");
    MongooseHistoricalPlace = require("../Models/historicalPlaces");
    MongooseBooking = require("../Models/booking");
    MongooseReview = require("../Models/review");
}

function isMongoConnected() {
    return mongoose.connection && mongoose.connection.readyState === 1;
}

// Proxied models that route to Mongoose if connected, or embedded dataStore if not
const User = new Proxy(function(data) {
    if (isMongoConnected()) {
        return new MongooseUser(data);
    }
    return new UserStore(data);
}, {
    get(target, prop) {
        if (isMongoConnected()) {
            return MongooseUser[prop];
        }
        return UserStore[prop];
    }
});

const HistoricalPlace = new Proxy(function(data) {
    if (isMongoConnected()) {
        return new MongooseHistoricalPlace(data);
    }
    return new HistoricalPlaceStore(data);
}, {
    get(target, prop) {
        if (isMongoConnected()) {
            return MongooseHistoricalPlace[prop];
        }
        return HistoricalPlaceStore[prop];
    }
});

const Booking = new Proxy(function(data) {
    if (isMongoConnected()) {
        return new MongooseBooking(data);
    }
    return new BookingStore(data);
}, {
    get(target, prop) {
        if (isMongoConnected()) {
            return MongooseBooking[prop];
        }
        return BookingStore[prop];
    }
});

const Review = new Proxy(function(data) {
    if (isMongoConnected()) {
        return new MongooseReview(data);
    }
    return new ReviewStore(data);
}, {
    get(target, prop) {
        if (isMongoConnected()) {
            return MongooseReview[prop];
        }
        return ReviewStore[prop];
    }
});

const Story = new Proxy(function(data) {
    if (isMongoConnected()) {
        return new MongooseStory(data);
    }
    return new StoryStore(data);
}, {
    get(target, prop) {
        if (isMongoConnected()) {
            return MongooseStory[prop];
        }
        return StoryStore[prop];
    }
});

module.exports = {
    User,
    HistoricalPlace,
    Booking,
    Review,
    Story,
    isMongoConnected,
    store,
    loadFromDisk,
    saveToDisk
};
