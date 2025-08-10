/**
 * MERN Stack Backend Boilerplate - Server Entry Point
 * Professional Node.js/Express server with comprehensive features
 * 
 * Features:
 * - Express.js with security middleware
 * - MongoDB with Mongoose ODM
 * - JWT Authentication & Authorization
 * - Rate limiting & CORS
 * - File upload with AWS S3
 * - Comprehensive logging
 * - Error handling & monitoring
 * - Health checks & metrics
 * - Professional folder structure
 */

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.log('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.log(err.name, err.message);
  process.exit(1);
});

// Core dependencies
const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');

// Configuration and utilities
const config = require('./config');
const logger = require('./utils/logger');
const databaseConfig = require('./config/database');
const awsConfig = require('./config/aws');
const AppError = require('./utils/appError');
const ApiResponse = require('./utils/apiResponse');

// Security middleware
const {
  corsOptions,
  rateLimits,
  helmetOptions,
  sanitizeData,
  requestId,
  securityHeaders,
  compressionOptions,
  mongoSanitizeOptions,
  hppOptions,
} = require('./middlewares/security');

// Error handling middleware
const {
  globalErrorHandler,
  notFoundHandler,
} = require('./middlewares/errorHandler');

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const healthRoutes = require('./routes/healthRoutes');

/**
 * Express Application Setup
 */
const app = express();

// Trust proxy (important for rate limiting and IP detection)
app.set('trust proxy', 1);

// Request ID middleware (must be first)
app.use(requestId);

// Security middleware
app.use(helmet(helmetOptions));
app.use(securityHeaders);
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Data sanitization middleware
app.use(mongoSanitize(mongoSanitizeOptions));
app.use(sanitizeData);
app.use(hpp(hppOptions));

// Compression middleware
app.use(compression(compressionOptions));

// HTTP request logging
if (config.isDevelopment() || config.features.morganLogging) {
  app.use(morgan('combined', { stream: logger.stream }));
}

// Rate limiting
app.use('/api/', rateLimits.general);
app.use('/api/v1/auth/', rateLimits.auth);

// API Routes
const API_VERSION = config.server.apiVersion;

// Health check routes (no rate limiting)
app.use('/health', healthRoutes);
app.use('/api/health', healthRoutes);

// API routes
app.use(`/api/${API_VERSION}/auth`, authRoutes);
app.use(`/api/${API_VERSION}/users`, userRoutes);

// Root endpoint
app.get('/', (req, res) => {
  ApiResponse.success(res, 'MERN Backend Boilerplate API', {
    version: API_VERSION,
    environment: config.server.env,
    timestamp: new Date().toISOString(),
    documentation: `${req.protocol}://${req.get('host')}/api/${API_VERSION}/docs`,
    health: `${req.protocol}://${req.get('host')}/health`,
  });
});

// API documentation endpoint
app.get(`/api/${API_VERSION}`, (req, res) => {
  ApiResponse.success(res, 'API Documentation', {
    version: API_VERSION,
    endpoints: {
      auth: `${req.protocol}://${req.get('host')}/api/${API_VERSION}/auth`,
      users: `${req.protocol}://${req.get('host')}/api/${API_VERSION}/users`,
      health: `${req.protocol}://${req.get('host')}/health`,
    },
    documentation: 'https://documenter.getpostman.com/view/your-collection-id',
  });
});

// Handle undefined routes
app.all('*', notFoundHandler);

// Global error handling middleware
app.use(globalErrorHandler);

/**
 * Server Startup
 */
const PORT = config.server.port;
const HOST = process.env.HOST || '0.0.0.0';

let server;

const startServer = async () => {
  try {
    // Connect to database
    logger.info('Connecting to database...');
    await databaseConfig.connect();
    
    // Create database indexes
    await databaseConfig.createIndexes();
    
    // Start server
    server = app.listen(PORT, HOST, () => {
      logger.info('Server started successfully', {
        port: PORT,
        host: HOST,
        environment: config.server.env,
        nodeVersion: process.version,
        pid: process.pid,
        memory: process.memoryUsage(),
      });
      
      // Log AWS configuration status
      if (awsConfig.isConfigured) {
        logger.info('AWS services configured successfully');
      } else {
        logger.warn('AWS services not configured - some features may be limited');
      }
      
      // Log important URLs
      logger.info('Important URLs', {
        api: `http://${HOST}:${PORT}/api/${API_VERSION}`,
        health: `http://${HOST}:${PORT}/health`,
        docs: `http://${HOST}:${PORT}/api/${API_VERSION}`,
      });
    });
    
    // Server timeout configuration
    server.timeout = parseInt(process.env.SERVER_TIMEOUT) || 30000; // 30 seconds
    server.keepAliveTimeout = parseInt(process.env.KEEP_ALIVE_TIMEOUT) || 5000; // 5 seconds
    server.headersTimeout = parseInt(process.env.HEADERS_TIMEOUT) || 60000; // 60 seconds
    
  } catch (error) {
    logger.error('Failed to start server', {
      error: error.message,
      stack: error.stack,
    });
    process.exit(1);
  }
};

/**
 * Graceful Shutdown
 */
const gracefulShutdown = async (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');
      
      try {
        // Close database connection
        await databaseConfig.disconnect();
        logger.info('Database connection closed');
        
        // Close other connections (Redis, etc.)
        // await redisClient.quit();
        
        logger.info('Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('Error during graceful shutdown', {
          error: error.message,
        });
        process.exit(1);
      }
    });
    
    // Force close after 10 seconds
    setTimeout(() => {
      logger.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
};

// Handle process signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  logger.error('UNHANDLED PROMISE REJECTION! 💥 Shutting down...', {
    error: err.message,
    stack: err.stack,
    promise: promise.toString(),
  });
  
  gracefulShutdown('unhandledRejection');
});

// Handle memory warnings
process.on('warning', (warning) => {
  logger.warn('Process Warning', {
    name: warning.name,
    message: warning.message,
    stack: warning.stack,
  });
});

// Start the server
startServer();

// Export app for testing
module.exports = app;