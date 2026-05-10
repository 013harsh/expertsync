const Expert = require('../models/Expert');
const { createError } = require('../middleware/errorHandler');

// GET /api/experts?page=1&limit=10&category=&search=&minRate=&maxRate=&sort=
exports.getAllExperts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      search,
      minRate,
      maxRate,
      sort = '-createdAt',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Build filter
    const filter = { isApproved: true };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (minRate || maxRate) {
      filter.rate = {};
      if (minRate) filter.rate.$gte = Number(minRate);
      if (maxRate) filter.rate.$lte = Number(maxRate);
    }

    // Text search using MongoDB text index
    if (search && search.trim()) {
      filter.$text = { $search: search.trim() };
    }

    // Valid sort fields
    const allowedSorts = ['rating', '-rating', 'rate', '-rate', 'totalSessions', '-totalSessions', 'createdAt', '-createdAt'];
    const sortField = allowedSorts.includes(sort) ? sort : '-createdAt';

    const [experts, total] = await Promise.all([
      Expert.find(filter)
        .populate('user', 'name email avatar')
        .sort(sortField)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Expert.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: experts,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
        hasNext: pageNum < Math.ceil(total / limitNum),
        hasPrev: pageNum > 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/experts/:id
exports.getExpertById = async (req, res, next) => {
  try {
    const expert = await Expert.findById(req.params.id)
      .populate('user', 'name email avatar')
      .lean();

    if (!expert) {
      return next(createError('Expert not found.', 404));
    }

    res.json({ success: true, data: expert });
  } catch (err) {
    next(err);
  }
};

// GET /api/experts/me — get own expert profile (for logged-in expert)
exports.getMyProfile = async (req, res, next) => {
  try {
    const expert = await Expert.findOne({ user: req.user._id })
      .populate('user', 'name email avatar')
      .lean();

    if (!expert) {
      return next(createError('Expert profile not found.', 404));
    }

    res.json({ success: true, data: expert });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/experts/me — update own expert profile
exports.updateMyProfile = async (req, res, next) => {
  try {
    const allowedFields = ['title', 'bio', 'category', 'expertise', 'rate', 'experience', 'location', 'languages', 'availability', 'slots'];
    const updates = {};
    allowedFields.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });

    const expert = await Expert.findOneAndUpdate(
      { user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('user', 'name email avatar');

    if (!expert) {
      return next(createError('Expert profile not found.', 404));
    }

    res.json({ success: true, data: expert });
  } catch (err) {
    next(err);
  }
};

// GET /api/experts/:id/available-slots?date=YYYY-MM-DD
// Returns slots for a given date that are NOT already booked
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const Booking = require('../models/Booking');
    const { date } = req.query;

    if (!date) {
      return next(createError('Date query parameter is required.', 400));
    }

    const expert = await Expert.findById(req.params.id).lean();
    if (!expert) {
      return next(createError('Expert not found.', 404));
    }

    // Find all active bookings for this expert on this date
    const bookedSlots = await Booking.find({
      expert: req.params.id,
      date,
      status: { $in: ['pending', 'confirmed'] },
    }).select('time').lean();

    const bookedTimes = new Set(bookedSlots.map((b) => b.time));

    // Return all slots with availability status
    const slots = expert.slots.map((slot) => ({
      time: slot,
      available: !bookedTimes.has(slot),
    }));

    res.json({ success: true, data: slots });
  } catch (err) {
    next(err);
  }
};
