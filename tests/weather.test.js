import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { weatherReading } from '../core/reading.js';

const natal = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);

describe('The Weather reading', () => {
    // Using the natal chart as its own moment guarantees the transit Sun lands
    // on the natal Sun gate — the cleanest fabrication of "today's sky matches".
    const weather = weatherReading(natal, natal);

    test('carries the weather schema and a date', () => {
        expect(weather.schema).toBe('reading/weather/1');
        expect(weather.context).toBe('weather');
    });

    test('today\'s Sun on the natal Sun gate resonates on the archetype axis', () => {
        expect(natal.bodies.sun.spine.gate).toBe(63); // sanity
        const f = weather.findings.find(x => x.kind === 'resonance' && x.axis === 'archetype' && x.value === 63);
        expect(f).toBeTruthy();
        // Honest disjointness: one measurement is the natal Sun, the other the sky's.
        expect(f.provenance).toContain('sun.longitude');
        expect(f.provenance).toContain('transit.sun.longitude');
    });

    test('every weather finding mixes a transit claim with a natal one', () => {
        expect(weather.findings.length).toBeGreaterThan(0);
        for (const f of weather.findings) {
            expect(f.provenance.some(p => String(p).startsWith('transit.'))).toBe(true);
            expect(f.provenance.some(p => !String(p).startsWith('transit.'))).toBe(true);
        }
    });

    test('a different moment still returns a valid reading without throwing', () => {
        const other = cosmicCoordinate('2026-07-01', '12:00', null, 0);
        const w = weatherReading(natal, other);
        expect(w.schema).toBe('reading/weather/1');
        expect(Array.isArray(w.findings)).toBe(true);
    });
});
