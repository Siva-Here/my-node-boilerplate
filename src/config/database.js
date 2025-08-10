const mongoose = require('mongoose');
const { database, isDevelopment, isTest } = require('./index');
const logger = require('../utils/logger');

/**
 * Professional Database Configuration
 * MongoDB connection with comprehensive error handling and monitoring
 */
class DatabaseConfig {
  constructor() {
    this.isConnected = false;
    this.connectionAttempts = 0;
    this.maxRetries = 5;
    this.retryDelay = 5000; // 5 seconds
  }

  /**
   * Connect to MongoDB with retry logic
   */
  async connect() {
    const mongoUri = isTest() ? database.testUri : database.uri;

    if (!mongoUri) {
      throw new Error('MongoDB URI is not defined in configuration');
    }

    const options = {
      // Connection options from centralized config
      ...database.options,
      socketTimeoutMS: 45000,
      bufferMaxEntries: 0,
      
      // Replica set options
      readPreference: 'primary',
      retryWrites: true,
      w: 'majority',
      
      // Authentication
      authSource: 'admin',
      
      // SSL/TLS (for production)
      ...(!isDevelopment() && {
        ssl: true,
        sslValidate: true,
      }),
    };

    try {
      await this.connectWithRetry(mongoUri, options);
    } catch (error) {
      logger.error('Failed to connect to MongoDB after maximum retries', {
        error: error.message,
        attempts: this.connectionAttempts,
        maxRetries: this.maxRetries,
      });
      throw error;
    }
  }

  /**
   * Connect with retry logic
   */
  async connectWithRetry(uri, options) {
    while (this.connectionAttempts < this.maxRetries) {
      try {
        this.connectionAttempts++;
        
        logger.info(`Attempting to connect to MongoDB (attempt ${this.connectionAttempts}/${this.maxRetries})`);
        
        await mongoose.connect(uri, options);
        
        this.isConnected = true;
        this.connectionAttempts = 0; // Reset on successful connection
        
        logger.info('Successfully connected to MongoDB', {
          host: mongoose.connection.host,
          port: mongoose.connection.port,
          database: mongoose.connection.name,
          readyState: mongoose.connection.readyState,
        });
        
        return;
      } catch (error) {
        logger.error(`MongoDB connection attempt ${this.connectionAttempts} failed`, {
          error: error.message,
          code: error.code,
          codeName: error.codeName,
        });

        if (this.connectionAttempts >= this.maxRetries) {
          throw new Error(`Failed to connect to MongoDB after ${this.maxRetries} attempts: ${error.message}`);
        }

        // Wait before retrying (exponential backoff)
        const delay = this.retryDelay * Math.pow(2, this.connectionAttempts - 1);
        logger.info(`Retrying connection in ${delay / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  /**
   * Setup connection event listeners
   */
  setupEventListeners() {
    // Connection successful
    mongoose.connection.on('connected', () => {
      this.isConnected = true;
      logger.info('MongoDB connection established');
    });

    // Connection error
    mongoose.connection.on('error', (error) => {
      this.isConnected = false;
      logger.error('MongoDB connection error', {
        error: error.message,
        code: error.code,
      });
    });

    // Connection disconnected
    mongoose.connection.on('disconnected', () => {
      this.isConnected = false;
      logger.warn('MongoDB connection disconnected');
    });

    // Connection reconnected
    mongoose.connection.on('reconnected', () => {
      this.isConnected = true;
      logger.info('MongoDB connection reconnected');
    });

    // Application termination
    process.on('SIGINT', async () => {
      await this.disconnect();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      await this.disconnect();
      process.exit(0);
    });

    // Unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at Promise', {
        promise,
        reason: reason.message || reason,
      });
    });

    // Uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception', {
        error: error.message,
        stack: error.stack,
      });
      process.exit(1);
    });
  }

  /**
   * Disconnect from MongoDB
   */
  async disconnect() {
    if (this.isConnected) {
      try {
        await mongoose.connection.close();
        this.isConnected = false;
        logger.info('MongoDB connection closed gracefully');
      } catch (error) {
        logger.error('Error closing MongoDB connection', {
          error: error.message,
        });
      }
    }
  }

  /**
   * Get connection status
   */
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      readyState: mongoose.connection.readyState,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
      database: mongoose.connection.name,
      collections: Object.keys(mongoose.connection.collections),
    };
  }

  /**
   * Health check
   */
  async healthCheck() {
    try {
      const adminDb = mongoose.connection.db.admin();
      const result = await adminDb.ping();
      
      return {
        status: 'healthy',
        ping: result.ok === 1,
        connection: this.getConnectionStatus(),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        connection: this.getConnectionStatus(),
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Get database statistics
   */
  async getStats() {
    try {
      const stats = await mongoose.connection.db.stats();
      
      return {
        database: stats.db,
        collections: stats.collections,
        objects: stats.objects,
        avgObjSize: stats.avgObjSize,
        dataSize: stats.dataSize,
        storageSize: stats.storageSize,
        indexes: stats.indexes,
        indexSize: stats.indexSize,
        fileSize: stats.fileSize,
        nsSizeMB: stats.nsSizeMB,
      };
    } catch (error) {
      logger.error('Error getting database stats', {
        error: error.message,
      });
      return null;
    }
  }

  /**
   * Create database indexes
   */
  async createIndexes() {
    try {
      // This will be called after models are loaded
      // Each model should define its own indexes
      logger.info('Database indexes creation completed');
    } catch (error) {
      logger.error('Error creating database indexes', {
        error: error.message,
      });
    }
  }

  /**
   * Setup mongoose global configurations
   */
  setupMongooseConfig() {
    // Set mongoose options
    mongoose.set('strictQuery', true);
    mongoose.set('runValidators', true);
    mongoose.set('toJSON', {
      virtuals: true,
      transform: function(doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    });

    // Enable mongoose debugging in development
    if (isDevelopment() && process.env.DEBUG_MODE === 'true') {
      mongoose.set('debug', (collectionName, method, query, doc) => {
        logger.debug('Mongoose Debug', {
          collection: collectionName,
          method,
          query: JSON.stringify(query),
          doc: doc ? JSON.stringify(doc) : undefined,
        });
      });
    }
  }
}

// Create singleton instance
const databaseConfig = new DatabaseConfig();

// Setup mongoose configuration
databaseConfig.setupMongooseConfig();

// Setup event listeners
databaseConfig.setupEventListeners();

module.exports = databaseConfig;