const fs = require("fs");
const path = require("path");
const bcrypt = require("bcrypt");

const DB_FILE = path.join(__dirname, "../../data/db.json");

// Helper to generate 24-character hex ObjectId
function generateId() {
    const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
    const random = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    return timestamp + random;
}

// Memory database
const store = {
    users: [],
    historicalPlaces: [],
    bookings: [],
    reviews: [],
    stories: []
};

// Persistence functions
function saveToDisk() {
    try {
        const dir = path.dirname(DB_FILE);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), "utf8");
    } catch (err) {
        console.error("Warning: Could not persist database to disk:", err.message);
    }
}

function loadFromDisk() {
    try {
        if (fs.existsSync(DB_FILE)) {
            const data = fs.readFileSync(DB_FILE, "utf8");
            const parsed = JSON.parse(data);
            store.users = parsed.users || [];
            store.historicalPlaces = parsed.historicalPlaces || [];
            store.bookings = parsed.bookings || [];
            store.reviews = parsed.reviews || [];
            store.stories = parsed.stories || [];
            return true;
        }
    } catch (err) {
        console.warn("Could not load database file, will initialize fresh:", err.message);
    }
    return false;
}

// Deep clone utility
function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

// Query matcher
function matchesQuery(item, query = {}) {
    if (!query || Object.keys(query).length === 0) return true;
    for (const [key, val] of Object.entries(query)) {
        if (key === "$or" && Array.isArray(val)) {
            const matchesOr = val.some(sub => matchesQuery(item, sub));
            if (!matchesOr) return false;
            continue;
        }

        const itemVal = item[key];
        if (val && typeof val === "object" && val.constructor === Object) {
            // Regex match
            if (val.$regex) {
                const reg = new RegExp(val.$regex, val.$options || "i");
                if (!reg.test(String(itemVal || ""))) return false;
            } else if (val.$in && Array.isArray(val.$in)) {
                if (!val.$in.map(String).includes(String(itemVal))) return false;
            }
        } else {
            if (String(itemVal) !== String(val)) {
                return false;
            }
        }
    }
    return true;
}

// Projection applier
function applyProjection(item, projection) {
    if (!projection || !item) return item;
    const res = { ...item };
    if (typeof projection === "string") {
        const fields = projection.trim().split(/\s+/);
        const exclusions = fields.filter(f => f.startsWith("-")).map(f => f.slice(1));
        const inclusions = fields.filter(f => !f.startsWith("-") && f !== "");

        if (exclusions.length > 0) {
            for (const f of exclusions) delete res[f];
            return res;
        }
        if (inclusions.length > 0) {
            const projected = { _id: res._id };
            for (const f of inclusions) {
                if (res[f] !== undefined) projected[f] = res[f];
            }
            return projected;
        }
    } else if (typeof projection === "object") {
        for (const [k, v] of Object.entries(projection)) {
            if (v === 0) delete res[k];
            else if (v === 1) {
                // inclusion projection
            }
        }
    }
    return res;
}

// Model Document wrapper to allow .save()
class DocumentWrapper {
    constructor(collectionName, data) {
        this._collection = collectionName;
        Object.assign(this, clone(data));
        if (!this._id) {
            this._id = generateId();
        }
        if (!this.createdAt) {
            this.createdAt = new Date().toISOString();
        }
        this.updatedAt = new Date().toISOString();
    }

    async save() {
        const list = store[this._collection];
        const idx = list.findIndex(i => String(i._id) === String(this._id));
        const plainData = clone(this);
        delete plainData._collection;
        plainData.updatedAt = new Date().toISOString();

        if (idx >= 0) {
            list[idx] = plainData;
        } else {
            list.push(plainData);
        }
        saveToDisk();
        return this;
    }
}

// Query builder to support chaining .populate()
class QueryBuilder {
    constructor(collectionName, query = {}, projection = null) {
        this._collection = collectionName;
        this._query = query;
        this._projection = projection;
        this._populates = [];
    }

    populate(path, select) {
        this._populates.push({ path, select });
        return this;
    }

    async exec() {
        let items = store[this._collection].filter(i => matchesQuery(i, this._query));
        items = items.map(i => clone(i));

        // Apply population
        for (const pop of this._populates) {
            for (const item of items) {
                const targetId = item[pop.path];
                if (!targetId) continue;

                // determine target collection
                let targetCol = null;
                if (pop.path === "tourist" || pop.path === "guide") targetCol = "users";
                else if (pop.path === "historicalPlace") targetCol = "historicalPlaces";
                else if (pop.path === "booking") targetCol = "bookings";

                if (targetCol && store[targetCol]) {
                    const found = store[targetCol].find(t => String(t._id) === String(targetId));
                    if (found) {
                        item[pop.path] = applyProjection(clone(found), pop.select);
                    }
                }
            }
        }

        // Apply projection
        if (this._projection) {
            items = items.map(i => applyProjection(i, this._projection));
        }

        return items;
    }

    then(resolve, reject) {
        return this.exec().then(resolve, reject);
    }
}

// Single Document Query Builder
class SingleQueryBuilder {
    constructor(collectionName, query = {}, projection = null) {
        this._collection = collectionName;
        this._query = query;
        this._projection = projection;
        this._populates = [];
    }

    populate(path, select) {
        this._populates.push({ path, select });
        return this;
    }

    async exec() {
        const item = store[this._collection].find(i => matchesQuery(i, this._query));
        if (!item) return null;
        let res = clone(item);

        for (const pop of this._populates) {
            const targetId = res[pop.path];
            if (!targetId) continue;
            let targetCol = null;
            if (pop.path === "tourist" || pop.path === "guide") targetCol = "users";
            else if (pop.path === "historicalPlace") targetCol = "historicalPlaces";
            else if (pop.path === "booking") targetCol = "bookings";

            if (targetCol && store[targetCol]) {
                const found = store[targetCol].find(t => String(t._id) === String(targetId));
                if (found) {
                    res[pop.path] = applyProjection(clone(found), pop.select);
                }
            }
        }

        if (this._projection) {
            res = applyProjection(res, this._projection);
        }

        return new DocumentWrapper(this._collection, res);
    }

    then(resolve, reject) {
        return this.exec().then(resolve, reject);
    }
}

// Model interface constructor
function createModelInterface(collectionName) {
    const Model = function(data) {
        return new DocumentWrapper(collectionName, data);
    };

    Model.find = function(query = {}, projection = null) {
        return new QueryBuilder(collectionName, query, projection);
    };

    Model.findOne = function(query = {}, projection = null) {
        return new SingleQueryBuilder(collectionName, query, projection);
    };

    Model.findById = function(id, projection = null) {
        return new SingleQueryBuilder(collectionName, { _id: id }, projection);
    };

    Model.findByIdAndUpdate = async function(id, update = {}, options = {}) {
        const idx = store[collectionName].findIndex(i => String(i._id) === String(id));
        if (idx === -1) return null;
        const current = store[collectionName][idx];
        const updated = { ...current, ...update, updatedAt: new Date().toISOString() };
        store[collectionName][idx] = updated;
        saveToDisk();
        return new DocumentWrapper(collectionName, updated);
    };

    Model.findByIdAndDelete = async function(id) {
        const idx = store[collectionName].findIndex(i => String(i._id) === String(id));
        if (idx === -1) return null;
        const [deleted] = store[collectionName].splice(idx, 1);
        saveToDisk();
        return new DocumentWrapper(collectionName, deleted);
    };

    Model.countDocuments = async function(query = {}) {
        return store[collectionName].filter(i => matchesQuery(i, query)).length;
    };

    return Model;
}

const UserStore = createModelInterface("users");
const HistoricalPlaceStore = createModelInterface("historicalPlaces");
const BookingStore = createModelInterface("bookings");
const ReviewStore = createModelInterface("reviews");
const StoryStore = createModelInterface("stories");

module.exports = {
    store,
    saveToDisk,
    loadFromDisk,
    UserStore,
    HistoricalPlaceStore,
    BookingStore,
    ReviewStore,
    StoryStore
};
