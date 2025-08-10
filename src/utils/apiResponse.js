/**
 * Standardized API Response Utility
 * Professional response structure with comprehensive metadata
 */
class ApiResponse {
  constructor(statusCode, message, data = null, meta = null) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.meta = meta;
    this.timestamp = new Date().toISOString();
    this.version = process.env.API_VERSION || 'v1';
  }

  /**
   * Generic success response
   */
  static success(res, message = 'Success', data = null, statusCode = 200, meta = null) {
    const response = new ApiResponse(statusCode, message, data, meta);
    
    // Add request ID if available
    if (res.locals.requestId) {
      response.requestId = res.locals.requestId;
    }
    
    return res.status(statusCode).json(response);
  }

  /**
   * Generic error response
   */
  static error(res, message = 'Internal Server Error', statusCode = 500, errorCode = null, errors = null) {
    const response = new ApiResponse(statusCode, message);
    
    if (errorCode) response.errorCode = errorCode;
    if (errors) response.errors = errors;
    if (res.locals.requestId) response.requestId = res.locals.requestId;
    
    return res.status(statusCode).json(response);
  }

  /**
   * Resource created successfully
   */
  static created(res, message = 'Resource created successfully', data = null, location = null) {
    const meta = location ? { location } : null;
    
    if (location) {
      res.set('Location', location);
    }
    
    return this.success(res, message, data, 201, meta);
  }

  /**
   * Resource updated successfully
   */
  static updated(res, message = 'Resource updated successfully', data = null) {
    return this.success(res, message, data, 200);
  }

  /**
   * Resource deleted successfully
   */
  static deleted(res, message = 'Resource deleted successfully') {
    return this.success(res, message, null, 200);
  }

  /**
   * No content response
   */
  static noContent(res, message = 'No content') {
    return res.status(204).end();
  }

  /**
   * Bad request error
   */
  static badRequest(res, message = 'Bad request', errorCode = 'BAD_REQUEST', errors = null) {
    return this.error(res, message, 400, errorCode, errors);
  }

  /**
   * Unauthorized error
   */
  static unauthorized(res, message = 'Unauthorized', errorCode = 'UNAUTHORIZED') {
    res.set('WWW-Authenticate', 'Bearer');
    return this.error(res, message, 401, errorCode);
  }

  /**
   * Forbidden error
   */
  static forbidden(res, message = 'Forbidden', errorCode = 'FORBIDDEN') {
    return this.error(res, message, 403, errorCode);
  }

  /**
   * Not found error
   */
  static notFound(res, message = 'Resource not found', errorCode = 'NOT_FOUND') {
    return this.error(res, message, 404, errorCode);
  }

  /**
   * Method not allowed error
   */
  static methodNotAllowed(res, allowedMethods = [], message = 'Method not allowed') {
    if (allowedMethods.length > 0) {
      res.set('Allow', allowedMethods.join(', '));
    }
    return this.error(res, message, 405, 'METHOD_NOT_ALLOWED');
  }

  /**
   * Conflict error
   */
  static conflict(res, message = 'Conflict', errorCode = 'CONFLICT') {
    return this.error(res, message, 409, errorCode);
  }

  /**
   * Validation error
   */
  static validationError(res, message = 'Validation failed', errors = null) {
    return this.error(res, message, 422, 'VALIDATION_ERROR', errors);
  }

  /**
   * Too many requests error
   */
  static tooManyRequests(res, message = 'Too many requests', retryAfter = null) {
    if (retryAfter) {
      res.set('Retry-After', retryAfter);
    }
    
    const response = new ApiResponse(429, message);
    response.errorCode = 'RATE_LIMIT_EXCEEDED';
    if (retryAfter) response.retryAfter = retryAfter;
    if (res.locals.requestId) response.requestId = res.locals.requestId;
    
    return res.status(429).json(response);
  }

  /**
   * Internal server error
   */
  static internalError(res, message = 'Internal server error', errorCode = 'INTERNAL_ERROR') {
    return this.error(res, message, 500, errorCode);
  }

  /**
   * Service unavailable error
   */
  static serviceUnavailable(res, message = 'Service temporarily unavailable', retryAfter = null) {
    if (retryAfter) {
      res.set('Retry-After', retryAfter);
    }
    return this.error(res, message, 503, 'SERVICE_UNAVAILABLE');
  }

  /**
   * Paginated response
   */
  static paginated(res, data, pagination, message = 'Data retrieved successfully') {
    const meta = {
      pagination: {
        page: pagination.page,
        limit: pagination.limit,
        total: pagination.total,
        pages: Math.ceil(pagination.total / pagination.limit),
        hasNext: pagination.page < Math.ceil(pagination.total / pagination.limit),
        hasPrev: pagination.page > 1,
        nextPage: pagination.page < Math.ceil(pagination.total / pagination.limit) 
          ? pagination.page + 1 
          : null,
        prevPage: pagination.page > 1 ? pagination.page - 1 : null,
      },
    };

    // Add links for HATEOAS
    if (res.req) {
      const baseUrl = `${res.req.protocol}://${res.req.get('host')}${res.req.baseUrl}${res.req.path}`;
      const queryParams = new URLSearchParams(res.req.query);
      
      meta.links = {
        self: `${baseUrl}?${queryParams.toString()}`,
      };

      if (meta.pagination.hasNext) {
        queryParams.set('page', meta.pagination.nextPage);
        meta.links.next = `${baseUrl}?${queryParams.toString()}`;
      }

      if (meta.pagination.hasPrev) {
        queryParams.set('page', meta.pagination.prevPage);
        meta.links.prev = `${baseUrl}?${queryParams.toString()}`;
      }

      queryParams.set('page', 1);
      meta.links.first = `${baseUrl}?${queryParams.toString()}`;

      queryParams.set('page', meta.pagination.pages);
      meta.links.last = `${baseUrl}?${queryParams.toString()}`;
    }

    return this.success(res, message, data, 200, meta);
  }

  /**
   * Search results response
   */
  static searchResults(res, data, searchMeta, message = 'Search completed successfully') {
    const meta = {
      search: {
        query: searchMeta.query,
        total: searchMeta.total,
        took: searchMeta.took,
        filters: searchMeta.filters || {},
      },
    };

    if (searchMeta.suggestions) {
      meta.search.suggestions = searchMeta.suggestions;
    }

    return this.success(res, message, data, 200, meta);
  }

  /**
   * File upload response
   */
  static fileUploaded(res, fileData, message = 'File uploaded successfully') {
    const meta = {
      file: {
        originalName: fileData.originalName,
        filename: fileData.filename,
        size: fileData.size,
        mimetype: fileData.mimetype,
        url: fileData.url,
      },
    };

    return this.success(res, message, fileData, 201, meta);
  }

  /**
   * Bulk operation response
   */
  static bulkOperation(res, results, message = 'Bulk operation completed') {
    const meta = {
      bulk: {
        total: results.total,
        successful: results.successful,
        failed: results.failed,
        errors: results.errors || [],
      },
    };

    return this.success(res, message, results.data, 200, meta);
  }

  /**
   * Health check response
   */
  static healthCheck(res, healthData) {
    const statusCode = healthData.status === 'healthy' ? 200 : 503;
    const meta = {
      health: {
        status: healthData.status,
        timestamp: healthData.timestamp,
        uptime: healthData.uptime,
        version: healthData.version,
        environment: healthData.environment,
        services: healthData.services || {},
      },
    };

    return res.status(statusCode).json(new ApiResponse(
      statusCode,
      `Service is ${healthData.status}`,
      null,
      meta
    ));
  }
}

module.exports = ApiResponse;