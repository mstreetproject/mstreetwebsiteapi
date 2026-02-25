/**
 * MStreet API — Application Routes
 *
 * Route definitions for loan application endpoints.
 *
 * Public routes (no auth):
 *   POST   /api/applications                  — Submit new application
 *   POST   /api/applications/:id/documents     — Upload documents
 *
 * Admin routes (auth required in production):
 *   GET    /api/applications                  — List all applications
 *   GET    /api/applications/stats            — Get summary stats
 *   GET    /api/applications/:id              — Get single application
 *   PATCH  /api/applications/:id/status       — Update status
 *   DELETE /api/applications/:id              — Delete application
 */

const express = require('express');
const router = express.Router();

const {
    createApplication,
    uploadDocuments,
    listApplications,
    getApplication,
    updateApplicationStatus,
    deleteApplication,
    getApplicationStats,
} = require('../controllers/applicationController');

const {
    createApplicationValidator,
    updateStatusValidator,
    listApplicationsValidator,
} = require('../validators/applicationValidator');

const { handleValidationErrors } = require('../middleware/validate');
const upload = require('../middleware/upload');

// ---------------------------------------------------------------------------
// PUBLIC ROUTES — No authentication required
// ---------------------------------------------------------------------------

// Submit a new loan application
router.post(
    '/',
    createApplicationValidator,
    handleValidationErrors,
    createApplication
);

// Upload documents for an application
router.post(
    '/:id/documents',
    upload.fields([
        { name: 'id_document', maxCount: 1 },
        { name: 'utility_bill', maxCount: 1 },
        { name: 'passport_photo', maxCount: 1 },
    ]),
    uploadDocuments
);

// ---------------------------------------------------------------------------
// ADMIN ROUTES — Should be protected by auth middleware in production
// ---------------------------------------------------------------------------

// Get application stats (must be before /:id to avoid conflict)
router.get('/stats', getApplicationStats);

// List all applications (with pagination, filtering, search)
router.get(
    '/',
    listApplicationsValidator,
    handleValidationErrors,
    listApplications
);

// Get a single application
router.get('/:id', getApplication);

// Update application status
router.patch(
    '/:id/status',
    updateStatusValidator,
    handleValidationErrors,
    updateApplicationStatus
);

// Delete an application
router.delete('/:id', deleteApplication);

module.exports = router;
