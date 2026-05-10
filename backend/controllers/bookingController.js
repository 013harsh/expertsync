const Booking = require('../models/Booking');
const Expert = require('../models/Expert');
const { createError } = require('../middleware/errorHandler');

// POST /api/bookings
// ⚠️ Double-booking prevention using MongoDB atomic upsert
exports.createBooking = async (req, res, next) => {
  try {
    const { expertId, date, time, notes, type } = req.body;

    // 1. Verify expert exists and get rate
    const expert = await Expert.findById(expertId);
    if (!expert) {
      return next(createError('Expert not found.', 404));
    }

    // 2. Verify the slot exists in expert's schedule
    if (!expert.slots.includes(time)) {
      return next(createError(`Time slot "${time}" is not available for this expert.`, 400));
    }

    // 3. Validate date is in the future
    const bookingDate = new Date(date + 'T00:00:00');
    if (bookingDate < new Date().setHours(0, 0, 0, 0)) {
      return next(createError('Booking date cannot be in the past.', 400));
    }

    // 4. ATOMIC double-booking prevention using MongoDB unique index
    // We use insertOne directly - if the unique index (expert+date+time) fires,
    // it throws a duplicate key error (code 11000) which our errorHandler catches.
    // This is safe even under concurrent requests (race condition proof).
    let booking;
    try {
      booking = await Booking.create({
        expert: expertId,
        client: req.user._id,
        clientEmail: req.user.email,
        date,
        time,
        status: 'pending',
        notes: notes || '',
        type: type || 'Consultation',
        rate: expert.rate,
      });
    } catch (dbErr) {
      if (dbErr.code === 11000) {
        return next(createError(`This time slot (${time} on ${date}) is already booked. Please choose another slot.`, 409));
      }
      throw dbErr;
    }

    // 5. Populate for response
    await booking.populate([
      { path: 'expert', populate: { path: 'user', select: 'name avatar' } },
      { path: 'client', select: 'name email' },
    ]);

    // 6. Emit real-time slot update via Socket.io (attached to req.app)
    const io = req.app.get('io');
    if (io) {
      io.to(`expert_${expertId}`).emit('slot_booked', {
        expertId,
        date,
        time,
        status: 'booked',
      });
    }

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/bookings/:id/status
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['confirmed', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return next(createError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400));
    }

    const booking = await Booking.findById(req.params.id)
      .populate('expert', 'user')
      .lean();

    if (!booking) {
      return next(createError('Booking not found.', 404));
    }

    // Authorization: only the expert of this booking or the client can update
    const isExpertOwner = booking.expert?.user?.toString() === req.user._id.toString();
    const isClient = booking.client?.toString() === req.user._id.toString();

    // Clients can only cancel; experts can confirm/complete/cancel
    if (!isExpertOwner && !isClient) {
      return next(createError('You are not authorized to update this booking.', 403));
    }
    if (isClient && status !== 'cancelled') {
      return next(createError('Clients can only cancel bookings.', 403));
    }

    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate([
      { path: 'expert', populate: { path: 'user', select: 'name avatar' } },
      { path: 'client', select: 'name email' },
    ]);

    // Emit real-time slot release if cancelled
    if (status === 'cancelled') {
      const io = req.app.get('io');
      if (io) {
        io.to(`expert_${booking.expert._id}`).emit('slot_released', {
          expertId: booking.expert._id,
          date: booking.date,
          time: booking.time,
          status: 'available',
        });
      }
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings?email=&status=&page=&limit=
exports.getBookings = async (req, res, next) => {
  try {
    const { email, status, page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    // Build filter
    const filter = {};

    if (req.user.role === 'client') {
      // Clients only see their own bookings
      filter.client = req.user._id;
    } else if (req.user.role === 'expert') {
      // Experts see bookings for their expert profile
      const expertProfile = await Expert.findOne({ user: req.user._id }).select('_id');
      if (!expertProfile) return next(createError('Expert profile not found.', 404));
      filter.expert = expertProfile._id;

      // Optionally filter by client email (for expert searching a specific client)
      if (email) filter.clientEmail = email.toLowerCase();
    }

    if (status) filter.status = status;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate({ path: 'expert', populate: { path: 'user', select: 'name avatar' } })
        .populate('client', 'name email')
        .sort('-createdAt')
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: bookings,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings/:id
exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({ path: 'expert', populate: { path: 'user', select: 'name avatar' } })
      .populate('client', 'name email');

    if (!booking) return next(createError('Booking not found.', 404));

    // Only client or expert involved can view
    const expertProfile = req.user.role === 'expert'
      ? await Expert.findOne({ user: req.user._id }).select('_id')
      : null;

    const canView =
      booking.client._id.toString() === req.user._id.toString() ||
      (expertProfile && booking.expert._id.toString() === expertProfile._id.toString());

    if (!canView) return next(createError('Unauthorized.', 403));

    res.json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
};
