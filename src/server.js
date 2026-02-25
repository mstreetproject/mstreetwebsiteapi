/**
 * MStreet API — Local Development Server
 *
 * This file is ONLY used for local development (npm run dev).
 * On Vercel, the app is served via api/index.js as a serverless function.
 */

const { config, validateConfig } = require('./config');

// Validate environment variables before starting
validateConfig();

const app = require('./app');

const PORT = config.port;

app.listen(PORT, () => {
    console.log('');
    console.log('  ╔══════════════════════════════════════════════╗');
    console.log('  ║                                              ║');
    console.log('  ║   🏦  MStreet Finance API                    ║');
    console.log('  ║                                              ║');
    console.log(`  ║   🌐  http://localhost:${PORT}                  ║`);
    console.log(`  ║   📦  Environment: ${config.nodeEnv.padEnd(20)}  ║`);
    console.log('  ║                                              ║');
    console.log('  ╚══════════════════════════════════════════════╝');
    console.log('');
    console.log('  Endpoints:');
    console.log(`  ├── Health:      GET  /health`);
    console.log(`  ├── Submit:      POST /api/applications`);
    console.log(`  ├── Upload:      POST /api/applications/:id/documents`);
    console.log(`  ├── List:        GET  /api/applications`);
    console.log(`  ├── Stats:       GET  /api/applications/stats`);
    console.log(`  ├── Get One:     GET  /api/applications/:id`);
    console.log(`  ├── Status:      PATCH /api/applications/:id/status`);
    console.log(`  └── Delete:      DELETE /api/applications/:id`);
    console.log('');
});
