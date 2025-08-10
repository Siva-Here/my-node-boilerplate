const User = require('../models/User');
const AppError = require('../utils/appError');
const ApiResponse = require('../utils/apiResponse');
const ApiFeatures = require('../utils/apiFeatures');
const { catchAsync } = require('../utils/catchAsync');
const logger = require('../utils/logger');

/**
 * Professional User Management Controller
 * Comprehensive user CRUD operations with advanced features
 */

/**
 * Get user profile (current user)
 */
const getProfile = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  
  if (!user) {
    return next(AppError.notFound('User not found'));
  }

  ApiResponse.success(res, 'Profile retrieved successfully', { user });
});

/**
 * Update user profile (current user)
 */
const updateProfile = catchAsync(async (req, res, next) => {
  // Filter allowed fields
  const allowedFields = [
    'firstName', 'lastName', 'phone', 'bio', 'dateOfBirth', 'gender',
    'address', 'socialMedia', 'avatar'
  ];
  
  const filteredBody = {};
  Object.keys(req.body).forEach(key => {
    if (allowedFields.includes(key)) {
      filteredBody[key] = req.body[key];
    }
  });

  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    filteredBody,
    {
      new: true,
      runValidators: true,
    }
  );

  logger.info('User profile updated', {
    userId: req.user._id,
    updatedFields: Object.keys(filteredBody),
    ip: req.ip,
  });

  ApiResponse.success(res, 'Profile updated successfully', { user: updatedUser });
});

/**
 * Get user preferences
 */
const getPreferences = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('preferences');
  
  ApiResponse.success(res, 'Preferences retrieved successfully', { 
    preferences: user.preferences 
  });
});

/**
 * Update user preferences
 */
const updatePreferences = catchAsync(async (req, res, next) => {
  const { preferences } = req.body;

  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    { preferences },
    {
      new: true,
      runValidators: true,
    }
  ).select('preferences');

  logger.info('User preferences updated', {
    userId: req.user._id,
    preferences,
    ip: req.ip,
  });

  ApiResponse.success(res, 'Preferences updated successfully', { 
    preferences: updatedUser.preferences 
  });
});

/**
 * Get all users (Admin only)
 */
const getAllUsers = catchAsync(async (req, res, next) => {
  const features = new ApiFeatures(User.find(), req.query)
    .filter()
    .search()
    .sort()
    .limitFields()
    .paginate();

  const { data: users, pagination } = await features.executeWithCount();

  logger.info('Users list retrieved', {
    adminId: req.user._id,
    count: users.length,
    page: pagination.page,
    ip: req.ip,
  });

  ApiResponse.paginated(res, users, pagination, 'Users retrieved successfully');
});

/**
 * Get single user (Admin only)
 */
const getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(AppError.notFound('User not found'));
  }

  logger.info('User details retrieved', {
    adminId: req.user._id,
    targetUserId: user._id,
    ip: req.ip,
  });

  ApiResponse.success(res, 'User retrieved successfully', { user });
});

/**
 * Update user (Admin only)
 */
const updateUser = catchAsync(async (req, res, next) => {
  // Filter allowed fields for admin updates
  const allowedFields = [
    'firstName', 'lastName', 'email', 'phone', 'role', 'active',
    'emailVerified', 'bio', 'dateOfBirth', 'gender', 'address',
    'socialMedia', 'avatar', 'subscription'
  ];
  
  const filteredBody = {};
  Object.keys(req.body).forEach(key => {
    if (allowedFields.includes(key)) {
      filteredBody[key] = req.body[key];
    }
  });

  const user = await User.findByIdAndUpdate(
    req.params.id,
    filteredBody,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    return next(AppError.notFound('User not found'));
  }

  logger.info('User updated by admin', {
    adminId: req.user._id,
    targetUserId: user._id,
    updatedFields: Object.keys(filteredBody),
    ip: req.ip,
  });

  ApiResponse.success(res, 'User updated successfully', { user });
});

/**
 * Delete user (Admin only)
 */
const deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(AppError.notFound('User not found'));
  }

  // Soft delete
  await user.softDelete();

  logger.info('User deleted by admin', {
    adminId: req.user._id,
    targetUserId: user._id,
    targetUserEmail: user.email,
    ip: req.ip,
  });

  ApiResponse.success(res, 'User deleted successfully');
});

/**
 * Bulk activate users (Admin only)
 */
const bulkActivateUsers = catchAsync(async (req, res, next) => {
  const { userIds } = req.body;

  const result = await User.updateMany(
    { _id: { $in: userIds } },
    { active: true }
  );

  logger.info('Bulk user activation', {
    adminId: req.user._id,
    userIds,
    modifiedCount: result.modifiedCount,
    ip: req.ip,
  });

  ApiResponse.success(res, `${result.modifiedCount} users activated successfully`, {
    modifiedCount: result.modifiedCount,
    userIds,
  });
});

/**
 * Bulk deactivate users (Admin only)
 */
const bulkDeactivateUsers = catchAsync(async (req, res, next) => {
  const { userIds } = req.body;

  const result = await User.updateMany(
    { _id: { $in: userIds } },
    { active: false }
  );

  logger.info('Bulk user deactivation', {
    adminId: req.user._id,
    userIds,
    modifiedCount: result.modifiedCount,
    ip: req.ip,
  });

  ApiResponse.success(res, `${result.modifiedCount} users deactivated successfully`, {
    modifiedCount: result.modifiedCount,
    userIds,
  });
});

/**
 * Bulk delete users (Admin only)
 */
const bulkDeleteUsers = catchAsync(async (req, res, next) => {
  const { userIds } = req.body;

  const result = await User.updateMany(
    { _id: { $in: userIds } },
    { deletedAt: new Date(), active: false }
  );

  logger.info('Bulk user deletion', {
    adminId: req.user._id,
    userIds,
    modifiedCount: result.modifiedCount,
    ip: req.ip,
  });

  ApiResponse.success(res, `${result.modifiedCount} users deleted successfully`, {
    modifiedCount: result.modifiedCount,
    userIds,
  });
});

/**
 * Get user statistics (Admin only)
 */
const getUserStats = catchAsync(async (req, res, next) => {
  const stats = await User.getStats();

  // Additional statistics
  const roleStats = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 },
      },
    },
  ]);

  const subscriptionStats = await User.aggregate([
    {
      $group: {
        _id: '$subscription.plan',
        count: { $sum: 1 },
      },
    },
  ]);

  const monthlyRegistrations = await User.aggregate([
    {
      $match: {
        createdAt: {
          $gte: new Date(new Date().getFullYear(), new Date().getMonth() - 11, 1),
        },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 },
    },
  ]);

  const combinedStats = {
    ...stats,
    roleDistribution: roleStats,
    subscriptionDistribution: subscriptionStats,
    monthlyRegistrations,
  };

  logger.info('User statistics retrieved', {
    adminId: req.user._id,
    ip: req.ip,
  });

  ApiResponse.success(res, 'User statistics retrieved successfully', combinedStats);
});

/**
 * Get user activity (Admin only)
 */
const getUserActivity = catchAsync(async (req, res, next) => {
  const { days = 30 } = req.query;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));

  const activity = await User.aggregate([
    {
      $match: {
        lastLogin: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$lastLogin',
          },
        },
        activeUsers: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  logger.info('User activity retrieved', {
    adminId: req.user._id,
    days: parseInt(days),
    ip: req.ip,
  });

  ApiResponse.success(res, 'User activity retrieved successfully', {
    period: `${days} days`,
    activity,
  });
});

/**
 * Get registration statistics (Admin only)
 */
const getRegistrationStats = catchAsync(async (req, res, next) => {
  const { period = 'month' } = req.query;
  
  let groupBy;
  let matchDate;

  switch (period) {
    case 'week':
      matchDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      groupBy = {
        $dateToString: {
          format: '%Y-%m-%d',
          date: '$createdAt',
        },
      };
      break;
    case 'year':
      matchDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
      groupBy = {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' },
      };
      break;
    default: // month
      matchDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      groupBy = {
        $dateToString: {
          format: '%Y-%m-%d',
          date: '$createdAt',
        },
      };
  }

  const registrations = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: matchDate },
      },
    },
    {
      $group: {
        _id: groupBy,
        count: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  logger.info('Registration statistics retrieved', {
    adminId: req.user._id,
    period,
    ip: req.ip,
  });

  ApiResponse.success(res, 'Registration statistics retrieved successfully', {
    period,
    registrations,
  });
});

module.exports = {
  getProfile,
  updateProfile,
  getPreferences,
  updatePreferences,
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
  bulkActivateUsers,
  bulkDeactivateUsers,
  bulkDeleteUsers,
  getUserStats,
  getUserActivity,
  getRegistrationStats,
};