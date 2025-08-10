const nodemailer = require('nodemailer');
const { email: emailConfig, client, isDevelopment } = require('../config');
const logger = require('../utils/logger');
const AppError = require('../utils/appError');

/**
 * Professional Email Service
 * Handles all email-related operations with multiple providers
 */
class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.init();
  }

  /**
   * Initialize email service
   */
  init() {
    try {
      if (isDevelopment()) {
        this.setupSMTPTransporter();
      } else {
        this.setupSendGridTransporter();
      }
      this.isConfigured = true;
      logger.info('Email service initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize email service', {
        error: error.message,
      });
      this.isConfigured = false;
    }
  }

  /**
   * Setup SMTP transporter (for development)
   */
  setupSMTPTransporter() {
    if (!emailConfig.smtp.host || !emailConfig.smtp.username) {
      throw new Error('SMTP configuration is incomplete');
    }

    this.transporter = nodemailer.createTransporter({
      host: emailConfig.smtp.host,
      port: emailConfig.smtp.port,
      secure: emailConfig.smtp.port === 465,
      auth: {
        user: emailConfig.smtp.username,
        pass: emailConfig.smtp.password,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  /**
   * Setup SendGrid transporter (for production)
   */
  setupSendGridTransporter() {
    if (!emailConfig.sendgrid.apiKey) {
      throw new Error('SendGrid API key is not configured');
    }

    this.transporter = nodemailer.createTransporter({
      service: 'SendGrid',
      auth: {
        user: 'apikey',
        pass: emailConfig.sendgrid.apiKey,
      },
    });
  }

  /**
   * Send email
   */
  async sendEmail(options) {
    if (!this.isConfigured) {
      logger.warn('Email service not configured, skipping email send');
      return { success: false, message: 'Email service not configured' };
    }

    try {
      const mailOptions = {
        from: this.getFromAddress(options.from),
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        attachments: options.attachments,
      };

      const result = await this.transporter.sendMail(mailOptions);

      logger.info('Email sent successfully', {
        messageId: result.messageId,
        to: options.to,
        subject: options.subject,
      });

      return {
        success: true,
        messageId: result.messageId,
      };
    } catch (error) {
      logger.error('Failed to send email', {
        error: error.message,
        to: options.to,
        subject: options.subject,
      });

      throw AppError.externalService('Email Service', `Failed to send email: ${error.message}`);
    }
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(email, firstName) {
    const subject = 'Welcome to Our Platform!';
    const html = this.generateWelcomeEmailHTML(firstName);
    const text = this.generateWelcomeEmailText(firstName);

    return this.sendEmail({
      to: email,
      subject,
      html,
      text,
    });
  }

  /**
   * Send email verification email
   */
  async sendVerificationEmail(email, token) {
    const verificationUrl = `${client.url}/verify-email?token=${token}`;
    const subject = 'Verify Your Email Address';
    const html = this.generateVerificationEmailHTML(verificationUrl);
    const text = this.generateVerificationEmailText(verificationUrl);

    return this.sendEmail({
      to: email,
      subject,
      html,
      text,
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email, token) {
    const resetUrl = `${client.url}/reset-password?token=${token}`;
    const subject = 'Password Reset Request';
    const html = this.generatePasswordResetEmailHTML(resetUrl);
    const text = this.generatePasswordResetEmailText(resetUrl);

    return this.sendEmail({
      to: email,
      subject,
      html,
      text,
    });
  }

  /**
   * Send password changed notification
   */
  async sendPasswordChangedEmail(email, firstName) {
    const subject = 'Password Changed Successfully';
    const html = this.generatePasswordChangedEmailHTML(firstName);
    const text = this.generatePasswordChangedEmailText(firstName);

    return this.sendEmail({
      to: email,
      subject,
      html,
      text,
    });
  }

  /**
   * Send account locked notification
   */
  async sendAccountLockedEmail(email, firstName, unlockTime) {
    const subject = 'Account Temporarily Locked';
    const html = this.generateAccountLockedEmailHTML(firstName, unlockTime);
    const text = this.generateAccountLockedEmailText(firstName, unlockTime);

    return this.sendEmail({
      to: email,
      subject,
      html,
      text,
    });
  }

  /**
   * Send bulk emails
   */
  async sendBulkEmails(emails) {
    const results = [];

    for (const emailData of emails) {
      try {
        const result = await this.sendEmail(emailData);
        results.push({ ...result, email: emailData.to });
      } catch (error) {
        results.push({
          success: false,
          error: error.message,
          email: emailData.to,
        });
      }
    }

    return results;
  }

  /**
   * Get from address
   */
  getFromAddress(customFrom = null) {
    if (customFrom) return customFrom;

    const fromEmail = isDevelopment() 
      ? emailConfig.smtp.from 
      : emailConfig.sendgrid.fromEmail;
    
    const fromName = isDevelopment() 
      ? emailConfig.smtp.fromName 
      : emailConfig.sendgrid.fromName;

    return fromName ? `${fromName} <${fromEmail}>` : fromEmail;
  }

  /**
   * Generate welcome email HTML
   */
  generateWelcomeEmailHTML(firstName) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #007bff; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #007bff; color: white; text-decoration: none; border-radius: 4px; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Our Platform!</h1>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>Thank you for joining our platform. We're excited to have you on board!</p>
            <p>You can now access all the features and start exploring what we have to offer.</p>
            <p style="text-align: center;">
              <a href="${client.url}/dashboard" class="button">Get Started</a>
            </p>
          </div>
          <div class="footer">
            <p>If you have any questions, feel free to contact our support team.</p>
            <p>&copy; ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate welcome email text
   */
  generateWelcomeEmailText(firstName) {
    return `
      Hello ${firstName}!

      Thank you for joining our platform. We're excited to have you on board!

      You can now access all the features and start exploring what we have to offer.

      Get started: ${client.url}/dashboard

      If you have any questions, feel free to contact our support team.

      © ${new Date().getFullYear()} Your Company Name. All rights reserved.
    `;
  }

  /**
   * Generate verification email HTML
   */
  generateVerificationEmailHTML(verificationUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #28a745; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #28a745; color: white; text-decoration: none; border-radius: 4px; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 10px; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Verify Your Email Address</h1>
          </div>
          <div class="content">
            <p>Thank you for registering! Please verify your email address to complete your account setup.</p>
            <p style="text-align: center;">
              <a href="${verificationUrl}" class="button">Verify Email Address</a>
            </p>
            <div class="warning">
              <p><strong>Note:</strong> This verification link will expire in 24 hours.</p>
            </div>
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #007bff;">${verificationUrl}</p>
          </div>
          <div class="footer">
            <p>If you didn't create an account, please ignore this email.</p>
            <p>&copy; ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate verification email text
   */
  generateVerificationEmailText(verificationUrl) {
    return `
      Verify Your Email Address

      Thank you for registering! Please verify your email address to complete your account setup.

      Click here to verify: ${verificationUrl}

      Note: This verification link will expire in 24 hours.

      If you didn't create an account, please ignore this email.

      © ${new Date().getFullYear()} Your Company Name. All rights reserved.
    `;
  }

  /**
   * Generate password reset email HTML
   */
  generatePasswordResetEmailHTML(resetUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 12px 24px; background: #dc3545; color: white; text-decoration: none; border-radius: 4px; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
          .warning { background: #f8d7da; border: 1px solid #f5c6cb; padding: 10px; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <p>You requested a password reset for your account. Click the button below to reset your password:</p>
            <p style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </p>
            <div class="warning">
              <p><strong>Important:</strong> This reset link will expire in 10 minutes for security reasons.</p>
            </div>
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #007bff;">${resetUrl}</p>
          </div>
          <div class="footer">
            <p>If you didn't request this password reset, please ignore this email.</p>
            <p>&copy; ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate password reset email text
   */
  generatePasswordResetEmailText(resetUrl) {
    return `
      Password Reset Request

      You requested a password reset for your account. Click the link below to reset your password:

      ${resetUrl}

      Important: This reset link will expire in 10 minutes for security reasons.

      If you didn't request this password reset, please ignore this email.

      © ${new Date().getFullYear()} Your Company Name. All rights reserved.
    `;
  }

  /**
   * Generate password changed email HTML
   */
  generatePasswordChangedEmailHTML(firstName) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Changed</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #28a745; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
          .info { background: #d1ecf1; border: 1px solid #bee5eb; padding: 10px; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Changed Successfully</h1>
          </div>
          <div class="content">
            <p>Hello ${firstName},</p>
            <p>Your password has been changed successfully. If you made this change, no further action is required.</p>
            <div class="info">
              <p><strong>Security Notice:</strong> If you didn't make this change, please contact our support team immediately.</p>
            </div>
            <p>For your security, you have been logged out of all devices and will need to log in again with your new password.</p>
          </div>
          <div class="footer">
            <p>If you have any concerns, please contact our support team.</p>
            <p>&copy; ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate password changed email text
   */
  generatePasswordChangedEmailText(firstName) {
    return `
      Password Changed Successfully

      Hello ${firstName},

      Your password has been changed successfully. If you made this change, no further action is required.

      Security Notice: If you didn't make this change, please contact our support team immediately.

      For your security, you have been logged out of all devices and will need to log in again with your new password.

      If you have any concerns, please contact our support team.

      © ${new Date().getFullYear()} Your Company Name. All rights reserved.
    `;
  }

  /**
   * Generate account locked email HTML
   */
  generateAccountLockedEmailHTML(firstName, unlockTime) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Locked</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #ffc107; color: #212529; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 10px; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Account Temporarily Locked</h1>
          </div>
          <div class="content">
            <p>Hello ${firstName},</p>
            <p>Your account has been temporarily locked due to multiple failed login attempts.</p>
            <div class="warning">
              <p><strong>Unlock Time:</strong> ${unlockTime}</p>
            </div>
            <p>This is a security measure to protect your account. You can try logging in again after the unlock time.</p>
            <p>If you believe this was not you, please contact our support team immediately.</p>
          </div>
          <div class="footer">
            <p>For security assistance, contact our support team.</p>
            <p>&copy; ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate account locked email text
   */
  generateAccountLockedEmailText(firstName, unlockTime) {
    return `
      Account Temporarily Locked

      Hello ${firstName},

      Your account has been temporarily locked due to multiple failed login attempts.

      Unlock Time: ${unlockTime}

      This is a security measure to protect your account. You can try logging in again after the unlock time.

      If you believe this was not you, please contact our support team immediately.

      For security assistance, contact our support team.

      © ${new Date().getFullYear()} Your Company Name. All rights reserved.
    `;
  }

  /**
   * Test email configuration
   */
  async testConnection() {
    if (!this.isConfigured) {
      return { success: false, message: 'Email service not configured' };
    }

    try {
      await this.transporter.verify();
      return { success: true, message: 'Email service connection successful' };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

module.exports = new EmailService();