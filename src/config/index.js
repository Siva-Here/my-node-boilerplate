/**
 * Centralized Configuration Management
 * All environment variables are imported and validated here
 * Other modules should import from this file, not directly from process.env
 */

const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'NODE_ENV',
  'PORT',
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
];

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingEnvVars.join(', ')}\n` +
    'Please check your .env file and ensure all required variables are set.'
  );
}

// Server Configuration
const server = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  apiVersion: process.env.API_VERSION || 'v1',
  serverUrl: process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`,
};

// Database Configuration
const database = {
  uri: process.env.MONGODB_URI,
  testUri: process.env.MONGODB_TEST_URI || process.env.MONGODB_URI,
  options: {
    maxPoolSize: parseInt(process.env.DB_MAX_POOL_SIZE, 10) || 10,
    minPoolSize: parseInt(process.env.DB_MIN_POOL_SIZE, 10) || 5,
    maxIdleTimeMS: parseInt(process.env.DB_MAX_IDLE_TIME_MS, 10) || 30000,
    serverSelectionTimeoutMS: parseInt(process.env.DB_SERVER_SELECTION_TIMEOUT_MS, 10) || 5000,
  },
};

// JWT Configuration
const jwt = {
  secret: process.env.JWT_SECRET,
  expiresIn: process.env.JWT_EXPIRE || '7d',
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '30d',
  passwordResetExpire: process.env.PASSWORD_RESET_EXPIRE || '10m',
  emailVerificationExpire: process.env.EMAIL_VERIFICATION_EXPIRE || '24h',
};

// AWS Configuration
const aws = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1',
  s3: {
    bucket: process.env.AWS_S3_BUCKET,
    signedUrlExpire: parseInt(process.env.S3_SIGNED_URL_EXPIRE, 10) || 3600,
    maxFileSize: parseInt(process.env.S3_MAX_FILE_SIZE, 10) || 10485760, // 10MB
  },
};

// Redis Configuration
const redis = {
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  password: process.env.REDIS_PASSWORD || '',
  db: parseInt(process.env.REDIS_DB, 10) || 0,
  keyPrefix: process.env.REDIS_KEY_PREFIX || 'mern_app:',
};

// Rate Limiting Configuration
const rateLimit = {
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15 minutes
  maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  skipSuccessfulRequests: process.env.RATE_LIMIT_SKIP_SUCCESSFUL_REQUESTS === 'true',
  auth: {
    windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 10) || 900000,
    maxRequests: parseInt(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS, 10) || 5,
  },
};

// CORS Configuration
const cors = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: process.env.CORS_CREDENTIALS === 'true',
};

// Logging Configuration
const logging = {
  level: process.env.LOG_LEVEL || 'info',
  toFile: process.env.LOG_TO_FILE === 'true',
  fileMaxSize: process.env.LOG_FILE_MAX_SIZE || '20m',
  fileMaxFiles: process.env.LOG_FILE_MAX_FILES || '14d',
  dir: process.env.LOG_DIR || 'logs',
};

// Email Configuration
const email = {
  // SMTP Configuration
  smtp: {
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT, 10) || 587,
    username: process.env.EMAIL_USERNAME,
    password: process.env.EMAIL_PASSWORD,
    from: process.env.EMAIL_FROM,
    fromName: process.env.EMAIL_FROM_NAME,
  },
  // SendGrid Configuration
  sendgrid: {
    apiKey: process.env.SENDGRID_API_KEY,
    fromEmail: process.env.SENDGRID_FROM_EMAIL,
    fromName: process.env.SENDGRID_FROM_NAME,
  },
};

// Client Configuration
const client = {
  url: process.env.CLIENT_URL || 'http://localhost:3000',
  adminUrl: process.env.ADMIN_URL || 'http://localhost:3001',
};

// Security Configuration
const security = {
  maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS, 10) || 5,
  lockoutTime: process.env.LOCKOUT_TIME || '30m',
  password: {
    minLength: parseInt(process.env.MIN_PASSWORD_LENGTH, 10) || 8,
    requireUppercase: process.env.REQUIRE_UPPERCASE === 'true',
    requireLowercase: process.env.REQUIRE_LOWERCASE === 'true',
    requireNumbers: process.env.REQUIRE_NUMBERS === 'true',
    requireSpecialChars: process.env.REQUIRE_SPECIAL_CHARS === 'true',
  },
};

// File Upload Configuration
const upload = {
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10485760, // 10MB
  allowedFileTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || ['jpg', 'jpeg', 'png', 'gif', 'pdf'],
  uploadPath: process.env.UPLOAD_PATH || 'uploads/',
};

// Monitoring Configuration
const monitoring = {
  apm: {
    serviceName: process.env.APM_SERVICE_NAME || 'mern-backend',
    environment: process.env.APM_ENVIRONMENT || server.env,
  },
  healthCheck: {
    interval: parseInt(process.env.HEALTH_CHECK_INTERVAL, 10) || 30000,
  },
};

// Feature Flags
const features = {
  swagger: process.env.ENABLE_SWAGGER === 'true',
  rateLimiting: process.env.ENABLE_RATE_LIMITING !== 'false', // Default true
  cors: process.env.ENABLE_CORS !== 'false', // Default true
  compression: process.env.ENABLE_COMPRESSION !== 'false', // Default true
  helmet: process.env.ENABLE_HELMET !== 'false', // Default true
  morganLogging: process.env.ENABLE_MORGAN_LOGGING !== 'false', // Default true
};

// Development Configuration
const development = {
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@yourapp.com',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'Admin123!@#',
  debugSql: process.env.DEBUG_SQL === 'true',
  debugRoutes: process.env.DEBUG_ROUTES === 'true',
};

// Validation helper
const validateConfig = () => {
  const errors = [];

  // Validate JWT secrets length
  if (jwt.secret.length < 32) {
    errors.push('JWT_SECRET must be at least 32 characters long');
  }
  if (jwt.refreshSecret.length < 32) {
    errors.push('JWT_REFRESH_SECRET must be at least 32 characters long');
  }

  // Validate database URI format
  if (!database.uri.startsWith('mongodb://') && !database.uri.startsWith('mongodb+srv://')) {
    errors.push('MONGODB_URI must be a valid MongoDB connection string');
  }

  // Validate port range
  if (server.port < 1 || server.port > 65535) {
    errors.push('PORT must be between 1 and 65535');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration validation failed:\n${errors.join('\n')}`);
  }
};

// Run validation in production
if (server.env === 'production') {
  validateConfig();
}

module.exports = {
  server,
  database,
  jwt,
  aws,
  redis,
  rateLimit,
  cors,
  logging,
  email,
  client,
  security,
  upload,
  monitoring,
  features,
  development,
  // Helper functions
  isDevelopment: () => server.env === 'development',
  isProduction: () => server.env === 'production',
  isTest: () => server.env === 'test',
};