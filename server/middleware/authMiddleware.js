const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Reads "Authorization: Bearer <token>", verifies it, and sets req.user.id
const checkUser = async (req, res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ message: 'Unauthorized: please log in.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
    }

    // Reject tokens that belong to an account that was deleted
    const exists = await User.exists({ _id: payload.id });
    if (!exists) {
      return res.status(401).json({ message: 'This account no longer exists.' });
    }

    req.user = { id: String(payload.id) };
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = checkUser;