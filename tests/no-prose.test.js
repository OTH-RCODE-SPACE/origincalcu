import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { synastry, transits, lunarTiming, lunarReturn, progressedLunation } from '../core/compare.js';

// The operating definition of a sentence, per the spec's global constraints.
//
// Exemptions are matched by PATH, never by bare key name. A bare-key
// exemption once let `PHASE_RELATION.note` — real authored prose — ship
// through synastry() while this guard reported zero failures, because
// ANY field named `note` anywhere in the tree was waved through.
const EXEMPT_PATHS = [
    /(^|\.)derivedBy$/,        // provenance: how a tradition derives its result
    /\.sabian\.symbol$/,       // the 360 Sabian symbols ARE the tradition, as hexagram.name is
    /^astrology\.bigThree$/,   // three canonical sign labels joined
    /^geneKeys\.note$/,        // provenance, same category as derivedBy
    /^geneKeys\.summary$/,     // joined canonical gate references, same category as bigThree
];
const isExempt = (path) => EXEMPT_PATHS.some((re) => re.test(path));
const isProse = (s) =>
    s.length > 40 || /[.!?]\s/.test(s) || /[.!?]$/.test(s) || /—|;/.test(s);

function findProse(obj, path = '', out = [], depth = 0) {
    if (depth > 6 || obj == null) return out;
    if (typeof obj === 'string') return out;
    for (const [k, v] of Object.entries(obj)) {
        const p = path ? `${path}.${k}` : k;
        if (typeof v === 'string') {
            if (!isExempt(p) && isProse(v)) out.push(`${p} = ${JSON.stringify(v.slice(0, 60))}`);
        } else if (v && typeof v === 'object') {
            findProse(v, p, out, depth + 1);
        }
    }
    return out;
}

describe('engine output carries no interpretation', () => {
    test('no prose fields in a full coordinate', () => {
        const c = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
        // findProse({}) === [] — an empty or truncated result would pass
        // silently, so assert real shape first, not just absence of prose.
        expect(Object.keys(c.bodies).length).toBeGreaterThan(0);
        const hits = findProse(c);
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });
});

describe('comparison output carries no interpretation either', () => {
    // cosmicCoordinate() is not the whole public surface — synastry() and
    // transits() are exported too, and were unguarded until 2026-08-07.
    const a = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
    const b = cosmicCoordinate('1990-06-15', '12:00', 'London', 0);

    test('no prose in synastry()', () => {
        const r = synastry(a, b);
        expect(Array.isArray(r.channels)).toBe(true);
        expect(r.channels.length).toBeGreaterThan(0);
        const hits = findProse(r);
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });

    test('no prose in transits()', () => {
        const r = transits(a);
        expect(r.date).toBeTruthy();
        const hits = findProse(r);
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });

    // The other compare() exports are cheap to call with the same fixtures —
    // guard them too, since they're part of the same public surface.
    test('no prose in lunarTiming()', () => {
        const r = lunarTiming(a);
        expect(r.natal).toBeTruthy();
        const hits = findProse(r);
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });

    test('no prose in lunarReturn()', () => {
        const r = lunarReturn(a);
        expect(r.date).toBeTruthy();
        const hits = findProse(r);
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });

    test('no prose in progressedLunation()', () => {
        const r = progressedLunation(a);
        expect(r.date).toBeTruthy();
        const hits = findProse(r);
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });
});
