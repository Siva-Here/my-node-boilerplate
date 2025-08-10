const AppError = require('../utils/appError');
const ApiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');

/**
 * Professional Global Error Handler
 * Comprehensive error handling with logging, monitoring, and user-friendly responses
 */

/**
 * Handle MongoDB Cast Errors (Invalid ObjectId)
 */
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return AppError.badRequest(message, { field: err.path, value: err.value });
};

/**
 * Handle MongoDB Duplicate Key Errors
 */
const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  const message = `${field} '${value}' already exists`;
  
  return AppError.conflict(message, { field, value });
};

/**
 * Handle MongoDB Validation Errors
 */
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map(el => ({
    field: el.path,
    message: el.message,
    value: el.value,
    kind: el.kind,
  }));

  return AppError.validation('Invalid input data', errors);
};

/**
 * Handle JWT Errors
 */
const handleJWTError = () => {
  return AppError.unauthorized('Invalid token. Please log in again');
};

const handleJWTExpiredError = () => {
  return AppError.unauthorized('Your token has expired. Please log in again');
};

/**
 * Handle Multer Errors (File Upload)
 */
const handleMulterError = (err) => {
  let message = 'File upload error';
  
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      message = 'File too large';
      break;
    case 'LIMIT_FILE_COUNT':
      message = 'Too many files';
      break;
    case 'LIMIT_UNEXPECTED_FILE':
      message = 'Unexpected file field';
      break;
    case 'LIMIT_PART_COUNT':
      message = 'Too many parts';
      break;
    case 'LIMIT_FIELD_KEY':
      message = 'Field name too long';
      break;
    case 'LIMIT_FIELD_VALUE':
      message = 'Field value too long';
      break;
    case 'LIMIT_FIELD_COUNT':
      message = 'Too many fields';
      break;
    default:
      message = err.message || 'File upload error';
  }
  
  return AppError.badRequest(message, { code: err.code });
};

/**
 * Send error response for development
 */
const sendErrorDev = (err, req, res) => {
  // Log full error details in development
  logger.error('Development Error', {
    error: err.message,
    stack: err.stack,
    requestId: req.requestId,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
  });

  // Send detailed error response
  return res.status(err.statusCode || 500).json({
    success: false,
    error: {
      status: err.status,
      statusCode: err.statusCode,
      message: err.message,
      errorCode: err.errorCode,
      stack: err.stack,
      context: err.context,
      errors: err.errors,
      timestamp: err.timestamp,
      requestId: req.requestId,
    },
  });
};

/**
 * Send error response for production
 */
const sendErrorProd = (err, req, res) => {
  // Log error for monitoring
  if (err.shouldReport && err.shouldReport()) {
    logger.error('Production Error', {
      error: err.message,
      statusCode: err.statusCode,
      errorCode: err.errorCode,
      requestId: req.requestId,
      url: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userId: req.user?.id,
      context: err.context,
    });
  }

  // Operational, trusted error: send message to client
  if (err.isOperational) {
    const response = {
      success: false,
      statusCode: err.statusCode,
      message: err.getUserMessage(),
      errorCode: err.errorCode,
      timestamp: new Date().toISOString(),
      requestId: req.requestId,
    };

    // Add validation errors if present
    if (err.errors) {
      response.errors = err.errors;
    }

    // Add retry information for rate limiting
    if (err.retryAfter) {
      response.retryAfter = err.retryAfter;
      res.set('Retry-After', err.retryAfter);
    }

    return res.status(err.statusCode).json(response);
  }

  // Programming or unknown error: don't leak error details
  logger.error('Unknown Error', {
    error: err.message,
    stack: err.stack,
    requestId: req.requestId,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id,
  });

  return ApiResponse.internalError(res, 'Something went wrong. Please try again later.');
};

/**
 * Global Error Handler Middleware
 */
const globalErrorHandler = (err, req, res, next) => {
  // Set default values
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Create a copy of the error
  let error = { ...err };
  error.message = err.message;
  error.name = err.name;
  error.stack = err.stack;

  // Handle specific error types
  if (error.name === 'CastError') {
    error = handleCastErrorDB(error);
  }
  
  if (error.code === 11000) {
    error = handleDuplicateFieldsDB(error);
  }
  
  if (error.name === 'ValidationError') {
    error = handleValidationErrorDB(error);
  }
  
  if (error.name === 'JsonWebTokenError') {
    error = handleJWTError();
  }
  
  if (error.name === 'TokenExpiredError') {
    error = handleJWTExpiredError();
  }
  
  if (error.name === 'MulterError') {
    error = handleMulterError(error);
  }

  // Handle MongoDB connection errors
  if (error.name === 'MongoNetworkError' || error.name === 'MongoTimeoutError') {
    error = AppError.internal('Database connection error. Please try again later.');
  }

  // Handle rate limiting errors
  if (error.statusCode === 429) {
    const retryAfter = error.retryAfter || Math.ceil(error.msBeforeNext / 1000) || 60;
    res.set('Retry-After', retryAfter);
  }

  // Send appropriate error response
  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(error, req, res);
  } else {
    sendErrorProd(error, req, res);
  }
};

/**
 * Handle 404 errors for undefined routes
 */
const notFoundHandler = (req, res, next) => {
  const error = AppError.notFound(`Route ${req.originalUrl} not found on this server`, {
    method: req.method,
    url: req.originalUrl,
  });
  
  next(error);
};

/**
 * Async error wrapper for route handlers
 */
const asyncErrorHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Handle unhandled promise rejections
 */
process.on('unhandledRejection', (err, promise) => {
  logger.error('Unhandled Promise Rejection', {
    error: err.message,
    stack: err.stack,
    promise: promise.toString(),
  });
  
  // Close server gracefully
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
});

/**
 * Handle uncaught exceptions
 */
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', {
    error: err.message,
    stack: err.stack,
  });
  
  // Close server gracefully
  process.exit(1);
});

module.exports = {
  globalErrorHandler,
  notFoundHandler,
  asyncErrorHandler,
};