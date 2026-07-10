import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';

// External ground truth, frozen from the 2026 full-system audit. Unlike the
// legacy-claims fixture (which pins the engine's OWN output and only proves
// stability), every number here was cross-checked against an independent
// authority. If a dependency bump or refactor drifts the sky, this fails.
//
// Sources: planets → JPL Horizons (NASA); kin → the universally attested
// 2012-12-21 = 4 Ajaw / kin 160 anchor; nakshatra → DrikPanchang (Lahiri).
describe('Accuracy anchors — cross-checked against external authorities', () => {
    // Manila 1987-03-03 06:00 UTC+8 → the birth instant is 1987-03-02 22:00 UT.
    const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);

    test('Sun longitude matches JPL Horizons (341.78786°) within 0.02°', () => {
        expect(Math.abs(manila.bodies.sun.longitude - 341.78786)).toBeLessThan(0.02);
    });

    test('Moon longitude matches JPL Horizons (18.93369°) within 0.05°', () => {
        expect(Math.abs(manila.bodies.moon.longitude - 18.93369)).toBeLessThan(0.05);
    });

    test('Saturn longitude matches JPL Horizons (260.50086°) within 0.02°', () => {
        expect(Math.abs(manila.bodies.saturn.longitude - 260.50086)).toBeLessThan(0.02);
    });

    test("Tzolk'in kin matches the GMT-584283 count (kin 95)", () => {
        expect(manila.tzolkin.kin).toBe(95);
        expect(`${manila.tzolkin.tone} ${manila.tzolkin.nawal}`).toBe("4 Tz'ikin");
    });

    test('Vedic Moon matches DrikPanchang: Revati nakshatra, Pisces rashi at dawn', () => {
        // DrikPanchang (Manila): Revati until 14:36, Meena rashi until 14:36.
        // Birth is 06:00 — comfortably before the transition.
        expect(manila.vedic.birthNakshatra.name).toBe('Revati');
        expect(manila.vedic.moonRashi.english).toBe('Pisces');
    });

    // London 2001-06-15 10:00 UTC+0 (birth instant 09:00 UT).
    const london = cosmicCoordinate('2001-06-15', '10:00', 'London', 0);

    test('London Moon longitude matches JPL Horizons (8.13922°) within 0.05°', () => {
        expect(Math.abs(london.bodies.moon.longitude - 8.13922)).toBeLessThan(0.05);
    });

    test("London Tzolk'in kin matches the GMT-584283 count (kin 113)", () => {
        expect(london.tzolkin.kin).toBe(113);
    });
});
