
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
    let token;

    // Check Authorization header
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer ")
    ) {
        try {
            // Extract token
            token = req.headers.authorization.split(" ")[1];

            // Verify token
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            // Store user ID in request
            req.user = {
                userId: decoded.userId
            };

            // Continue to next middleware or route
            next();

        } catch (error) {
            return res.status(401).json({
                message: "Not authorized, invalid token"
            });
        }
    } else {
        return res.status(401).json({
            message: "Not authorized, no token provided"
        });
    }
};

module.exports = protect;
