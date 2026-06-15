import { describe, test, expect } from 'bun:test';
import { calculateLunarPhase, lunarPhaseCompatibility, PHASES } from '../systems/lunar-phase/logic.js';
import { MOON_PHASE_LORE } from '../api/moon-phase-lore.js';
import { cosmicCoordinate } from '../core/coordinate.js';

describe('Natal moon phase — elongation buckets', () => {
    test('conjunction (Moon on Sun) is the New Moon, ~0% lit, waxing', () => {
        const mp = calculateLunarPhase(100, 100);
        expect(mp.key).toBe('new');
        expect(mp.name).toBe('New Moon');
        expect(mp.illumination).toBe(0);
        expect(mp.waxing).toBe(true);
    });

    test('opposition (Moon 180° from Sun) is the Full Moon, 100% lit', () => {
        const mp = calculateLunarPhase(10, 190);
        expect(mp.key).toBe('full');
        expect(mp.illumination).toBe(100);
        expect(mp.waxing).toBe(false); // 180° is the turn toward waning
    });

    test('first quarter is ~90° elongation, half lit and waxing', () => {
        const mp = calculateLunarPhase(0, 90);
        expect(mp.key).toBe('first-quarter');
        expect(mp.illumination).toBe(50);
        expect(mp.waxing).toBe(true);
    });

    test('last quarter is ~270° elongation, half lit and waning', () => {
        const mp = calculateLunarPhase(0, 270);
        expect(mp.key).toBe('last-quarter');
        expect(mp.illumination).toBe(50);
        expect(mp.waxing).toBe(false);
    });

    test('elongation wraps across 0° (Moon behind the Sun)', () => {
        // Moon at 5°, Sun at 350° → elongation 15° → balsamic? no: 15° is New.
        const mp = calculateLunarPhase(350, 5);
        expect(mp.angle).toBeCloseTo(15, 1);
        expect(mp.key).toBe('new');
    });

    test('a waning crescent just before the New Moon is balsamic', () => {
        const mp = calculateLunarPhase(0, 330); // 330° elongation
        expect(mp.key).toBe('balsamic');
        expect(mp.waxing).toBe(false);
    });

    test('every phase key has lore', () => {
        for (const p of PHASES) {
            expect(MOON_PHASE_LORE[p.key]).toBeTruthy();
            expect(MOON_PHASE_LORE[p.key].meaning).toBeTruthy();
        }
    });

    test('null-safe on missing longitudes', () => {
        expect(calculateLunarPhase(undefined, 100)).toBeNull();
        expect(calculateLunarPhase(100, null)).toBeNull();
    });
});

describe('Lunation compatibility (the Void Bond)', () => {
    const phase = (key) => ({ key, name: key, glyph: '🌙' });

    test('same phase reads as Phase twins — harmonious mirror', () => {
        const c = lunarPhaseCompatibility(phase('full'), phase('full'));
        expect(c.distance).toBe(0);
        expect(c.kind).toBe('Phase twins');
        expect(c.tone).toBe('mirror');
        expect(c.quality).toBe('Harmonious');
    });

    test('New vs Full is the Polarity — opposite faces, complementary', () => {
        const c = lunarPhaseCompatibility(phase('new'), phase('full'));
        expect(c.distance).toBe(4);
        expect(c.kind).toBe('Polarity');
        expect(c.quality).toBe('Complementary');
    });

    test('a quarter-turn apart is the Squaring — tensile friction', () => {
        const c = lunarPhaseCompatibility(phase('new'), phase('first-quarter'));
        expect(c.distance).toBe(2);
        expect(c.kind).toBe('Squaring');
        expect(c.quality).toBe('Tensile');
    });

    test('distance is cyclic — Balsamic and New are neighbours, not opposites', () => {
        const c = lunarPhaseCompatibility(phase('balsamic'), phase('new'));
        expect(c.distance).toBe(1);
        expect(c.kind).toBe('Flowing');
    });

    test('null-safe when either phase is missing', () => {
        expect(lunarPhaseCompatibility(null, phase('new'))).toBeNull();
        expect(lunarPhaseCompatibility(phase('new'), undefined)).toBeNull();
    });
});

describe('Moon phase on the cosmic coordinate', () => {
    test('a real birth resolves to a valid, lore-bearing phase', () => {
        const coord = cosmicCoordinate('2000-01-01', '14:30', 'Lagos', 0);
        const mp = coord.moonPhase;
        expect(mp).toBeTruthy();
        expect(PHASES.map(p => p.key)).toContain(mp.key);
        expect(mp.illumination).toBeGreaterThanOrEqual(0);
        expect(mp.illumination).toBeLessThanOrEqual(100);
        expect(mp.archetype).toBeTruthy();
        expect(mp.label).toContain(mp.name);

        // The phase must agree with the Vedic tithi's paksha (same elongation).
        const waxingByTithi = coord.vedic.panchanga.tithi.paksha === 'Shukla';
        expect(mp.waxing).toBe(waxingByTithi);
    });
});
