/**
 * Services Index
 * Centralized export of all service modules
 */

const authService = require('./authService');
const userService = require('./userService');
const emailService = require('./emailService');
const fileService = require('./fileService');

module.exports = {
  authService,
  userService,
  emailService,
  fileService,
};