import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate, readingFromPair } from '../core/reading.js';
import { loadCorpus } from '../core/lore-engine/corpus.js';

const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
const other = cosmicCoordinate('1999-12-01', '09:00', 'Paris', 0);
const corpusPresent = loadCorpus().length > 0;

describe('Number cross-talk', () => {
    test('a galactic tone and a life path on the same figure resonate', () => {
        // Manila: galactic tone 4 (day count) and life path 4 (birth-date digits).
        expect(manila.tzolkin.tone).toBe(4);
        const f = readingFromCoordinate(manila).findings
            .find(x => x.kind === 'resonance' && x.axis === 'number' && x.value === 4);
        expect(f).toBeTruthy();
        // Two independent counts: the day count and the date's digits.
        expect(f.provenance).toContain('birth.daycount');
        expect(f.provenance).toContain('birth.date');
    });

    test('the founding cholqij claims are unchanged (number rides a distinct source)', () => {
        const cholqij = readingFromCoordinate(manila).claims.filter(c => c.source === 'cholqij');
        expect(cholqij.map(c => c.axis).sort()).toEqual(['element', 'tone']);
    });
});

describe('Cited pair readings', () => {
    test('the default pair payload carries no evidence field', () => {
        const pair = readingFromPair(manila, other);
        expect(pair.findings.length).toBeGreaterThan(0);
        for (const f of pair.findings) expect('evidence' in f).toBe(false);
    });

    test.skipIf(!corpusPresent)('opting in attaches an evidence array to every pair finding', () => {
        const pair = readingFromPair(manila, other, null, { evidence: true });
        for (const f of pair.findings) expect(Array.isArray(f.evidence)).toBe(true);
    });
});
