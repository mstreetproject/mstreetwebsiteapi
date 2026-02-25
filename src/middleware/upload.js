/**
 * MStreet API — File Upload Middleware (Multer)
 *
 * Handles multipart/form-data file uploads for loan application documents.
 * Files are stored temporarily in memory before being uploaded to Supabase Storage.
 */

const multer = require('multer');
const { config } = require('../config');
const { ApiError } = require('./errorHandler');

// Use memory storage — files go straight to buffer, then to Supabase
const storage = multer.memoryStorage();

// File filter — only allow permitted MIME types
function fileFilter(req, file, cb) {
    if (config.upload.allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(
            ApiError.badRequest(
                `Invalid file type: ${file.mimetype}. Allowed: ${config.upload.allowedMimeTypes.join(', ')}`
            ),
            false
        );
    }
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: config.upload.maxFileSize,
    },
});

module.exports = upload;
