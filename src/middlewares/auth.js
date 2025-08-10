const jwt = require('jsonwebtoken');
const { promisify } = require('util');
const User = require('../models/User');
const AppError = require('../utils/appError');
const { catchAsync } = require('../utils/catchAsync');
const logger = require('../utils/logger');

/**
 * Professional Authentication & Authorization Middleware
 * JWT-based authentication with comprehensive security features
 */

/**
 * Generate JWT token
 */
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
    issuer: 'mern-boilerplate',
    audience: 'mern-app-users',
  });
};

/**
 * Generate refresh token
 */
const signRefreshToken = (id) => {
  return jwt.sign({ id, type: 'refresh' }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE,
    issuer: 'mern-boilerplate',
    audience: 'mern-app-users',
  });
};

/**
 * Create and send JWT token response
 */
const createSendToken = (user, statusCode, res, message = 'Success') => {
  const token = signToken(user._id);
  const refreshToken = signRefreshToken(user._id);
  
  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  // Set cookies
  res.cookie('jwt', token, cookieOptions);
  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    expires: new Date(
      Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days
    ),
  });

  // Remove password from output
  user.password = undefined;
  user.refreshTokens = undefined;

  // Log successful authentication
  logger.info('User authenticated successfully', {
    userId: user._id,
    email: user.email,
    ip: res.req.ip,
    userAgent: res.req.get('User-Agent'),
  });

  res.status(statusCode).json({
    success: true,
    statusCode,
    message,
    data: {
      user,
      token,
      refreshToken,
    },
    timestamp: new Date().toISOString(),
  });
};

/**
 * Protect routes - require authentication
 */
const protect = catchAsync(async (req, res, next) => {
  // 1) Get token from header or cookie
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    logger.warn('Access attempt without token', {
      ip: req.ip,
      url: req.originalUrl,
      userAgent: req.get('User-Agent'),
    });
    
    return next(AppError.unauthorized('You are not logged in. Please log in to get access.'));
  }

  // 2) Verify token
  let decoded;
  try {
    decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      logger.warn('Expired token used', {
        ip: req.ip,
        url: req.originalUrl,
        error: error.message,
      });
      return next(AppError.unauthorized('Your token has expired. Please log in again.'));
    }
    
    logger.warn('Invalid token used', {
      ip: req.ip,
      url: req.originalUrl,
      error: error.message,
    });
    return next(AppError.unauthorized('Invalid token. Please log in again.'));
  }

  // 3) Check if user still exists
  const currentUser = await User.findById(decoded.id).select('+active +loginAttempts +lockUntil');
  
  if (!currentUser) {
    logger.warn('Token used for non-existent user', {
      userId: decoded.id,
      ip: req.ip,
      url: req.originalUrl,
    });
    return next(AppError.unauthorized('The user belonging to this token no longer exists.'));
  }

  // 4) Check if user account is active
  if (!currentUser.active) {
    logger.warn('Inactive user attempted access', {
      userId: currentUser._id,
      email: currentUser.email,
      ip: req.ip,
    });
    return next(AppError.unauthorized('Your account has been deactivated. Please contact support.'));
  }

  // 5) Check if user account is locked
  if (currentUser.isLocked) {
    logger.warn('Locked user attempted access', {
      userId: currentUser._id,
      email: currentUser.email,
      ip: req.ip,
      lockUntil: currentUser.lockUntil,
    });
    return next(AppError.unauthorized('Your account is temporarily locked due to too many failed login attempts.'));
  }

  // 6) Check if user changed password after the token was issued
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    logger.warn('Token used after password change', {
      userId: currentUser._id,
      email: currentUser.email,
      tokenIssuedAt: decoded.iat,
      passwordChangedAt: currentUser.passwordChangedAt,
    });
    return next(AppError.unauthorized('User recently changed password. Please log in again.'));
  }

  // 7) Grant access to protected route
  req.user = currentUser;
  res.locals.user = currentUser;
  
  next();
});

/**
 * Restrict access to specific roles
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      logger.warn('Unauthorized role access attempt', {
        userId: req.user._id,
        userRole: req.user.role,
        requiredRoles: roles,
        url: req.originalUrl,
        ip: req.ip,
      });
      
      return next(AppError.forbidden('You do not have permission to perform this action.'));
    }
    
    next();
  };
};

/**
 * Check if user is logged in (for rendered pages)
 */
const isLoggedIn = async (req, res, next) => {
  if (req.cookies.jwt) {
    try {
      // 1) Verify token
      const decoded = await promisify(jwt.verify)(req.cookies.jwt, process.env.JWT_SECRET);

      // 2) Check if user still exists
      const currentUser = await User.findById(decoded.id);
      if (!currentUser) {
        return next();
      }

      // 3) Check if user changed password after the token was issued
      if (currentUser.changedPasswordAfter(decoded.iat)) {
        return next();
      }

      // There is a logged in user
      res.locals.user = currentUser;
      req.user = currentUser;
      return next();
    } catch (err) {
      return next();
    }
  }
  next();
};

/**
 * Refresh JWT token
 */
const refreshToken = catchAsync(async (req, res, next) => {
  // 1) Get refresh token
  let refreshToken;
  
  if (req.body.refreshToken) {
    refreshToken = req.body.refreshToken;
  } else if (req.cookies.refreshToken) {
    refreshToken = req.cookies.refreshToken;
  }

  if (!refreshToken) {
    return next(AppError.unauthorized('No refresh token provided.'));
  }

  // 2) Verify refresh token
  let decoded;
  try {
    decoded = await promisify(jwt.verify)(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (error) {
    logger.warn('Invalid refresh token used', {
      ip: req.ip,
      error: error.message,
    });
    return next(AppError.unauthorized('Invalid refresh token.'));
  }

  // 3) Check if it's a refresh token
  if (decoded.type !== 'refresh') {
    return next(AppError.unauthorized('Invalid token type.'));
  }

  // 4) Check if user still exists
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(AppError.unauthorized('The user belonging to this token no longer exists.'));
  }

  // 5) Check if refresh token is in user's valid tokens
  if (!currentUser.refreshTokens.includes(refreshToken)) {
    logger.warn('Refresh token not found in user tokens', {
      userId: currentUser._id,
      ip: req.ip,
    });
    return next(AppError.unauthorized('Invalid refresh token.'));
  }

  // 6) Generate new tokens
  const newToken = signToken(currentUser._id);
  const newRefreshToken = signRefreshToken(currentUser._id);

  // 7) Update user's refresh tokens
  currentUser.refreshTokens = currentUser.refreshTokens.filter(token => token !== refreshToken);
  currentUser.refreshTokens.push(newRefreshToken);
  await currentUser.save({ validateBeforeSave: false });

  // 8) Send new tokens
  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  res.cookie('jwt', newToken, cookieOptions);
  res.cookie('refreshToken', newRefreshToken, {
    ...cookieOptions,
    expires: new Date(
      Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days
    ),
  });

  res.status(200).json({
    success: true,
    message: 'Token refreshed successfully',
    data: {
      token: newToken,
      refreshToken: newRefreshToken,
    },
  });
});

/**
 * Rate limiting for authentication endpoints
 */
const authRateLimit = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
  const attempts = new Map();

  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean old attempts
    if (attempts.has(key)) {
      const userAttempts = attempts.get(key).filter(time => time > windowStart);
      attempts.set(key, userAttempts);
    }

    const currentAttempts = attempts.get(key) || [];

    if (currentAttempts.length >= maxAttempts) {
      logger.warn('Rate limit exceeded for authentication', {
        ip: req.ip,
        attempts: currentAttempts.length,
        maxAttempts,
      });
      
      return next(AppError.rateLimit(
        'Too many authentication attempts. Please try again later.',
        Math.ceil(windowMs / 1000)
      ));
    }

    // Record this attempt
    currentAttempts.push(now);
    attempts.set(key, currentAttempts);

    next();
  };
};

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
    userId: req.user?._id,
    ip: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

module.exports = {
  signToken,
  signRefreshToken,
  createSendToken,
  protect,
  restrictTo,
  isLoggedIn,
  refreshToken,
  authRateLimit,
  logout,
};