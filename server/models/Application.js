const mongoose = require('mongoose');

/**
 * Application Schema
 * Stores job application data for each user
 * Each application is linked to a user via userId field
 */
const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true, // Index for fast user-specific queries
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [100, 'Job role cannot exceed 100 characters'],
    },
    jobLink: {
      type: String,
      trim: true,
      maxlength: [500, 'Job link cannot exceed 500 characters'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [50, 'Salary cannot exceed 50 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'],
        message: '{VALUE} is not a valid status',
      },
      default: 'Wishlist',
      required: true,
    },
    appliedDate: {
      type: Date,
      default: null, // Null until user actually applies
    },
    interviewDate: {
      type: Date,
      default: null, // Null until interview is scheduled
    },
    notes: {
      type: String,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// Compound index for efficient filtering and sorting
// Most common queries will be: get all apps for a user, filtered by status, sorted by date
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, appliedDate: -1 }); // For sorting by date
applicationSchema.index({ userId: 1, interviewDate: 1 }); // For upcoming interviews feature

/**
 * Virtual field: Check if interview is upcoming (within next 7 days)
 * This is a computed property, not stored in DB
 */
applicationSchema.virtual('isUpcomingInterview').get(function () {
  if (!this.interviewDate) return false;

  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  return this.interviewDate >= now && this.interviewDate <= sevenDaysFromNow;
});

// Ensure virtuals are included when converting to JSON
applicationSchema.set('toJSON', { virtuals: true });
applicationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Application', applicationSchema);
