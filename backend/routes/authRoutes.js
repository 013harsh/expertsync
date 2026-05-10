const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// Validation rules
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['client', 'expert']).withMessage('Role must be client or expert'),
  // Expert-specific
  body('title').if(body('role').equals('expert')).notEmpty().withMessage('Title is required for experts'),
  body('category').if(body('role').equals('expert')).isIn(['Business', 'Legal', 'Healthcare', 'Finance', 'Technology', 'Other']).withMessage('Valid category is required for experts'),
  body('rate').if(body('role').equals('expert')).isNumeric().withMessage('Rate must be a number').isFloat({ min: 1 }).withMessage('Rate must be at least $1'),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.get('/me', protect, getMe);

module.exports = router;
