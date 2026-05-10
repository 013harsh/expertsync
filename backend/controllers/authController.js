const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Expert = require('../models/Expert');
const { createError } = require('../middleware/errorHandler');

// Helper: sign JWT
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// Helper: send token response
const sendToken = (user, statusCode, res) => {
  const token = signToken(user._id);
  res.status(statusCode).json({
    success: true,
    token,
    user,
  });
};

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, title, category, rate, expertise, bio, location, availability, slots, languages, experience } = req.body;

    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return next(createError('An account with this email already exists.', 409));
    }

    // Create user
    const user = await User.create({ name, email, password, role: role || 'client' });

    // If registering as expert, create expert profile
    if (role === 'expert') {
      if (!title || !category || !rate) {
        await User.findByIdAndDelete(user._id); // rollback user creation
        return next(createError('Expert profile requires title, category, and rate.', 422));
      }
      await Expert.create({
        user: user._id,
        title,
        category,
        rate: Number(rate),
        bio: bio || '',
        expertise: Array.isArray(expertise) ? expertise : (expertise ? expertise.split(',').map(s => s.trim()) : []),
        availability: Array.isArray(availability) ? availability : (availability ? availability.split(',').map(s => s.trim()) : []),
        slots: Array.isArray(slots) ? slots : (slots ? slots.split(',').map(s => s.trim()) : []),
        languages: Array.isArray(languages) ? languages : (languages ? languages.split(',').map(s => s.trim()) : ['English']),
        location: location || '',
        experience: experience || '1 year',
        avatarColor: ['#1a2b3c', '#0453cd', '#003111', '#0040a2', '#1a3a5c'][Math.floor(Math.random() * 5)],
      });
    }

    sendToken(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Get user with password field
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return next(createError('Invalid email or password.', 401));
    }

    if (!user.isActive) {
      return next(createError('Your account has been deactivated. Please contact support.', 403));
    }

    // Remove password from output
    user.password = undefined;
    sendToken(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = req.user; // set by protect middleware

    // If expert, also fetch expert profile
    let expertProfile = null;
    if (user.role === 'expert') {
      expertProfile = await Expert.findOne({ user: user._id });
    }

    res.json({
      success: true,
      user,
      expertProfile,
    });
  } catch (err) {
    next(err);
  }
};
