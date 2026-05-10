const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth');
const {
  getAllExperts,
  getExpertById,
  getMyProfile,
  updateMyProfile,
  getAvailableSlots,
} = require('../controllers/expertController');

// Public routes
router.get('/', getAllExperts);                          // GET /api/experts?page=1&limit=10&category=&search=
router.get('/me', protect, requireRole('expert'), getMyProfile);   // GET /api/experts/me
router.patch('/me', protect, requireRole('expert'), updateMyProfile); // PATCH /api/experts/me
router.get('/:id/slots', getAvailableSlots);            // GET /api/experts/:id/slots?date=YYYY-MM-DD
router.get('/:id', getExpertById);                      // GET /api/experts/:id

module.exports = router;
