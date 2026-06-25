const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../models/dbHelper');
const storage = require('../config/db');

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret_key_12345', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    return next(new Error('Please fill all fields'));
  }

  try {
    // Check if user exists
    let userExists = await db.User.findOne({ email });
    if (!userExists && storage.isMongo()) {
      const fallbackUsers = storage.getJsonCollection('users');
      userExists = await fallbackUsers.findOne({ email });
    }

    if (userExists) {
      res.status(400);
      return next(new Error('User already exists'));
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await db.User.create({
      name,
      email,
      password: hashedPassword,
      isAdmin: false // Users registered are not admin by default
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        token: generateToken(user._id)
      });
    } else {
      res.status(400);
      return next(new Error('Invalid user data'));
    }
  } catch (error) {
    return next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    return next(new Error('Please provide email and password'));
  }

  try {
    let user = await db.User.findOne({ email });
    if (!user && storage.isMongo()) {
      const fallbackUsers = storage.getJsonCollection('users');
      user = await fallbackUsers.findOne({ email });
    }

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        token: generateToken(user._id)
      });
    } else {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }
  } catch (error) {
    return next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    let user = await db.User.findById(req.user._id);
    if (!user && storage.isMongo()) {
      const fallbackUsers = storage.getJsonCollection('users');
      user = await fallbackUsers.findById(req.user._id);
    }

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin
      });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  } catch (error) {
    return next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res, next) => {
  try {
    let user = await db.User.findById(req.user._id);
    const fallbackUsers = storage.isMongo() ? storage.getJsonCollection('users') : null;

    if (!user && fallbackUsers) {
      user = await fallbackUsers.findById(req.user._id);
    }

    if (user) {
      const updateData = {
        name: req.body.name || user.name,
        email: req.body.email || user.email
      };

      if (req.body.password) {
        const salt = await bcrypt.genSalt(10);
        updateData.password = await bcrypt.hash(req.body.password, salt);
      }

      let updatedUser = await db.User.findByIdAndUpdate(req.user._id, updateData);
      if (!updatedUser && fallbackUsers) {
        updatedUser = await fallbackUsers.findByIdAndUpdate(req.user._id, updateData);
      }

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        isAdmin: updatedUser.isAdmin,
        token: generateToken(updatedUser._id)
      });
    } else {
      res.status(404);
      return next(new Error('User not found'));
    }
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile
};
