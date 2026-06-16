/**
 * Supabase wiring for ORIGIN-CODEX.
 *
 * Two clients:
 *  - `admin`  — service-role, bypasses RLS. The Bun server is trusted
 *               middleware: it verifies the caller's JWT, resolves an
 *               accountId, then performs scoped reads/writes through this
 *               client (the store layer always filters by account_id).
 *  - the browser uses the anon key + the user's session JWT directly for
 *    Realtime chat; RLS protects those paths (see migrations/0001_init.sql).
 *
 * Everything is read from env vars (Bun auto-loads `.env`), so no secrets are
 * committed. See `.env.example`.
 */

import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = process.env.SUPABASE_URL || '';
export const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || '';

/** A value is "real" if it's set and not a leftover placeholder from .env.example. */
const looksReal = (v) => Boolean(v) && !/PASTE_|YOUR[-_]|your-[a-z]/i.test(v);

/**
 * True once the deployment has been pointed at a real Supabase project. A
 * half-filled .env (placeholders still in place) counts as unconfigured, so the
 * app stays in legacy single-user mode instead of half-breaking.
 */
export const isConfigured = () =>
    /^https?:\/\//i.test(SUPABASE_URL) && looksReal(SUPABASE_URL) && looksReal(SERVICE_KEY);

let _admin = null;
/** Trusted, service-role client. Throws clearly if env isn't set yet. */
export function admin() {
    if (!isConfigured()) {
        throw new Error(
            'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_KEY in .env ' +
            '(see .env.example).'
        );
    }
    if (!_admin) {
        _admin = createClient(SUPABASE_URL, SERVICE_KEY, {
            auth: { persistSession: false, autoRefreshToken: false },
        });
    }
    return _admin;
}

/**
 * Resolve a bearer JWT to its account. Returns { id, email, ... } or null.
 * Used by the API auth gate to turn a request's Authorization header into an
 * accountId.
 */
export async function accountFromToken(jwt) {
    if (!jwt || !isConfigured()) return null;
    const { data, error } = await admin().auth.getUser(jwt);
    if (error || !data?.user) return null;
    return data.user;
}

/** Public config the browser needs to boot its own Supabase client. */
export function publicConfig() {
    const configured = isConfigured();
    // Don't expose half-filled placeholders — only hand the browser real values.
    return configured
        ? { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY, configured: true }
        : { url: '', anonKey: '', configured: false };
}
