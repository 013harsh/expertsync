const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    expert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expert',
      required: [true, 'Expert is required'],
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Client is required'],
    },
    clientEmail: {
      type: String,
      required: true,
      lowercase: true,
    },
    date: {
      type: String, // stored as 'YYYY-MM-DD' string for easy comparison
      required: [true, 'Date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    time: {
      type: String, // e.g. '09:00 AM'
      required: [true, 'Time slot is required'],
    },
    duration: {
      type: Number,
      default: 60, // minutes
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    notes: {
      type: String,
      default: '',
      maxlength: [1000, 'Notes too long'],
    },
    type: {
      type: String,
      default: 'Consultation',
    },
    rate: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

// ⚠️ CRITICAL: Compound unique index to prevent double booking
// Same expert + same date + same time CANNOT be booked twice
// This is enforced at the DB level (not just application level)
bookingSchema.index(
  { expert: 1, date: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['pending', 'confirmed'] }, // only block active bookings
    },
  }
);

// Index for querying bookings by client email
bookingSchema.index({ clientEmail: 1 });
bookingSchema.index({ client: 1 });
bookingSchema.index({ expert: 1 });
bookingSchema.index({ status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
