import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';

// The operating definition of a sentence, per the spec's global constraints.
// derivedBy strings are provenance and are explicitly exempt.
const EXEMPT = new Set(['derivedBy', 'label', 'summary', 'note']);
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
