import { describe, test, expect } from 'bun:test';
import { readFileSync, readdirSync, statSync } from 'fs';
import { cosmicCoordinate } from '../core/coordinate.js';

const walk = (d) => readdirSync(d).flatMap((f) => {
    const p = `${d}/${f}`;
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : [];
});

describe('the engine is self-contained', () => {
    test('no forbidden imports anywhere in the shipped source', () => {
        const forbidden = /from\s+['"](fs|path|os|node:fs|node:path|node:os|@supabase\/supabase-js|@anthropic-ai\/sdk)['"]/;
        const offenders = [...walk('core'), ...walk('systems'), ...walk('lore')]
            .filter((f) => forbidden.test(readFileSync(f, 'utf8')));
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
