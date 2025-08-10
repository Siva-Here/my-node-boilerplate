/**
 * Async Error Wrapper
 * Wraps async functions to catch errors and pass them to the global error handler
 * Professional implementation with request context preservation
 */
const logger = require('./logger');

const catchAsync = (fn) => {
  return (req, res, next) => {
    // Execute the async function and catch any errors
    Promise.resolve(fn(req, res, next)).catch((error) => {
      // Add request context to error for better debugging
      if (error && typeof error === 'object') {
        error.requestContext = {
          method: req.method,
          url: req.originalUrl,
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          requestId: req.requestId,
          userId: req.user?.id,
          timestamp: new Date().toISOString(),
        };
      }

      // Log the error with context
      logger.logError(error, {
        function: fn.name || 'anonymous',
        requestId: req.requestId,
        userId: req.user?.id,
        method: req.method,
        url: req.originalUrl,
      });

      // Pass error to global error handler
      next(error);
    });
  };
};

/**
 * Async wrapper for non-Express functions
 */
const catchAsyncGeneric = (fn) => {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      logger.logError(error, {
        function: fn.name || 'anonymous',
        args: args.length,
      });
      throw error;
    }
  };
};

/**
 * Wrapper for database operations with performance logging
 */
const catchAsyncDB = (fn, operation = 'database') => {
  return async (...args) => {
    const startTime = Date.now();
    try {
      const result = await fn(...args);
      const executionTime = Date.now() - startTime;
      
      logger.logPerformance(operation, executionTime, {
        function: fn.name || 'anonymous',
        success: true,
      });
      
      return result;
    } catch (error) {
      const executionTime = Date.now() - startTime;
      
      logger.logError(error, {
        function: fn.name || 'anonymous',
        operation,
        executionTime,
      });
      
      throw error;
    }
  };
};

/**
 * Wrapper for external API calls with retry logic
 */
const catchAsyncAPI = (fn, serviceName = 'external-api', maxRetries = 3) => {
  return async (...args) => {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      const startTime = Date.now();
      
      try {
        const result = await fn(...args);
        const executionTime = Date.now() - startTime;
        
        logger.logPerformance(`${serviceName}-call`, executionTime, {
          function: fn.name || 'anonymous',
          attempt,
          success: true,
        });
        
        return result;
      } catch (error) {
        const executionTime = Date.now() - startTime;
        lastError = error;
        
        logger.logError(error, {
          function: fn.name || 'anonymous',
          service: serviceName,
          attempt,
          maxRetries,
          executionTime,
        });
        
        // Don't retry on client errors (4xx)
        if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
          break;
        }
        
        // Wait before retry (exponential backoff)
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s...
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError;
  };
};

module.exports = {
  catchAsync,
  catchAsyncGeneric,
  catchAsyncDB,
  catchAsyncAPI,
};