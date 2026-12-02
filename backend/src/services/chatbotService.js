const { HistoricalPlace } = require("../Models");

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

// Haversine straight-line distance in km
function haversineKm(a, b) {
    const R = 6371;
    const rad = d => (d * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}

function estimateTravel(straightKm) {
    const far = straightKm > 40;
    const roadKm = straightKm * (far ? 1.25 : 1.35);
    const [fast, slow] = far ? [60, 45] : [30, 20];
    const lo = Math.max(5, Math.round(((roadKm / fast) * 60) / 5) * 5);
    const hi = Math.max(5, Math.round(((roadKm / slow) * 60) / 5) * 5);
    const walkMinutes = straightKm <= 2.5 ? Math.max(5, Math.round(((roadKm / 5) * 60) / 5) * 5) : null;
    return {
        far,
        roadKm: Math.round(roadKm * 10) / 10,
        carMinutes: [lo, hi],
        walkMinutes
    };
}

function formatDuration(m) {
    return m >= 60 ? `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`;
}

// Groq API call helper
async function callGroq(systemPrompt, messages) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
        throw new Error("GROQ_API_KEY_NOT_SET");
    }

    const allMessages = [{ role: "system", content: systemPrompt }, ...messages];
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
        const response = await fetch(GROQ_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: DEFAULT_MODEL,
                messages: allMessages,
                temperature: 0.3
            }),
            signal: controller.signal
        });

        clearTimeout(timeout);
        if (!response.ok) {
            const err = await response.text();
            throw new Error(`Groq API error (${response.status}): ${err}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (e) {
        clearTimeout(timeout);
        throw e;
    }
}

// Find place in database matching text
function findPlaceByName(text, places) {
    const t = text.toLowerCase();
    let best = null;
    for (const p of places) {
        const name = (p.name || "").toLowerCase();
        // Check variations (e.g. Amber Fort -> Amer Fort)
        const aliases = [name];
        if (name.includes("amer")) aliases.push("amber", "amber fort");
        if (name.includes("red fort")) aliases.push("lal qila", "lal quila");
        if (name.includes("hawa mahal")) aliases.push("palace of winds");
        if (name.includes("qutub")) aliases.push("qutab", "qutb");

        for (const alias of aliases) {
            if (t.includes(alias)) {
                if (!best || alias.length > best.aliasLength) {
                    best = { place: p, aliasLength: alias.length };
                }
            }
        }
    }
    return best ? best.place : null;
}

// Find multiple places mentioned in text
function findPlacesInText(text, places) {
    const t = text.toLowerCase();
    const hits = [];
    for (const p of places) {
        const name = (p.name || "").toLowerCase();
        const aliases = [name];
        if (name.includes("amer")) aliases.push("amber fort", "amber");
        if (name.includes("red fort")) aliases.push("lal qila");
        if (name.includes("hawa mahal")) aliases.push("palace of winds");

        for (const a of aliases) {
            const idx = t.indexOf(a);
            if (idx !== -1) {
                hits.push({ place: p, idx, len: a.length });
                break;
            }
        }
    }
    // eliminate subsets and sort by position in string
    return hits
        .sort((a, b) => a.idx - b.idx)
        .map(h => h.place);
}

// Intent Classifier
function detectIntent(message) {
    const m = message.toLowerCase();
    if (m.includes("how far") || m.includes("travel time") || m.includes("distance") || m.includes("how long to get") || (m.includes("from ") && m.includes(" to "))) {
        return "TRAVEL_TIME";
    }
    if (m.includes("itinerary") || m.includes("plan") || m.includes("schedule") || m.includes("trip") || m.includes("suggest") || m.includes("places in") || m.includes("what should i see in") || m.includes("day today")) {
        return "ITINERARY";
    }
    if (m.includes("wear") || m.includes("dress") || m.includes("etiquette") || m.includes("safe") || m.includes("weather") || m.includes("season") || m.includes("currency") || m.includes("sim card") || m.includes("water") || m.includes("scam")) {
        return "GENERAL";
    }
    return "FACT";
}

// Built-in Grounded Fact Engine
function answerFactOffline(message, place) {
    const m = message.toLowerCase();

    // Check specific intent
    if (m.includes("who built") || m.includes("who commissioned") || m.includes("who made") || m.includes("founder") || m.includes("ruler")) {
        return `🏛️ **Who Built It:**\n\n${place.name} was commissioned by ${place.history.split(".")[0]}. ${place.history.split(".").slice(1, 3).join(".")}.`;
    }

    if (m.includes("when was") || m.includes("year") || m.includes("date") || m.includes("century") || m.includes("how old")) {
        return `📅 **Construction & Timeline:**\n\n${place.name} was established around ${place.establishedYear || "the medieval era"}. ${place.history.split(".").slice(0, 2).join(".")}.`;
    }

    if (m.includes("architecture") || m.includes("style") || m.includes("design") || m.includes("built with") || m.includes("material") || m.includes("marble") || m.includes("stone")) {
        return `🎨 **Architectural Highlights:**\n\n${place.architecture || "Exemplifies classic historical craftsmanship."}\n\n*Visiting Duration:* Approx. ${place.avgVisitDurationMins || 90} minutes.`;
    }

    if (m.includes("fact") || m.includes("secret") || m.includes("trivia") || m.includes("interesting") || m.includes("legend")) {
        const facts = Array.isArray(place.interestingFacts) && place.interestingFacts.length > 0
            ? place.interestingFacts.map(f => `• ${f}`).join("\n")
            : "Features remarkable medieval heritage and cultural stories.";
        return `💡 **Fascinating Facts about ${place.name}:**\n\n${facts}`;
    }

    if (m.includes("what to see") || m.includes("highlight") || m.includes("must see") || m.includes("attraction")) {
        return `🌟 **Key Highlights at ${place.name}:**\n\n${place.culturalImportance}\n\n${place.architecture}\n\n• Recommended Visit Duration: ${place.avgVisitDurationMins} minutes\n• Location: ${place.location.address}, ${place.location.city}`;
    }

    // Default rich comprehensive answer
    let res = `🏛️ **${place.name} (${place.location.city}, India)**\n\n`;
    res += `📖 **Historical Background:**\n${place.history}\n\n`;
    res += `🏰 **Architecture & Significance:**\n${place.architecture}\n\n`;
    if (place.interestingFacts && place.interestingFacts.length) {
        res += `💡 **Interesting Facts:**\n${place.interestingFacts.slice(0, 2).map(f => `• ${f}`).join("\n")}\n\n`;
    }
    res += `🕒 *Recommended visit time: ${place.avgVisitDurationMins} mins | Area: ${place.area || place.location.city}*`;
    return res;
}

// Built-in Offline Itinerary Engine
function generateItineraryOffline(message, places, context) {
    const m = message.toLowerCase();
    let city = context.city || null;
    if (!city) {
        if (m.includes("jaipur")) city = "Jaipur";
        else if (m.includes("delhi")) city = "Delhi";
        else if (m.includes("agra")) city = "Agra";
    }

    // Detect days
    let days = 1;
    const matchDays = m.match(/(\d+)\s*day/);
    if (matchDays) days = Math.min(Math.max(parseInt(matchDays[1], 10), 1), 7);
    if (m.includes("2 day") || m.includes("two day")) days = 2;
    if (m.includes("3 day") || m.includes("three day")) days = 3;

    // Filter places
    let candidatePlaces = places;
    if (city) {
        candidatePlaces = places.filter(p => (p.location.city || "").toLowerCase() === city.toLowerCase());
    }

    if (candidatePlaces.length === 0) {
        candidatePlaces = places;
        city = "Golden Triangle (Delhi, Agra & Jaipur)";
    }

    // Build day-by-day plan
    const itineraryDays = [];
    const timeSlots = ["09:00 AM", "11:30 AM", "02:30 PM", "04:30 PM"];
    let placeIdx = 0;

    for (let d = 1; d <= days; d++) {
        const stops = [];
        const stopsCount = Math.min(3, Math.max(2, candidatePlaces.length - placeIdx));

        for (let s = 0; s < stopsCount; s++) {
            if (placeIdx >= candidatePlaces.length) {
                // If running out of distinct places, cycle gracefully
                placeIdx = 0;
            }
            const p = candidatePlaces[placeIdx++];
            stops.push({
                placeId: String(p._id || p.id),
                name: p.name,
                suggestedTime: timeSlots[s] || "02:00 PM",
                durationMins: p.avgVisitDurationMins || 90,
                area: p.area || p.location.city,
                highlight: p.description ? p.description.split(".")[0] : "Explore historical site"
            });
        }

        if (stops.length > 0) {
            itineraryDays.push({
                day: d,
                title: `Day ${d}: Exploring ${city || "Historic Wonders"}`,
                stops
            });
        }
    }

    let answer = `Here is your curated **${days}-day travel itinerary** for **${city || "your journey"}**:\n\n`;
    for (const d of itineraryDays) {
        answer += `### 📅 Day ${d.day}\n`;
        for (const s of d.stops) {
            answer += `• **${s.suggestedTime}** — **${s.name}** (${s.durationMins} mins)\n  *${s.highlight}*\n`;
        }
        answer += `\n`;
    }
    answer += `💡 *Tip: Local guides are available on the platform for each of these monuments to skip lines and understand royal architecture.*`;

    return {
        type: "ITINERARY",
        itinerary: { days: itineraryDays },
        city,
        answer
    };
}

// Built-in Offline Travel Time Engine
function calculateTravelTime(message, places, context) {
    const named = findPlacesInText(message, places);
    let from = named[0];
    let to = named[1];

    if (named.length === 1 && context.place && String(context.place._id) !== String(named[0]._id)) {
        from = context.place;
        to = named[0];
    }

    if (!from || !to || String(from._id || from.id) === String(to._id || to.id)) {
        return {
            type: "FACT",
            topic: "clarification",
            answer: `Which two historical places would you like to calculate travel time between? For example: "How far is Red Fort to Qutub Minar?" or "Travel time from Amer Fort to Hawa Mahal".`
        };
    }

    const c1 = from.location || from;
    const c2 = to.location || to;

    if (!c1.lat || !c2.lat) {
        return {
            type: "FACT",
            topic: "no_data",
            answer: `Coordinates for ${from.name} or ${to.name} are currently incomplete.`
        };
    }

    const straightDist = haversineKm(c1, c2);
    const est = estimateTravel(straightDist);
    const [lo, hi] = est.carMinutes;
    const range = lo === hi ? formatDuration(lo) : `${formatDuration(lo)} - ${formatDuration(hi)}`;

    let answer = `🚗 **Travel Time from ${from.name} to ${to.name}:**\n\n`;
    answer += `• **Road Distance:** Approx. **${est.roadKm} km**\n`;
    answer += `• **By Car / Taxi / Auto:** Approx. **${range}** (depending on local traffic)\n`;
    if (est.walkMinutes) {
        answer += `• **Walking Distance:** Approx. **${formatDuration(est.walkMinutes)}** on foot\n`;
    }
    if (est.far) {
        answer += `\n⚠️ *Notice:* These destinations are located in different zones or cities. We recommend allocating a dedicated morning or full day for each.`;
    }

    return {
        type: "FACT",
        topic: "travel_time",
        answer,
        travel: {
            from: { id: String(from._id || from.id), name: from.name },
            to: { id: String(to._id || to.id), name: to.name },
            roadKm: est.roadKm,
            carMinutes: est.carMinutes,
            walkMinutes: est.walkMinutes
        }
    };
}

// Built-in General Advice
function answerGeneralAdvice(message) {
    const m = message.toLowerCase();
    if (m.includes("wear") || m.includes("dress") || m.includes("cloth")) {
        return `👗 **Attire & Dress Code Tips:**\n\n• **Modest Clothing:** Modest attire covering shoulders and knees is appreciated across monuments and mandatory at religious sites (like Jama Masjid).\n• **Footwear:** Slip-on shoes or comfortable sandals are ideal, as you will remove footwear before entering sanctums and mosques.\n• **Sun Protection:** A wide-brim hat, sunglasses, and high-SPF sunscreen are essential, especially when exploring sprawling open fort courtyards like Amer Fort and Red Fort.`;
    }
    if (m.includes("weather") || m.includes("season") || m.includes("best time")) {
        return `🌤️ **Best Time to Visit Northern India:**\n\n• **October to March (Peak Season):** Pleasant, sunny days with cool evenings (15°C - 25°C), ideal for sightseeing.\n• **April to June:** Peak summer with temperatures exceeding 40°C; visit monuments early at 06:00 AM.\n• **July to September:** Monsoon season with occasional heavy rainfall and lush green fort surroundings.`;
    }
    if (m.includes("currency") || m.includes("money") || m.includes("cash") || m.includes("card")) {
        return `💳 **Currency & Payment Guidelines:**\n\n• **Currency:** Indian Rupee (INR).\n• **Cards & UPI:** Credit/Debit cards are widely accepted at monument ASI ticket counters, hotels, and upscale restaurants.\n• **Cash:** Keep small INR cash denominations (₹50, ₹100, ₹500) for auto-rickshaws, shoe handlers at temples, and street tea stalls.`;
    }
    return `🌍 **Essential Guidelines for Foreign Tourists:**\n\n1. **Hydration:** Always drink bottled mineral water from sealed bottles or reputable hotels.\n2. **Monument Entry:** Book archaeological tickets online in advance via the ASI website or official QR codes to bypass long ticket queues.\n3. **Local Guides:** Always hire verified government-certified or platform-registered guides carrying official ID.\n4. **Transportation:** Use ride-hailing apps (Uber, Ola) or prepaid government taxi booths at airports and railway stations for fixed, safe fares.`;
}

// Master Chatbot Message Handler
async function handleChatbotMessage(userMessage, context = {}) {
    const message = String(userMessage || "").trim();
    if (!message) {
        return {
            success: true,
            type: "FACT",
            topic: "clarification",
            answer: "Hello! I am your AI Tourism Assistant. Ask me about any historical monument, request a personalized trip itinerary, or check travel distances."
        };
    }

    // Load places from DB
    let places = await HistoricalPlace.find({});
    if (!places || places.length === 0) {
        const { getSeedData } = require("../Models/seedData");
        const seed = await getSeedData();
        places = seed.places;
    }

    // Check if place context was passed by ID
    let currentPlace = null;
    if (context.placeId) {
        currentPlace = places.find(p => String(p._id || p.id) === String(context.placeId));
    } else if (context.place) {
        currentPlace = context.place;
    }

    const intent = detectIntent(message);

    // 1. If Groq API Key is configured, try Groq first
    if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== "paste_your_real_key_here") {
        try {
            if (intent === "TRAVEL_TIME") {
                return calculateTravelTime(message, places, { ...context, place: currentPlace });
            }

            if (intent === "ITINERARY") {
                const systemPrompt = `You are a knowledgeable India Tourism Guide assistant. Output a realistic itinerary matching the user's city and duration. Always use accurate historical facts.`;
                const aiReply = await callGroq(systemPrompt, [{ role: "user", content: message }]);
                return {
                    success: true,
                    type: "ITINERARY",
                    answer: aiReply,
                    source: "groq"
                };
            }

            // Fact or general
            const targetPlace = findPlaceByName(message, places) || currentPlace;
            const placeContextStr = targetPlace
                ? `Place: ${targetPlace.name}\nHistory: ${targetPlace.history}\nArchitecture: ${targetPlace.architecture}\nFacts: ${JSON.stringify(targetPlace.interestingFacts)}`
                : `General tourism knowledge for India historical places.`;

            const systemPrompt = `You are an expert, courteous Tourism Guide Assistant for foreign tourists visiting India. Answer based strictly on grounded historical facts. Provide clear, engaging explanations.`;
            const aiReply = await callGroq(systemPrompt, [
                { role: "system", content: `Context:\n${placeContextStr}` },
                { role: "user", content: message }
            ]);

            return {
                success: true,
                type: intent,
                topic: targetPlace ? "fact" : "general",
                answer: aiReply,
                place: targetPlace ? { id: targetPlace._id, name: targetPlace.name } : null,
                source: "groq"
            };
        } catch (err) {
            console.warn("Groq API call failed or rate-limited, falling back to smart grounded engine:", err.message);
        }
    }

    // 2. Fallback to Grounded Intelligence Engine (works offline & zero-config)
    if (intent === "TRAVEL_TIME") {
        const res = calculateTravelTime(message, places, { ...context, place: currentPlace });
        return { success: true, ...res, source: "grounded-engine" };
    }

    if (intent === "ITINERARY") {
        const res = generateItineraryOffline(message, places, { ...context, place: currentPlace });
        return { success: true, ...res, source: "grounded-engine" };
    }

    if (intent === "GENERAL") {
        const answer = answerGeneralAdvice(message);
        return {
            success: true,
            type: "FACT",
            topic: "general",
            answer,
            source: "grounded-engine"
        };
    }

    // Fact question
    const targetPlace = findPlaceByName(message, places) || currentPlace;
    if (targetPlace) {
        const answer = answerFactOffline(message, targetPlace);
        return {
            success: true,
            type: "FACT",
            topic: "fact",
            answer,
            place: {
                id: targetPlace._id,
                name: targetPlace.name,
                city: targetPlace.location.city,
                category: targetPlace.category
            },
            source: "grounded-engine"
        };
    }

    // If no place identified
    const placeNames = places.slice(0, 8).map(p => p.name).join(", ");
    return {
        success: true,
        type: "FACT",
        topic: "clarification",
        answer: `I'm happy to help! Which monument or city would you like to know about? I have detailed guides for: **${placeNames}**, or I can plan a customized itinerary for Delhi, Jaipur, or Agra.`,
        source: "grounded-engine"
    };
}

module.exports = {
    handleChatbotMessage,
    calculateTravelTime,
    generateItineraryOffline,
    answerFactOffline,
    answerGeneralAdvice,
    detectIntent
};
