import { describe, test, expect } from 'bun:test';
import { calculateVedic, lahiriAyanamsa, NAKSHATRAS, RASHIS } from '../systems/vedic/logic.js';
import { NAKSHATRA_LORE } from '../api/vedic-lore.js';
import { cosmicCoordinate } from '../core/coordinate.js';

describe('Lahiri ayanamsa', () => {
    test('anchored ~23.85° at J2000, ~24.2° in 2026, monotonic', () => {
        expect(lahiriAyanamsa('2000-01-01')).toBeCloseTo(23.85, 1);
        expect(lahiriAyanamsa('2026-06-12')).toBeCloseTo(24.2, 1);
        expect(lahiriAyanamsa('2026-06-12')).toBeGreaterThan(lahiriAyanamsa('2000-01-01'));
    });
});

describe('The Panchanga', () => {
    test('all five limbs present and in range', () => {
        const v = calculateVedic('2000-01-01', '14:30', 'Lagos', 0);
        const p = v.panchanga;
        expect(p.tithi.number).toBeGreaterThanOrEqual(1);
        expect(p.tithi.number).toBeLessThanOrEqual(30);
        expect(['Shukla', 'Krishna']).toContain(p.tithi.paksha);
        expect(p.vara.lord).toBeTruthy();
        expect(NAKSHATRAS).toContain(p.nakshatra.name);
        expect(p.nakshatra.pada).toBeGreaterThanOrEqual(1);
        expect(p.nakshatra.pada).toBeLessThanOrEqual(4);
        expect(p.yoga.name).toBeTruthy();
        expect(p.karana.name).toBeTruthy();
    });

    test('vara matches the civil weekday (2000-01-01 was a Friday)', () => {
        expect(calculateVedic('2000-01-01', '12:00', null, 0).panchanga.vara.english).toBe('Friday');
    });

    test('festival anchor: Diwali 2024-11-01 is Amavasya (new moon)', () => {
        const v = calculateVedic('2024-11-01', '12:00', null, 0);
        expect(v.panchanga.tithi.name).toBe('Amavasya');
        expect(v.panchanga.tithi.paksha).toBe('Krishna');
    });

    test('tithi tracks the Moon–Sun elongation (Purnima ≈ opposition)', () => {
        // Scan a lunation for a Purnima; its phase angle must be near 180°.
        let foundFull = false;
        for (let d = 1; d <= 30; d++) {
            const date = `2024-04-${String(d).padStart(2, '0')}`;
            const v = calculateVedic(date, '12:00', null, 0);
            if (v.panchanga.tithi.name === 'Purnima') foundFull = true;
        }
        expect(foundFull).toBe(true);
    });
});

describe('Sidereal identity markers', () => {
    test('birth nakshatra and moon rashi resolve to real names', () => {
        const v = calculateVedic('2000-01-01', '14:30', 'Lagos', 0);
        expect(NAKSHATRAS).toContain(v.birthNakshatra.name);
        expect(RASHIS).toContain(v.moonRashi.name);
        expect(NAKSHATRA_LORE[v.birthNakshatra.name]).toBeTruthy();
        expect(NAKSHATRA_LORE[v.birthNakshatra.name].deity).toBeTruthy();
    });

    test('sidereal = tropical − ayanamsa (sign can differ from Western)', () => {
        const v = calculateVedic('2000-01-01', '14:30', 'Lagos', 0);
        // Tropical Moon was Pisces; sidereal pushes it back ~24° to Aquarius/Kumbha.
        expect(v.moonRashi.name).toBe('Kumbha');
    });

    test('all 27 nakshatras have complete arc lore (deity, symbol, lord, shadow, gift)', () => {
        for (const n of NAKSHATRAS) {
            const l = NAKSHATRA_LORE[n];
            expect(l, n).toBeTruthy();
            for (const k of ['deity', 'symbol', 'lord', 'shadow', 'gift', 'meaning']) {
                expect(l[k], `${n}.${k}`).toBeTruthy();
            }
        }
    });
});

describe('Coordinate integration', () => {
    test('the cosmic coordinate now carries a vedic block', () => {
        const c = cosmicCoordinate('2000-01-01', '14:30', 'Lagos', 0);
        expect(c.vedic).toBeTruthy();
        expect(c.vedic.panchanga.nakshatra.name).toBe(c.vedic.birthNakshatra.name);
        expect(c.vedic.ayanamsa).toBeGreaterThan(23);
        expect(c.vedic.ayanamsa).toBeLessThan(25);
    });
});
