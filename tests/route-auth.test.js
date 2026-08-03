import { describe, test, expect } from 'bun:test';
import { needsAuth, PUBLIC_ROUTES, isConnectRoute } from '../core/route-scope.js';

// The auth gate used to be a DATA_ROUTES allowlist of routes TO protect —
// fails open: a new mutating route ships unauthenticated until someone
// remembers to add it. needsAuth()/PUBLIC_ROUTES flip that to an allowlist of
// what's exposed — fails closed by construction. Pure function, no Supabase
// state, no server, no module-cache ordering to fight — the exact decision
// api/server.js's fetch() makes, tested directly.

describe('needsAuth — deny by default', () => {
    test('the frontend itself is never gated — only /api/* paths are in scope', () => {
        expect(needsAuth({ method: 'GET', pathname: '/' })).toBe(false);
        expect(needsAuth({ method: 'GET', pathname: '/ui/js/02-dashboard.js' })).toBe(false);
        expect(needsAuth({ method: 'GET', pathname: '/nonexistent-asset.js' })).toBe(false);
    });

    test('pure-compute routes stay public (the open calculator)', () => {
        expect(needsAuth({ method: 'POST', pathname: '/api/calculate' })).toBe(false);
        expect(needsAuth({ method: 'GET', pathname: '/api/vedic' })).toBe(false);
        expect(needsAuth({ method: 'POST', pathname: '/api/reading' })).toBe(false);
    });

    test('shared reference-lore reads stay public', () => {
        expect(needsAuth({ method: 'GET', pathname: '/api/spine' })).toBe(false);
        expect(needsAuth({ method: 'GET', pathname: '/api/lore/shelf' })).toBe(false);
        expect(needsAuth({ method: 'GET', pathname: '/api/lore/folders' })).toBe(false);
    });

    test('previously-protected per-account routes are still protected', () => {
        expect(needsAuth({ method: 'GET', pathname: '/api/people' })).toBe(true);
        expect(needsAuth({ method: 'POST', pathname: '/api/self' })).toBe(true);
        expect(needsAuth({ method: 'POST', pathname: '/api/attested' })).toBe(true);
        expect(needsAuth({ method: 'POST', pathname: '/api/lore/ingest' })).toBe(true);
    });

    test('newly-closed gaps: lore config mutation now requires a session, its own reads stay public', () => {
        expect(needsAuth({ method: 'POST', pathname: '/api/lore/folders' })).toBe(true);
        expect(needsAuth({ method: 'POST', pathname: '/api/lore/shelf' })).toBe(true);
        expect(needsAuth({ method: 'POST', pathname: '/api/lore/topics' })).toBe(true);
        expect(needsAuth({ method: 'GET', pathname: '/api/lore/folders' })).toBe(false);
    });

    test('newly-closed gap: /api/synthesis reads the vault, now requires a session', () => {
        expect(needsAuth({ method: 'GET', pathname: '/api/synthesis' })).toBe(true);
    });

    test('the connect/social routes are protected by prefix, not exact match', () => {
        expect(isConnectRoute('/api/connections')).toBe(true);
        expect(isConnectRoute('/api/connections/respond')).toBe(true);
        expect(isConnectRoute('/api/messages')).toBe(true);
        expect(needsAuth({ method: 'GET', pathname: '/api/connections' })).toBe(true);
    });

    test('a hypothetical brand-new, unclassified /api/* route is protected, not open — the whole point', () => {
        expect(needsAuth({ method: 'POST', pathname: '/api/some-route-nobody-wrote-yet' })).toBe(true);
    });

    test('every declared public route is a real method+path pair, sanity-checking the table itself', () => {
        for (const entry of PUBLIC_ROUTES) {
            const [method, pathname] = entry.split(' ');
            expect(['GET', 'POST']).toContain(method);
            expect(pathname.startsWith('/api/')).toBe(true);
        }
    });
});
