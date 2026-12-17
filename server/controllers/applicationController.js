const Application = require('../models/Application');
const mongoose = require('mongoose');

/**
 * @desc    Get all applications for logged-in user
 * @route   GET /api/v1/applications
 * @access  Private
 */
const getApplications = async (req, res, next) => {
  try {
    const { status, search, sortBy = 'createdAt', order = 'desc' } = req.query;

    // Build query
    const query = { userId: req.user._id };

    // Filter by status if provided
    if (status && status !== 'all') {
      query.status = status;
    }

    // Search by company or role
    if (search) {
      query.$or = [
        { company: { $regex: search, $options: 'i' } },
        { role: { $regex: search, $options: 'i' } },
      ];
    }

    // Build sort object
    const sortOrder = order === 'asc' ? 1 : -1;
    const sortObj = { [sortBy]: sortOrder };

    // Execute query
    const applications = await Application.find(query).sort(sortObj);

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single application by ID
 * @route   GET /api/v1/applications/:id
 * @access  Private
 */
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    // Check if application exists
    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found',
      });
    }

    // Check if application belongs to logged-in user
    if (application.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this application',
      });
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new application
 * @route   POST /api/v1/applications
 * @access  Private
 */
const createApplication = async (req, res, next) => {
  try {
    // Add userId from authenticated user
    req.body.userId = req.user._id;

    const application = await Application.create(req.body);

    res.status(201).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update application by ID
 * @route   PUT /api/v1/applications/:id
 * @access  Private
 */
const updateApplication = async (req, res, next) => {
  try {
    let application = await Application.findById(req.params.id);

    // Check if application exists
    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found',
      });
    }

    // Check if application belongs to logged-in user
    if (application.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this application',
      });
    }

    // Prevent userId from being updated
    delete req.body.userId;

    // Update application
    application = await Application.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true, // Return updated document
        runValidators: true, // Run model validators
      }
    );

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete application by ID
 * @route   DELETE /api/v1/applications/:id
 * @access  Private
 */
const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    // Check if application exists
    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found',
      });
    }

    // Check if application belongs to logged-in user
    if (application.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this application',
      });
    }

    await Application.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {},
      message: 'Application deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get application statistics for logged-in user
 * @route   GET /api/v1/applications/stats
 * @access  Private
 */
const getStats = async (req, res, next) => {
  try {
    const stats = await Application.aggregate([
      // Match applications for this user
      {
        $match: { userId: new mongoose.Types.ObjectId(req.user._id) },
      },
      // Group by status and count
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Format stats into an object
    const formattedStats = {
      Wishlist: 0,
      Applied: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
      total: 0,
    };

    stats.forEach((stat) => {
      formattedStats[stat._id] = stat.count;
      formattedStats.total += stat.count;
    });

    res.status(200).json({
      success: true,
      data: formattedStats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get upcoming interviews (next 7 days)
 * @route   GET /api/v1/applications/upcoming
 * @access  Private
 */
const getUpcomingInterviews = async (req, res, next) => {
  try {
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const upcomingInterviews = await Application.find({
      userId: req.user._id,
      interviewDate: {
        $gte: now,
        $lte: sevenDaysFromNow,
      },
    }).sort({ interviewDate: 1 });

    res.status(200).json({
      success: true,
      count: upcomingInterviews.length,
      data: upcomingInterviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  getStats,
  getUpcomingInterviews,
};
