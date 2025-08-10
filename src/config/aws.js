const AWS = require('aws-sdk');
const { aws } = require('./index');
const logger = require('../utils/logger');
const AppError = require('../utils/appError');

/**
 * Professional AWS Configuration
 * Comprehensive AWS services setup with error handling and monitoring
 */
class AWSConfig {
  constructor() {
    this.s3 = null;
    this.ses = null;
    this.sns = null;
    this.cloudWatch = null;
    this.isConfigured = false;
    
    this.init();
  }

  /**
   * Initialize AWS configuration
   */
  init() {
    try {
      // Validate required environment variables
      this.validateConfig();

      // Configure AWS
      AWS.config.update({
        accessKeyId: aws.accessKeyId,
        secretAccessKey: aws.secretAccessKey,
        region: aws.region,
      });

      // Initialize services
      this.initializeServices();
      
      this.isConfigured = true;
      logger.info('AWS services initialized successfully', {
        region: process.env.AWS_REGION,
        services: ['S3', 'SES', 'SNS', 'CloudWatch'],
      });
    } catch (error) {
      logger.error('Failed to initialize AWS services', {
        error: error.message,
      });
      // Don't throw error to allow app to start without AWS
      this.isConfigured = false;
    }
  }

  /**
   * Validate AWS configuration
   */
  validateConfig() {
    if (!aws.accessKeyId || !aws.secretAccessKey || !aws.region) {
      throw new Error('Missing required AWS configuration: accessKeyId, secretAccessKey, or region');
    }
  }

  /**
   * Initialize AWS services
   */
  initializeServices() {
    // S3 Configuration
    this.s3 = new AWS.S3({
      apiVersion: '2006-03-01',
      region: process.env.AWS_S3_BUCKET_REGION || process.env.AWS_REGION,
      signatureVersion: 'v4',
      params: {
        Bucket: process.env.AWS_S3_BUCKET,
      },
    });

    // SES Configuration
    this.ses = new AWS.SES({
      apiVersion: '2010-12-01',
      region: process.env.AWS_SES_REGION || process.env.AWS_REGION,
    });

    // SNS Configuration
    this.sns = new AWS.SNS({
      apiVersion: '2010-03-31',
      region: process.env.AWS_REGION,
    });

    // CloudWatch Configuration
    this.cloudWatch = new AWS.CloudWatch({
      apiVersion: '2010-08-01',
      region: process.env.AWS_REGION,
    });
  }

  /**
   * S3 Operations
   */
  s3Operations = {
    /**
     * Upload file to S3
     */
    uploadFile: async (file, key, options = {}) => {
      if (!this.isConfigured) {
        throw AppError.externalService('AWS S3', 'AWS S3 is not configured');
      }

      try {
        const params = {
          Bucket: process.env.AWS_S3_BUCKET,
          Key: key,
          Body: file.buffer || file,
          ContentType: file.mimetype || options.contentType || 'application/octet-stream',
          ACL: options.acl || 'private',
          Metadata: options.metadata || {},
          ...options.params,
        };

        const result = await this.s3.upload(params).promise();
        
        logger.info('File uploaded to S3 successfully', {
          bucket: params.Bucket,
          key: params.Key,
          location: result.Location,
          etag: result.ETag,
        });

        return {
          url: result.Location,
          key: result.Key,
          etag: result.ETag,
          bucket: params.Bucket,
        };
      } catch (error) {
        logger.error('S3 upload failed', {
          error: error.message,
          key,
          bucket: process.env.AWS_S3_BUCKET,
        });
        throw AppError.externalService('AWS S3', `Upload failed: ${error.message}`);
      }
    },

    /**
     * Delete file from S3
     */
    deleteFile: async (key) => {
      if (!this.isConfigured) {
        throw AppError.externalService('AWS S3', 'AWS S3 is not configured');
      }

      try {
        const params = {
          Bucket: process.env.AWS_S3_BUCKET,
          Key: key,
        };

        await this.s3.deleteObject(params).promise();
        
        logger.info('File deleted from S3 successfully', {
          bucket: params.Bucket,
          key: params.Key,
        });

        return true;
      } catch (error) {
        logger.error('S3 delete failed', {
          error: error.message,
          key,
          bucket: process.env.AWS_S3_BUCKET,
        });
        throw AppError.externalService('AWS S3', `Delete failed: ${error.message}`);
      }
    },

    /**
     * Get signed URL for file access
     */
    getSignedUrl: (key, expires = 3600, operation = 'getObject') => {
      if (!this.isConfigured) {
        throw AppError.externalService('AWS S3', 'AWS S3 is not configured');
      }

      try {
        const params = {
          Bucket: process.env.AWS_S3_BUCKET,
          Key: key,
          Expires: expires,
        };

        return this.s3.getSignedUrl(operation, params);
      } catch (error) {
        logger.error('S3 signed URL generation failed', {
          error: error.message,
          key,
          operation,
        });
        throw AppError.externalService('AWS S3', `Signed URL generation failed: ${error.message}`);
      }
    },

    /**
     * Check if file exists in S3
     */
    fileExists: async (key) => {
      if (!this.isConfigured) {
        return false;
      }

      try {
        const params = {
          Bucket: process.env.AWS_S3_BUCKET,
          Key: key,
        };

        await this.s3.headObject(params).promise();
        return true;
      } catch (error) {
        if (error.code === 'NotFound') {
          return false;
        }
        throw AppError.externalService('AWS S3', `File check failed: ${error.message}`);
      }
    },

    /**
     * List files in S3 bucket
     */
    listFiles: async (prefix = '', maxKeys = 1000) => {
      if (!this.isConfigured) {
        throw AppError.externalService('AWS S3', 'AWS S3 is not configured');
      }

      try {
        const params = {
          Bucket: process.env.AWS_S3_BUCKET,
          Prefix: prefix,
          MaxKeys: maxKeys,
        };

        const result = await this.s3.listObjectsV2(params).promise();
        
        return {
          files: result.Contents || [],
          isTruncated: result.IsTruncated,
          nextContinuationToken: result.NextContinuationToken,
        };
      } catch (error) {
        logger.error('S3 list files failed', {
          error: error.message,
          prefix,
        });
        throw AppError.externalService('AWS S3', `List files failed: ${error.message}`);
      }
    },
  };

  /**
   * SES Operations
   */
  sesOperations = {
    /**
     * Send email via SES
     */
    sendEmail: async (to, subject, htmlBody, textBody = null, from = null) => {
      if (!this.isConfigured) {
        throw AppError.externalService('AWS SES', 'AWS SES is not configured');
      }

      try {
        const params = {
          Source: from || process.env.AWS_SES_FROM_EMAIL || process.env.EMAIL_FROM,
          Destination: {
            ToAddresses: Array.isArray(to) ? to : [to],
          },
          Message: {
            Subject: {
              Data: subject,
              Charset: 'UTF-8',
            },
            Body: {
              Html: {
                Data: htmlBody,
                Charset: 'UTF-8',
              },
              ...(textBody && {
                Text: {
                  Data: textBody,
                  Charset: 'UTF-8',
                },
              }),
            },
          },
        };

        const result = await this.ses.sendEmail(params).promise();
        
        logger.info('Email sent via SES successfully', {
          messageId: result.MessageId,
          to: Array.isArray(to) ? to : [to],
          subject,
        });

        return {
          messageId: result.MessageId,
          success: true,
        };
      } catch (error) {
        logger.error('SES email send failed', {
          error: error.message,
          to,
          subject,
        });
        throw AppError.externalService('AWS SES', `Email send failed: ${error.message}`);
      }
    },

    /**
     * Send templated email via SES
     */
    sendTemplatedEmail: async (to, templateName, templateData, from = null) => {
      if (!this.isConfigured) {
        throw AppError.externalService('AWS SES', 'AWS SES is not configured');
      }

      try {
        const params = {
          Source: from || process.env.AWS_SES_FROM_EMAIL || process.env.EMAIL_FROM,
          Destination: {
            ToAddresses: Array.isArray(to) ? to : [to],
          },
          Template: templateName,
          TemplateData: JSON.stringify(templateData),
        };

        const result = await this.ses.sendTemplatedEmail(params).promise();
        
        logger.info('Templated email sent via SES successfully', {
          messageId: result.MessageId,
          to: Array.isArray(to) ? to : [to],
          template: templateName,
        });

        return {
          messageId: result.MessageId,
          success: true,
        };
      } catch (error) {
        logger.error('SES templated email send failed', {
          error: error.message,
          to,
          template: templateName,
        });
        throw AppError.externalService('AWS SES', `Templated email send failed: ${error.message}`);
      }
    },
  };

  /**
   * CloudWatch Operations
   */
  cloudWatchOperations = {
    /**
     * Put custom metric to CloudWatch
     */
    putMetric: async (metricName, value, unit = 'Count', namespace = 'CustomApp') => {
      if (!this.isConfigured) {
        return false;
      }

      try {
        const params = {
          Namespace: namespace,
          MetricData: [
            {
              MetricName: metricName,
              Value: value,
              Unit: unit,
              Timestamp: new Date(),
            },
          ],
        };

        await this.cloudWatch.putMetricData(params).promise();
        
        logger.debug('Metric sent to CloudWatch', {
          metric: metricName,
          value,
          unit,
          namespace,
        });

        return true;
      } catch (error) {
        logger.error('CloudWatch metric put failed', {
          error: error.message,
          metric: metricName,
        });
        return false;
      }
    },
  };

  /**
   * Health check for AWS services
   */
  async healthCheck() {
    const health = {
      aws: {
        configured: this.isConfigured,
        region: process.env.AWS_REGION,
        services: {},
      },
    };

    if (!this.isConfigured) {
      health.aws.status = 'not_configured';
      return health;
    }

    // Check S3
    try {
      await this.s3.headBucket({ Bucket: process.env.AWS_S3_BUCKET }).promise();
      health.aws.services.s3 = { status: 'healthy', bucket: process.env.AWS_S3_BUCKET };
    } catch (error) {
      health.aws.services.s3 = { status: 'unhealthy', error: error.message };
    }

    // Check SES
    try {
      await this.ses.getSendQuota().promise();
      health.aws.services.ses = { status: 'healthy' };
    } catch (error) {
      health.aws.services.ses = { status: 'unhealthy', error: error.message };
    }

    health.aws.status = Object.values(health.aws.services).every(service => service.status === 'healthy') 
      ? 'healthy' 
      : 'degraded';

    return health;
  }
}

// Create singleton instance
const awsConfig = new AWSConfig();

module.exports = awsConfig;