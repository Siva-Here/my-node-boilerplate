const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const { rateLimit: rateLimitConfig, cors: corsConfig } = require('../config');
const logger = require('../utils/logger');

/**
 * Professional Security Middleware
 * Comprehensive security configurations and middleware
 */

/**
 * CORS Options
 */
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = corsConfig.origin.split(',').map(o => o.trim());
    
    if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: corsConfig.credentials,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'X-Request-ID',
    'X-API-Key',
  ],
  exposedHeaders: ['X-Request-ID', 'X-Total-Count'],
  maxAge: 86400, // 24 hours
};

/**
 * Rate Limiting Configurations
 */
const rateLimits = {
  // General API rate limiting
  general: rateLimit({
    windowMs: rateLimitConfig.windowMs,
    max: rateLimitConfig.maxRequests,
    message: {
      error: 'Too many requests from this IP, please try again later',
      retryAfter: Math.ceil(rateLimitConfig.windowMs / 1000),
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
      // Skip rate limiting for health checks
      return req.path.startsWith('/health');
    },
    keyGenerator: (req) => {
      // Use IP address and user ID if available
      return req.user ? `${req.ip}-${req.user.id}` : req.ip;
    },
    onLimitReached: (req, res, options) => {
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        userId: req.user?.id,
      });
    },
  }),

  // Strict rate limiting for authentication endpoints
  auth: rateLimit({
    windowMs: rateLimitConfig.auth.windowMs,
    max: rateLimitConfig.auth.maxRequests,
    message: {
      error: 'Too many authentication attempts, please try again later',
      retryAfter: Math.ceil(rateLimitConfig.auth.windowMs / 1000),
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    onLimitReached: (req, res, options) => {
      logger.warn('Auth rate limit exceeded', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        body: req.body?.email ? { email: req.body.email } : {},
      });
    },
  }),

  // File upload rate limiting
  upload: rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 uploads per window
    message: {
      error: 'Too many file uploads, please try again later',
      retryAfter: 900,
    },
    standardHeaders: true,
    legacyHeaders: false,
  }),
};

/**
 * Helmet Security Options
 */
const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https:'],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  noSniff: true,
  frameguard: { action: 'deny' },
  xssFilter: true,
  referrerPolicy: { policy: 'same-origin' },
};

/**
 * Request ID Middleware
 */
const requestId = (req, res, next) => {
  const requestId = req.headers['x-request-id'] || uuidv4();
  req.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
};

/**
 * Security Headers Middleware
 */
const securityHeaders = (req, res, next) => {
  // Remove server information
  res.removeHeader('X-Powered-By');
  
  // Add custom security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  // Add API version header
  res.setHeader('X-API-Version', process.env.API_VERSION || 'v1');
  
  next();
};

/**
 * Data Sanitization Middleware
 */
const sanitizeData = (req, res, next) => {
  // Remove any potential NoSQL injection attempts
  const sanitizeObject = (obj) => {
    if (obj && typeof obj === 'object') {
      for (const key in obj) {
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          sanitizeObject(obj[key]);
        } else if (typeof obj[key] === 'string') {
          // Remove potential script tags and dangerous characters
          obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        }
      }
    }
  };

  if (req.body) sanitizeObject(req.body);
  if (req.query) sanitizeObject(req.query);
  if (req.params) sanitizeObject(req.params);

  next();
};

/**
 * Compression Options
 */
const compressionOptions = {
  level: 6, // Compression level (1-9)
  threshold: 1024, // Only compress responses larger than 1KB
  filter: (req, res) => {
    // Don't compress if the request includes a 'x-no-compression' header
    if (req.headers['x-no-compression']) {
      return false;
    }
    
    // Use compression for all other requests
    return true;
  },
};

/**
 * MongoDB Sanitization Options
 */
const mongoSanitizeOptions = {
  replaceWith: '_',
  onSanitize: ({ req, key }) => {
    logger.warn('MongoDB injection attempt detected', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      key,
      requestId: req.requestId,
    });
  },
};

/**
 * HPP (HTTP Parameter Pollution) Options
 */
const hppOptions = {
  whitelist: [
    'sort',
    'fields',
    'page',
    'limit',
    'tags',
    'categories',
  ],
};

/**
 * IP Whitelist Middleware
 */
const ipWhitelist = (allowedIPs = []) => {
  return (req, res, next) => {
    if (allowedIPs.length === 0) {
      return next();
    }

    const clientIP = req.ip || req.connection.remoteAddress;
    
    if (!allowedIPs.includes(clientIP)) {
      logger.warn('IP not in whitelist', {
        ip: clientIP,
        userAgent: req.get('User-Agent'),
        path: req.path,
      });
      
      return res.status(403).json({
        error: 'Access denied',
        message: 'Your IP address is not authorized to access this resource',
      });
    }

    next();
  };
};

/**
 * API Key Validation Middleware
 */
const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  const validApiKeys = process.env.VALID_API_KEYS?.split(',') || [];

  if (validApiKeys.length === 0) {
    return next(); // Skip validation if no API keys configured
  }

  if (!apiKey || !validApiKeys.includes(apiKey)) {
    logger.warn('Invalid API key attempt', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path,
      providedKey: apiKey ? 'provided' : 'missing',
    });

    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Valid API key required',
    });
  }

  next();
};

/**
 * Request Size Limiter
 */
const requestSizeLimiter = (maxSize = '10mb') => {
  return (req, res, next) => {
    const contentLength = parseInt(req.headers['content-length'] || '0');
    const maxSizeBytes = typeof maxSize === 'string' 
      ? parseInt(maxSize) * 1024 * 1024 
      : maxSize;

    if (contentLength > maxSizeBytes) {
      logger.warn('Request size exceeded', {
        ip: req.ip,
        contentLength,
        maxSize: maxSizeBytes,
        path: req.path,
      });

      return res.status(413).json({
        error: 'Payload too large',
        message: `Request size exceeds maximum allowed size of ${maxSize}`,
      });
    }

    next();
  };
};

/**
 * Maintenance Mode Middleware
 */
const maintenanceMode = (req, res, next) => {
  if (process.env.MAINTENANCE_MODE === 'true') {
    // Allow health checks during maintenance
    if (req.path.startsWith('/health')) {
      return next();
    }

    return res.status(503).json({
      error: 'Service Unavailable',
      message: 'The service is currently under maintenance. Please try again later.',
      retryAfter: 3600, // 1 hour
    });
  }

  next();
};

module.exports = {
  corsOptions,
  rateLimits,
  helmetOptions,
  requestId,
  securityHeaders,
  sanitizeData,
  compressionOptions,
  mongoSanitizeOptions,
  hppOptions,
  ipWhitelist,
  validateApiKey,
  requestSizeLimiter,
  maintenanceMode,
};