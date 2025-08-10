const { body, param, query, validationResult } = require('express-validator');
const AppError = require('./appError');
const ApiResponse = require('./apiResponse');

/**
 * Professional Validation Utilities
 * Comprehensive validation rules and error handling
 */
class ValidationUtils {
  /**
   * Handle validation errors
   */
  static handleValidationErrors(req, res, next) {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map(error => ({
        field: error.path || error.param,
        message: error.msg,
        value: error.value,
        location: error.location,
      }));

      return ApiResponse.validationError(
        res,
        'Validation failed',
        formattedErrors
      );
    }
    
    next();
  }

  /**
   * Common validation rules
   */
  static commonRules = {
    // Email validation
    email: () => body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address'),

    // Password validation
    password: (field = 'password') => body(field)
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),

    // Name validation
    name: (field = 'name') => body(field)
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage(`${field} must be between 2 and 50 characters`)
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage(`${field} can only contain letters and spaces`),

    // Phone validation
    phone: (field = 'phone') => body(field)
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),

    // URL validation
    url: (field = 'url') => body(field)
      .optional()
      .isURL()
      .withMessage('Please provide a valid URL'),

    // MongoDB ObjectId validation
    mongoId: (field = 'id') => param(field)
      .isMongoId()
      .withMessage('Invalid ID format'),

    // Date validation
    date: (field = 'date') => body(field)
      .optional()
      .isISO8601()
      .toDate()
      .withMessage('Please provide a valid date'),

    // Pagination validation
    pagination: () => [
      query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
      query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    ],

    // Sort validation
    sort: (allowedFields = []) => query('sort')
      .optional()
      .custom((value) => {
        const sortFields = value.split(',');
        for (const field of sortFields) {
          const fieldName = field.replace(/^-/, '');
          if (!allowedFields.includes(fieldName)) {
            throw new Error(`Invalid sort field: ${fieldName}`);
          }
        }
        return true;
      }),

    // Search validation
    search: () => query('search')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Search term must be between 1 and 100 characters'),

    // File validation
    file: (field = 'file', options = {}) => {
      const {
        required = false,
        maxSize = 5 * 1024 * 1024, // 5MB
        allowedTypes = ['image/jpeg', 'image/png', 'image/gif']
      } = options;

      return body(field)
        .custom((value, { req }) => {
          const file = req.file || req.files?.[field];
          
          if (required && !file) {
            throw new Error('File is required');
          }
          
          if (file) {
            if (file.size > maxSize) {
              throw new Error(`File size must be less than ${maxSize / (1024 * 1024)}MB`);
            }
            
            if (!allowedTypes.includes(file.mimetype)) {
              throw new Error(`File type must be one of: ${allowedTypes.join(', ')}`);
            }
          }
          
          return true;
        });
    },

    // Array validation
    array: (field, options = {}) => {
      const { min = 0, max = 100, itemType = 'string' } = options;
      
      return body(field)
        .isArray({ min, max })
        .withMessage(`${field} must be an array with ${min}-${max} items`)
        .custom((array) => {
          if (itemType === 'mongoId') {
            return array.every(item => /^[0-9a-fA-F]{24}$/.test(item));
          }
          if (itemType === 'email') {
            return array.every(item => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item));
          }
          return true;
        })
        .withMessage(`All items in ${field} must be valid ${itemType}s`);
    },

    // Enum validation
    enum: (field, allowedValues) => body(field)
      .isIn(allowedValues)
      .withMessage(`${field} must be one of: ${allowedValues.join(', ')}`),

    // Custom validation
    custom: (field, validator, message) => body(field)
      .custom(validator)
      .withMessage(message),
  };

  /**
   * User validation rules
   */
  static userValidation = {
    register: () => [
      ValidationUtils.commonRules.name('firstName'),
      ValidationUtils.commonRules.name('lastName'),
      ValidationUtils.commonRules.email(),
      ValidationUtils.commonRules.password(),
      body('confirmPassword')
        .custom((value, { req }) => {
          if (value !== req.body.password) {
            throw new Error('Passwords do not match');
          }
          return true;
        }),
      body('terms')
        .equals('true')
        .withMessage('You must accept the terms and conditions'),
    ],

    login: () => [
      ValidationUtils.commonRules.email(),
      body('password')
        .notEmpty()
        .withMessage('Password is required'),
    ],

    updateProfile: () => [
      ValidationUtils.commonRules.name('firstName').optional(),
      ValidationUtils.commonRules.name('lastName').optional(),
      ValidationUtils.commonRules.phone().optional(),
      body('bio')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Bio must be less than 500 characters'),
    ],

    changePassword: () => [
      body('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),
      ValidationUtils.commonRules.password('newPassword'),
      body('confirmPassword')
        .custom((value, { req }) => {
          if (value !== req.body.newPassword) {
            throw new Error('Passwords do not match');
          }
          return true;
        }),
    ],

    forgotPassword: () => [
      ValidationUtils.commonRules.email(),
    ],

    resetPassword: () => [
      param('token')
        .notEmpty()
        .withMessage('Reset token is required'),
      ValidationUtils.commonRules.password(),
      body('confirmPassword')
        .custom((value, { req }) => {
          if (value !== req.body.password) {
            throw new Error('Passwords do not match');
          }
          return true;
        }),
    ],
  };

  /**
   * Generic CRUD validation
   */
  static crudValidation = {
    create: (rules) => rules,
    
    update: (rules) => rules.map(rule => rule.optional()),
    
    getById: () => [
      ValidationUtils.commonRules.mongoId(),
    ],
    
    getAll: (sortFields = []) => [
      ...ValidationUtils.commonRules.pagination(),
      ValidationUtils.commonRules.sort(sortFields),
      ValidationUtils.commonRules.search(),
    ],
    
    delete: () => [
      ValidationUtils.commonRules.mongoId(),
    ],
  };

  /**
   * Sanitization helpers
   */
  static sanitize = {
    trim: (field) => body(field).trim(),
    escape: (field) => body(field).escape(),
    normalizeEmail: (field) => body(field).normalizeEmail(),
    toBoolean: (field) => body(field).toBoolean(),
    toInt: (field) => body(field).toInt(),
    toFloat: (field) => body(field).toFloat(),
    toLowerCase: (field) => body(field).toLowerCase(),
    toUpperCase: (field) => body(field).toUpperCase(),
  };

  /**
   * Advanced validation patterns
   */
  static patterns = {
    strongPassword: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    phoneNumber: /^\+?[\d\s\-\(\)]+$/,
    alphanumeric: /^[a-zA-Z0-9]+$/,
    slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    hexColor: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
    ipAddress: /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
    creditCard: /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/,
    socialSecurity: /^\d{3}-?\d{2}-?\d{4}$/,
  };

  /**
   * Create validation middleware
   */
  static validate(rules) {
    return [
      ...rules,
      ValidationUtils.handleValidationErrors,
    ];
  }

  /**
   * Conditional validation
   */
  static conditionalValidation(condition, rules) {
    return (req, res, next) => {
      if (condition(req)) {
        return ValidationUtils.validate(rules)(req, res, next);
      }
      next();
    };
  }

  /**
   * File upload validation
   */
  static validateFileUpload(options = {}) {
    const {
      maxSize = 5 * 1024 * 1024, // 5MB
      allowedTypes = ['image/jpeg', 'image/png', 'image/gif'],
      required = false,
    } = options;

    return (req, res, next) => {
      const file = req.file;

      if (required && !file) {
        return next(AppError.badRequest('File is required'));
      }

      if (file) {
        if (file.size > maxSize) {
          return next(AppError.badRequest(
            `File size must be less than ${maxSize / (1024 * 1024)}MB`
          ));
        }

        if (!allowedTypes.includes(file.mimetype)) {
          return next(AppError.badRequest(
            `File type must be one of: ${allowedTypes.join(', ')}`
          ));
        }
      }

      next();
    };
  }
}

module.exports = ValidationUtils;