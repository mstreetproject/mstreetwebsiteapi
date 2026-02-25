/**
 * MStreet API — Express Application Setup
 *
 * Configures all middleware, routes, and error handlers.
 * This module is used by both:
 *   - Local dev:  src/server.js (starts a listener)
 *   - Vercel:     api/index.js  (exports as serverless function)
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { config, validateConfig } = require('./config');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

// Validate env vars on cold start (works for both local and Vercel)
validateConfig();

const app = express();

// ---------------------------------------------------------------------------
// SECURITY MIDDLEWARE
// ---------------------------------------------------------------------------

// Helmet — sets security-related HTTP headers
app.use(helmet());

// CORS — allow requests from the frontend
app.use(
    cors({
        origin: config.corsOrigins,
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
    })
);

// Rate Limiting — prevent abuse
const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: { message: 'Too many requests. Please try again later.' },
    },
});
app.use('/api', limiter);

// ---------------------------------------------------------------------------
// PARSING MIDDLEWARE
// ---------------------------------------------------------------------------

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ---------------------------------------------------------------------------
// LOGGING MIDDLEWARE
// ---------------------------------------------------------------------------

// Skip verbose logging on Vercel (it has its own logging)
if (!config.isVercel) {
    if (config.isDev) {
        app.use(morgan('dev'));
    } else {
        app.use(morgan('combined'));
    }
}

// ---------------------------------------------------------------------------
// HEALTH CHECK
// ---------------------------------------------------------------------------

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'MStreet Finance API',
        version: '1.0.0',
        environment: config.nodeEnv,
        timestamp: new Date().toISOString(),
    });
});

app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'MStreet API is running',
        version: '1.0.0',
        environment: config.nodeEnv,
        timestamp: new Date().toISOString(),
    });
});

// ---------------------------------------------------------------------------
// API ROUTES
// ---------------------------------------------------------------------------

app.use('/api', routes);

// ---------------------------------------------------------------------------
// ERROR HANDLING
// ---------------------------------------------------------------------------

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
