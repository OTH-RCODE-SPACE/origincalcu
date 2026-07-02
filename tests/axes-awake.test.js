import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { LENSES } from '../core/language/registry.js';
import { readingFromCoordinate } from '../core/reading.js';

const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);

describe('The direction axis wakes up', () => {
    test('two disjoint traditions each speak a direction', () => {
        const dirs = LENSES.direction.claims(manila);
        const bySource = Object.fromEntries(dirs.map(c => [c.source, c]));
        expect(bySource.season.value).toBe('North');            // Pisces → winter → North
        expect(bySource.season.provenance).toEqual(['sun.longitude']);
        expect(bySource['mayan-direction'].value).toBe('West'); // Tz'ikin → West
        expect(bySource['mayan-direction'].provenance).toEqual(['birth.daycount']);
    });

    test('a chart where both directions agree yields a direction resonance', () => {
        const coord = cosmicCoordinate('1990-01-01', '12:00', null, 0); // both → North
        const f = readingFromCoordinate(coord).findings
            .find(x => x.kind === 'resonance' && x.axis === 'direction');
        expect(f).toBeTruthy();
        expect(f.value).toBe('North');
        expect(f.provenance).toContain('sun.longitude');
        expect(f.provenance).toContain('birth.daycount');
    });
});

describe('The center axis wakes up', () => {
    test('defined centres match the chart, on their own provenance', () => {
        const centres = LENSES.center.claims(manila);
        const values = centres.map(c => c.value).sort();
        expect(values).toEqual(['G', 'Heart', 'Spleen']); // from channels 25-51 and 26-44
        for (const c of centres) {
            expect(c.source).toBe('hd-center');
            expect(c.provenance).toEqual(['hd.centers']);
        }
    });

    test('centres never resonate with each other (one design, not nine agreements)', () => {
        const centreResonance = readingFromCoordinate(manila).findings
            .filter(f => f.kind === 'resonance' && f.axis === 'center');
        expect(centreResonance).toEqual([]);
    });
});
