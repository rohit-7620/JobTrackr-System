const { validationResult } = require('express-validator');

/**
 * Validation Middleware
 * Checks validation results from express-validator
 * Returns 400 with error messages if validation fails
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Format errors into a more readable structure
    const formattedErrors = errors.array().map((error) => ({
      field: error.path || error.param,
      message: error.msg,
    }));

    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      errors: formattedErrors,
    });
  }

  next();
};

module.exports = validate;
