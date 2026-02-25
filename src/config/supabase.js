/**
 * MStreet API — Supabase Client Configuration
 *
 * Two clients are exported:
 * 1. `supabaseAnon`   — Uses the anon key. Suitable for public-facing operations
 *                        (e.g., anonymous loan application submissions). RLS policies apply.
 * 2. `supabaseAdmin`  — Uses the service role key. Bypasses RLS entirely.
 *                        Used for admin/internal operations only.
 */

const { createClient } = require('@supabase/supabase-js');
const { config } = require('./index');

// Public client — respects RLS (used for anonymous submissions)
const supabaseAnon = createClient(config.supabase.url, config.supabase.anonKey);

// Admin client — bypasses RLS (used for internal/admin operations)
const supabaseAdmin = createClient(config.supabase.url, config.supabase.serviceRoleKey);

module.exports = { supabaseAnon, supabaseAdmin };
