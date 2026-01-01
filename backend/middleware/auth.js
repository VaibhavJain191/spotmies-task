// check if user has valid token
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        const token = req.header('Authorization');

        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }

        // remove 'Bearer ' if it's there
        const actualToken = token.startsWith('Bearer ') ? token.slice(7) : token;

        const decoded = jwt.verify(actualToken, process.env.JWT_SECRET);
        req.userId = decoded.userId;

        next();
    } catch (error) {
        console.error('Auth error:', error.message);
        return res.status(401).json({ error: 'Invalid token' });
    }
};

module.exports = authMiddleware;
