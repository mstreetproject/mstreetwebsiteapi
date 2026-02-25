/**
 * MStreet API — Configuration
 *
 * Centralizes all environment variable access and validation.
 * Works in both local development (.env file) and Vercel (injected env vars).
 */

// Only load .env in non-Vercel environments
if (!process.env.VERCEL) {
  require('dotenv').config();
}

const config = {
  // Server
  port: parseInt(process.env.PORT, 10) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isDev: (process.env.NODE_ENV || 'development') === 'development',
  isProd: process.env.NODE_ENV === 'production',
  isVercel: !!process.env.VERCEL,

  // Supabase
  supabase: {
    url: process.env.SUPABASE_URL,
    anonKey: process.env.SUPABASE_ANON_KEY,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  },

  // CORS
  corsOrigins: process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim())
    : ['http://localhost:3000'],

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 min
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  },

  // File uploads
  upload: {
    maxFileSize: 5 * 1024 * 1024, // 5MB (matches Supabase bucket config)
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  },
};

/**
 * Validate that all required environment variables are set.
 */
function validateConfig() {
  const required = [
    ['SUPABASE_URL', config.supabase.url],
    ['SUPABASE_ANON_KEY', config.supabase.anonKey],
    ['SUPABASE_SERVICE_ROLE_KEY', config.supabase.serviceRoleKey],
  ];

  const missing = required.filter(([, value]) => !value).map(([key]) => key);

  if (missing.length > 0) {
    const errorMsg = `Missing required environment variables: ${missing.join(', ')}`;
    if (config.isVercel) {
      // On Vercel, log the error but don't exit — let the request fail gracefully
      console.error(`❌ ${errorMsg}`);
    } else {
      console.error(`❌ ${errorMsg}`);
      console.error('   Please copy .env.example to .env and fill in the values.');
      process.exit(1);
    }
  }
}

module.exports = { config, validateConfig };
