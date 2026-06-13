import { describe, test, expect } from 'bun:test';
import { ashtakuta } from '../systems/vedic/kuta.js';
import { calculateVedic } from '../systems/vedic/logic.js';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromPair } from '../core/reading.js';

const angelo = calculateVedic('2000-01-01', '11:11', 'Lisbon, Portugal', 8);
const elicia = calculateVedic('2005-08-25', '19:20', 'Stockholm, Sweden', 1);

describe('Ashtakuta — the 36-point Vedic compatibility', () => {
    const k = ashtakuta(angelo, elicia);

    test('the eight kutas each stay within their maximum', () => {
        const maxes = { varna: 1, vashya: 2, tara: 3, yoni: 4, grahaMaitri: 5, gana: 6, bhakoot: 7, nadi: 8 };
        for (const [name, max] of Object.entries(maxes)) {
            expect(k.kutas[name].points).toBeGreaterThanOrEqual(0);
            expect(k.kutas[name].points).toBeLessThanOrEqual(max);
            expect(k.kutas[name].max).toBe(max);
        }
    });

    test('the total equals the sum of the kutas, capped at 36', () => {
        const sum = Object.values(k.kutas).reduce((s, kv) => s + kv.points, 0);
        expect(k.total).toBeCloseTo(Math.round(sum * 10) / 10, 5);
        expect(k.max).toBe(36);
        expect(k.total).toBeLessThanOrEqual(36);
    });

    test('a verdict band is assigned', () => {
        expect(['excellent', 'good', 'acceptable', 'challenging']).toContain(k.verdict);
    });

    test('shared nadi raises the Nadi dosha (Krittika & Revati are both Kapha)', () => {
        expect(k.kutas.nadi.dosha).toBe(true);
        expect(k.kutas.nadi.points).toBe(0);
        expect(k.doshas.join(' ')).toContain('Nadi');
    });

    test('a chart against itself is maximal nadi/yoni but raises nadi dosha (same pulse)', () => {
        const self = ashtakuta(angelo, angelo);
        expect(self.kutas.yoni.points).toBe(4);       // same yoni
        expect(self.kutas.gana.points).toBe(6);       // same gana
        expect(self.kutas.nadi.dosha).toBe(true);     // same nadi = dosha, classically
    });
});

describe('Ashtakuta in the Void Bond', () => {
    test('readingFromPair attaches a vedic kuta when both have a vedic block', () => {
        const a = cosmicCoordinate('2000-01-01', '11:11', 'Lisbon, Portugal', 8);
        const b = cosmicCoordinate('2005-08-25', '19:20', 'Stockholm, Sweden', 1);
        const pair = readingFromPair(a, b);
        expect(pair.vedic).toBeTruthy();
        expect(pair.vedic.total).toBeGreaterThanOrEqual(0);
        expect(pair.vedic.total).toBeLessThanOrEqual(36);
        expect(pair.vedic.nakshatras.length).toBe(2);
        expect(Object.keys(pair.vedic.kutas).length).toBe(8);
    });
});
