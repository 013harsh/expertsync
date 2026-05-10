const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  createBooking,
  updateBookingStatus,
  getBookings,
  getBookingById,
} = require('../controllers/bookingController');

const createBookingValidation = [
  body('expertId').notEmpty().withMessage('Expert ID is required').isMongoId().withMessage('Invalid expert ID'),
  body('date')
    .notEmpty().withMessage('Date is required')
    .matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be in YYYY-MM-DD format'),
  body('time').notEmpty().withMessage('Time slot is required'),
  body('notes').optional().isLength({ max: 1000 }).withMessage('Notes cannot exceed 1000 characters'),
];

const updateStatusValidation = [
  param('id').isMongoId().withMessage('Invalid booking ID'),
  body('status')
    .isIn(['confirmed', 'completed', 'cancelled'])
    .withMessage('Status must be confirmed, completed, or cancelled'),
];

// All booking routes require authentication
router.use(protect);

router.get('/', getBookings);                                                // GET /api/bookings?email=&status=
router.get('/:id', getBookingById);                                          // GET /api/bookings/:id
router.post('/', createBookingValidation, validate, createBooking);          // POST /api/bookings
router.patch('/:id/status', updateStatusValidation, validate, updateBookingStatus); // PATCH /api/bookings/:id/status

module.exports = router;
