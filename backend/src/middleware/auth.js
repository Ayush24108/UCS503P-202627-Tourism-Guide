const jwt = require("jsonwebtoken");
const { User } = require("../Models");

const userAuth = async (req, res, next) => {
    try {
        // Read token from cookie or Authorization header
        let token = req.cookies && req.cookies.token;
        if (!token && req.headers && req.headers.authorization) {
            const parts = req.headers.authorization.split(" ");
            if (parts.length === 2 && parts[0].toLowerCase() === "bearer") {
                token = parts[1];
            }
        }

        if (!token) {
            return res.status(401).json({ error: "Please login first to access this resource" });
        }

        // Verify JWT token
        const secret = process.env.JWT_SECRET || "tourism_guide_jwt_secret_key_2026";
        const decodedMessage = jwt.verify(token, secret);
        const { _id } = decodedMessage;

        // Find user from database
        const user = await User.findById(_id);
        if (!user) {
            return res.status(401).json({ error: "User not found or session expired" });
        }

        // Attach user to request
        req.user = user;
        next();
    } catch (err) {
        res.status(401).json({ error: "Authentication failed: " + err.message });
    }
};

module.exports = {
    userAuth
};
