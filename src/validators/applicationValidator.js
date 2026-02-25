/**
 * MStreet API — Loan Application Validators
 */

const { body, param, query } = require('express-validator');

// Shorthand — treats empty strings and undefined as "not present"
const opt = { values: 'falsy' };

const createApplicationValidator = [
    // Step 1: Personal Information
    body('title').optional(opt).isIn(['Mr.', 'Mrs.', 'Miss', 'Dr.', 'Chief.', 'Ms.']).withMessage('Please select a valid title'),
    body('gender').optional(opt).isIn(['Male', 'Female']).withMessage('Please select a valid gender'),
    body('first_name').trim().notEmpty().withMessage('First name is required'),
    body('middle_name').optional(opt).trim(),
    body('last_name').trim().notEmpty().withMessage('Last name is required'),
    body('marital_status').optional(opt).isIn(['Single', 'Married', 'Separated', 'Divorced', 'Widowed']).withMessage('Please select a valid marital status'),
    body('date_of_birth').optional(opt).isISO8601().withMessage('Please enter a valid date of birth (YYYY-MM-DD)'),
    body('phone_number').trim().notEmpty().withMessage('Phone number is required'),
    body('email').optional(opt).trim().isEmail().withMessage('Please enter a valid email address').normalizeEmail(),
    body('home_address').optional(opt).trim(),
    body('bvn').optional(opt).trim(),
    body('nin').optional(opt).trim(),

    // Step 2: Employment Details
    body('employment_type').optional(opt).isIn(['employed', 'self_employed']).withMessage('Employment type must be "employed" or "self employed"'),
    body('employer').optional(opt).trim(),
    body('office_email').optional(opt).trim().isEmail().withMessage('Please enter a valid office email address').normalizeEmail(),
    body('office_address').optional(opt).trim(),
    body('nature_of_business').optional(opt).trim(),
    body('business_name').optional(opt).trim(),
    body('business_address').optional(opt).trim(),

    // Step 3: Next of Kin
    body('nok_first_name').optional(opt).trim(),
    body('nok_middle_name').optional(opt).trim(),
    body('nok_last_name').optional(opt).trim(),
    body('nok_relationship').optional(opt).trim(),
    body('nok_mobile_number').optional(opt).trim(),
    body('nok_email').optional(opt).trim().isEmail().withMessage('Please enter a valid email address for next of kin').normalizeEmail(),

    // Step 4
    body('id_type').optional(opt).isIn(['International Passport', 'Drivers Licence', 'Voters card', 'National ID']).withMessage('Please select a valid ID type'),
];

const updateStatusValidator = [
    param('id').isUUID(),
    body('status').isIn(['submitted', 'under_review', 'approved', 'rejected', 'additional_info']),
    body('admin_notes').optional(opt).trim(),
];

const listApplicationsValidator = [
    query('page').optional(opt).isInt({ min: 1 }).toInt(),
    query('limit').optional(opt).isInt({ min: 1, max: 100 }).toInt(),
    query('status').optional(opt).isIn(['submitted', 'under_review', 'approved', 'rejected', 'additional_info']),
    query('search').optional(opt).trim(),
];

module.exports = {
    createApplicationValidator,
    updateStatusValidator,
    listApplicationsValidator,
};
