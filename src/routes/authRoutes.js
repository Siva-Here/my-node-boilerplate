const express = require('express');
const authController = require('../controllers/authController');
const { protect, authRateLimit } = require('../middlewares/auth');
const ValidationUtils = require('../utils/validation');

const router = express.Router();

/**
 * Professional Authentication Routes
 * Comprehensive auth endpoints with validation and rate limiting
 */

// Public routes (no authentication required)
router.post(
  '/register',
  authRateLimit(),
  ValidationUtils.validate(ValidationUtils.userValidation.register()),
  authController.register
);

router.post(
  '/login',
  authRateLimit(),
  ValidationUtils.validate(ValidationUtils.userValidation.login()),
  authController.login
);

router.post(
  '/forgot-password',
  authRateLimit(3, 60 * 60 * 1000), // 3 attempts per hour
  ValidationUtils.validate(ValidationUtils.userValidation.forgotPassword()),
  authController.forgotPassword
);

router.patch(
  '/reset-password/:token',
  authRateLimit(),
  ValidationUtils.validate(ValidationUtils.userValidation.resetPassword()),
  authController.resetPassword
);

router.patch(
  '/verify-email/:token',
  ValidationUtils.validate([
    ValidationUtils.commonRules.custom('token', (value) => {
      if (!value || value.length < 10) {
        throw new Error('Invalid verification token');
      }
      return true;
    }, 'Invalid verification token')
  ]),
  authController.verifyEmail
);

router.post(
  '/refresh-token',
  authRateLimit(),
  authController.refreshToken
);

// Protected routes (authentication required)
router.use(protect); // All routes after this middleware are protected

router.post('/logout', authController.logout);

router.get('/me', authController.getMe);

router.patch(
  '/update-me',
  ValidationUtils.validate(ValidationUtils.userValidation.updateProfile()),
  authController.updateMe
);

router.patch(
  '/update-password',
  ValidationUtils.validate(ValidationUtils.userValidation.changePassword()),
  authController.updatePassword
);

router.post(
  '/resend-verification',
  authRateLimit(3, 60 * 60 * 1000), // 3 attempts per hour
  authController.resendEmailVerification
);

router.delete('/delete-me', authController.deleteMe);

module.exports = router;