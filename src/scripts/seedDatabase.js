/**
 * Database Seeding Script
 * Seeds the database with initial data for development and testing
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { development } = require('../config');
const databaseConfig = require('../config/database');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Seed Users
 */
async function seedUsers() {
  try {
    // Check if users already exist
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      logger.info('Users already exist, skipping user seeding');
      return;
    }

    // Hash password for seed users
    const hashedPassword = await bcrypt.hash(development.seedAdminPassword, 12);

    // Create admin user
    const adminUser = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: development.seedAdminEmail,
      password: hashedPassword,
      role: 'admin',
      isEmailVerified: true,
      isActive: true,
    });

    // Create regular test users
    const testUsers = [
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: hashedPassword,
        role: 'user',
        isEmailVerified: true,
        isActive: true,
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        password: hashedPassword,
        role: 'user',
        isEmailVerified: true,
        isActive: true,
      },
      {
        firstName: 'Bob',
        lastName: 'Johnson',
        email: 'bob.johnson@example.com',
        password: hashedPassword,
        role: 'moderator',
        isEmailVerified: true,
        isActive: true,
      },
    ];

    const createdUsers = await User.insertMany(testUsers);

    logger.info('Users seeded successfully', {
      adminUser: adminUser.email,
      testUsers: createdUsers.length,
    });

    return {
      admin: adminUser,
      users: createdUsers,
    };
  } catch (error) {
    logger.error('Error seeding users', { error: error.message });
    throw error;
  }
}

/**
 * Main seeding function
 */
async function seedDatabase() {
  try {
    logger.info('Starting database seeding...');

    // Connect to database
    await databaseConfig.connect();

    // Seed data
    const seededData = await seedUsers();

    logger.info('Database seeding completed successfully', {
      usersCreated: seededData.users.length + 1, // +1 for admin
    });

    // Disconnect from database
    await databaseConfig.disconnect();

    process.exit(0);
  } catch (error) {
    logger.error('Database seeding failed', {
      error: error.message,
      stack: error.stack,
    });

    await databaseConfig.disconnect();
    process.exit(1);
  }
}

/**
 * Clear database (for testing)
 */
async function clearDatabase() {
  try {
    logger.info('Clearing database...');

    await databaseConfig.connect();

    // Clear all collections
    const collections = await mongoose.connection.db.collections();
    
    for (const collection of collections) {
      await collection.deleteMany({});
      logger.info(`Cleared collection: ${collection.collectionName}`);
    }

    logger.info('Database cleared successfully');

    await databaseConfig.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Database clearing failed', {
      error: error.message,
      stack: error.stack,
    });

    await databaseConfig.disconnect();
    process.exit(1);
  }
}

// Handle command line arguments
const command = process.argv[2];

switch (command) {
  case 'clear':
    clearDatabase();
    break;
  case 'seed':
  default:
    seedDatabase();
    break;
}

module.exports = {
  seedDatabase,
  clearDatabase,
  seedUsers,
};