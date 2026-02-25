/**
 * MStreet API — Vercel Serverless Entry Point
 *
 * Vercel routes ALL requests to this file via vercel.json rewrites.
 * The Express app handles routing internally.
 */

const app = require('../src/app');

module.exports = app;
