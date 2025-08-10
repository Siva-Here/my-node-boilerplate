/**
 * Custom Application Error Class
 * Professional error handling with comprehensive error information
 */
class AppError extends Error {
  constructor(message, statusCode, errorCode = null, isOperational = true, context = {}) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = isOperational;
    this.errorCode = errorCode;
    this.context = context;
    this.timestamp = new Date().toISOString();

    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);
  }

  /**
   * Create a validation error
   */
  static validation(message, errors = [], context = {}) {
    const error = new AppError(message, 422, 'VALIDATION_ERROR', true, context);
    error.errors = errors;
    return error;
  }

  /**
   * Create a not found error
   */
  static notFound(resource = 'Resource', context = {}) {
    return new AppError(`${resource} not found`, 404, 'NOT_FOUND', true, context);
  }

  /**
   * Create an unauthorized error
   */
  static unauthorized(message = 'Unauthorized access', context = {}) {
    return new AppError(message, 401, 'UNAUTHORIZED', true, context);
  }

  /**
   * Create a forbidden error
   */
  static forbidden(message = 'Access forbidden', context = {}) {
    return new AppError(message, 403, 'FORBIDDEN', true, context);
  }

  /**
   * Create a conflict error
   */
  static conflict(message = 'Resource conflict', context = {}) {
    return new AppError(message, 409, 'CONFLICT', true, context);
  }

  /**
   * Create a bad request error
   */
  static badRequest(message = 'Bad request', context = {}) {
    return new AppError(message, 400, 'BAD_REQUEST', true, context);
  }

  /**
   * Create a rate limit error
   */
  static rateLimit(message = 'Too many requests', retryAfter = null, context = {}) {
    const error = new AppError(message, 429, 'RATE_LIMIT_EXCEEDED', true, context);
    if (retryAfter) error.retryAfter = retryAfter;
    return error;
  }

  /**
   * Create an internal server error
   */
  static internal(message = 'Internal server error', context = {}) {
    return new AppError(message, 500, 'INTERNAL_ERROR', false, context);
  }

  /**
   * Create a database error
   */
  static database(message = 'Database operation failed', context = {}) {
    return new AppError(message, 500, 'DATABASE_ERROR', false, context);
  }

  /**
   * Create an external service error
   */
  static externalService(service, message = 'External service error', context = {}) {
    return new AppError(
      `${service}: ${message}`,
      503,
      'EXTERNAL_SERVICE_ERROR',
      true,
      { service, ...context }
    );
  }

  /**
   * Create a file upload error
   */
  static fileUpload(message = 'File upload failed', context = {}) {
    return new AppError(message, 400, 'FILE_UPLOAD_ERROR', true, context);
  }

  /**
   * Create a payment error
   */
  static payment(message = 'Payment processing failed', context = {}) {
    return new AppError(message, 402, 'PAYMENT_ERROR', true, context);
  }

  /**
   * Create a maintenance mode error
   */
  static maintenance(message = 'Service temporarily unavailable', context = {}) {
    return new AppError(message, 503, 'MAINTENANCE_MODE', true, context);
  }

  /**
   * Convert error to JSON for logging
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      statusCode: this.statusCode,
      status: this.status,
      errorCode: this.errorCode,
      isOperational: this.isOperational,
      context: this.context,
      timestamp: this.timestamp,
      stack: this.stack,
    };
  }

  /**
   * Get user-friendly error message
   */
  getUserMessage() {
    // Return sanitized message for production
    if (process.env.NODE_ENV === 'production' && !this.isOperational) {
      return 'Something went wrong. Please try again later.';
    }
    return this.message;
  }

  /**
   * Check if error should be reported to monitoring service
   */
  shouldReport() {
    return !this.isOperational || this.statusCode >= 500;
  }
}

module.exports = AppError;