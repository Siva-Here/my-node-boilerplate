/**
 * Database Migration Script
 * Handles database schema migrations and data transformations
 */

const mongoose = require('mongoose');
const databaseConfig = require('../config/database');
const logger = require('../utils/logger');

/**
 * Migration tracking model
 */
const migrationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  executedAt: { type: Date, default: Date.now },
  version: { type: String, required: true },
});

const Migration = mongoose.model('Migration', migrationSchema);

/**
 * Available migrations
 */
const migrations = [
  {
    name: '001_initial_setup',
    version: '1.0.0',
    description: 'Initial database setup and indexes',
    up: async () => {
      logger.info('Running migration: 001_initial_setup');
      
      // Create indexes for User model
      const User = mongoose.model('User');
      
      await User.collection.createIndex({ email: 1 }, { unique: true });
      await User.collection.createIndex({ role: 1 });
      await User.collection.createIndex({ isActive: 1 });
      await User.collection.createIndex({ createdAt: -1 });
      await User.collection.createIndex({ lastLogin: -1 });
      
      // Compound indexes
      await User.collection.createIndex({ email: 1, isActive: 1 });
      await User.collection.createIndex({ role: 1, isActive: 1 });
      
      logger.info('Created User model indexes');
    },
    down: async () => {
      logger.info('Rolling back migration: 001_initial_setup');
      
      const User = mongoose.model('User');
      await User.collection.dropIndexes();
      
      logger.info('Dropped User model indexes');
    },
  },
  
  {
    name: '002_add_user_preferences',
    version: '1.1.0',
    description: 'Add user preferences field',
    up: async () => {
      logger.info('Running migration: 002_add_user_preferences');
      
      const User = mongoose.model('User');
      
      // Add preferences field to existing users
      await User.updateMany(
        { preferences: { $exists: false } },
        {
          $set: {
            preferences: {
              theme: 'light',
              language: 'en',
              notifications: {
                email: true,
                push: true,
                sms: false,
              },
            },
          },
        }
      );
      
      logger.info('Added preferences field to existing users');
    },
    down: async () => {
      logger.info('Rolling back migration: 002_add_user_preferences');
      
      const User = mongoose.model('User');
      await User.updateMany({}, { $unset: { preferences: 1 } });
      
      logger.info('Removed preferences field from users');
    },
  },
  
  {
    name: '003_add_user_profile_fields',
    version: '1.2.0',
    description: 'Add additional user profile fields',
    up: async () => {
      logger.info('Running migration: 003_add_user_profile_fields');
      
      const User = mongoose.model('User');
      
      // Add new profile fields to existing users
      await User.updateMany(
        {
          $or: [
            { phone: { $exists: false } },
            { dateOfBirth: { $exists: false } },
            { address: { $exists: false } },
            { bio: { $exists: false } },
          ],
        },
        {
          $set: {
            phone: null,
            dateOfBirth: null,
            address: null,
            bio: null,
          },
        }
      );
      
      logger.info('Added profile fields to existing users');
    },
    down: async () => {
      logger.info('Rolling back migration: 003_add_user_profile_fields');
      
      const User = mongoose.model('User');
      await User.updateMany(
        {},
        {
          $unset: {
            phone: 1,
            dateOfBirth: 1,
            address: 1,
            bio: 1,
          },
        }
      );
      
      logger.info('Removed profile fields from users');
    },
  },
];

/**
 * Run pending migrations
 */
async function runMigrations() {
  try {
    logger.info('Starting database migrations...');
    
    await databaseConfig.connect();
    
    // Get executed migrations
    const executedMigrations = await Migration.find({}).sort({ executedAt: 1 });
    const executedNames = executedMigrations.map(m => m.name);
    
    // Find pending migrations
    const pendingMigrations = migrations.filter(m => !executedNames.includes(m.name));
    
    if (pendingMigrations.length === 0) {
      logger.info('No pending migrations found');
      return;
    }
    
    logger.info(`Found ${pendingMigrations.length} pending migrations`);
    
    // Execute pending migrations
    for (const migration of pendingMigrations) {
      try {
        logger.info(`Executing migration: ${migration.name} - ${migration.description}`);
        
        await migration.up();
        
        // Record migration as executed
        await Migration.create({
          name: migration.name,
          version: migration.version,
        });
        
        logger.info(`Migration completed: ${migration.name}`);
      } catch (error) {
        logger.error(`Migration failed: ${migration.name}`, {
          error: error.message,
          stack: error.stack,
        });
        throw error;
      }
    }
    
    logger.info('All migrations completed successfully');
  } catch (error) {
    logger.error('Migration process failed', {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
}

/**
 * Rollback last migration
 */
async function rollbackMigration() {
  try {
    logger.info('Rolling back last migration...');
    
    await databaseConfig.connect();
    
    // Get last executed migration
    const lastMigration = await Migration.findOne({}).sort({ executedAt: -1 });
    
    if (!lastMigration) {
      logger.info('No migrations to rollback');
      return;
    }
    
    // Find migration definition
    const migrationDef = migrations.find(m => m.name === lastMigration.name);
    
    if (!migrationDef) {
      throw new Error(`Migration definition not found: ${lastMigration.name}`);
    }
    
    logger.info(`Rolling back migration: ${migrationDef.name} - ${migrationDef.description}`);
    
    // Execute rollback
    await migrationDef.down();
    
    // Remove migration record
    await Migration.deleteOne({ _id: lastMigration._id });
    
    logger.info(`Migration rolled back: ${migrationDef.name}`);
  } catch (error) {
    logger.error('Migration rollback failed', {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
}

/**
 * Show migration status
 */
async function showMigrationStatus() {
  try {
    await databaseConfig.connect();
    
    const executedMigrations = await Migration.find({}).sort({ executedAt: 1 });
    const executedNames = executedMigrations.map(m => m.name);
    
    console.log('\n=== Migration Status ===\n');
    
    for (const migration of migrations) {
      const status = executedNames.includes(migration.name) ? '✅ EXECUTED' : '⏳ PENDING';
      const executedAt = executedMigrations.find(m => m.name === migration.name)?.executedAt;
      
      console.log(`${status} ${migration.name} (v${migration.version})`);
      console.log(`  Description: ${migration.description}`);
      if (executedAt) {
        console.log(`  Executed at: ${executedAt.toISOString()}`);
      }
      console.log('');
    }
    
    const pendingCount = migrations.length - executedNames.length;
    console.log(`Total migrations: ${migrations.length}`);
    console.log(`Executed: ${executedNames.length}`);
    console.log(`Pending: ${pendingCount}`);
    console.log('');
  } catch (error) {
    logger.error('Failed to show migration status', {
      error: error.message,
    });
    throw error;
  }
}

/**
 * Main migration function
 */
async function main() {
  try {
    const command = process.argv[2];
    
    switch (command) {
      case 'up':
      case 'run':
        await runMigrations();
        break;
        
      case 'down':
      case 'rollback':
        await rollbackMigration();
        break;
        
      case 'status':
        await showMigrationStatus();
        break;
        
      default:
        console.log('Usage: npm run migrate [command]');
        console.log('Commands:');
        console.log('  up, run     - Run pending migrations');
        console.log('  down, rollback - Rollback last migration');
        console.log('  status      - Show migration status');
        process.exit(1);
    }
    
    await databaseConfig.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Migration command failed', {
      error: error.message,
      stack: error.stack,
    });
    
    await databaseConfig.disconnect();
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  runMigrations,
  rollbackMigration,
  showMigrationStatus,
  migrations,
};