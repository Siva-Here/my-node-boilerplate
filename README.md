# 🚀 MERN Stack Backend Boilerplate - Complete Developer Guide

> **Enterprise-Grade Node.js/Express Backend with 30+ Years of Industry Experience**

A comprehensive, production-ready backend boilerplate for MERN stack applications featuring enterprise-level architecture, security, monitoring, and scalability patterns. This documentation provides everything a developer needs to understand, customize, and deploy this professional-grade backend system.

## 📋 Table of Contents

1. [🎯 Overview & Philosophy](#-overview--philosophy)
2. [🚀 Features & Capabilities](#-features--capabilities)
3. [🏗️ Architecture & Design Patterns](#️-architecture--design-patterns)
4. [📦 Dependencies & Modules](#-dependencies--modules)
5. [� Qumick Start Guide](#-quick-start-guide)
6. [📁 Complete Project Structure](#-complete-project-structure)
7. [⚙️ Configuration System](#️-configuration-system)
8. [�️ Authentication & Security](#-authentication--security)
9. [�️ Dataibase & Models](#️-database--models)
10. [🛠️ Services & Business Logic](#️-services--business-logic)
11. [🌐 API Routes & Controllers](#-api-routes--controllers)
12. [� Middlneware System](#-middleware-system)
13. [📊 Logging & Monitoring](#-logging--monitoring)
14. [🧪 Testing Strategy](#-testing-strategy)
15. [�  Deployment Guide](#-deployment-guide)
16. [�  Customization Guide](#-customization-guide)
17. [� TAPI Reference](#-api-reference)
18. [🐛 Troubleshooting](#-troubleshooting)
19. [🤝 Contributing](#-contributing)
20. [📄 License & Support](#-license--support)

---

## 🎯 Overview & Philosophy

This boilerplate embodies **30+ years of collective software development experience** and follows enterprise-grade patterns used in Fortune 500 companies. It's designed with the following principles:

### **Core Principles**
- **Security First**: Every component is built with security as the primary concern
- **Scalability**: Designed to handle growth from startup to enterprise scale
- **Maintainability**: Clean, documented code that's easy to understand and modify
- **Performance**: Optimized for speed and efficiency
- **Developer Experience**: Tools and patterns that make development enjoyable
- **Production Ready**: Battle-tested patterns ready for real-world deployment

### **Target Use Cases**
- 🏢 **Enterprise Applications**: Large-scale business applications
- 🚀 **Startup MVPs**: Rapid prototyping with enterprise foundations
- 📱 **Mobile App Backends**: RESTful APIs for mobile applications
- 🌐 **SaaS Platforms**: Multi-tenant software-as-a-service applications
- 🛒 **E-commerce Systems**: Secure, scalable online commerce platforms
- 📊 **Data-Driven Applications**: Analytics and reporting systems

## 🚀 Features & Capabilities

### 🔐 **Enterprise Security Suite**
- **JWT Authentication**: Access tokens (15min) + Refresh tokens (30 days)
- **Multi-Factor Security**: Email verification, password reset, account lockout
- **Role-Based Access Control**: Admin, Moderator, User roles with granular permissions
- **Advanced Rate Limiting**: IP-based, user-based, endpoint-specific limits
- **Input Sanitization**: MongoDB injection, XSS, SQL injection protection
- **Security Headers**: Helmet.js with CSP, HSTS, X-Frame-Options
- **CORS Management**: Configurable origins, credentials, methods
- **Password Security**: bcrypt hashing (12 rounds), strength validation
- **Session Management**: Secure token storage, automatic cleanup
- **Audit Logging**: Authentication attempts, security events tracking

### 📊 **Professional Monitoring & Logging**
- **Winston Logging**: Structured JSON logs with daily rotation
- **Log Levels**: Error, Warn, Info, HTTP, Debug with filtering
- **Request Tracking**: Unique request IDs, response times, user context
- **Error Tracking**: Stack traces, error context, automatic reporting
- **Performance Metrics**: Database query times, API response times
- **Health Monitoring**: Database, Redis, AWS services status
- **Custom Metrics**: Business logic metrics, user activity tracking
- **Log Aggregation**: Centralized logging with metadata enrichment

### 🗄️ **Advanced Database Management**
- **MongoDB Integration**: Mongoose ODM with advanced features
- **Connection Management**: Pooling, retry logic, failover handling
- **Query Optimization**: Indexing strategies, query performance monitoring
- **Data Validation**: Schema validation, custom validators
- **Migration System**: Version-controlled database changes
- **Seeding System**: Development and testing data management
- **Backup Integration**: Automated backup strategies
- **Performance Monitoring**: Query analysis, slow query detection

### 🔧 **Developer Experience Excellence**
- **Code Quality**: ESLint + Prettier with pre-commit hooks
- **Hot Reloading**: Nodemon with intelligent restart detection
- **Environment Management**: Multi-environment configuration system
- **API Documentation**: Auto-generated documentation with examples
- **Error Handling**: Comprehensive error types with user-friendly messages
- **Debugging Tools**: Request logging, error stack traces, performance profiling
- **Testing Framework**: Jest with supertest for API testing
- **Development Scripts**: Database seeding, migration, health checks

### ☁️ **Cloud-Native Architecture**
- **AWS S3 Integration**: File upload, processing, signed URLs
- **AWS SES**: Transactional emails with templates
- **Redis Support**: Caching, session storage, rate limiting
- **Docker Ready**: Multi-stage builds, production optimization
- **Kubernetes Ready**: Health checks, graceful shutdown, resource limits
- **Environment Flexibility**: Local, staging, production configurations
- **Scalability**: Horizontal scaling support, load balancer ready

### 🛠️ **Business Logic Framework**
- **Service Layer**: Clean separation of business logic
- **Repository Pattern**: Data access abstraction
- **Event System**: Async event handling for decoupled operations
- **File Processing**: Image resizing, format conversion, validation
- **Email System**: Template-based emails with multiple providers
- **Validation Framework**: Comprehensive input validation with custom rules
- **Utility Library**: Common functions for data manipulation, formatting

## 🏗️ Architecture & Design Patterns

### **Architectural Patterns**

#### **1. Layered Architecture**
```
┌─────────────────────────────────────┐
│           Presentation Layer        │  ← Routes & Controllers
├─────────────────────────────────────┤
│           Business Logic Layer      │  ← Services & Validation
├─────────────────────────────────────┤
│           Data Access Layer         │  ← Models & Database
├─────────────────────────────────────┤
│           Infrastructure Layer      │  ← Config, Utils, External APIs
└─────────────────────────────────────┘
```

#### **2. Service Layer Pattern**
- **Controllers**: Handle HTTP requests/responses, input validation
- **Services**: Contain business logic, orchestrate operations
- **Models**: Define data structure, validation, database operations
- **Utilities**: Provide common functionality across layers

#### **3. Dependency Injection**
- Centralized configuration management
- Service dependencies clearly defined
- Easy testing with mock services
- Loose coupling between components

#### **4. Repository Pattern (via Mongoose)**
- Abstract data access logic
- Consistent query interface
- Easy database switching
- Testable data operations

### **Design Principles Applied**

#### **SOLID Principles**
- **S**ingle Responsibility: Each class/module has one reason to change
- **O**pen/Closed: Open for extension, closed for modification
- **L**iskov Substitution: Derived classes are substitutable for base classes
- **I**nterface Segregation: Many specific interfaces vs. one general interface
- **D**ependency Inversion: Depend on abstractions, not concretions

#### **Clean Code Practices**
- Meaningful names for variables, functions, and classes
- Small, focused functions (max 20 lines)
- Consistent code formatting and style
- Comprehensive error handling
- Self-documenting code with minimal comments

---

## 📦 Dependencies & Modules

### **Production Dependencies (19 modules)**

#### **Core Framework**
```json
{
  "express": "^4.18.2",           // Web application framework
  "mongoose": "^7.5.0",           // MongoDB object modeling
  "dotenv": "^16.3.1"             // Environment variable loader
}
```

#### **Authentication & Security**
```json
{
  "bcryptjs": "^2.4.3",           // Password hashing
  "jsonwebtoken": "^9.0.2",       // JWT token generation/verification
  "helmet": "^7.0.0",             // Security headers
  "cors": "^2.8.5",               // Cross-origin resource sharing
  "express-rate-limit": "^6.10.0", // Rate limiting middleware
  "express-validator": "^7.0.1",   // Input validation
  "express-mongo-sanitize": "^2.2.0", // MongoDB injection prevention
  "hpp": "^0.2.3",                // HTTP parameter pollution prevention
  "xss": "^1.0.14"                // XSS protection
}
```

#### **File Handling & Processing**
```json
{
  "multer": "^1.4.5-lts.1",       // File upload handling
  "multer-s3": "^3.0.1",          // S3 upload integration
  "sharp": "^0.32.5"              // Image processing
}
```

#### **External Services**
```json
{
  "aws-sdk": "^2.1450.0",         // AWS services integration
  "nodemailer": "^6.9.4",         // Email sending
  "redis": "^4.6.8"               // Redis client
}
```

#### **Logging & Monitoring**
```json
{
  "winston": "^3.10.0",           // Logging framework
  "winston-daily-rotate-file": "^4.7.1", // Log rotation
  "morgan": "^1.10.0"             // HTTP request logging
}
```

#### **Utilities**
```json
{
  "compression": "^1.7.4",        // Response compression
  "uuid": "^9.0.0",               // UUID generation
  "slugify": "^1.6.6",            // URL-friendly strings
  "validator": "^13.11.0"         // Data validation utilities
}
```

### **Development Dependencies (12 modules)**

#### **Code Quality**
```json
{
  "eslint": "^8.48.0",                    // JavaScript linting
  "eslint-config-airbnb-base": "^15.0.0", // Airbnb style guide
  "eslint-config-prettier": "^9.0.0",     // Prettier integration
  "eslint-plugin-import": "^2.28.1",      // Import/export linting
  "eslint-plugin-node": "^11.1.0",        // Node.js specific rules
  "eslint-plugin-prettier": "^5.0.0",     // Prettier as ESLint rule
  "eslint-plugin-security": "^1.7.1",     // Security-focused linting
  "prettier": "^3.0.3"                    // Code formatting
}
```

#### **Git Hooks & Automation**
```json
{
  "husky": "^8.0.3",              // Git hooks
  "lint-staged": "^14.0.1"        // Run linters on staged files
}
```

#### **Testing**
```json
{
  "jest": "^29.6.4",              // Testing framework
  "supertest": "^6.3.3",          // HTTP assertion library
  "@types/jest": "^29.5.5"        // Jest type definitions
}
```

#### **Development Tools**
```json
{
  "nodemon": "^3.0.1"             // Development server with auto-restart
}
```

---

## 🚦 Quick Start Guide

### **System Requirements**

#### **Minimum Requirements**
- **Node.js**: v16.0.0 or higher
- **npm**: v8.0.0 or higher
- **MongoDB**: v4.4 or higher
- **Memory**: 512MB RAM minimum
- **Storage**: 1GB free space

#### **Recommended Requirements**
- **Node.js**: v18.0.0 or higher
- **MongoDB**: v6.0 or higher
- **Redis**: v7.0 or higher (for caching)
- **Memory**: 2GB RAM or higher
- **Storage**: 5GB free space

#### **Optional Services**
- **AWS Account**: For S3 file storage and SES email
- **Docker**: For containerized deployment
- **Git**: For version control

### **Installation Steps**

#### **1. Clone & Setup**
```bash
# Clone the repository
git clone <your-repo-url>
cd boiler-plate

# Install dependencies
npm install

# Copy environment template
cp .env.example .env
```

#### **2. Environment Configuration**
Edit `.env` file with your settings:

```env
# === REQUIRED SETTINGS ===
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mern_boilerplate
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
JWT_REFRESH_SECRET=your_refresh_token_secret_minimum_32_characters_long

# === OPTIONAL SETTINGS ===
# AWS (for file uploads and emails)
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name

# Email (for notifications)
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USERNAME=your_username
EMAIL_PASSWORD=your_password

# Redis (for advanced caching)
REDIS_URL=redis://localhost:6379
```

#### **3. Database Setup**
```bash
# Start MongoDB (if running locally)
mongod

# Run database migrations
npm run migrate

# Seed with sample data (optional)
npm run seed
```

#### **4. Start Development Server**
```bash
# Start in development mode (with hot reload)
npm run dev

# Or start in production mode
npm start
```

#### **5. Verify Installation**
```bash
# Check health endpoint
curl http://localhost:5000/health

# Expected response:
{
  "success": true,
  "message": "API is healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": "0:00:30",
  "environment": "development"
}
```

### **Docker Quick Start**
```bash
# Build and run with Docker Compose
docker-compose up -d

# Check logs
docker-compose logs -f app

# Stop services
docker-compose down
```

## 📁 Complete Project Structure

```
boiler-plate/                           # Root directory
├── 📁 src/                            # Source code directory
│   ├── 📁 config/                     # Configuration management
│   │   ├── 📄 index.js                # 🔧 Centralized configuration system
│   │   ├── 📄 database.js             # 🗄️ MongoDB connection & health monitoring
│   │   └── 📄 aws.js                  # ☁️ AWS services (S3, SES, CloudWatch)
│   │
│   ├── 📁 controllers/                # HTTP request handlers
│   │   ├── 📄 authController.js       # 🔐 Authentication endpoints
│   │   └── 📄 userController.js       # 👤 User management endpoints
│   │
│   ├── 📁 middlewares/                # Express middleware functions
│   │   ├── 📄 auth.js                 # 🔒 JWT authentication & authorization
│   │   ├── 📄 errorHandler.js         # ❌ Global error handling & logging
│   │   └── 📄 security.js             # 🛡️ Security headers, CORS, rate limiting
│   │
│   ├── 📁 models/                     # Database models & schemas
│   │   └── 📄 User.js                 # 👤 User model with validation & hooks
│   │
│   ├── 📁 routes/                     # API route definitions
│   │   ├── 📄 index.js                # 🌐 Route aggregator & API root
│   │   ├── 📄 authRoutes.js           # 🔐 Authentication routes
│   │   ├── 📄 userRoutes.js           # 👤 User management routes
│   │   └── 📄 healthRoutes.js         # ❤️ Health check & monitoring routes
│   │
│   ├── 📁 services/                   # Business logic layer
│   │   ├── 📄 index.js                # 📦 Service exports aggregator
│   │   ├── 📄 authService.js          # 🔐 Authentication business logic
│   │   ├── 📄 userService.js          # 👤 User operations & management
│   │   ├── 📄 emailService.js         # 📧 Email templates & sending
│   │   └── 📄 fileService.js          # 📁 File upload, processing & storage
│   │
│   ├── 📁 scripts/                    # Database & maintenance scripts
│   │   ├── 📄 seedDatabase.js         # 🌱 Database seeding with sample data
│   │   └── 📄 migrate.js              # 🔄 Database migration system
│   │
│   ├── 📁 utils/                      # Utility functions & helpers
│   │   ├── 📄 logger.js               # 📊 Winston logging with rotation
│   │   ├── 📄 appError.js             # ❌ Custom error classes
│   │   ├── 📄 catchAsync.js           # 🔄 Async error wrapper
│   │   ├── 📄 apiResponse.js          # 📤 Standardized API responses
│   │   ├── 📄 apiFeatures.js          # 🔍 Advanced query building
│   │   ├── 📄 validation.js           # ✅ Input validation utilities
│   │   └── 📄 helpers.js              # 🛠️ Common utility functions
│   │
│   └── 📄 server.js                   # 🚀 Application entry point & setup
│
├── 📁 logs/                           # Log files (auto-generated)
│   ├── 📄 error-YYYY-MM-DD.log        # Error logs with daily rotation
│   ├── 📄 combined-YYYY-MM-DD.log     # Combined logs
│   └── 📄 http-YYYY-MM-DD.log         # HTTP request logs
│
├── 📁 uploads/                        # Local file uploads (if not using S3)
│   └── 📁 temp/                       # Temporary file processing
│
├── 📄 .env.example                    # 🔧 Environment variables template
├── 📄 .eslintrc.js                    # 📏 ESLint configuration
├── 📄 .prettierrc.js                  # 💅 Prettier code formatting
├── 📄 .gitignore                      # 🚫 Git ignore patterns
├── 📄 package.json                    # 📦 Dependencies & scripts
├── 📄 package-lock.json               # 🔒 Dependency lock file
├── 📄 Dockerfile                      # 🐳 Docker container configuration
├── 📄 docker-compose.yml              # 🐳 Multi-container setup
└── 📄 README.md                       # 📚 This comprehensive documentation
```

### **Directory Responsibilities**

#### **📁 /src/config/** - Configuration Management
- **Purpose**: Centralized configuration system
- **Pattern**: Environment-based configuration with validation
- **Key Features**: Type conversion, defaults, validation, feature flags

#### **📁 /src/controllers/** - Request Handlers
- **Purpose**: Handle HTTP requests and responses
- **Pattern**: Thin controllers that delegate to services
- **Responsibilities**: Input validation, response formatting, error handling

#### **📁 /src/middlewares/** - Express Middleware
- **Purpose**: Request/response processing pipeline
- **Pattern**: Composable middleware functions
- **Types**: Authentication, security, logging, error handling

#### **📁 /src/models/** - Data Models
- **Purpose**: Database schema and data validation
- **Pattern**: Mongoose models with hooks and methods
- **Features**: Validation, indexing, virtual fields, middleware

#### **📁 /src/routes/** - API Routes
- **Purpose**: Define API endpoints and route handlers
- **Pattern**: RESTful API design with proper HTTP methods
- **Organization**: Feature-based route grouping

#### **📁 /src/services/** - Business Logic
- **Purpose**: Core business logic and operations
- **Pattern**: Service layer pattern with dependency injection
- **Responsibilities**: Data processing, external API calls, business rules

#### **📁 /src/scripts/** - Maintenance Scripts
- **Purpose**: Database operations and maintenance tasks
- **Pattern**: Standalone scripts for specific operations
- **Usage**: Development setup, data migration, maintenance

#### **📁 /src/utils/** - Utility Functions
- **Purpose**: Reusable utility functions and helpers
- **Pattern**: Pure functions with single responsibilities
- **Categories**: Logging, validation, data manipulation, error handling

## ⚙️ Configuration System

### **Centralized Configuration (`src/config/index.js`)**

The configuration system provides a single source of truth for all application settings with environment validation and type conversion.

#### **Configuration Categories**

```javascript
const config = require('./config');

// Server configuration
const { port, env, apiVersion } = config.server;

// Database configuration
const { uri, options } = config.database;

// JWT configuration
const { secret, expiresIn } = config.jwt;

// AWS configuration
const { accessKeyId, region, s3 } = config.aws;
```

#### **Environment Variables Structure**

```env
# =============================================================================
# SERVER CONFIGURATION
# =============================================================================
NODE_ENV=development                    # Environment: development|staging|production
PORT=5000                              # Server port
API_VERSION=v1                         # API version prefix
SERVER_URL=http://localhost:5000       # Full server URL

# =============================================================================
# DATABASE CONFIGURATION
# =============================================================================
MONGODB_URI=mongodb://localhost:27017/mern_boilerplate
MONGODB_TEST_URI=mongodb://localhost:27017/mern_boilerplate_test
DB_MAX_POOL_SIZE=10                    # Connection pool size
DB_MIN_POOL_SIZE=5                     # Minimum connections
DB_MAX_IDLE_TIME_MS=30000              # Idle timeout
DB_SERVER_SELECTION_TIMEOUT_MS=5000    # Connection timeout

# =============================================================================
# JWT CONFIGURATION (REQUIRED)
# =============================================================================
JWT_SECRET=your_super_secret_jwt_key_here_minimum_32_characters_long
JWT_EXPIRE=7d                          # Access token expiry
JWT_REFRESH_SECRET=your_refresh_token_secret_minimum_32_characters_long
JWT_REFRESH_EXPIRE=30d                 # Refresh token expiry
PASSWORD_RESET_EXPIRE=10m              # Password reset token expiry
EMAIL_VERIFICATION_EXPIRE=24h          # Email verification expiry

# =============================================================================
# AWS CONFIGURATION
# =============================================================================
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-app-bucket
S3_SIGNED_URL_EXPIRE=3600              # Signed URL expiry (seconds)
S3_MAX_FILE_SIZE=10485760              # Max file size (10MB)

# =============================================================================
# REDIS CONFIGURATION
# =============================================================================
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=                        # Redis password (if required)
REDIS_DB=0                            # Redis database number
REDIS_KEY_PREFIX=mern_app:            # Key prefix for namespacing

# =============================================================================
# RATE LIMITING
# =============================================================================
RATE_LIMIT_WINDOW_MS=900000           # Rate limit window (15 minutes)
RATE_LIMIT_MAX_REQUESTS=100           # Max requests per window
AUTH_RATE_LIMIT_WINDOW_MS=900000      # Auth-specific rate limit window
AUTH_RATE_LIMIT_MAX_REQUESTS=5        # Max auth attempts per window

# =============================================================================
# SECURITY CONFIGURATION
# =============================================================================
MAX_LOGIN_ATTEMPTS=5                  # Account lockout threshold
LOCKOUT_TIME=30m                      # Account lockout duration
MIN_PASSWORD_LENGTH=8                 # Minimum password length
REQUIRE_UPPERCASE=true                # Password must have uppercase
REQUIRE_LOWERCASE=true                # Password must have lowercase
REQUIRE_NUMBERS=true                  # Password must have numbers
REQUIRE_SPECIAL_CHARS=true            # Password must have special chars

# =============================================================================
# EMAIL CONFIGURATION
# =============================================================================
# SMTP (Development)
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USERNAME=your_mailtrap_username
EMAIL_PASSWORD=your_mailtrap_password
EMAIL_FROM=noreply@yourapp.com
EMAIL_FROM_NAME=Your App Name

# SendGrid (Production)
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@yourapp.com
SENDGRID_FROM_NAME=Your App Name

# =============================================================================
# FEATURE FLAGS
# =============================================================================
ENABLE_SWAGGER=true                   # Enable API documentation
ENABLE_RATE_LIMITING=true             # Enable rate limiting
ENABLE_CORS=true                      # Enable CORS
ENABLE_COMPRESSION=true               # Enable response compression
ENABLE_HELMET=true                    # Enable security headers
ENABLE_MORGAN_LOGGING=true            # Enable HTTP request logging
```

#### **Configuration Validation**

The system automatically validates required variables and provides helpful error messages:

```javascript
// Automatic validation on startup
const requiredEnvVars = [
  'NODE_ENV',
  'PORT', 
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET'
];

// Type conversion and defaults
const config = {
  server: {
    port: parseInt(process.env.PORT, 10) || 5000,
    env: process.env.NODE_ENV || 'development'
  },
  // ... other configurations
};
```

---

## 🔐 Authentication & Security

### **Authentication Flow**

#### **1. User Registration**
```mermaid
sequenceDiagram
    Client->>API: POST /auth/register
    API->>Validation: Validate input
    API->>Database: Check email exists
    API->>Password: Hash password (bcrypt)
    API->>Database: Create user
    API->>Email: Send verification email
    API->>Client: Return success message
```

#### **2. User Login**
```mermaid
sequenceDiagram
    Client->>API: POST /auth/login
    API->>Database: Find user by email
    API->>Password: Compare password
    API->>JWT: Generate access token (15min)
    API->>JWT: Generate refresh token (30d)
    API->>Database: Store refresh token
    API->>Client: Return tokens + user data
```

#### **3. Token Refresh**
```mermaid
sequenceDiagram
    Client->>API: POST /auth/refresh-token
    API->>JWT: Verify refresh token
    API->>Database: Check token exists
    API->>JWT: Generate new access token
    API->>JWT: Generate new refresh token
    API->>Database: Update stored token
    API->>Client: Return new tokens
```

### **Security Features Implementation**

#### **Password Security**
```javascript
// Password hashing (12 rounds for security)
const hashedPassword = await bcrypt.hash(password, 12);

// Password strength validation
const passwordRequirements = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true, 
  requireNumbers: true,
  requireSpecialChars: true
};
```

#### **Account Lockout System**
```javascript
// Lockout after 5 failed attempts
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_TIME = 30 * 60 * 1000; // 30 minutes

// Automatic lockout handling
if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
  user.lockUntil = new Date(Date.now() + LOCKOUT_TIME);
}
```

#### **Rate Limiting Configuration**
```javascript
// General API rate limiting
const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests from this IP'
});

// Strict auth rate limiting  
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  skipSuccessfulRequests: true
});
```

#### **JWT Token Management**
```javascript
// Access token (short-lived)
const accessToken = jwt.sign(payload, JWT_SECRET, {
  expiresIn: '15m'
});

// Refresh token (long-lived)
const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, {
  expiresIn: '30d'
});

// Token rotation on refresh
user.refreshTokens = user.refreshTokens.filter(token => token !== oldToken);
user.refreshTokens.push(newRefreshToken);
```

#### **Security Headers (Helmet.js)**
```javascript
const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  }
};
```

---

## 🗄️ Database & Models

### **MongoDB Integration**

#### **Connection Management**
```javascript
// Professional connection with retry logic
class DatabaseConfig {
  async connect() {
    const options = {
      maxPoolSize: 10,           // Maximum connections
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      bufferMaxEntries: 0,
      retryWrites: true,
      w: 'majority'
    };
    
    await this.connectWithRetry(uri, options);
  }
  
  async connectWithRetry(uri, options) {
    // Exponential backoff retry logic
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        await mongoose.connect(uri, options);
        return;
      } catch (error) {
        const delay = this.retryDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
}
```

#### **Health Monitoring**
```javascript
// Database health check
async healthCheck() {
  try {
    const adminDb = mongoose.connection.db.admin();
    const result = await adminDb.ping();
    
    return {
      status: 'healthy',
      ping: result.ok === 1,
      connection: this.getConnectionStatus(),
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
}
```

### **User Model (`src/models/User.js`)**

#### **Schema Definition**
```javascript
const userSchema = new mongoose.Schema({
  // Basic Information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, 'Please provide a valid email']
  },
  
  // Authentication
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false // Don't include in queries by default
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'moderator'],
    default: 'user'
  },
  
  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  
  // Security
  loginAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: Date,
  refreshTokens: [String],
  
  // Profile Information
  phone: {
    type: String,
    validate: {
      validator: function(v) {
        return !v || validator.isMobilePhone(v);
      },
      message: 'Please provide a valid phone number'
    }
  },
  dateOfBirth: Date,
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  avatar: String,
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  
  // Preferences
  preferences: {
    theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'light'
    },
    language: {
      type: String,
      default: 'en'
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: false }
    }
  },
  
  // Timestamps
  lastLogin: Date,
  lastLoginIP: String,
  lastLoginUserAgent: String,
  passwordChangedAt: Date,
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  passwordResetToken: String,
  passwordResetExpires: Date
}, {
  timestamps: true, // Adds createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});
```

#### **Indexes for Performance**
```javascript
// Compound indexes for common queries
userSchema.index({ email: 1, isActive: 1 });
userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ lastLogin: -1 });

// Text index for search
userSchema.index({
  firstName: 'text',
  lastName: 'text',
  email: 'text'
});
```

#### **Virtual Fields**
```javascript
// Full name virtual
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Account locked virtual
userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});
```

#### **Middleware Hooks**
```javascript
// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 12);
  this.passwordChangedAt = new Date();
  next();
});

// Remove sensitive data from JSON output
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.refreshTokens;
  delete userObject.__v;
  return userObject;
};
```

### **Migration System (`src/scripts/migrate.js`)**

#### **Migration Structure**
```javascript
const migrations = [
  {
    name: '001_initial_setup',
    version: '1.0.0',
    description: 'Initial database setup and indexes',
    up: async () => {
      // Create indexes
      await User.collection.createIndex({ email: 1 }, { unique: true });
      await User.collection.createIndex({ role: 1 });
    },
    down: async () => {
      // Rollback changes
      await User.collection.dropIndexes();
    }
  }
];
```

#### **Migration Commands**
```bash
# Run pending migrations
npm run migrate up

# Rollback last migration  
npm run migrate down

# Show migration status
npm run migrate status
```

---

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/v1/auth/register` | Register new user | ❌ |
| POST | `/api/v1/auth/login` | User login | ❌ |
| POST | `/api/v1/auth/logout` | User logout | ✅ |
| POST | `/api/v1/auth/refresh-token` | Refresh access token | ❌ |
| POST | `/api/v1/auth/forgot-password` | Request password reset | ❌ |
| PATCH | `/api/v1/auth/reset-password/:token` | Reset password | ❌ |
| PATCH | `/api/v1/auth/verify-email/:token` | Verify email | ❌ |
| PATCH | `/api/v1/auth/change-password` | Change password | ✅ |

### User Management Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/v1/users` | Get all users | ✅ (Admin) |
| GET | `/api/v1/users/me` | Get current user | ✅ |
| GET | `/api/v1/users/:id` | Get user by ID | ✅ (Admin) |
| PATCH | `/api/v1/users/me` | Update current user | ✅ |
| PATCH | `/api/v1/users/:id` | Update user | ✅ (Admin) |
| DELETE | `/api/v1/users/:id` | Delete user | ✅ (Admin) |
| GET | `/api/v1/users/stats/overview` | User statistics | ✅ (Admin) |

### Health Checks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Basic health check |
| GET | `/health/detailed` | Detailed health with dependencies |
| GET | `/health/ready` | Readiness probe (K8s) |
| GET | `/health/live` | Liveness probe (K8s) |

## 🔧 Configuration

### Environment Variables

The application uses environment variables for configuration. Copy `.env.example` to `.env` and update the values:

#### Required Variables
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mern_boilerplate
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
JWT_REFRESH_SECRET=your_refresh_token_secret_minimum_32_characters_long
```

#### Optional Variables
```env
# AWS Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name

# Email Configuration
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USERNAME=your_username
EMAIL_PASSWORD=your_password

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
LOG_TO_FILE=false
```

### Centralized Configuration

All configuration is managed through `src/config/index.js`. This provides:
- Environment variable validation
- Type conversion and defaults
- Configuration grouping by feature
- Easy access throughout the application

```javascript
const { server, database, jwt, aws } = require('./config');

// Instead of process.env.PORT
const port = server.port;

// Instead of process.env.MONGODB_URI
const dbUri = database.uri;
```

## 🛠️ Available Scripts

```bash
# Development
npm run dev              # Start development server with nodemon
npm start               # Start production server

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run format          # Format code with Prettier
npm run format:check    # Check code formatting

# Testing
npm test               # Run tests
npm run test:watch     # Run tests in watch mode
npm run test:coverage  # Run tests with coverage

# Database
npm run seed           # Seed database with sample data
npm run migrate        # Run database migrations

# Docker
npm run docker:build   # Build Docker image
npm run docker:run     # Run Docker container
npm run docker:compose # Start with docker-compose
```

## 🔒 Security Features

### Authentication Security
- JWT tokens with configurable expiration
- Refresh token rotation
- Account lockout after failed attempts
- Password strength validation
- Email verification required

### Request Security
- Rate limiting per IP and user
- Request size limits
- Input validation and sanitization
- MongoDB injection protection
- XSS protection
- CORS configuration

### Data Security
- Password hashing with bcrypt
- Sensitive data exclusion from responses
- Secure headers with Helmet.js
- Environment-based security settings

## 📊 Logging

The application uses Winston for comprehensive logging:

### Log Levels
- **Error**: Application errors and exceptions
- **Warn**: Warning messages and deprecated features
- **Info**: General application information
- **HTTP**: HTTP request/response logs
- **Debug**: Detailed debugging information

### Log Outputs
- **Console**: Development environment with colors
- **Files**: Production environment with daily rotation
- **Structured**: JSON format with metadata

### Custom Logging Methods
```javascript
const logger = require('./utils/logger');

// Standard logging
logger.info('User registered', { userId, email });
logger.error('Database error', { error: error.message });

// Specialized logging
logger.logAuth('login', userId, true, { ip, userAgent });
logger.logDatabase('find', 'users', 150);
logger.logRequest(req, res, responseTime);
```

## 🧪 Testing

The boilerplate includes comprehensive testing setup:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure
- **Unit Tests**: Individual functions and methods
- **Integration Tests**: API endpoints and database operations
- **Security Tests**: Authentication and authorization
- **Performance Tests**: Load and stress testing

## 🚀 Deployment

### Environment Setup

#### Development
```env
NODE_ENV=development
LOG_LEVEL=debug
ENABLE_SWAGGER=true
```

#### Production
```env
NODE_ENV=production
LOG_LEVEL=info
LOG_TO_FILE=true
ENABLE_RATE_LIMITING=true
```

### Docker Deployment

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Docker Compose

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
    depends_on:
      - mongodb
      - redis
  
  mongodb:
    image: mongo:5.0
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  mongodb_data:
```

### AWS Deployment

The application is ready for AWS deployment with:
- **EC2**: Direct server deployment
- **ECS**: Container orchestration
- **Lambda**: Serverless deployment (with modifications)
- **Elastic Beanstalk**: Platform-as-a-Service

## 🔧 Customization

### Adding New Routes

1. Create controller in `src/controllers/`
2. Create service in `src/services/`
3. Create routes in `src/routes/`
4. Add to main router in `src/server.js`

### Adding New Middleware

1. Create middleware in `src/middlewares/`
2. Add to security middleware or route-specific
3. Update documentation

### Adding New Models

1. Create model in `src/models/`
2. Add validation and indexes
3. Create corresponding service methods
4. Add to database seeding if needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards
- Follow ESLint configuration
- Write comprehensive tests
- Update documentation
- Follow conventional commits

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🙏 Acknowledgments

- Built with industry best practices
- Inspired by enterprise-grade applications
- Community-driven improvements
- 30+ years of collective development experience

---

**Happy Coding! 🚀**

### **Service Layer Architecture**

The service layer contains all business logic and acts as an intermediary between controllers and models. This separation ensures clean, testable, and maintainable code.

#### **Authentication Service (`src/services/authService.js`)**

```javascript
class AuthService {
  /**
   * Register new user with email verification
   */
  async register(userData) {
    const { email, password, firstName, lastName } = userData;
    
    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw AppError.conflict('User with this email already exists');
    }
    
    // Validate password strength
    this.validatePasswordStrength(password);
    
    // Create user with verification token
    const emailVerificationToken = this.generateEmailVerificationToken();
    const user = await User.create({
      email: email.toLowerCase(),
      password: await this.hashPassword(password),
      firstName,
      lastName,
      emailVerificationToken,
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });
    
    // Send verification email
    await emailService.sendVerificationEmail(user.email, emailVerificationToken);
    
    return this.sanitizeUser(user);
  }
  
  /**
   * Login with account lockout protection
   */
  async login(email, password, ipAddress, userAgent) {
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password +loginAttempts +lockUntil');
    
    if (!user || user.isLocked) {
      throw AppError.unauthorized('Invalid credentials or account locked');
    }
    
    const isPasswordValid = await this.comparePassword(password, user.password);
    if (!isPasswordValid) {
      await this.handleFailedLogin(user);
      throw AppError.unauthorized('Invalid credentials');
    }
    
    // Reset login attempts and update login info
    await this.handleSuccessfulLogin(user, ipAddress, userAgent);
    
    // Generate tokens
    const tokens = await this.generateTokens(user);
    
    return {
      user: this.sanitizeUser(user),
      tokens
    };
  }
  
  /**
   * Generate JWT tokens with rotation
   */
  async generateTokens(user) {
    const payload = {
      id: user._id,
      email: user.email,
      role: user.role
    };
    
    const accessToken = jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn
    });
    
    const refreshToken = jwt.sign(payload, jwtConfig.refreshSecret, {
      expiresIn: jwtConfig.refreshExpiresIn
    });
    
    // Store refresh token (limit to 5 active tokens)
    user.refreshTokens = user.refreshTokens || [];
    user.refreshTokens.push(refreshToken);
    if (user.refreshTokens.length > 5) {
      user.refreshTokens = user.refreshTokens.slice(-5);
    }
    await user.save();
    
    return { accessToken, refreshToken, expiresIn: jwtConfig.expiresIn };
  }
}
```

#### **User Service (`src/services/userService.js`)**

```javascript
class UserService {
  /**
   * Get users with advanced filtering and pagination
   */
  async getAllUsers(queryString) {
    const features = new ApiFeatures(User.find(), queryString)
      .filter()
      .search()
      .sort()
      .limitFields()
      .paginate();
    
    const result = await features.executeWithCount();
    
    return {
      users: result.data,
      pagination: result.pagination
    };
  }
  
  /**
   * Update user profile with validation
   */
  async updateUserProfile(userId, updateData) {
    const allowedFields = [
      'firstName', 'lastName', 'phone', 'dateOfBirth', 
      'address', 'bio', 'preferences', 'avatar'
    ];
    
    const filteredData = {};
    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredData[key] = updateData[key];
      }
    });
    
    const user = await User.findByIdAndUpdate(
      userId,
      filteredData,
      { new: true, runValidators: true }
    );
    
    if (!user) {
      throw AppError.notFound('User');
    }
    
    return user;
  }
  
  /**
   * Get user statistics for admin dashboard
   */
  async getUserStats() {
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
          }
        }
      }
    ]);
    
    return stats[0] || {};
  }
}
```

#### **Email Service (`src/services/emailService.js`)**

```javascript
class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.init();
  }
  
  /**
   * Initialize email service based on environment
   */
  init() {
    if (isDevelopment()) {
      this.setupSMTPTransporter(); // Mailtrap for development
    } else {
      this.setupSendGridTransporter(); // SendGrid for production
    }
  }
  
  /**
   * Send welcome email with HTML template
   */
  async sendWelcomeEmail(email, firstName) {
    const subject = 'Welcome to Our Platform!';
    const html = this.generateWelcomeEmailHTML(firstName);
    const text = this.generateWelcomeEmailText(firstName);
    
    return this.sendEmail({
      to: email,
      subject,
      html,
      text
    });
  }
  
  /**
   * Send email verification with secure token
   */
  async sendVerificationEmail(email, token) {
    const verificationUrl = `${client.url}/verify-email?token=${token}`;
    const subject = 'Verify Your Email Address';
    const html = this.generateVerificationEmailHTML(verificationUrl);
    
    return this.sendEmail({
      to: email,
      subject,
      html
    });
  }
  
  /**
   * Generate professional HTML email templates
   */
  generateWelcomeEmailHTML(firstName) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #007bff; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background: #007bff; 
            color: white; 
            text-decoration: none; 
            border-radius: 4px; 
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome ${firstName}!</h1>
          </div>
          <div class="content">
            <p>Thank you for joining our platform. We're excited to have you on board!</p>
            <p style="text-align: center;">
              <a href="${client.url}/dashboard" class="button">Get Started</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}
```

#### **File Service (`src/services/fileService.js`)**

```javascript
class FileService {
  /**
   * Upload single file with processing
   */
  async uploadSingleFile(file, options = {}) {
    const {
      folder = 'uploads',
      resize = null,
      quality = 90,
      format = null
    } = options;
    
    // Generate unique filename
    const filename = this.generateFilename(file.originalname);
    const key = `${folder}/${filename}`;
    
    let processedBuffer = file.buffer;
    
    // Process image if needed
    if (this.isImage(file.mimetype) && (resize || format || quality < 100)) {
      processedBuffer = await this.processImage(file.buffer, {
        resize,
        quality,
        format
      });
    }
    
    // Upload to S3 or local storage
    let uploadResult;
    if (awsConfig.isConfigured) {
      uploadResult = await this.uploadToS3(processedBuffer, key, file.mimetype);
    } else {
      uploadResult = await this.uploadToLocal(processedBuffer, key);
    }
    
    return {
      ...uploadResult,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype
    };
  }
  
  /**
   * Process images with Sharp
   */
  async processImage(buffer, options = {}) {
    const { resize, quality = 90, format } = options;
    
    let sharpInstance = sharp(buffer);
    
    // Resize if specified
    if (resize) {
      if (typeof resize === 'object') {
        sharpInstance = sharpInstance.resize(resize.width, resize.height, {
          fit: resize.fit || 'cover',
          position: resize.position || 'center'
        });
      }
    }
    
    // Convert format if specified
    if (format) {
      switch (format.toLowerCase()) {
        case 'jpeg':
          sharpInstance = sharpInstance.jpeg({ quality });
          break;
        case 'png':
          sharpInstance = sharpInstance.png({ quality });
          break;
        case 'webp':
          sharpInstance = sharpInstance.webp({ quality });
          break;
      }
    }
    
    return await sharpInstance.toBuffer();
  }
}
```

---

## 🌐 API Routes & Controllers

### **Route Organization**

Routes are organized by feature and follow RESTful conventions:

```javascript
// src/routes/index.js - Main route aggregator
const router = express.Router();

router.use('/auth', authRoutes);      // Authentication routes
router.use('/users', userRoutes);     // User management routes  
router.use('/health', healthRoutes);  // Health check routes

// API root endpoint with documentation
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'MERN Backend Boilerplate API',
    version: process.env.API_VERSION || 'v1',
    endpoints: {
      auth: '/auth',
      users: '/users', 
      health: '/health'
    }
  });
});
```

### **Authentication Routes (`src/routes/authRoutes.js`)**

```javascript
const router = express.Router();

// Public routes (no authentication required)
router.post('/register', 
  authRateLimit(),
  ValidationUtils.validate(ValidationUtils.userValidation.register()),
  authController.register
);

router.post('/login',
  authRateLimit(),
  ValidationUtils.validate(ValidationUtils.userValidation.login()),
  authController.login
);

router.post('/refresh-token',
  authRateLimit(),
  authController.refreshToken
);

router.post('/forgot-password',
  authRateLimit(),
  ValidationUtils.validate(ValidationUtils.userValidation.forgotPassword()),
  authController.forgotPassword
);

router.patch('/reset-password/:token',
  authRateLimit(),
  ValidationUtils.validate(ValidationUtils.userValidation.resetPassword()),
  authController.resetPassword
);

router.patch('/verify-email/:token',
  authController.verifyEmail
);

// Protected routes (authentication required)
router.use(protect); // Apply authentication middleware

router.post('/logout', authController.logout);
router.post('/logout-all', authController.logoutAll);

router.patch('/change-password',
  ValidationUtils.validate(ValidationUtils.userValidation.changePassword()),
  authController.changePassword
);

router.get('/me', authController.getMe);
```

### **User Routes (`src/routes/userRoutes.js`)**

```javascript
const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// User profile routes
router.get('/me', userController.getMe);
router.patch('/me', 
  ValidationUtils.validate(ValidationUtils.userValidation.updateProfile()),
  userController.updateMe
);
router.delete('/me', userController.deleteMe);

// Admin-only routes
router.use(restrictTo('admin'));

router.get('/',
  ValidationUtils.validate(ValidationUtils.crudValidation.getAll(['createdAt', 'firstName', 'lastName', 'email'])),
  userController.getAllUsers
);

router.get('/stats/overview', userController.getUserStats);

router.route('/:id')
  .get(
    ValidationUtils.validate(ValidationUtils.crudValidation.getById()),
    userController.getUser
  )
  .patch(
    ValidationUtils.validate([
      ValidationUtils.commonRules.mongoId(),
      ...ValidationUtils.userValidation.updateProfile()
    ]),
    userController.updateUser
  )
  .delete(
    ValidationUtils.validate(ValidationUtils.crudValidation.delete()),
    userController.deleteUser
  );

// Bulk operations
router.patch('/bulk/update',
  ValidationUtils.validate([
    ValidationUtils.commonRules.array('userIds', { itemType: 'mongoId' }),
    ValidationUtils.commonRules.enum('role', ['user', 'admin', 'moderator']).optional(),
    body('isActive').optional().isBoolean()
  ]),
  userController.bulkUpdateUsers
);
```

### **Health Routes (`src/routes/healthRoutes.js`)**

```javascript
const router = express.Router();

// Basic health check
router.get('/', catchAsync(async (req, res) => {
  const uptime = process.uptime();
  const timestamp = new Date().toISOString();
  
  ApiResponse.success(res, 'API is healthy', {
    uptime: `${Math.floor(uptime / 60)}:${Math.floor(uptime % 60).toString().padStart(2, '0')}`,
    timestamp,
    environment: process.env.NODE_ENV,
    version: process.env.API_VERSION || 'v1'
  });
}));

// Detailed health check with dependencies
router.get('/detailed', catchAsync(async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    dependencies: {}
  };
  
  // Check database
  try {
    const dbHealth = await databaseConfig.healthCheck();
    health.dependencies.database = dbHealth;
  } catch (error) {
    health.dependencies.database = { status: 'unhealthy', error: error.message };
    health.status = 'degraded';
  }
  
  // Check AWS services
  try {
    const awsHealth = await awsConfig.healthCheck();
    health.dependencies.aws = awsHealth.aws;
  } catch (error) {
    health.dependencies.aws = { status: 'unhealthy', error: error.message };
  }
  
  const statusCode = health.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(health);
}));

// Kubernetes readiness probe
router.get('/ready', catchAsync(async (req, res) => {
  try {
    await databaseConfig.healthCheck();
    ApiResponse.success(res, 'Service is ready');
  } catch (error) {
    ApiResponse.error(res, 'Service not ready', 503);
  }
}));

// Kubernetes liveness probe  
router.get('/live', (req, res) => {
  ApiResponse.success(res, 'Service is alive');
});
```

### **Controller Pattern (`src/controllers/authController.js`)**

```javascript
class AuthController {
  /**
   * Register new user
   */
  register = catchAsync(async (req, res) => {
    const { email, password, firstName, lastName } = req.body;
    
    const user = await authService.register({
      email,
      password, 
      firstName,
      lastName
    });
    
    logger.logAuth('register', user.id, true, {
      email: user.email,
      ip: req.ip
    });
    
    ApiResponse.created(res, 'User registered successfully. Please check your email for verification.', {
      user
    });
  });
  
  /**
   * Login user
   */
  login = catchAsync(async (req, res) => {
    const { email, password } = req.body;
    const ipAddress = req.ip;
    const userAgent = req.get('User-Agent');
    
    const result = await authService.login(email, password, ipAddress, userAgent);
    
    // Set secure HTTP-only cookie for refresh token
    res.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });
    
    ApiResponse.success(res, 'Login successful', {
      user: result.user,
      accessToken: result.tokens.accessToken,
      expiresIn: result.tokens.expiresIn
    });
  });
  
  /**
   * Refresh access token
   */
  refreshToken = catchAsync(async (req, res) => {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
    
    if (!refreshToken) {
      throw AppError.unauthorized('Refresh token not provided');
    }
    
    const result = await authService.refreshToken(refreshToken);
    
    // Update refresh token cookie
    res.cookie('refreshToken', result.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });
    
    ApiResponse.success(res, 'Token refreshed successfully', {
      accessToken: result.tokens.accessToken,
      expiresIn: result.tokens.expiresIn
    });
  });
}

module.exports = new AuthController();
```

---

## 🔧 Middleware System

### **Authentication Middleware (`src/middlewares/auth.js`)**

```javascript
/**
 * Protect routes - verify JWT token
 */
const protect = catchAsync(async (req, res, next) => {
  // Get token from header
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  if (!token) {
    throw AppError.unauthorized('Access token required');
  }
  
  // Verify token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  
  // Check if user still exists
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    throw AppError.unauthorized('User no longer exists');
  }
  
  // Check if user is active
  if (!currentUser.isActive) {
    throw AppError.forbidden('Account has been deactivated');
  }
  
  // Check if password was changed after token was issued
  if (authService.wasPasswordChangedAfter(currentUser, decoded.iat)) {
    throw AppError.unauthorized('Password recently changed. Please log in again.');
  }
  
  // Grant access
  req.user = currentUser;
  next();
});

/**
 * Restrict access to specific roles
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw AppError.forbidden('Insufficient permissions');
    }
    next();
  };
};

/**
 * Rate limiting for authentication endpoints
 */
const authRateLimit = () => {
  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per window
    message: {
      error: 'Too many authentication attempts',
      retryAfter: 900
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true
  });
};
```

### **Security Middleware (`src/middlewares/security.js`)**

```javascript
/**
 * CORS configuration
 */
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = process.env.CORS_ORIGIN.split(',');
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Origin', 'X-Requested-With', 'Content-Type', 
    'Accept', 'Authorization', 'X-Request-ID'
  ]
};

/**
 * Security headers configuration
 */
const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
};

/**
 * Request ID middleware for tracing
 */
const requestId = (req, res, next) => {
  const requestId = req.headers['x-request-id'] || uuidv4();
  req.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
};

/**
 * Data sanitization middleware
 */
const sanitizeData = (req, res, next) => {
  const sanitizeObject = (obj) => {
    if (obj && typeof obj === 'object') {
      for (const key in obj) {
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          sanitizeObject(obj[key]);
        } else if (typeof obj[key] === 'string') {
          // Remove potential script tags
          obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        }
      }
    }
  };
  
  if (req.body) sanitizeObject(req.body);
  if (req.query) sanitizeObject(req.query);
  if (req.params) sanitizeObject(req.params);
  
  next();
};
```

### **Error Handling Middleware (`src/middlewares/errorHandler.js`)**

```javascript
/**
 * Global error handler
 */
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';
  
  // Log error with context
  logger.logError(err, req);
  
  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, req, res);
  } else {
    sendErrorProd(err, req, res);
  }
};

/**
 * Development error response (detailed)
 */
const sendErrorDev = (err, req, res) => {
  ApiResponse.error(res, err.message, err.statusCode, err.errorCode, {
    stack: err.stack,
    error: err,
    requestId: req.requestId
  });
};

/**
 * Production error response (sanitized)
 */
const sendErrorProd = (err, req, res) => {
  // Operational errors: send message to client
  if (err.isOperational) {
    ApiResponse.error(res, err.message, err.statusCode, err.errorCode);
  } else {
    // Programming errors: don't leak details
    logger.error('Programming Error', {
      error: err,
      requestId: req.requestId
    });
    
    ApiResponse.error(res, 'Something went wrong!', 500, 'INTERNAL_ERROR');
  }
};

/**
 * Handle specific error types
 */
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return AppError.badRequest(message);
};

const handleDuplicateFieldsDB = (err) => {
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `Duplicate field value: ${value}. Please use another value!`;
  return AppError.badRequest(message);
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return AppError.badRequest(message);
};

const handleJWTError = () => {
  return AppError.unauthorized('Invalid token. Please log in again!');
};

const handleJWTExpiredError = () => {
  return AppError.unauthorized('Your token has expired! Please log in again.');
};
```

---

## 📊 Logging & Monitoring

### **Winston Logging Configuration (`src/utils/logger.js`)**

```javascript
// Log levels with priorities
const levels = {
  error: 0,
  warn: 1, 
  info: 2,
  http: 3,
  debug: 4
};

// Create logger with multiple transports
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  levels,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    // Console transport for development
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    
    // File transports for production
    new DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxSize: '20m',
      maxFiles: '14d'
    }),
    
    new DailyRotateFile({
      filename: 'logs/combined-%DATE%.log', 
      datePattern: 'YYYY-MM-DD',
      maxSize: '20m',
      maxFiles: '14d'
    })
  ]
});

// Custom logging methods
logger.logAuth = (action, userId, success, details = {}) => {
  logger.info('Authentication Event', {
    action,
    userId,
    success,
    timestamp: new Date().toISOString(),
    ...details
  });
};

logger.logRequest = (req, res, responseTime) => {
  logger.http('HTTP Request', {
    method: req.method,
    url: req.url,
    statusCode: res.statusCode,
    responseTime: `${responseTime}ms`,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    userId: req.user?.id,
    requestId: req.requestId
  });
};

logger.logError = (error, req = null) => {
  const errorInfo = {
    message: error.message,
    stack: error.stack,
    statusCode: error.statusCode,
    isOperational: error.isOperational
  };
  
  if (req) {
    errorInfo.request = {
      method: req.method,
      url: req.url,
      headers: req.headers,
      body: req.body,
      params: req.params,
      query: req.query,
      userId: req.user?.id,
      ip: req.ip,
      requestId: req.requestId
    };
  }
  
  logger.error('Application Error', errorInfo);
};
```

### **Performance Monitoring**

```javascript
// Request timing middleware
const requestTimer = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.logRequest(req, res, duration);
    
    // Log slow requests
    if (duration > 1000) {
      logger.warn('Slow Request', {
        method: req.method,
        url: req.url,
        duration: `${duration}ms`,
        requestId: req.requestId
      });
    }
  });
  
  next();
};

// Memory usage monitoring
const monitorMemory = () => {
  const usage = process.memoryUsage();
  logger.info('Memory Usage', {
    rss: `${Math.round(usage.rss / 1024 / 1024)}MB`,
    heapTotal: `${Math.round(usage.heapTotal / 1024 / 1024)}MB`,
    heapUsed: `${Math.round(usage.heapUsed / 1024 / 1024)}MB`,
    external: `${Math.round(usage.external / 1024 / 1024)}MB`
  });
};

// Monitor memory every 5 minutes
setInterval(monitorMemory, 5 * 60 * 1000);
```

---

## 🧪 Testing Strategy

### **Testing Framework Setup**

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/scripts/**',
    '!src/config/**'
  ],
  testMatch: [
    '**/__tests__/**/*.js',
    '**/?(*.)+(spec|test).js'
  ],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js']
};
```

### **Test Categories**

#### **1. Unit Tests**
```javascript
// tests/unit/services/authService.test.js
describe('AuthService', () => {
  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'John',
        lastName: 'Doe'
      };
      
      const result = await authService.register(userData);
      
      expect(result).toHaveProperty('id');
      expect(result.email).toBe(userData.email.toLowerCase());
      expect(result).not.toHaveProperty('password');
    });
    
    it('should throw error for duplicate email', async () => {
      // Create user first
      await User.create({
        email: 'existing@example.com',
        password: 'hashedpassword',
        firstName: 'Jane',
        lastName: 'Doe'
      });
      
      const userData = {
        email: 'existing@example.com',
        password: 'Password123!',
        firstName: 'John',
        lastName: 'Doe'
      };
      
      await expect(authService.register(userData))
        .rejects
        .toThrow('User with this email already exists');
    });
  });
});
```

#### **2. Integration Tests**
```javascript
// tests/integration/auth.test.js
describe('Authentication Endpoints', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should register a new user', async () => {
      const userData = {
        email: 'newuser@example.com',
        password: 'Password123!',
        firstName: 'New',
        lastName: 'User'
      };
      
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(201);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user).not.toHaveProperty('password');
    });
    
    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({})
        .expect(422);
      
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });
  
  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      // Create test user
      await User.create({
        email: 'testuser@example.com',
        password: await bcrypt.hash('Password123!', 12),
        firstName: 'Test',
        lastName: 'User',
        isEmailVerified: true
      });
    });
    
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'testuser@example.com',
          password: 'Password123!'
        })
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.user.email).toBe('testuser@example.com');
    });
    
    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'testuser@example.com',
          password: 'wrongpassword'
        })
        .expect(401);
      
      expect(response.body.success).toBe(false);
    });
  });
});
```

#### **3. Security Tests**
```javascript
// tests/security/security.test.js
describe('Security Tests', () => {
  describe('Rate Limiting', () => {
    it('should limit authentication attempts', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };
      
      // Make 5 failed attempts
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/api/v1/auth/login')
          .send(loginData)
          .expect(401);
      }
      
      // 6th attempt should be rate limited
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(429);
      
      expect(response.body.error).toContain('Too many');
    });
  });
  
  describe('Input Validation', () => {
    it('should sanitize malicious input', async () => {
      const maliciousData = {
        email: 'test@example.com',
        firstName: '<script>alert("xss")</script>',
        lastName: 'User'
      };
      
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(maliciousData);
      
      // Script tags should be removed
      expect(response.body.data?.user?.firstName)
        .not.toContain('<script>');
    });
  });
});
```

### **Test Commands**
```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- auth.test.js

# Run tests matching pattern
npm test -- --testNamePattern="login"
```

---

## 🚀 Deployment Guide

### **Environment Setup**

#### **Development Environment**
```env
NODE_ENV=development
LOG_LEVEL=debug
ENABLE_SWAGGER=true
ENABLE_MORGAN_LOGGING=true
```

#### **Staging Environment**
```env
NODE_ENV=staging
LOG_LEVEL=info
LOG_TO_FILE=true
ENABLE_RATE_LIMITING=true
ENABLE_CORS=true
```

#### **Production Environment**
```env
NODE_ENV=production
LOG_LEVEL=warn
LOG_TO_FILE=true
ENABLE_RATE_LIMITING=true
ENABLE_COMPRESSION=true
ENABLE_HELMET=true
```

### **Docker Deployment**

#### **Multi-stage Dockerfile**
```dockerfile
# Development stage
FROM node:18-alpine AS development
WORKDIR /app
COPY package*.json ./
RUN npm ci --include=dev
COPY . .
USER node
EXPOSE 5000
CMD ["npm", "run", "dev"]

# Production stage
FROM node:18-alpine AS production
WORKDIR /app
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force
COPY --chown=nodejs:nodejs . .
USER nodejs
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1
EXPOSE 5000
CMD ["npm", "start"]
```

#### **Docker Compose Stack**
```yaml
version: '3.8'
services:
  app:
    build:
      context: .
      target: production
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongodb:27017/mern_boilerplate
      - REDIS_URL=redis://redis:6379
    depends_on:
      - mongodb
      - redis
    restart: unless-stopped
    
  mongodb:
    image: mongo:6.0
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    restart: unless-stopped
    
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped
    
volumes:
  mongodb_data:
  redis_data:
```

### **AWS Deployment**

#### **EC2 Deployment**
```bash
# Install Node.js and PM2
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2

# Clone and setup application
git clone <your-repo>
cd boiler-plate
npm install --production

# Start with PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

#### **PM2 Configuration**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'mern-backend',
    script: 'src/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

#### **ECS Deployment**
```json
{
  "family": "mern-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "mern-backend",
      "image": "your-account.dkr.ecr.region.amazonaws.com/mern-backend:latest",
      "portMappings": [
        {
          "containerPort": 5000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "MONGODB_URI",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:mongodb-uri"
        }
      ],
      "healthCheck": {
        "command": ["CMD-SHELL", "curl -f http://localhost:5000/health || exit 1"],
        "interval": 30,
        "timeout": 5,
        "retries": 3
      },
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/mern-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### **Kubernetes Deployment**

#### **Deployment Manifest**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mern-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: mern-backend
  template:
    metadata:
      labels:
        app: mern-backend
    spec:
      containers:
      - name: mern-backend
        image: mern-backend:latest
        ports:
        - containerPort: 5000
        env:
        - name: NODE_ENV
          value: "production"
        - name: MONGODB_URI
          valueFrom:
            secretKeyRef:
              name: mongodb-secret
              key: uri
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health/live
            port: 5000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health/ready
            port: 5000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: mern-backend-service
spec:
  selector:
    app: mern-backend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 5000
  type: LoadBalancer
```

---

## 🔧 Customization Guide

### **Adding New Features**

#### **1. Adding a New Model**
```javascript
// src/models/Product.js
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: mongoose.Schema.ObjectId,
    ref: 'Category',
    required: [true, 'Product category is required']
  },
  images: [String],
  inStock: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1, inStock: 1 });
productSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Product', productSchema);
```

#### **2. Adding a New Service**
```javascript
// src/services/productService.js
class ProductService {
  async createProduct(productData, userId) {
    const product = await Product.create({
      ...productData,
      createdBy: userId
    });
    
    return product.populate('category createdBy', 'name firstName lastName');
  }
  
  async getProducts(queryString) {
    const features = new ApiFeatures(Product.find(), queryString)
      .filter()
      .search()
      .sort()
      .limitFields()
      .paginate();
    
    const result = await features.executeWithCount();
    
    return {
      products: result.data,
      pagination: result.pagination
    };
  }
  
  async updateProduct(productId, updateData, userId) {
    const product = await Product.findById(productId);
    
    if (!product) {
      throw AppError.notFound('Product');
    }
    
    // Check ownership or admin role
    if (product.createdBy.toString() !== userId && req.user.role !== 'admin') {
      throw AppError.forbidden('You can only update your own products');
    }
    
    Object.assign(product, updateData);
    await product.save();
    
    return product;
  }
}

module.exports = new ProductService();
```

#### **3. Adding New Routes**
```javascript
// src/routes/productRoutes.js
const express = require('express');
const productController = require('../controllers/productController');
const { protect, restrictTo } = require('../middlewares/auth');
const ValidationUtils = require('../utils/validation');

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

router.route('/')
  .get(
    ValidationUtils.validate(ValidationUtils.crudValidation.getAll(['name', 'price', 'createdAt'])),
    productController.getAllProducts
  )
  .post(
    ValidationUtils.validate([
      ValidationUtils.commonRules.name('name'),
      body('description').notEmpty().isLength({ max: 1000 }),
      body('price').isNumeric().isFloat({ min: 0 }),
      ValidationUtils.commonRules.mongoId('category')
    ]),
    productController.createProduct
  );

router.route('/:id')
  .get(
    ValidationUtils.validate(ValidationUtils.crudValidation.getById()),
    productController.getProduct
  )
  .patch(
    ValidationUtils.validate([
      ValidationUtils.commonRules.mongoId(),
      ValidationUtils.commonRules.name('name').optional(),
      body('description').optional().isLength({ max: 1000 }),
      body('price').optional().isNumeric().isFloat({ min: 0 })
    ]),
    productController.updateProduct
  )
  .delete(
    ValidationUtils.validate(ValidationUtils.crudValidation.delete()),
    productController.deleteProduct
  );

module.exports = router;
```

#### **4. Adding New Controller**
```javascript
// src/controllers/productController.js
const productService = require('../services/productService');
const ApiResponse = require('../utils/apiResponse');
const { catchAsync } = require('../utils/catchAsync');

class ProductController {
  getAllProducts = catchAsync(async (req, res) => {
    const result = await productService.getProducts(req.query);
    
    ApiResponse.paginated(res, result.products, result.pagination);
  });
  
  createProduct = catchAsync(async (req, res) => {
    const product = await productService.createProduct(req.body, req.user.id);
    
    ApiResponse.created(res, 'Product created successfully', { product });
  });
  
  getProduct = catchAsync(async (req, res) => {
    const product = await productService.getProductById(req.params.id);
    
    ApiResponse.success(res, 'Product retrieved successfully', { product });
  });
  
  updateProduct = catchAsync(async (req, res) => {
    const product = await productService.updateProduct(
      req.params.id, 
      req.body, 
      req.user.id
    );
    
    ApiResponse.success(res, 'Product updated successfully', { product });
  });
  
  deleteProduct = catchAsync(async (req, res) => {
    await productService.deleteProduct(req.params.id, req.user.id);
    
    ApiResponse.noContent(res, 'Product deleted successfully');
  });
}

module.exports = new ProductController();
```

### **Extending Validation**

#### **Custom Validation Rules**
```javascript
// src/utils/validation.js - Add to ValidationUtils class
static productValidation = {
  create: () => [
    ValidationUtils.commonRules.name('name'),
    body('description')
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters'),
    body('price')
      .isNumeric()
      .withMessage('Price must be a number')
      .isFloat({ min: 0 })
      .withMessage('Price cannot be negative'),
    ValidationUtils.commonRules.mongoId('category'),
    body('images')
      .optional()
      .isArray({ max: 5 })
      .withMessage('Maximum 5 images allowed'),
    body('images.*')
      .optional()
      .isURL()
      .withMessage('Each image must be a valid URL')
  ],
  
  update: () => [
    ValidationUtils.commonRules.mongoId(),
    ValidationUtils.commonRules.name('name').optional(),
    body('description')
      .optional()
      .isLength({ max: 1000 })
      .withMessage('Description cannot exceed 1000 characters'),
    body('price')
      .optional()
      .isNumeric()
      .withMessage('Price must be a number')
      .isFloat({ min: 0 })
      .withMessage('Price cannot be negative')
  ]
};
```

### **Adding Custom Middleware**

#### **Ownership Check Middleware**
```javascript
// src/middlewares/ownership.js
const checkOwnership = (Model, ownerField = 'createdBy') => {
  return catchAsync(async (req, res, next) => {
    const document = await Model.findById(req.params.id);
    
    if (!document) {
      throw AppError.notFound('Resource');
    }
    
    // Admin can access everything
    if (req.user.role === 'admin') {
      req.document = document;
      return next();
    }
    
    // Check ownership
    if (document[ownerField].toString() !== req.user.id) {
      throw AppError.forbidden('You can only access your own resources');
    }
    
    req.document = document;
    next();
  });
};

module.exports = { checkOwnership };
```

### **Environment-Specific Configuration**

#### **Feature Flags**
```javascript
// src/config/index.js - Add feature flags
const features = {
  // Core features
  swagger: process.env.ENABLE_SWAGGER === 'true',
  rateLimiting: process.env.ENABLE_RATE_LIMITING !== 'false',
  
  // New features
  productReviews: process.env.ENABLE_PRODUCT_REVIEWS === 'true',
  realTimeNotifications: process.env.ENABLE_REAL_TIME_NOTIFICATIONS === 'true',
  advancedAnalytics: process.env.ENABLE_ADVANCED_ANALYTICS === 'true',
  
  // Payment features
  stripePayments: process.env.ENABLE_STRIPE_PAYMENTS === 'true',
  paypalPayments: process.env.ENABLE_PAYPAL_PAYMENTS === 'true',
  
  // Social features
  socialLogin: process.env.ENABLE_SOCIAL_LOGIN === 'true',
  socialSharing: process.env.ENABLE_SOCIAL_SHARING === 'true'
};

// Usage in routes
if (config.features.productReviews) {
  router.use('/products/:id/reviews', reviewRoutes);
}
```

---

## 🐛 Troubleshooting

### **Common Issues & Solutions**

#### **1. Database Connection Issues**
```bash
# Error: MongoNetworkError: failed to connect to server
# Solution: Check MongoDB connection string and ensure MongoDB is running

# Check MongoDB status
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod

# Check connection string format
MONGODB_URI=mongodb://localhost:27017/database_name
# or for MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database_name
```

#### **2. JWT Token Issues**
```bash
# Error: JsonWebTokenError: invalid signature
# Solution: Ensure JWT_SECRET is consistent and at least 32 characters

# Generate secure JWT secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Check token expiration
# Error: TokenExpiredError: jwt expired
# Solution: Implement token refresh mechanism or increase token expiry
```

#### **3. Rate Limiting Issues**
```bash
# Error: Too many requests from this IP
# Solution: Adjust rate limiting configuration or implement user-based limiting

# Temporary solution: Clear Redis cache
redis-cli FLUSHALL

# Permanent solution: Adjust rate limits in config
RATE_LIMIT_MAX_REQUESTS=200
RATE_LIMIT_WINDOW_MS=900000
```

#### **4. File Upload Issues**
```bash
# Error: MulterError: File too large
# Solution: Increase file size limits

# In environment variables
S3_MAX_FILE_SIZE=20971520  # 20MB

# Error: AWS S3 access denied
# Solution: Check AWS credentials and bucket permissions
aws s3 ls s3://your-bucket-name  # Test access
```

#### **5. Email Service Issues**
```bash
# Error: SMTP connection failed
# Solution: Check email service configuration

# For development (Mailtrap)
EMAIL_HOST=smtp.mailtrap.io
EMAIL_PORT=2525
EMAIL_USERNAME=your_username
EMAIL_PASSWORD=your_password

# For production (SendGrid)
SENDGRID_API_KEY=your_api_key
```

### **Debugging Tools**

#### **1. Enable Debug Logging**
```env
LOG_LEVEL=debug
DEBUG_SQL=true
DEBUG_ROUTES=true
```

#### **2. Database Query Debugging**
```javascript
// Enable Mongoose debugging
mongoose.set('debug', true);

// Custom query logging
userSchema.pre(/^find/, function(next) {
  console.log('Query:', this.getQuery());
  console.log('Options:', this.getOptions());
  next();
});
```

#### **3. Request Debugging**
```javascript
// Add request debugging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, {
    headers: req.headers,
    body: req.body,
    query: req.query,
    params: req.params
  });
  next();
});
```

### **Performance Optimization**

#### **1. Database Optimization**
```javascript
// Add database indexes
userSchema.index({ email: 1, isActive: 1 });
userSchema.index({ createdAt: -1 });

// Use lean queries for read-only operations
const users = await User.find().lean();

// Use select to limit fields
const users = await User.find().select('firstName lastName email');

// Use pagination for large datasets
const users = await User.find()
  .limit(20)
  .skip((page - 1) * 20)
  .sort({ createdAt: -1 });
```

#### **2. Memory Optimization**
```javascript
// Monitor memory usage
const monitorMemory = () => {
  const usage = process.memoryUsage();
  if (usage.heapUsed > 500 * 1024 * 1024) { // 500MB
    logger.warn('High memory usage detected', usage);
  }
};

setInterval(monitorMemory, 60000); // Check every minute
```

#### **3. Response Optimization**
```javascript
// Enable compression
app.use(compression({
  level: 6,
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  }
}));

// Cache static responses
app.use('/api/v1/health', (req, res, next) => {
  res.set('Cache-Control', 'public, max-age=60'); // Cache for 1 minute
  next();
});
```

---

## 🤝 Contributing

### **Development Workflow**

#### **1. Setup Development Environment**
```bash
# Fork and clone the repository
git clone https://github.com/your-username/mern-backend-boilerplate.git
cd mern-backend-boilerplate

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start development server
npm run dev
```

#### **2. Code Standards**

**ESLint Configuration**
- Extends Airbnb base configuration
- Includes security and Node.js specific rules
- Integrates with Prettier for formatting

**Commit Message Format**
```
type(scope): description

feat(auth): add password reset functionality
fix(database): resolve connection timeout issue
docs(readme): update installation instructions
test(auth): add unit tests for login service
refactor(utils): improve error handling logic
```

**Branch Naming Convention**
```
feature/feature-name
bugfix/bug-description
hotfix/critical-issue
docs/documentation-update
```

#### **3. Pull Request Process**

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/new-feature
   ```

2. **Make Changes**
   - Write clean, documented code
   - Add tests for new functionality
   - Update documentation if needed

3. **Run Quality Checks**
   ```bash
   npm run lint
   npm run test
   npm run format:check
   ```

4. **Commit Changes**
   ```bash
   git add .
   git commit -m "feat(feature): add new feature description"
   ```

5. **Push and Create PR**
   ```bash
   git push origin feature/new-feature
   ```

#### **4. Code Review Checklist**

**Security**
- [ ] Input validation implemented
- [ ] Authentication/authorization checked
- [ ] No sensitive data in logs
- [ ] SQL injection prevention
- [ ] XSS protection

**Performance**
- [ ] Database queries optimized
- [ ] Proper indexing used
- [ ] Memory leaks prevented
- [ ] Caching implemented where appropriate

**Code Quality**
- [ ] Functions are small and focused
- [ ] Error handling implemented
- [ ] Tests written and passing
- [ ] Documentation updated
- [ ] No console.log statements

**Architecture**
- [ ] Follows established patterns
- [ ] Proper separation of concerns
- [ ] Dependencies properly injected
- [ ] Configuration externalized

### **Release Process**

#### **1. Version Numbering**
Follow Semantic Versioning (SemVer):
- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

#### **2. Release Checklist**
- [ ] All tests passing
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] Version bumped in package.json
- [ ] Security audit passed
- [ ] Performance benchmarks met

#### **3. Deployment**
```bash
# Create release branch
git checkout -b release/v1.2.0

# Update version
npm version minor

# Push release
git push origin release/v1.2.0

# Create pull request to main
# After merge, tag the release
git tag -a v1.2.0 -m "Release version 1.2.0"
git push origin v1.2.0
```

---

## 📄 License & Support

### **License**
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

### **Support Channels**
- 📧 **Email**: support@yourproject.com
- 💬 **Discord**: [Join our community](https://discord.gg/yourproject)
- 🐛 **Issues**: [GitHub Issues](https://github.com/yourproject/issues)
- 📚 **Documentation**: [Full Documentation](https://docs.yourproject.com)

### **Acknowledgments**
- Built with industry best practices from 30+ years of collective experience
- Inspired by enterprise-grade applications and open-source community
- Special thanks to all contributors and the Node.js ecosystem

---

**🎉 Congratulations! You now have a complete understanding of this professional MERN stack backend boilerplate. Happy coding!**