const User = require('../models/User');
const AppError = require('../utils/appError');
const ApiFeatures = require('../utils/apiFeatures');
const logger = require('../utils/logger');
const emailService = require('./emailService');

/**
 * Professional User Service
 * Handles all user-related business logic
 */
class UserService {
  /**
   * Get all users with advanced filtering, sorting, and pagination
   */
  async getAllUsers(queryString) {
    try {
      const features = new ApiFeatures(User.find(), queryString)
        .filter()
        .search()
        .sort()
        .limitFields()
        .paginate();

      const result = await features.executeWithCount();

      return {
        users: result.data,
        pagination: result.pagination,
      };
    } catch (error) {
      logger.error('Error fetching users', {
        error: error.message,
        query: queryString,
      });
      throw error;
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    try {
      const user = await User.findById(userId);
      
      if (!user) {
        throw AppError.notFound('User');
      }

      return user;
    } catch (error) {
      logger.error('Error fetching user by ID', {
        error: error.message,
        userId,
      });
      throw error;
    }
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email) {
    try {
      const user = await User.findOne({ email: email.toLowerCase() });
      
      if (!user) {
        throw AppError.notFound('User');
      }

      return user;
    } catch (error) {
      logger.error('Error fetching user by email', {
        error: error.message,
        email,
      });
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateUserProfile(userId, updateData) {
    try {
      // Remove sensitive fields that shouldn't be updated via this method
      const allowedFields = [
        'firstName',
        'lastName',
        'phone',
        'dateOfBirth',
        'address',
        'bio',
        'preferences',
        'avatar',
      ];

      const filteredData = {};
      Object.keys(updateData).forEach(key => {
        if (allowedFields.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      // Handle email update separately (requires verification)
      if (updateData.email) {
        return this.updateUserEmail(userId, updateData.email);
      }

      const user = await User.findByIdAndUpdate(
        userId,
        filteredData,
        {
          new: true,
          runValidators: true,
        }
      );

      if (!user) {
        throw AppError.notFound('User');
      }

      logger.info('User profile updated', {
        userId,
        updatedFields: Object.keys(filteredData),
      });

      return user;
    } catch (error) {
      logger.error('Error updating user profile', {
        error: error.message,
        userId,
        updateData: Object.keys(updateData),
      });
      throw error;
    }
  }

  /**
   * Update user email (requires verification)
   */
  async updateUserEmail(userId, newEmail) {
    try {
      // Check if email is already in use
      const existingUser = await User.findOne({ 
        email: newEmail.toLowerCase(),
        _id: { $ne: userId }
      });

      if (existingUser) {
        throw AppError.conflict('Email is already in use');
      }

      const user = await User.findById(userId);
      if (!user) {
        throw AppError.notFound('User');
      }

      // Generate email verification token
      const emailVerificationToken = require('crypto').randomBytes(32).toString('hex');

      // Update user with new email (unverified)
      user.newEmail = newEmail.toLowerCase();
      user.emailVerificationToken = emailVerificationToken;
      user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      await user.save();

      // Send verification email to new address
      await emailService.sendVerificationEmail(newEmail, emailVerificationToken);

      logger.info('Email update initiated', {
        userId,
        oldEmail: user.email,
        newEmail,
      });

      return {
        message: 'Verification email sent to new address',
        newEmail,
      };
    } catch (error) {
      logger.error('Error updating user email', {
        error: error.message,
        userId,
        newEmail,
      });
      throw error;
    }
  }

  /**
   * Verify new email address
   */
  async verifyNewEmail(token) {
    try {
      const user = await User.findOne({
        emailVerificationToken: token,
        emailVerificationExpires: { $gt: Date.now() },
      });

      if (!user) {
        throw AppError.badRequest('Invalid or expired verification token');
      }

      // Update email
      const oldEmail = user.email;
      user.email = user.newEmail;
      user.newEmail = undefined;
      user.emailVerificationToken = undefined;
      user.emailVerificationExpires = undefined;
      await user.save();

      logger.info('Email updated successfully', {
        userId: user._id,
        oldEmail,
        newEmail: user.email,
      });

      return user;
    } catch (error) {
      logger.error('Error verifying new email', {
        error: error.message,
        token,
      });
      throw error;
    }
  }

  /**
   * Update user role (admin only)
   */
  async updateUserRole(userId, newRole, adminUserId) {
    try {
      const validRoles = ['user', 'admin', 'moderator'];
      if (!validRoles.includes(newRole)) {
        throw AppError.badRequest('Invalid role');
      }

      const user = await User.findByIdAndUpdate(
        userId,
        { role: newRole },
        { new: true, runValidators: true }
      );

      if (!user) {
        throw AppError.notFound('User');
      }

      logger.info('User role updated', {
        userId,
        newRole,
        adminUserId,
      });

      return user;
    } catch (error) {
      logger.error('Error updating user role', {
        error: error.message,
        userId,
        newRole,
        adminUserId,
      });
      throw error;
    }
  }

  /**
   * Deactivate user account
   */
  async deactivateUser(userId, adminUserId = null) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { 
          isActive: false,
          deactivatedAt: new Date(),
          deactivatedBy: adminUserId,
        },
        { new: true }
      );

      if (!user) {
        throw AppError.notFound('User');
      }

      // Clear all refresh tokens to log out from all devices
      user.refreshTokens = [];
      await user.save();

      logger.info('User account deactivated', {
        userId,
        adminUserId,
      });

      return user;
    } catch (error) {
      logger.error('Error deactivating user', {
        error: error.message,
        userId,
        adminUserId,
      });
      throw error;
    }
  }

  /**
   * Reactivate user account
   */
  async reactivateUser(userId, adminUserId) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { 
          isActive: true,
          deactivatedAt: undefined,
          deactivatedBy: undefined,
        },
        { new: true }
      );

      if (!user) {
        throw AppError.notFound('User');
      }

      logger.info('User account reactivated', {
        userId,
        adminUserId,
      });

      return user;
    } catch (error) {
      logger.error('Error reactivating user', {
        error: error.message,
        userId,
        adminUserId,
      });
      throw error;
    }
  }

  /**
   * Delete user account (soft delete)
   */
  async deleteUser(userId, adminUserId = null) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { 
          isDeleted: true,
          deletedAt: new Date(),
          deletedBy: adminUserId,
          // Anonymize sensitive data
          email: `deleted_${userId}@deleted.com`,
          firstName: 'Deleted',
          lastName: 'User',
          phone: null,
          avatar: null,
        },
        { new: true }
      );

      if (!user) {
        throw AppError.notFound('User');
      }

      // Clear all refresh tokens
      user.refreshTokens = [];
      await user.save();

      logger.info('User account deleted', {
        userId,
        adminUserId,
      });

      return { message: 'User account deleted successfully' };
    } catch (error) {
      logger.error('Error deleting user', {
        error: error.message,
        userId,
        adminUserId,
      });
      throw error;
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats() {
    try {
      const stats = await User.aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            activeUsers: {
              $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
            },
            verifiedUsers: {
              $sum: { $cond: [{ $eq: ['$isEmailVerified', true] }, 1, 0] }
            },
            adminUsers: {
              $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] }
            },
          }
        },
        {
          $project: {
            _id: 0,
            totalUsers: 1,
            activeUsers: 1,
            verifiedUsers: 1,
            adminUsers: 1,
            inactiveUsers: { $subtract: ['$totalUsers', '$activeUsers'] },
            unverifiedUsers: { $subtract: ['$totalUsers', '$verifiedUsers'] },
          }
        }
      ]);

      // Get registration stats for the last 30 days
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const recentRegistrations = await User.countDocuments({
        createdAt: { $gte: thirtyDaysAgo }
      });

      // Get login stats for the last 30 days
      const recentLogins = await User.countDocuments({
        lastLogin: { $gte: thirtyDaysAgo }
      });

      return {
        ...stats[0],
        recentRegistrations,
        recentLogins,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('Error fetching user statistics', {
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Get user activity overview
   */
  async getUserActivity(userId, days = 30) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw AppError.notFound('User');
      }

      const daysAgo = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      // This would typically involve querying activity logs
      // For now, return basic user activity data
      const activity = {
        userId,
        lastLogin: user.lastLogin,
        lastLoginIP: user.lastLoginIP,
        accountCreated: user.createdAt,
        emailVerified: user.isEmailVerified,
        profileCompleteness: this.calculateProfileCompleteness(user),
        accountStatus: user.isActive ? 'active' : 'inactive',
      };

      return activity;
    } catch (error) {
      logger.error('Error fetching user activity', {
        error: error.message,
        userId,
      });
      throw error;
    }
  }

  /**
   * Search users
   */
  async searchUsers(searchTerm, options = {}) {
    try {
      const {
        limit = 10,
        page = 1,
        role = null,
        isActive = null,
      } = options;

      const searchRegex = new RegExp(searchTerm, 'i');
      const query = {
        $or: [
          { firstName: { $regex: searchRegex } },
          { lastName: { $regex: searchRegex } },
          { email: { $regex: searchRegex } },
        ],
      };

      if (role) query.role = role;
      if (isActive !== null) query.isActive = isActive;

      const users = await User.find(query)
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .sort({ createdAt: -1 });

      const total = await User.countDocuments(query);

      return {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error searching users', {
        error: error.message,
        searchTerm,
        options,
      });
      throw error;
    }
  }

  /**
   * Bulk update users
   */
  async bulkUpdateUsers(userIds, updateData, adminUserId) {
    try {
      const allowedFields = ['role', 'isActive'];
      const filteredData = {};
      
      Object.keys(updateData).forEach(key => {
        if (allowedFields.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      const result = await User.updateMany(
        { _id: { $in: userIds } },
        filteredData
      );

      logger.info('Bulk user update completed', {
        userIds,
        updateData: filteredData,
        adminUserId,
        modifiedCount: result.modifiedCount,
      });

      return {
        modifiedCount: result.modifiedCount,
        matchedCount: result.matchedCount,
      };
    } catch (error) {
      logger.error('Error in bulk user update', {
        error: error.message,
        userIds,
        updateData,
        adminUserId,
      });
      throw error;
    }
  }

  /**
   * Calculate profile completeness percentage
   */
  calculateProfileCompleteness(user) {
    const fields = [
      'firstName',
      'lastName',
      'email',
      'phone',
      'dateOfBirth',
      'address',
      'bio',
      'avatar',
    ];

    const completedFields = fields.filter(field => {
      const value = user[field];
      return value !== null && value !== undefined && value !== '';
    });

    return Math.round((completedFields.length / fields.length) * 100);
  }

  /**
   * Get users by role
   */
  async getUsersByRole(role, options = {}) {
    try {
      const { limit = 50, page = 1 } = options;

      const users = await User.find({ role })
        .limit(limit * 1)
        .skip((page - 1) * limit)
        .sort({ createdAt: -1 });

      const total = await User.countDocuments({ role });

      return {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      logger.error('Error fetching users by role', {
        error: error.message,
        role,
        options,
      });
      throw error;
    }
  }

  /**
   * Export users data
   */
  async exportUsers(filters = {}) {
    try {
      const query = { ...filters };
      
      // Remove sensitive data from export
      const users = await User.find(query)
        .select('-password -refreshTokens -emailVerificationToken -passwordResetToken')
        .sort({ createdAt: -1 });

      logger.info('Users data exported', {
        count: users.length,
        filters,
      });

      return users;
    } catch (error) {
      logger.error('Error exporting users', {
        error: error.message,
        filters,
      });
      throw error;
    }
  }
}

module.exports = new UserService();