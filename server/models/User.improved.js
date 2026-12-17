const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema - IMPROVED VERSION
 * Stores user credentials and authentication data
 * Password is hashed before saving using bcrypt
 * 
 * IMPROVEMENTS:
 * - Better email regex (supports modern TLDs)
 * - Unique index enforcement
 * - Email normalization hook
 * - Account status field (isActive)
 * - Soft delete support (deletedAt)
 * - Helper methods for JWT generation
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [50, 'Name cannot be more than 50 characters'],
      minlength: [2, 'Name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      // IMPROVED: More permissive regex that supports modern TLDs
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [8, 'Password must be at least 8 characters'], // Increased from 6
      select: false, // Don't return password in queries by default
    },
    isActive: {
      type: Boolean,
      default: true,
      select: false, // Don't expose in API responses
    },
    deletedAt: {
      type: Date,
      default: null,
      select: false, // Don't expose in API responses
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

// IMPROVED: Explicit unique index (enforces uniqueness at DB level)
userSchema.index({ email: 1 }, { unique: true });

/**
 * PRE-SAVE HOOK 1: Email Normalization
 * Ensures emails are always lowercase and trimmed
 */
userSchema.pre('save', function (next) {
  if (this.isModified('email')) {
    this.email = this.email.toLowerCase().trim();
  }
  next();
});

/**
 * PRE-SAVE HOOK 2: Hash password before saving to database
 * Only runs if password is modified (new user or password change)
 */
userSchema.pre('save', async function (next) {
  // Skip if password hasn't been modified
  if (!this.isModified('password')) {
    return next();
  }

  // Generate salt and hash password
  // 10 rounds is a good balance between security and performance
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * QUERY MIDDLEWARE: Soft Delete Support
 * Automatically exclude soft-deleted users from find queries
 */
userSchema.pre(/^find/, function (next) {
  // Only filter if deletedAt hasn't been explicitly queried
  if (!this.getQuery().deletedAt) {
    this.where({ deletedAt: null });
  }
  next();
});

/**
 * Instance method: Compare candidate password with hashed password
 * @param {string} candidatePassword - Plain text password from login attempt
 * @returns {Promise<boolean>} - True if passwords match
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Instance method: Generate JWT token
 * @returns {string} - JWT token
 * Note: Requires JWT_SECRET in environment variables
 */
userSchema.methods.generateAuthToken = function () {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { id: this._id, email: this.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * Instance method: Soft delete user
 * @returns {Promise<User>} - Updated user document
 */
userSchema.methods.softDelete = function () {
  this.deletedAt = new Date();
  this.isActive = false;
  return this.save();
};

/**
 * Instance method: Get public profile (safe for API responses)
 * @returns {Object} - User data without sensitive fields
 */
userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
