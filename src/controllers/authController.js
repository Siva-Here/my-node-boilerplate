const crypto = require('crypto');
const User = require('../models/User');
const AppError = require('../utils/appError');
const ApiResponse = require('../utils/apiResponse');
const { catchAsync } = require('../utils/catchAsync');
const { createSendToken } = require('../middlewares/auth');
const logger = require('../utils/logger');

/**
 * Professional Authentication Controller
 * Comprehensive auth operations with security features
 */

/**
 * Register new user
 */
const register = catchAsync(async (req, res, next) => {
  const { firstName, lastName, email, password, confirmPassword } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    logger.warn('Registration attempt with existing email', {
      email,
      ip: req.ip,
    });
    return next(AppError.conflict('User with this email already exists'));
  }

  // Create new user
  const newUser = await User.create({
    firstName,
    lastName,
    email: email.toLowerCase(),
    password,
  });

  // Generate email verification token
  const verifyToken = newUser.createEmailVerificationToken();
  await newUser.save({ validateBeforeSave: false });

  // TODO: Send verification email
  // await emailService.sendVerificationEmail(newUser.email, verifyToken);

  logger.info('New user registered', {
    userId: newUser._id,
    email: newUser.email,
    ip: req.ip,
  });

  // Send response with token
  createSendToken(newUser, 201, res, 'User registered successfully. Please check your email for verification.');
});

/**
 * Login user
 */
const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // Find user and include password field
  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+password +loginAttempts +lockUntil +active');

  // Check if user exists and password is correct
  if (!user || !(await user.correctPassword(password, user.password))) {
    // Increment login attempts for existing user
    if (user) {
      await user.incLoginAttempts();
      logger.warn('Failed login attempt', {
        userId: user._id,
        email,
        ip: req.ip,
        attempts: user.loginAttempts + 1,
      });
    } else {
      logger.warn('Login attempt with non-existent email', {
        email,
        ip: req.ip,
      });
    }
    
    return next(AppError.unauthorized('Incorrect email or password'));
  }

  // Check if account is locked
  if (user.isLocked) {
    logger.warn('Login attempt on locked account', {
      userId: user._id,
      email,
      ip: req.ip,
      lockUntil: user.lockUntil,
    });
    return next(AppError.unauthorized('Account is temporarily locked due to too many failed login attempts'));
  }

  // Check if account is active
  if (!user.active) {
    logger.warn('Login attempt on inactive account', {
      userId: user._id,
      email,
      ip: req.ip,
    });
    return next(AppError.unauthorized('Your account has been deactivated. Please contact support.'));
  }

  // Reset login attempts on successful login
  if (user.loginAttempts > 0) {
    await user.resetLoginAttempts();
  }

  // Update last login information
  await user.updateLastLogin(req.ip);

  logger.info('User logged in successfully', {
    userId: user._id,
    email: user.email,
    ip: req.ip,
  });

  // Send response with token
  createSendToken(user, 200, res, 'Logged in successfully');
});

/**
 * Logout user
 */
const logout = catchAsync(async (req, res, next) => {
  // Get refresh token to remove from user's valid tokens
  const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
  
  if (refreshToken && req.user) {
    // Remove refresh token from user's valid tokens
    req.user.refreshTokens = req.user.refreshTokens.filter(token => token !== refreshToken);
    await req.user.save({ validateBeforeSave: false });
  }

  // Clear cookies
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  
  res.cookie('refreshToken', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  logger.info('User logged out', {
    userId: req.user._id,
    ip: req.ip,
  });

  ApiResponse.success(res, 'Logged out successfully');
});

/**
 * Forgot password
 */
const forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  // Get user based on email
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    // Don't reveal if email exists or not
    return ApiResponse.success(res, 'If an account with that email exists, a password reset link has been sent.');
  }

  // Generate random reset token
  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // TODO: Send password reset email
  // await emailService.sendPasswordResetEmail(user.email, resetToken);

  logger.info('Password reset requested', {
    userId: user._id,
    email: user.email,
    ip: req.ip,
  });

  ApiResponse.success(res, 'If an account with that email exists, a password reset link has been sent.');
});

/**
 * Reset password
 */
const resetPassword = catchAsync(async (req, res, next) => {
  const { token } = req.params;
  const { password, confirmPassword } = req.body;

  // Get user based on token
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(AppError.badRequest('Token is invalid or has expired'));
  }

  // Set new password
  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  logger.info('Password reset completed', {
    userId: user._id,
    email: user.email,
    ip: req.ip,
  });

  // Log user in with new password
  createSendToken(user, 200, res, 'Password reset successfully');
});

/**
 * Verify email
 */
const verifyEmail = catchAsync(async (req, res, next) => {
  const { token } = req.params;

  // Get user based on token
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(AppError.badRequest('Token is invalid or has expired'));
  }

  // Verify email
  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  logger.info('Email verified', {
    userId: user._id,
    email: user.email,
    ip: req.ip,
  });

  ApiResponse.success(res, 'Email verified successfully');
});

/**
 * Resend email verification
 */
const resendEmailVerification = catchAsync(async (req, res, next) => {
  const user = req.user;

  if (user.emailVerified) {
    return next(AppError.badRequest('Email is already verified'));
  }

  // Generate new verification token
  const verifyToken = user.createEmailVerificationToken();
  await user.save({ validateBeforeSave: false });

  // TODO: Send verification email
  // await emailService.sendVerificationEmail(user.email, verifyToken);

  logger.info('Email verification resent', {
    userId: user._id,
    email: user.email,
    ip: req.ip,
  });

  ApiResponse.success(res, 'Verification email sent successfully');
});

/**
 * Refresh token
 */
const refreshToken = catchAsync(async (req, res, next) => {
  // This is handled by the auth middleware
  // If we reach here, the token has been refreshed successfully
  ApiResponse.success(res, 'Token refreshed successfully');
});

/**
 * Get current user
 */
const getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  
  ApiResponse.success(res, 'User data retrieved successfully', { user });
});

/**
 * Update current user data
 */
const updateMe = catchAsync(async (req, res, next) => {
  // Create error if user tries to update password
  if (req.body.password || req.body.passwordConfirm) {
    return next(AppError.badRequest('This route is not for password updates. Please use /update-password'));
  }

  // Filter allowed fields
  const allowedFields = ['firstName', 'lastName', 'phone', 'bio', 'dateOfBirth', 'gender', 'preferences', 'socialMedia'];
  const filteredBody = {};
  
  Object.keys(req.body).forEach(key => {
    if (allowedFields.includes(key)) {
      filteredBody[key] = req.body[key];
    }
  });

  // Update user document
  const updatedUser = await User.findByIdAndUpdate(req.user.id, filteredBody, {
    new: true,
    runValidators: true,
  });

  logger.info('User profile updated', {
    userId: req.user._id,
    updatedFields: Object.keys(filteredBody),
    ip: req.ip,
  });

  ApiResponse.success(res, 'Profile updated successfully', { user: updatedUser });
});

/**
 * Update password
 */
const updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  // Get user from collection
  const user = await User.findById(req.user.id).select('+password');

  // Check if current password is correct
  if (!(await user.correctPassword(currentPassword, user.password))) {
    return next(AppError.unauthorized('Your current password is incorrect'));
  }

  // Update password
  user.password = newPassword;
  await user.save();

  logger.info('Password updated', {
    userId: user._id,
    ip: req.ip,
  });

  // Log user in with new password
  createSendToken(user, 200, res, 'Password updated successfully');
});

/**
 * Delete current user (soft delete)
 */
const deleteMe = catchAsync(async (req, res, next) => {
  await req.user.softDelete();

  logger.info('User account deleted', {
    userId: req.user._id,
    email: req.user.email,
    ip: req.ip,
  });

  ApiResponse.success(res, 'Account deleted successfully');
});

module.exports = {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendEmailVerification,
  refreshToken,
  getMe,
  updateMe,
  updatePassword,
  deleteMe,
};