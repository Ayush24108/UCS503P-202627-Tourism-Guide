const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const { User } = require("../Models");
const { userAuth } = require("../middleware/auth");

const authRouter = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "tourism_guide_jwt_secret_key_2026_production";

// ================= SIGNUP =================
authRouter.post(["/signup", "/api/signup"], async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            password,
            role,
            country,
            languages,
            bio,
            guideProfile
        } = req.body;
        const emailId = req.body.emailId || req.body.email;

        if (!emailId || !password || !firstName) {
            return res.status(400).json({ error: "First name, email, and password are required." });
        }

        const normalizedEmail = emailId.toLowerCase().trim();

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [
                { emailId: normalizedEmail },
                { emailId: { $regex: new RegExp(`^${normalizedEmail}$`, "i") } }
            ]
        });

        if (existingUser) {
            return res.status(400).json({ error: "An account with this email already exists." });
        }

        // Encrypt password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create new user
        const user = new User({
            firstName: firstName.trim(),
            lastName: (lastName || "").trim() || "User",
            emailId: normalizedEmail,
            password: passwordHash,
            role: role || "tourist",
            country: country || "International",
            languages: Array.isArray(languages) ? languages : ["English"],
            bio: bio || "Exploring historical monuments.",
            guideProfile: role === "guide" ? (guideProfile || { experience: 1, availability: true }) : undefined
        });

        await user.save();

        // Create JWT token
        const token = jwt.sign({ _id: user._id }, JWT_SECRET, { expiresIn: "7d" });
        res.cookie("token", token, { httpOnly: false, maxAge: 7 * 24 * 3600 * 1000 });

        res.status(201).json({
            message: "Account created successfully!",
            token,
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                emailId: user.emailId,
                role: user.role,
                country: user.country,
                languages: user.languages,
                profilePhoto: user.profilePhoto,
                guideProfile: user.guideProfile
            }
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= LOGIN (SUPPORTS BCRYPT HASH & DIRECT COMPASS USERS) =================
authRouter.post(["/login", "/api/login"], async (req, res) => {
    try {
        const emailId = req.body.emailId || req.body.email;
        const password = req.body.password;

        if (!emailId || !password) {
            return res.status(400).json({ error: "Email and password are required." });
        }

        const normalizedEmail = emailId.toLowerCase().trim();

        // Flexible query matching both emailId and email, case-insensitively
        const user = await User.findOne({
            $or: [
                { emailId: normalizedEmail },
                { emailId: { $regex: new RegExp(`^${normalizedEmail}$`, "i") } },
                { email: normalizedEmail },
                { email: { $regex: new RegExp(`^${normalizedEmail}$`, "i") } }
            ]
        });

        if (!user) {
            return res.status(400).json({
                error: `No account found with email "${emailId}". Please check your email or create an account.`
            });
        }

        let isPasswordValid = false;

        // Check if password in database is a bcrypt hash
        if (user.password && (user.password.startsWith("$2b$") || user.password.startsWith("$2a$"))) {
            isPasswordValid = await bcrypt.compare(password, user.password);
        } else {
            // Direct plain-text comparison (e.g. if inserted directly in MongoDB Compass)
            isPasswordValid = (password === user.password);
        }

        if (!isPasswordValid) {
            return res.status(400).json({
                error: "Incorrect password. Please verify your password and try again."
            });
        }

        const token = jwt.sign({ _id: user._id }, JWT_SECRET, { expiresIn: "7d" });
        res.cookie("token", token, { httpOnly: false, maxAge: 7 * 24 * 3600 * 1000 });

        res.json({
            message: "Login successful!",
            token,
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                emailId: user.emailId,
                role: user.role,
                country: user.country,
                languages: user.languages,
                profilePhoto: user.profilePhoto,
                guideProfile: user.guideProfile
            }
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= LOGOUT =================
authRouter.post(["/logout", "/api/logout"], async (req, res) => {
    try {
        res.cookie("token", "", { expires: new Date(0) });
        res.json({ message: "Logged out successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// ================= GET CURRENT USER PROFILE =================
authRouter.get(["/me", "/api/me", "/profile", "/api/profile"], userAuth, async (req, res) => {
    try {
        const user = req.user;
        res.json({
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            emailId: user.emailId,
            role: user.role,
            country: user.country,
            languages: user.languages,
            bio: user.bio,
            profilePhoto: user.profilePhoto,
            guideProfile: user.guideProfile
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ================= DEMO ACCOUNTS FOR EASY EVALUATION =================
authRouter.get(["/demo-accounts", "/api/demo-accounts"], async (req, res) => {
    res.json({
        compassUsers: [
            { name: "Vikrant (Guide)", emailId: "vikrant@gmail.com", password: "Vikrant@123", role: "guide" },
            { name: "Tanish (Tourist)", emailId: "tanish@gmail.com", password: "Tanish@123", role: "tourist" },
            { name: "Donald (Tourist)", emailId: "donald@gmail.com", password: "Donald@123", role: "tourist" },
            { name: "Mehak (Tourist)", emailId: "mehak@gmail.com", password: "Mehak@123", role: "tourist" },
            { name: "Ayush (Tourist)", emailId: "ayush@gmail.com", password: "Ayush@123", role: "tourist" }
        ],
        tourist: {
            name: "Sarah Jenkins (Tourist - UK)",
            emailId: "sarah.jenkins@example.com",
            password: "Tourist@123"
        },
        guide: {
            name: "Rajesh Sharma (Local Guide - Delhi)",
            emailId: "rajesh.guide@tourismguide.com",
            password: "Guide@123"
        },
        admin: {
            name: "Platform Admin",
            emailId: "admin@tourismguide.com",
            password: "Admin@123"
        }
    });
});

module.exports = authRouter;
