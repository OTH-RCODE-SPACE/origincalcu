import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate } from '../core/reading.js';
import { buildEvidenceIndex, evidenceFrom } from '../core/language/evidence.js';
import { loadCorpus } from '../core/lore-engine/corpus.js';

const coord = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
const corpusPresent = loadCorpus().length > 0;

const elementFinding = { kind: 'resonance', axis: 'element', value: 'Water', claims: ['Sun in Pisces', 'Birth nawal'] };

describe('Runtime evidence', () => {
    test('an empty corpus yields no evidence and never throws', () => {
        expect(evidenceFrom(buildEvidenceIndex([]), elementFinding)).toEqual([]);
        expect(evidenceFrom(null, elementFinding)).toEqual([]);
    });

    test.skipIf(!corpusPresent)('a real corpus returns cited quotes carrying quote + source', () => {
        const index = buildEvidenceIndex();
        const ev = evidenceFrom(index, elementFinding, 2);
        expect(ev.length).toBeGreaterThan(0);
        for (const e of ev) {
            expect(typeof e.quote).toBe('string');
            expect(e.quote.length).toBeGreaterThan(0);
            expect(e.source).toBeTruthy();
        }
    });

    test('the default reading payload carries no evidence field (byte-identical)', () => {
        const reading = readingFromCoordinate(coord);
        expect(reading.findings.length).toBeGreaterThan(0);
        for (const f of reading.findings) expect('evidence' in f).toBe(false);
    });

    test.skipIf(!corpusPresent)('opting in attaches an evidence array to every finding', () => {
        const reading = readingFromCoordinate(coord, { evidence: true });
        for (const f of reading.findings) expect(Array.isArray(f.evidence)).toBe(true);
    });
});
