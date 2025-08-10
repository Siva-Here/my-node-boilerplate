/**
 * Routes Index
 * Centralized route aggregation and mounting
 */

const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const healthRoutes = require('./healthRoutes');

const router = express.Router();

/**
 * Mount all routes
 */
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/health', healthRoutes);

/**
 * API Root endpoint
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'MERN Backend Boilerplate API',
    version: process.env.API_VERSION || 'v1',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/auth',
      users: '/users',
      health: '/health',
    },
    documentation: 'https://github.com/your-repo/docs',
  });
});

module.exports = router;