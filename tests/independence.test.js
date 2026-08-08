import { describe, test, expect } from 'bun:test';
import { readFileSync, readdirSync, statSync } from 'fs';
import { cosmicCoordinate } from '../core/coordinate.js';

const walk = (d) => readdirSync(d).flatMap((f) => {
    const p = `${d}/${f}`;
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : [];
});

describe('the engine is self-contained', () => {
    test('no forbidden imports anywhere in the shipped source', () => {
        // Matches import/export-from, bare/dynamic require and import(), and
        // subpaths (fs/promises, node:fs/promises) — a review of the first
        // draft confirmed all three forms were live bypasses of the original
        // "from '...'"-only pattern, none exploitable today but each one a
        // silent way a future change could ship a forbidden dependency.
        const MODULE = '(fs|path|os|node:fs|node:path|node:os|@supabase/supabase-js|@anthropic-ai/sdk)';
        const forbidden = new RegExp(
            `(from\\s+['"]${MODULE}(/[^'"]*)?['"])` +
            `|(require\\(\\s*['"]${MODULE}(/[^'"]*)?['"])` +
            `|(import\\(\\s*['"]${MODULE}(/[^'"]*)?['"])`
        );
        const offenders = [...walk('core'), ...walk('systems'), ...walk('lore')]
            .filter((f) => forbidden.test(readFileSync(f, 'utf8')));
        expect(offenders).toEqual([]);
    });

    test('no reads of process.env or global fetch anywhere in the shipped source', () => {
        // The import scan can't see globals — process.env and fetch() need no
        // import statement, so a network or env-var read would be invisible
        // to the test above. Closest a static check gets to "no network."
        const globalAccess = /process\s*\.\s*env|(^|[^.\w])fetch\s*\(/;
        const offenders = [...walk('core'), ...walk('systems'), ...walk('lore')]
            .filter((f) => globalAccess.test(readFileSync(f, 'utf8')));
        expect(offenders).toEqual([]);
    });

    test('computes a full coordinate with no env, no vault, no network', () => {
        const c = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
        expect(c.schema).toBe('cosmic-coordinate/2');
        expect(c.tzolkin.kin).toBe(95);
        expect(c.moment.place.resolved).toBe(true);
        expect(Object.keys(c.bodies).length).toBe(14);
    });
});
