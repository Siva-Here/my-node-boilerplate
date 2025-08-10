const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { jwt: jwtConfig, security } = require('../config');
const User = require('../models/User');
const AppError = require('../utils/appError');
const logger = require('../utils/logger');
const emailService = require('./emailService');

/**
 * Professional Authentication Service
 * Handles all authentication-related business logic
 */
class AuthService {
  /**
   * Register a new user
   */
  async register(userData) {
    const { email, password, firstName, lastName, role = 'user' } = userData;

    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        throw AppError.conflict('User with this email already exists');
      }

      // Validate password strength
      this.validatePasswordStrength(password);

      // Hash password
      const hashedPassword = await this.hashPassword(password);

      // Generate email verification token
      const emailVerificationToken = this.generateEmailVerificationToken();

      // Create user
      const user = await User.create({
        email: email.toLowerCase(),
        password: hashedPassword,
        firstName,
        lastName,
        role,
        emailVerificationToken,
        emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      });

      // Send verification email
      await emailService.sendVerificationEmail(user.email, emailVerificationToken);

      logger.logAuth('register', user.id, true, {
        email: user.email,
        role: user.role,
      });

      // Return user without sensitive data
      return this.sanitizeUser(user);
    } catch (error) {
      logger.logAuth('register', null, false, {
        email,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Login user
   */
  async login(email, password, ipAddress, userAgent) {
    try {
      // Find user and include password for comparison
      const user = await User.findOne({ email: email.toLowerCase() })
        .select('+password +loginAttempts +lockUntil');

      if (!user) {
        throw AppError.unauthorized('Invalid email or password');
      }

      // Check if account is locked
      if (user.isLocked) {
        throw AppError.unauthorized('Account is temporarily locked due to too many failed login attempts');
      }

      // Verify password
      const isPasswordValid = await this.comparePassword(password, user.password);
      if (!isPasswordValid) {
        // Increment failed login attempts
        await this.handleFailedLogin(user);
        throw AppError.unauthorized('Invalid email or password');
      }

      // Check if email is verified
      if (!user.isEmailVerified) {
        throw AppError.unauthorized('Please verify your email before logging in');
      }

      // Check if user is active
      if (!user.isActive) {
        throw AppError.forbidden('Account has been deactivated');
      }

      // Reset login attempts on successful login
      await this.handleSuccessfulLogin(user, ipAddress, userAgent);

      // Generate tokens
      const tokens = await this.generateTokens(user);

      logger.logAuth('login', user.id, true, {
        email: user.email,
        ipAddress,
        userAgent,
      });

      return {
        user: this.sanitizeUser(user),
        tokens,
      };
    } catch (error) {
      logger.logAuth('login', null, false, {
        email,
        ipAddress,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken) {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, jwtConfig.refreshSecret);

      // Find user
      const user = await User.findById(decoded.id);
      if (!user || !user.isActive) {
        throw AppError.unauthorized('Invalid refresh token');
      }

      // Check if refresh token is in user's valid tokens
      if (!user.refreshTokens.includes(refreshToken)) {
        throw AppError.unauthorized('Invalid refresh token');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(user);

      // Remove old refresh token and add new one
      user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
      user.refreshTokens.push(tokens.refreshToken);
      await user.save();

      logger.logAuth('refresh_token', user.id, true);

      return {
        user: this.sanitizeUser(user),
        tokens,
      };
    } catch (error) {
      logger.logAuth('refresh_token', null, false, {
        error: error.message,
      });
      throw AppError.unauthorized('Invalid refresh token');
    }
  }

  /**
   * Logout user
   */
  async logout(userId, refreshToken) {
    try {
      const user = await User.findById(userId);
      if (user && refreshToken) {
        // Remove refresh token
        user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
        await user.save();
      }

      logger.logAuth('logout', userId, true);
      return true;
    } catch (error) {
      logger.logAuth('logout', userId, false, {
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Logout from all devices
   */
  async logoutAll(userId) {
    try {
      const user = await User.findById(userId);
      if (user) {
        user.refreshTokens = [];
        await user.save();
      }

      logger.logAuth('logout_all', userId, true);
      return true;
    } catch (error) {
      logger.logAuth('logout_all', userId, false, {
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(token) {
    try {
      const user = await User.findOne({
        emailVerificationToken: token,
        emailVerificationExpires: { $gt: Date.now() },
      });

      if (!user) {
        throw AppError.badRequest('Invalid or expired verification token');
      }

      user.isEmailVerified = true;
      user.emailVerificationToken = undefined;
      user.emailVerificationExpires = undefined;
      await user.save();

      logger.logAuth('verify_email', user.id, true);

      return this.sanitizeUser(user);
    } catch (error) {
      logger.logAuth('verify_email', null, false, {
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email) {
    try {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        // Don't reveal if email exists
        return { message: 'If the email exists, a reset link has been sent' };
      }

      // Generate reset token
      const resetToken = this.generatePasswordResetToken();
      const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

      user.passwordResetToken = resetTokenHash;
      user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      await user.save();

      // Send reset email
      await emailService.sendPasswordResetEmail(user.email, resetToken);

      logger.logAuth('password_reset_request', user.id, true);

      return { message: 'Password reset link sent to email' };
    } catch (error) {
      logger.logAuth('password_reset_request', null, false, {
        email,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Reset password
   */
  async resetPassword(token, newPassword) {
    try {
      // Hash the token to compare with stored hash
      const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

      const user = await User.findOne({
        passwordResetToken: resetTokenHash,
        passwordResetExpires: { $gt: Date.now() },
      });

      if (!user) {
        throw AppError.badRequest('Invalid or expired reset token');
      }

      // Validate new password
      this.validatePasswordStrength(newPassword);

      // Hash new password
      const hashedPassword = await this.hashPassword(newPassword);

      // Update user
      user.password = hashedPassword;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      user.passwordChangedAt = new Date();
      user.refreshTokens = []; // Logout from all devices
      await user.save();

      logger.logAuth('password_reset', user.id, true);

      return { message: 'Password reset successful' };
    } catch (error) {
      logger.logAuth('password_reset', null, false, {
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Change password (authenticated user)
   */
  async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await User.findById(userId).select('+password');
      if (!user) {
        throw AppError.notFound('User');
      }

      // Verify current password
      const isCurrentPasswordValid = await this.comparePassword(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        throw AppError.unauthorized('Current password is incorrect');
      }

      // Validate new password
      this.validatePasswordStrength(newPassword);

      // Hash new password
      const hashedPassword = await this.hashPassword(newPassword);

      // Update user
      user.password = hashedPassword;
      user.passwordChangedAt = new Date();
      await user.save();

      logger.logAuth('password_change', userId, true);

      return { message: 'Password changed successfully' };
    } catch (error) {
      logger.logAuth('password_change', userId, false, {
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Generate JWT tokens
   */
  async generateTokens(user) {
    const payload = {
      id: user._id,
      email: user.email,
      role: user.role,
    };

    const accessToken = jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
    });

    const refreshToken = jwt.sign(payload, jwtConfig.refreshSecret, {
      expiresIn: jwtConfig.refreshExpiresIn,
    });

    // Store refresh token in user document
    if (!user.refreshTokens) {
      user.refreshTokens = [];
    }
    user.refreshTokens.push(refreshToken);

    // Limit refresh tokens (keep only last 5)
    if (user.refreshTokens.length > 5) {
      user.refreshTokens = user.refreshTokens.slice(-5);
    }

    await user.save();

    return {
      accessToken,
      refreshToken,
      expiresIn: jwtConfig.expiresIn,
    };
  }

  /**
   * Hash password
   */
  async hashPassword(password) {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  /**
   * Compare password
   */
  async comparePassword(password, hashedPassword) {
    return bcrypt.compare(password, hashedPassword);
  }

  /**
   * Validate password strength
   */
  validatePasswordStrength(password) {
    const errors = [];

    if (password.length < security.password.minLength) {
      errors.push(`Password must be at least ${security.password.minLength} characters long`);
    }

    if (security.password.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (security.password.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (security.password.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (security.password.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    if (errors.length > 0) {
      throw AppError.validation('Password does not meet requirements', errors);
    }
  }

  /**
   * Generate email verification token
   */
  generateEmailVerificationToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Generate password reset token
   */
  generatePasswordResetToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Handle failed login attempt
   */
  async handleFailedLogin(user) {
    user.loginAttempts = (user.loginAttempts || 0) + 1;

    if (user.loginAttempts >= security.maxLoginAttempts) {
      user.lockUntil = new Date(Date.now() + this.parseLockoutTime(security.lockoutTime));
    }

    await user.save();
  }

  /**
   * Handle successful login
   */
  async handleSuccessfulLogin(user, ipAddress, userAgent) {
    // Reset login attempts
    user.loginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLogin = new Date();
    user.lastLoginIP = ipAddress;
    user.lastLoginUserAgent = userAgent;

    await user.save();
  }

  /**
   * Parse lockout time string to milliseconds
   */
  parseLockoutTime(timeString) {
    const match = timeString.match(/^(\d+)([mhd])$/);
    if (!match) return 30 * 60 * 1000; // Default 30 minutes

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 'm': return value * 60 * 1000; // minutes
      case 'h': return value * 60 * 60 * 1000; // hours
      case 'd': return value * 24 * 60 * 60 * 1000; // days
      default: return 30 * 60 * 1000;
    }
  }

  /**
   * Remove sensitive data from user object
   */
  sanitizeUser(user) {
    const userObj = user.toObject ? user.toObject() : user;
    delete userObj.password;
    delete userObj.refreshTokens;
    delete userObj.emailVerificationToken;
    delete userObj.passwordResetToken;
    delete userObj.loginAttempts;
    delete userObj.lockUntil;
    return userObj;
  }

  /**
   * Verify JWT token
   */
  verifyToken(token, secret = jwtConfig.secret) {
    try {
      return jwt.verify(token, secret);
    } catch (error) {
      throw AppError.unauthorized('Invalid token');
    }
  }

  /**
   * Check if password was changed after token was issued
   */
  wasPasswordChangedAfter(user, tokenIssuedAt) {
    if (user.passwordChangedAt) {
      const passwordChangedTimestamp = parseInt(user.passwordChangedAt.getTime() / 1000, 10);
      return passwordChangedTimestamp > tokenIssuedAt;
    }
    return false;
  }
}

module.exports = new AuthService();