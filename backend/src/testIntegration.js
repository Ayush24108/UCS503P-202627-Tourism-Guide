const http = require("http");

async function request(path, options = {}) {
    return new Promise((resolve, reject) => {
        const req = http.request(`http://localhost:7777${path}`, {
            method: options.method || "GET",
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {})
            }
        }, (res) => {
            let data = "";
            res.on("data", chunk => data += chunk);
            res.on("end", () => {
                let parsed = data;
                try {
                    parsed = JSON.parse(data);
                } catch (e) {}
                resolve({ status: res.statusCode, headers: res.headers, data: parsed });
            });
        });
        req.on("error", reject);
        if (options.body) {
            req.write(typeof options.body === "string" ? options.body : JSON.stringify(options.body));
        }
        req.end();
    });
}

async function runTests() {
    console.log("🚀 Starting End-to-End API Integration Tests...\n");
    let passed = 0;
    let failed = 0;

    function assert(name, condition, details = "") {
        if (condition) {
            console.log(`  ✅ PASS: ${name}`);
            passed++;
        } else {
            console.error(`  ❌ FAIL: ${name} ${details}`);
            failed++;
        }
    }

    try {
        // 1. Health check
        const health = await request("/api/health");
        assert("Health check returns online", health.status === 200 && health.data.status === "online");

        // 2. Fetch all places
        const places = await request("/places");
        assert("Get all places returns 10+ seeded monuments", places.status === 200 && places.data.length >= 10);

        // 3. Search places
        const searchAmer = await request("/places?q=amer");
        assert("Search monuments by keyword ('amer')", searchAmer.status === 200 && searchAmer.data.some(p => p.name.includes("Amer")));

        // 4. Place Audio Guide
        const taj = places.data.find(p => p.name.includes("Taj"));
        const audio = await request(`/places/${taj._id}/audio`);
        assert("Place audio guide script generation", audio.status === 200 && audio.data.audioScript.length > 50);

        // 5. Fetch guides
        const guides = await request("/guides");
        assert("Get all guides returns verified guides", guides.status === 200 && guides.data.length >= 4);

        // 6. Filter guides by language
        const frenchGuides = await request("/guides?language=French");
        assert("Filter guides by language ('French')", frenchGuides.status === 200 && frenchGuides.data.length >= 1);

        // 7. Tourist Login
        const loginRes = await request("/login", {
            method: "POST",
            body: { emailId: "sarah.jenkins@example.com", password: "Tourist@123" }
        });
        assert("Tourist login returns JWT token", loginRes.status === 200 && !!loginRes.data.token);
        const token = loginRes.data.token;

        // 8. Auth Verification with Bearer Header
        const meRes = await request("/me", {
            headers: { Authorization: `Bearer ${token}` }
        });
        assert("Auth /me endpoint validates Bearer token", meRes.status === 200 && meRes.data.emailId === "sarah.jenkins@example.com");

        // 9. Create Guide Booking
        const selectedGuide = guides.data[0];
        const bookingRes = await request("/bookings", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: {
                guideId: selectedGuide._id,
                historicalPlaceId: taj._id,
                bookingDate: "2026-12-01",
                startTime: "09:00 AM",
                endTime: "12:00 PM",
                message: "Looking for an expert architecture walkthrough"
            }
        });
        assert("Create booking request with start & end times", bookingRes.status === 201 && bookingRes.data.data.status === "pending");
        const newBookingId = bookingRes.data.data._id;

        // 10. Guide Login & Accept Booking
        const guideLogin = await request("/login", {
            method: "POST",
            body: { emailId: selectedGuide.emailId, password: "Guide@123" }
        });
        const guideToken = guideLogin.data.token;

        const updateStatus = await request(`/bookings/${newBookingId}/status`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${guideToken}` },
            body: { status: "accepted" }
        });
        assert("Guide accepts pending booking", updateStatus.status === 200 && updateStatus.data.data.status === "accepted");

        // 11. AI Chatbot - Fact Question
        const chatFact = await request("/api/chat", {
            method: "POST",
            body: { message: "Who built the Taj Mahal and why?" }
        });
        assert("Chatbot answers historical fact question", chatFact.status === 200 && chatFact.data.answer.toLowerCase().includes("shah jahan"));

        // 12. AI Chatbot - Itinerary Planning
        const chatItinerary = await request("/api/chat", {
            method: "POST",
            body: { message: "Plan a 2-day trip in Jaipur" }
        });
        assert("Chatbot generates multi-day itinerary with stops", chatItinerary.status === 200 && chatItinerary.data.type === "ITINERARY");

        // 13. AI Chatbot - Travel Distance Calculation
        const chatTravel = await request("/api/chat", {
            method: "POST",
            body: { message: "How far is Red Fort to Qutub Minar?" }
        });
        assert("Chatbot calculates real travel time & road distance", chatTravel.status === 200 && chatTravel.data.travel && chatTravel.data.travel.roadKm > 10);

        // 14. AI Chatbot - General Travel Advice
        const chatAdvice = await request("/api/chat", {
            method: "POST",
            body: { message: "What should I wear when visiting temples in India?" }
        });
        assert("Chatbot provides culturally grounded travel advice", chatAdvice.status === 200 && chatAdvice.data.answer.toLowerCase().includes("modest"));

        // 15. Tourist Travel Stories & Photos
        const stories = await request("/stories");
        assert("Get traveler stories & photo gallery", stories.status === 200 && stories.data.length >= 2);

        // 16. Post New Travel Story
        const postStory = await request("/stories", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: {
                placeName: "Amer Fort",
                historicalPlaceId: taj._id,
                title: "Breathtaking Views from Jaigarh Hill",
                imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944",
                caption: "The morning light over Maota Lake was surreal. Don't miss the Sheesh Mahal!",
                travelTip: "Arrive at 8:00 AM before tour buses arrive."
            }
        });
        assert("Tourists can share travel photos and stories", postStory.status === 201 && !!postStory.data.data._id);

        console.log(`\n==================================================`);
        console.log(`🎉 Test Suite Complete: ${passed} Passed, ${failed} Failed`);
        console.log(`==================================================\n`);
        process.exit(failed > 0 ? 1 : 0);
    } catch (err) {
        console.error("Test execution failed:", err);
        process.exit(1);
    }
}

// Start backend app and run tests
const app = require("./app");
setTimeout(runTests, 1200);
