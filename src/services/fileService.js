const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');
const { upload: uploadConfig } = require('../config');
const awsConfig = require('../config/aws');
const AppError = require('../utils/appError');
const logger = require('../utils/logger');

/**
 * Professional File Service
 * Handles file uploads, processing, and storage
 */
class FileService {
  constructor() {
    this.allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    this.allowedDocumentTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
  }

  /**
   * Configure multer for memory storage
   */
  getMulterConfig(options = {}) {
    const {
      maxFileSize = uploadConfig.maxFileSize,
      allowedTypes = uploadConfig.allowedFileTypes,
      maxFiles = 5,
    } = options;

    return multer({
      storage: multer.memoryStorage(),
      limits: {
        fileSize: maxFileSize,
        files: maxFiles,
      },
      fileFilter: (req, file, cb) => {
        this.validateFile(file, allowedTypes, cb);
      },
    });
  }

  /**
   * Validate uploaded file
   */
  validateFile(file, allowedTypes, callback) {
    try {
      // Check file type
      const fileExtension = path.extname(file.originalname).toLowerCase().slice(1);
      const mimeType = file.mimetype.toLowerCase();

      const isValidExtension = allowedTypes.includes(fileExtension);
      const isValidMimeType = this.isValidMimeType(mimeType, fileExtension);

      if (!isValidExtension || !isValidMimeType) {
        return callback(
          AppError.badRequest(
            `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
          ),
          false
        );
      }

      // Additional security checks
      if (this.isSuspiciousFile(file)) {
        return callback(
          AppError.badRequest('File appears to be suspicious or corrupted'),
          false
        );
      }

      callback(null, true);
    } catch (error) {
      callback(AppError.badRequest('File validation failed'), false);
    }
  }

  /**
   * Check if mime type matches file extension
   */
  isValidMimeType(mimeType, extension) {
    const mimeTypeMap = {
      jpg: ['image/jpeg', 'image/jpg'],
      jpeg: ['image/jpeg', 'image/jpg'],
      png: ['image/png'],
      gif: ['image/gif'],
      webp: ['image/webp'],
      pdf: ['application/pdf'],
      doc: ['application/msword'],
      docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      txt: ['text/plain'],
    };

    const validMimeTypes = mimeTypeMap[extension];
    return validMimeTypes && validMimeTypes.includes(mimeType);
  }

  /**
   * Check for suspicious file patterns
   */
  isSuspiciousFile(file) {
    const suspiciousPatterns = [
      /\.exe$/i,
      /\.bat$/i,
      /\.cmd$/i,
      /\.scr$/i,
      /\.vbs$/i,
      /\.js$/i,
      /\.jar$/i,
    ];

    return suspiciousPatterns.some(pattern => pattern.test(file.originalname));
  }

  /**
   * Upload single file
   */
  async uploadSingleFile(file, options = {}) {
    try {
      const {
        folder = 'uploads',
        resize = null,
        quality = 90,
        format = null,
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
          format,
        });
      }

      // Upload to S3 or local storage
      let uploadResult;
      if (awsConfig.isConfigured) {
        uploadResult = await this.uploadToS3(processedBuffer, key, file.mimetype);
      } else {
        uploadResult = await this.uploadToLocal(processedBuffer, key);
      }

      // Log successful upload
      logger.info('File uploaded successfully', {
        originalName: file.originalname,
        filename,
        size: file.size,
        mimetype: file.mimetype,
        storage: awsConfig.isConfigured ? 's3' : 'local',
      });

      return {
        ...uploadResult,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
      };
    } catch (error) {
      logger.error('File upload failed', {
        error: error.message,
        filename: file.originalname,
        size: file.size,
      });
      throw error;
    }
  }

  /**
   * Upload multiple files
   */
  async uploadMultipleFiles(files, options = {}) {
    try {
      const uploadPromises = files.map(file => this.uploadSingleFile(file, options));
      const results = await Promise.allSettled(uploadPromises);

      const successful = [];
      const failed = [];

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          successful.push(result.value);
        } else {
          failed.push({
            file: files[index].originalname,
            error: result.reason.message,
          });
        }
      });

      logger.info('Multiple files upload completed', {
        total: files.length,
        successful: successful.length,
        failed: failed.length,
      });

      return {
        successful,
        failed,
        summary: {
          total: files.length,
          successful: successful.length,
          failed: failed.length,
        },
      };
    } catch (error) {
      logger.error('Multiple files upload failed', {
        error: error.message,
        fileCount: files.length,
      });
      throw error;
    }
  }

  /**
   * Process image (resize, compress, format conversion)
   */
  async processImage(buffer, options = {}) {
    try {
      const { resize, quality = 90, format } = options;

      let sharpInstance = sharp(buffer);

      // Resize if specified
      if (resize) {
        if (typeof resize === 'object') {
          sharpInstance = sharpInstance.resize(resize.width, resize.height, {
            fit: resize.fit || 'cover',
            position: resize.position || 'center',
          });
        } else if (typeof resize === 'number') {
          sharpInstance = sharpInstance.resize(resize, resize, {
            fit: 'cover',
            position: 'center',
          });
        }
      }

      // Convert format if specified
      if (format) {
        switch (format.toLowerCase()) {
          case 'jpeg':
          case 'jpg':
            sharpInstance = sharpInstance.jpeg({ quality });
            break;
          case 'png':
            sharpInstance = sharpInstance.png({ quality });
            break;
          case 'webp':
            sharpInstance = sharpInstance.webp({ quality });
            break;
          default:
            break;
        }
      } else {
        // Apply quality to original format
        const metadata = await sharp(buffer).metadata();
        if (metadata.format === 'jpeg') {
          sharpInstance = sharpInstance.jpeg({ quality });
        } else if (metadata.format === 'png') {
          sharpInstance = sharpInstance.png({ quality });
        }
      }

      return await sharpInstance.toBuffer();
    } catch (error) {
      logger.error('Image processing failed', {
        error: error.message,
        options,
      });
      throw AppError.internalError('Image processing failed');
    }
  }

  /**
   * Upload to AWS S3
   */
  async uploadToS3(buffer, key, mimetype) {
    try {
      const result = await awsConfig.s3Operations.uploadFile(
        { buffer, mimetype },
        key,
        {
          contentType: mimetype,
          acl: 'private',
        }
      );

      return {
        url: result.url,
        key: result.key,
        storage: 's3',
        bucket: result.bucket,
      };
    } catch (error) {
      throw AppError.externalService('AWS S3', `Upload failed: ${error.message}`);
    }
  }

  /**
   * Upload to local storage
   */
  async uploadToLocal(buffer, key) {
    try {
      const uploadPath = path.join(process.cwd(), uploadConfig.uploadPath);
      const filePath = path.join(uploadPath, key);
      const directory = path.dirname(filePath);

      // Ensure directory exists
      await fs.mkdir(directory, { recursive: true });

      // Write file
      await fs.writeFile(filePath, buffer);

      const url = `/uploads/${key}`;

      return {
        url,
        key,
        storage: 'local',
        path: filePath,
      };
    } catch (error) {
      throw AppError.internalError(`Local upload failed: ${error.message}`);
    }
  }

  /**
   * Delete file
   */
  async deleteFile(fileKey, storage = 'auto') {
    try {
      if (storage === 'auto') {
        storage = awsConfig.isConfigured ? 's3' : 'local';
      }

      if (storage === 's3') {
        await awsConfig.s3Operations.deleteFile(fileKey);
      } else {
        const filePath = path.join(process.cwd(), uploadConfig.uploadPath, fileKey);
        await fs.unlink(filePath);
      }

      logger.info('File deleted successfully', {
        fileKey,
        storage,
      });

      return true;
    } catch (error) {
      logger.error('File deletion failed', {
        error: error.message,
        fileKey,
        storage,
      });
      throw error;
    }
  }

  /**
   * Get file URL (signed URL for S3)
   */
  async getFileUrl(fileKey, expiresIn = 3600) {
    try {
      if (awsConfig.isConfigured) {
        return awsConfig.s3Operations.getSignedUrl(fileKey, expiresIn);
      } else {
        return `/uploads/${fileKey}`;
      }
    } catch (error) {
      logger.error('Failed to get file URL', {
        error: error.message,
        fileKey,
      });
      throw error;
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(fileKey, storage = 'auto') {
    try {
      if (storage === 'auto') {
        storage = awsConfig.isConfigured ? 's3' : 'local';
      }

      if (storage === 's3') {
        return await awsConfig.s3Operations.fileExists(fileKey);
      } else {
        const filePath = path.join(process.cwd(), uploadConfig.uploadPath, fileKey);
        try {
          await fs.access(filePath);
          return true;
        } catch {
          return false;
        }
      }
    } catch (error) {
      logger.error('File existence check failed', {
        error: error.message,
        fileKey,
        storage,
      });
      return false;
    }
  }

  /**
   * Generate unique filename
   */
  generateFilename(originalName) {
    const extension = path.extname(originalName);
    const baseName = path.basename(originalName, extension);
    const sanitizedBaseName = baseName.replace(/[^a-zA-Z0-9]/g, '_');
    const timestamp = Date.now();
    const uuid = uuidv4().split('-')[0];
    
    return `${sanitizedBaseName}_${timestamp}_${uuid}${extension}`;
  }

  /**
   * Check if file is an image
   */
  isImage(mimetype) {
    return this.allowedImageTypes.includes(mimetype.toLowerCase());
  }

  /**
   * Check if file is a document
   */
  isDocument(mimetype) {
    return this.allowedDocumentTypes.includes(mimetype.toLowerCase());
  }

  /**
   * Get file metadata
   */
  async getFileMetadata(buffer, mimetype) {
    try {
      const metadata = {
        size: buffer.length,
        mimetype,
      };

      if (this.isImage(mimetype)) {
        const imageMetadata = await sharp(buffer).metadata();
        metadata.width = imageMetadata.width;
        metadata.height = imageMetadata.height;
        metadata.format = imageMetadata.format;
        metadata.channels = imageMetadata.channels;
        metadata.hasAlpha = imageMetadata.hasAlpha;
      }

      return metadata;
    } catch (error) {
      logger.error('Failed to get file metadata', {
        error: error.message,
        mimetype,
      });
      return { size: buffer.length, mimetype };
    }
  }

  /**
   * Create image thumbnail
   */
  async createThumbnail(buffer, size = 150) {
    try {
      return await sharp(buffer)
        .resize(size, size, {
          fit: 'cover',
          position: 'center',
        })
        .jpeg({ quality: 80 })
        .toBuffer();
    } catch (error) {
      logger.error('Thumbnail creation failed', {
        error: error.message,
        size,
      });
      throw AppError.internalError('Thumbnail creation failed');
    }
  }

  /**
   * Validate file size
   */
  validateFileSize(size, maxSize = uploadConfig.maxFileSize) {
    if (size > maxSize) {
      throw AppError.badRequest(
        `File size exceeds maximum allowed size of ${Math.round(maxSize / 1024 / 1024)}MB`
      );
    }
    return true;
  }

  /**
   * Get upload statistics
   */
  async getUploadStats() {
    try {
      // This would typically query a database for upload statistics
      // For now, return basic stats
      return {
        totalUploads: 0,
        totalSize: 0,
        averageSize: 0,
        mostCommonTypes: [],
        uploadsToday: 0,
        uploadsThisMonth: 0,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      logger.error('Failed to get upload statistics', {
        error: error.message,
      });
      throw error;
    }
  }
}

module.exports = new FileService();