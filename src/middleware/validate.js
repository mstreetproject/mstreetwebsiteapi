/**
 * MStreet API — Validation Middleware
 *
 * Uses express-validator to validate and sanitize incoming request data.
 */

const { validationResult } = require('express-validator');
const { ApiError } = require('./errorHandler');

/**
 * Middleware that checks for validation errors from express-validator chains.
 * If errors exist, throws a 400 ApiError with details.
 */
function handleValidationErrors(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const details = errors.array().map((err) => ({
            field: err.path,
            message: err.msg,
            value: err.value,
        }));
        throw ApiError.badRequest('Validation failed', details);
    }
    next();
}

module.exports = { handleValidationErrors };
