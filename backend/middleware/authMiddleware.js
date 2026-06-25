const jwt = require('jsonwebtoken');
const db = require('../models/dbHelper');
const storage = require('../config/db');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token
      token = req.headers.authorization.split(' ')[1];

      // Decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key_12345');

      // Get user from database (omit password)
      let user = await db.User.findById(decoded.id);
      if (!user && storage.isMongo()) {
        const fallbackUsers = storage.getJsonCollection('users');
        user = await fallbackUsers.findById(decoded.id);
      }
      
      if (!user) {
        res.status(401);
        return next(new Error('Not authorized, user not found'));
      }

      req.user = {
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin
      };

      return next();
    } catch (error) {
      console.error('Token validation failed:', error.message);
      res.status(401);
      return next(new Error('Not authorized, token failed'));
    }
  }

  if (!token) {
    res.status(401);
    return next(new Error('Not authorized, no token provided'));
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403);
    next(new Error('Access denied: Admins only'));
  }
};

module.exports = { protect, admin };
