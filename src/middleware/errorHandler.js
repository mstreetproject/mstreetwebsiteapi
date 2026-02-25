/**
 * MStreet API — Global Error Handler
 */

const { config } = require('../config');

/**
 * Custom API error class with HTTP status codes.
 */
class ApiError extends Error {
    constructor(statusCode, message, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'ApiError';
    }

    static badRequest(message, details) {
        return new ApiError(400, message, details);
    }

    static notFound(message = 'Resource not found') {
        return new ApiError(404, message);
    }

    static internal(message = 'Internal server error') {
        return new ApiError(500, message);
    }

    static unauthorized(message = 'Unauthorized') {
        return new ApiError(401, message);
    }

    static forbidden(message = 'Forbidden') {
        return new ApiError(403, message);
    }
}

/**
 * 404 handler — catches requests to undefined routes.
 */
function notFoundHandler(req, res, next) {
    next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Global error handler middleware.
 */
function errorHandler(err, req, res, next) {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';

    const response = {
        success: false,
        error: {
            message,
            ...(err.details && { details: err.details }),
            ...(config.isDev && { stack: err.stack }),
        },
    };

    if (statusCode >= 500) {
        console.error('🔴 Server Error:', err);
    }

    res.status(statusCode).json(response);
}

module.exports = { ApiError, notFoundHandler, errorHandler };
