const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      required: true,
      enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    time: {
      type: String,
      required: true, // e.g. "09:00 AM"
    },
  },
  { _id: false }
);

const expertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Professional title is required'],
      trim: true,
      maxlength: [120, 'Title too long'],
    },
    bio: {
      type: String,
      default: '',
      maxlength: [2000, 'Bio too long'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Business', 'Legal', 'Healthcare', 'Finance', 'Technology', 'Other'],
    },
    expertise: {
      type: [String],
      default: [],
    },
    rate: {
      type: Number,
      required: [true, 'Session rate is required'],
      min: [1, 'Rate must be positive'],
    },
    experience: {
      type: String,
      default: '1 year',
    },
    location: {
      type: String,
      default: '',
    },
    languages: {
      type: [String],
      default: ['English'],
    },
    availability: {
      type: [String], // ['Mon', 'Wed', 'Fri']
      default: [],
    },
    slots: {
      type: [String], // ['09:00 AM', '11:00 AM']
      default: [],
    },
    avatarColor: {
      type: String,
      default: '#1a2b3c',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    totalSessions: {
      type: Number,
      default: 0,
    },
    isApproved: {
      type: Boolean,
      default: true, // auto-approve for now; can add admin review later
    },
  },
  { timestamps: true }
);

// Text index for search
expertSchema.index({ title: 'text', bio: 'text', expertise: 'text' });
expertSchema.index({ category: 1 });
expertSchema.index({ rate: 1 });

module.exports = mongoose.model('Expert', expertSchema);
