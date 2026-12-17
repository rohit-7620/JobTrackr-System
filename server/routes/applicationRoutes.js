const express = require('express');
const { body, param, query } = require('express-validator');
const router = express.Router();

// Middleware
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

// Controller
const {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  getStats,
  getUpcomingInterviews,
} = require('../controllers/applicationController');

// Validation rules
const createValidation = [
  body('company')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),
  body('role')
    .trim()
    .notEmpty()
    .withMessage('Job role is required')
    .isLength({ max: 100 })
    .withMessage('Job role cannot exceed 100 characters'),
  body('jobLink')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Job link cannot exceed 500 characters')
    .isURL()
    .withMessage('Job link must be a valid URL'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Location cannot exceed 100 characters'),
  body('salary')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Salary cannot exceed 50 characters'),
  body('status')
    .optional()
    .isIn(['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'])
    .withMessage('Status must be one of: Wishlist, Applied, Interview, Offer, Rejected'),
  body('appliedDate')
    .optional()
    .isISO8601()
    .withMessage('Applied date must be a valid date'),
  body('interviewDate')
    .optional()
    .isISO8601()
    .withMessage('Interview date must be a valid date'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
];

const updateValidation = [
  param('id').isMongoId().withMessage('Invalid application ID'),
  body('company')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),
  body('role')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job role cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Job role cannot exceed 100 characters'),
  body('jobLink')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Job link cannot exceed 500 characters')
    .isURL()
    .withMessage('Job link must be a valid URL'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Location cannot exceed 100 characters'),
  body('salary')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Salary cannot exceed 50 characters'),
  body('status')
    .optional()
    .isIn(['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'])
    .withMessage('Status must be one of: Wishlist, Applied, Interview, Offer, Rejected'),
  body('appliedDate')
    .optional()
    .isISO8601()
    .withMessage('Applied date must be a valid date'),
  body('interviewDate')
    .optional()
    .isISO8601()
    .withMessage('Interview date must be a valid date'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
  body('userId')
    .not()
    .exists()
    .withMessage('Cannot modify userId'),
];

const idValidation = [
  param('id').isMongoId().withMessage('Invalid application ID'),
];

const queryValidation = [
  query('status')
    .optional()
    .isIn(['all', 'Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'])
    .withMessage('Invalid status value'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'updatedAt', 'company', 'role', 'appliedDate', 'interviewDate'])
    .withMessage('Invalid sortBy field'),
  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Order must be asc or desc'),
];

// Routes
// Note: Order matters! More specific routes (like /stats, /upcoming) must come before /:id

// GET /api/v1/applications/stats - Get application statistics
router.get('/stats', auth, getStats);

// GET /api/v1/applications/upcoming - Get upcoming interviews
router.get('/upcoming', auth, getUpcomingInterviews);

// GET /api/v1/applications - Get all applications (with optional filters)
router.get('/', auth, queryValidation, validate, getApplications);

// POST /api/v1/applications - Create new application
router.post('/', auth, createValidation, validate, createApplication);

// GET /api/v1/applications/:id - Get single application
router.get('/:id', auth, idValidation, validate, getApplicationById);

// PUT /api/v1/applications/:id - Update application
router.put('/:id', auth, updateValidation, validate, updateApplication);

// DELETE /api/v1/applications/:id - Delete application
router.delete('/:id', auth, idValidation, validate, deleteApplication);

module.exports = router;
