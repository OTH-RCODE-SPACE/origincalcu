import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { synastry, transits, lunarTiming, lunarReturn, progressedLunation } from '../core/compare.js';

// The operating definition of a sentence, per the spec's global constraints.
// derivedBy strings are provenance and are explicitly exempt.
// Ruled tier-2 canon 2026-08-07, not authored opinion:
//   symbol   — the 360 Sabian symbols ARE the tradition, as hexagram.name is.
//   bigThree — three canonical sign labels joined; trips only the length rule.
const EXEMPT = new Set(['derivedBy', 'label', 'summary', 'note', 'symbol', 'bigThree']);
const isProse = (s) =>
    s.length > 40 || /[.!?]\s/.test(s) || /[.!?]$/.test(s) || /—|;/.test(s);

function findProse(obj, path = '', out = [], depth = 0) {
    if (depth > 6 || obj == null) return out;
    if (typeof obj === 'string') return out;
    for (const [k, v] of Object.entries(obj)) {
        const p = path ? `${path}.${k}` : k;
        if (typeof v === 'string') {
            if (!EXEMPT.has(k) && isProse(v)) out.push(`${p} = ${JSON.stringify(v.slice(0, 60))}`);
        } else if (v && typeof v === 'object') {
            findProse(v, p, out, depth + 1);
        }
    }
    return out;
}

describe('engine output carries no interpretation', () => {
    test('no prose fields in a full coordinate', () => {
        const c = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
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
        const hits = findProse(synastry(a, b));
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });

    test('no prose in transits()', () => {
        const hits = findProse(transits(a));
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });

    // The other compare() exports are cheap to call with the same fixtures —
    // guard them too, since they're part of the same public surface.
    test('no prose in lunarTiming()', () => {
        const hits = findProse(lunarTiming(a));
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });

    test('no prose in lunarReturn()', () => {
        const hits = findProse(lunarReturn(a));
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });

    test('no prose in progressedLunation()', () => {
        const hits = findProse(progressedLunation(a));
        if (hits.length) console.error('Prose found:\n  ' + hits.join('\n  '));
        expect(hits).toEqual([]);
    });
});
