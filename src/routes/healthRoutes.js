const express = require('express');
const { catchAsync } = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');
const databaseConfig = require('../config/database');
const awsConfig = require('../config/aws');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * Professional Health Check Routes
 * Comprehensive system health monitoring
 */

/**
 * Basic health check
 */
router.get('/', catchAsync(async (req, res) => {
  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV,
    nodeVersion: process.version,
    pid: process.pid,
  };

  ApiResponse.healthCheck(res, healthData);
}));

/**
 * Detailed health check with dependencies
 */
router.get('/detailed', catchAsync(async (req, res) => {
  const startTime = Date.now();
  
  // Check database health
  const dbHealth = await databaseConfig.healthCheck();
  
  // Check AWS services health
  const awsHealth = await awsConfig.healthCheck();
  
  // Memory usage
  const memoryUsage = process.memoryUsage();
  
  // CPU usage (simplified)
  const cpuUsage = process.cpuUsage();
  
  const responseTime = Date.now() - startTime;
  
  const healthData = {
    status: dbHealth.status === 'healthy' ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    responseTime: `${responseTime}ms`,
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV,
    nodeVersion: process.version,
    pid: process.pid,
    services: {
      database: dbHealth,
      aws: awsHealth.aws,
    },
    system: {
      memory: {
        rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
        heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
        external: `${Math.round(memoryUsage.external / 1024 / 1024)}MB`,
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system,
      },
    },
  };

  // Log health check
  logger.info('Health check performed', {
    status: healthData.status,
    responseTime,
    services: Object.keys(healthData.services),
  });

  ApiResponse.healthCheck(res, healthData);
}));

/**
 * Readiness probe (for Kubernetes)
 */
router.get('/ready', catchAsync(async (req, res) => {
  // Check if all critical services are ready
  const dbHealth = await databaseConfig.healthCheck();
  
  if (dbHealth.status !== 'healthy') {
    return ApiResponse.serviceUnavailable(res, 'Service not ready - database unavailable');
  }

  ApiResponse.success(res, 'Service is ready', {
    status: 'ready',
    timestamp: new Date().toISOString(),
  });
}));

/**
 * Liveness probe (for Kubernetes)
 */
router.get('/live', catchAsync(async (req, res) => {
  // Simple liveness check
  ApiResponse.success(res, 'Service is alive', {
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
}));

/**
 * Database health check
 */
router.get('/database', catchAsync(async (req, res) => {
  const dbHealth = await databaseConfig.healthCheck();
  
  if (dbHealth.status === 'healthy') {
    ApiResponse.success(res, 'Database is healthy', dbHealth);
  } else {
    ApiResponse.serviceUnavailable(res, 'Database is unhealthy', dbHealth);
  }
}));

/**
 * Database statistics
 */
router.get('/database/stats', catchAsync(async (req, res) => {
  const stats = await databaseConfig.getStats();
  
  if (stats) {
    ApiResponse.success(res, 'Database statistics retrieved', stats);
  } else {
    ApiResponse.serviceUnavailable(res, 'Unable to retrieve database statistics');
  }
}));

/**
 * AWS services health check
 */
router.get('/aws', catchAsync(async (req, res) => {
  const awsHealth = await awsConfig.healthCheck();
  
  if (awsHealth.aws.status === 'healthy') {
    ApiResponse.success(res, 'AWS services are healthy', awsHealth);
  } else {
    ApiResponse.serviceUnavailable(res, 'AWS services are degraded', awsHealth);
  }
}));

/**
 * System metrics
 */
router.get('/metrics', catchAsync(async (req, res) => {
  const memoryUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();
  
  const metrics = {
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      rss: memoryUsage.rss,
      heapTotal: memoryUsage.heapTotal,
      heapUsed: memoryUsage.heapUsed,
      external: memoryUsage.external,
      heapUsedPercentage: Math.round((memoryUsage.heapUsed / memoryUsage.heapTotal) * 100),
    },
    cpu: {
      user: cpuUsage.user,
      system: cpuUsage.system,
    },
    process: {
      pid: process.pid,
      version: process.version,
      platform: process.platform,
      arch: process.arch,
    },
    environment: {
      nodeEnv: process.env.NODE_ENV,
      port: process.env.PORT,
    },
  };

  ApiResponse.success(res, 'System metrics retrieved', metrics);
}));

/**
 * Version information
 */
router.get('/version', catchAsync(async (req, res) => {
  const versionInfo = {
    version: process.env.npm_package_version || '1.0.0',
    apiVersion: process.env.API_VERSION || 'v1',
    nodeVersion: process.version,
    environment: process.env.NODE_ENV,
    buildDate: process.env.BUILD_DATE || new Date().toISOString(),
    gitCommit: process.env.GIT_COMMIT || 'unknown',
    gitBranch: process.env.GIT_BRANCH || 'unknown',
  };

  ApiResponse.success(res, 'Version information retrieved', versionInfo);
}));

module.exports = router;