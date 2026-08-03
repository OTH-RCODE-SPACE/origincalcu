/**
 * The API auth scope — deny by default.
 *
 * This used to live inline in api/server.js as a DATA_ROUTES allowlist of
 * routes TO protect. That design fails open: a new mutating route ships
 * unauthenticated until someone remembers to add its path to the list —
 * exactly how /api/lore/folders, /api/lore/shelf, /api/lore/topics (their
 * POST methods write server-side config) and /api/synthesis (reads the
 * vault) were reachable by anyone on the live deployment before this file
 * existed. PUBLIC_ROUTES is the allowlist of what's exposed, not protected;
 * anything not named here that reaches needsAuth() is closed by
 * construction, not by someone remembering to list it.
 *
 * What belongs here: pure compute (no vault, no account — the open
 * calculator) and shared reference-lore browsing (sandboxed to non-personal
 * rooms, so nothing here ever touches people/journal/books). Auth bootstrap
 * (/api/config, /api/signup, /api/me, /api/account*) is handled by its own
 * routes before the gate is ever consulted, so it isn't listed here.
 */

export const PUBLIC_ROUTES = new Set([
    'POST /api/calculate', 'POST /api/coordinate', 'POST /api/synastry', 'POST /api/reading',
    'POST /api/transit', 'GET /api/vedic', 'GET /api/geocode',
    'GET /api/today', 'GET /api/dashboard', 'GET /api/status', 'GET /api/systems',
    // The shared TATA-RIRI day system is a global daily draw, not per-account
    // data (a known gap: it isn't multi-tenant at all yet, tracked separately
    // from this auth pass).
    'GET /api/tata', 'GET /api/days', 'GET /api/day',
    // Shared reference lore — sandboxed to non-personal rooms; no per-account
    // data, nothing here ever touches people/journal/books.
    'GET /api/spine', 'GET /api/commentary', 'GET /api/channels',
    'GET /api/note', 'GET /api/room', 'GET /api/lore', 'GET /api/keeper',
    'GET /api/lore/coverage', 'GET /api/lore/sources', 'GET /api/lore/enrich/status',
    'GET /api/lore/folders', 'GET /api/lore/shelf', 'GET /api/lore/topics',
]);

/** The social graph + chat — always account-scoped, by path prefix rather than an exact match. */
export const isConnectRoute = (pathname) =>
    pathname.startsWith('/api/connect') || pathname.startsWith('/api/connections') || pathname.startsWith('/api/messages');

/**
 * True if this request needs a signed-in account. Scoped to /api/* on
 * purpose: the frontend itself (index.html, ui/js/*, assets/*) must always
 * be reachable, or a signed-out visitor could never even reach the sign-in
 * screen. Pure function of the request shape — no Supabase state, no vault —
 * so it's testable without a live project or a running server.
 */
export function needsAuth({ method, pathname }) {
    if (!pathname.startsWith('/api/')) return false;
    if (isConnectRoute(pathname)) return true;
    return !PUBLIC_ROUTES.has(`${method} ${pathname}`);
}
