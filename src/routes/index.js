/**
 * MStreet API — Route Index
 *
 * Central router that aggregates all route modules.
 */

const express = require('express');
const router = express.Router();

const applicationRoutes = require('./applicationRoutes');

// Mount route modules
router.use('/applications', applicationRoutes);

module.exports = router;
