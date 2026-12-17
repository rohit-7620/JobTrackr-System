const mongoose = require('mongoose');

/**
 * Application Schema - IMPROVED VERSION
 * Stores job application data for each user
 * Each application is linked to a user via userId field
 * 
 * IMPROVEMENTS:
 * - Optimized indexes (removed redundant userId index)
 * - Text search index for fast search queries
 * - URL validation for jobLink
 * - Date validation (past/future constraints)
 * - Soft delete support (deletedAt)
 * - Duplicate prevention (unique compound index)
 * - Auto-set appliedDate when status changes
 * - Sparse indexes for optional date fields
 */
const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      // REMOVED: index: true (redundant with compound indexes)
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
      minlength: [1, 'Company name cannot be empty'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [100, 'Job role cannot exceed 100 characters'],
      minlength: [1, 'Job role cannot be empty'],
    },
    jobLink: {
      type: String,
      trim: true,
      maxlength: [500, 'Job link cannot exceed 500 characters'],
      // IMPROVED: URL validation
      validate: {
        validator: function (url) {
          if (!url) return true; // Empty is allowed
          try {
            new URL(url);
            return true;
          } catch {
            return false;
          }
        },
        message: 'Job link must be a valid URL',
      },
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
      default: null,
      // IMPROVED: Validate date is not in the future
      validate: {
        validator: function (date) {
          if (!date) return true;
          return date <= new Date();
        },
        message: 'Applied date cannot be in the future',
      },
    },
    interviewDate: {
      type: Date,
      default: null,
      // IMPROVED: Validate date with 1-day grace period
      validate: {
        validator: function (date) {
          if (!date) return true;
          const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
          return date >= oneDayAgo;
        },
        message: 'Interview date cannot be more than 1 day in the past',
      },
    },
    notes: {
      type: String,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
    deletedAt: {
      type: Date,
      default: null,
      select: false, // Don't expose in API responses
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// IMPROVED: Optimized compound indexes (cover single-field userId queries too)
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, appliedDate: -1 });

// IMPROVED: Sparse index for interview dates (saves space)
applicationSchema.index(
  { userId: 1, interviewDate: 1 },
  { sparse: true } // Only index docs with interviewDate
);

// IMPROVED: Text search index for fast search queries
applicationSchema.index(
  { company: 'text', role: 'text', location: 'text' },
  {
    weights: {
      company: 3, // Company matches are most important
      role: 2, // Role matches are important
      location: 1, // Location matches are less important
    },
    name: 'application_search_index',
  }
);

// IMPROVED: Prevent duplicate applications (same user, company, role)
// Optional: Remove if you want to allow duplicates
applicationSchema.index(
  { userId: 1, company: 1, role: 1 },
  {
    unique: true,
    partialFilterExpression: { deletedAt: null }, // Allow re-creating after soft delete
  }
);

/**
 * PRE-SAVE HOOK: Auto-set appliedDate when status changes to "Applied"
 * Ensures data consistency
 */
applicationSchema.pre('save', function (next) {
  if (
    this.isModified('status') &&
    this.status === 'Applied' &&
    !this.appliedDate
  ) {
    this.appliedDate = new Date();
  }
  next();
});

/**
 * QUERY MIDDLEWARE: Soft Delete Support
 * Automatically exclude soft-deleted applications from find queries
 */
applicationSchema.pre(/^find/, function (next) {
  // Only filter if deletedAt hasn't been explicitly queried
  if (!this.getQuery().deletedAt) {
    this.where({ deletedAt: null });
  }
  next();
});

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

/**
 * Virtual field: Days since applied
 */
applicationSchema.virtual('daysSinceApplied').get(function () {
  if (!this.appliedDate) return null;

  const now = new Date();
  const diff = now - this.appliedDate;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
});

/**
 * Virtual field: Days until interview
 */
applicationSchema.virtual('daysUntilInterview').get(function () {
  if (!this.interviewDate) return null;

  const now = new Date();
  const diff = this.interviewDate - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Ensure virtuals are included when converting to JSON
applicationSchema.set('toJSON', { virtuals: true });
applicationSchema.set('toObject', { virtuals: true });

/**
 * Instance method: Check if application is stale (no updates in 30 days)
 * @returns {boolean}
 */
applicationSchema.methods.isStale = function () {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return this.updatedAt < thirtyDaysAgo;
};

/**
 * Instance method: Soft delete application
 * @returns {Promise<Application>} - Updated application document
 */
applicationSchema.methods.softDelete = function () {
  this.deletedAt = new Date();
  return this.save();
};

/**
 * Static method: Get statistics for a user
 * @param {ObjectId} userId - User's ID
 * @returns {Promise<Object>} - Statistics object
 */
applicationSchema.statics.getStatsByUserId = async function (userId) {
  const stats = await this.aggregate([
    { $match: { userId: mongoose.Types.ObjectId(userId), deletedAt: null } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const formatted = {
    Wishlist: 0,
    Applied: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
    total: 0,
  };

  stats.forEach((stat) => {
    formatted[stat._id] = stat.count;
    formatted.total += stat.count;
  });

  return formatted;
};

module.exports = mongoose.model('Application', applicationSchema);
