const express = require('express');
const userController = require('../controllers/userController');
const { protect, restrictTo } = require('../middlewares/auth');
const ValidationUtils = require('../utils/validation');

const router = express.Router();

/**
 * Professional User Management Routes
 * CRUD operations with proper authorization and validation
 */

// All routes are protected
router.use(protect);

// User profile routes
router.get('/profile', userController.getProfile);
router.patch(
  '/profile',
  ValidationUtils.validate(ValidationUtils.userValidation.updateProfile()),
  userController.updateProfile
);

// User preferences
router.get('/preferences', userController.getPreferences);
router.patch(
  '/preferences',
  ValidationUtils.validate([
    ValidationUtils.commonRules.enum('language', ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko']).optional(),
    ValidationUtils.commonRules.enum('timezone', ['UTC', 'EST', 'PST', 'GMT']).optional(),
    ValidationUtils.commonRules.enum('theme', ['light', 'dark', 'auto']).optional(),
  ]),
  userController.updatePreferences
);

// Admin only routes
router.use(restrictTo('admin'));

// User management (admin only)
router.get(
  '/',
  ValidationUtils.validate(ValidationUtils.crudValidation.getAll(['firstName', 'lastName', 'email', 'createdAt', 'lastLogin'])),
  userController.getAllUsers
);

router.get(
  '/:id',
  ValidationUtils.validate(ValidationUtils.crudValidation.getById()),
  userController.getUser
);

router.patch(
  '/:id',
  ValidationUtils.validate([
    ValidationUtils.commonRules.mongoId(),
    ...ValidationUtils.userValidation.updateProfile(),
    ValidationUtils.commonRules.enum('role', ['user', 'admin', 'moderator', 'premium']).optional(),
  ]),
  userController.updateUser
);

router.delete(
  '/:id',
  ValidationUtils.validate(ValidationUtils.crudValidation.delete()),
  userController.deleteUser
);

// Bulk operations (admin only)
router.patch(
  '/bulk/activate',
  ValidationUtils.validate([
    ValidationUtils.commonRules.array('userIds', { itemType: 'mongoId', min: 1, max: 100 }),
  ]),
  userController.bulkActivateUsers
);

router.patch(
  '/bulk/deactivate',
  ValidationUtils.validate([
    ValidationUtils.commonRules.array('userIds', { itemType: 'mongoId', min: 1, max: 100 }),
  ]),
  userController.bulkDeactivateUsers
);

router.delete(
  '/bulk/delete',
  ValidationUtils.validate([
    ValidationUtils.commonRules.array('userIds', { itemType: 'mongoId', min: 1, max: 100 }),
  ]),
  userController.bulkDeleteUsers
);

// User statistics (admin only)
router.get('/stats/overview', userController.getUserStats);
router.get('/stats/activity', userController.getUserActivity);
router.get('/stats/registrations', userController.getRegistrationStats);

module.exports = router;