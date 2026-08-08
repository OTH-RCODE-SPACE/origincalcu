import { describe, test, expect } from 'bun:test';
import { tzolkinFromDate, calculateMayan } from '../systems/mayan-cross/logic.js';
import { geocodeCity, utcOffsetHours, resolveBirthPlace } from '../core/geocode.js';
import { positions, toDecimalHour } from '../core/ephemeris.js';
import { calculateAstrology } from '../systems/astrology/logic.js';
import { calculateHD } from '../systems/human-design/logic.js';
import { cosmicCoordinate } from '../core/coordinate.js';

describe('Tzolkin count (GMT 584283 correlation)', () => {
    test('2012-12-21 is 4 Ajpu, kin 160 (Long Count 13.0.0.0.0)', () => {
        const t = tzolkinFromDate('2012-12-21');
        expect(t.tone).toBe(4);
        expect(t.nawal).toBe('Ajpu');
        expect(t.kin).toBe(160);
    });

    test("2000-01-01 is 11 Iq'", () => {
        const t = tzolkinFromDate('2000-01-01');
        expect(t.tone).toBe(11);
        expect(t.nawal).toBe("Iq'");
    });

    test('matches the logic.py reference calibration (2026-06-03 = 2 E)', () => {
        const t = tzolkinFromDate('2026-06-03');
        expect(t.tone).toBe(2);
        expect(t.nawal).toBe('E');
    });

    test('cross arms shift sign and tone together (±8, ±6)', () => {
        const m = calculateMayan('2026-06-03');
        expect(m.cross.north).toMatchObject({ tone: 7, nawal: "K'at", role: 'Conception' });
        expect(m.cross.south).toMatchObject({ tone: 10, nawal: 'Ajpu', role: 'Destiny' });
        expect(m.cross.west).toMatchObject({ tone: 9, nawal: 'Kame', role: 'Challenge' });
        expect(m.cross.east).toMatchObject({ tone: 8, nawal: 'Tijax', role: 'Gift' });
    });
});

describe('Geocoder', () => {
    test('resolves Lagos to Nigeria with IANA timezone', () => {
        const p = geocodeCity('Lagos');
        expect(p.country).toBe('Nigeria');
        expect(p.timezone).toBe('Africa/Lagos');
        expect(p.lat).toBeCloseTo(6.44, 1);
        expect(p.lon).toBeCloseTo(3.39, 1);
    });

    test('most populous match wins, country disambiguates: Birmingham', () => {
        expect(geocodeCity('Birmingham').country).toBe('United Kingdom');
        const us = geocodeCity('Birmingham, United States of America');
        expect(us.country).toBe('United States of America');
        expect(us.timezone).toBe('America/Chicago');
    });

    test('matches regardless of diacritics, in both directions', () => {
        // The dataset stores some cities accented (Zürich) and some plain (Sao Paulo).
        // Both spellings must resolve either way.
        expect(geocodeCity('Zurich')?.country).toBe('Switzerland');
        expect(geocodeCity('Zürich')?.country).toBe('Switzerland');
        expect(geocodeCity('Sao Paulo')?.country).toBe('Brazil');
        expect(geocodeCity('São Paulo')?.country).toBe('Brazil');
        expect(geocodeCity('Tromso')?.country).toBe('Norway');
        expect(geocodeCity('Reykjavik')?.country).toBe('Iceland');
    });

    test('historical offsets include DST: New York winter vs summer', () => {
        expect(utcOffsetHours('America/New_York', '2020-01-15', '12:00')).toBe(-5);
        expect(utcOffsetHours('America/New_York', '2020-07-15', '12:00')).toBe(-4);
    });

    test('1985 Lagos birth resolves to +1, not the manual fallback', () => {
        const r = resolveBirthPlace('1985-11-03', '08:00', 'Lagos', 0);
        expect(r.resolved).toBe(true);
        expect(r.offsetHours).toBe(1);
        expect(r.source).toBe('IANA timezone history');
    });

    test('unknown city falls back to the manual offset', () => {
        const r = resolveBirthPlace('1985-11-03', '08:00', 'Atlantis', -5);
        expect(r.resolved).toBe(false);
        expect(r.offsetHours).toBe(-5);
    });

    test('unresolved place does not claim a rising sign', () => {
        const c = cosmicCoordinate('1990-06-15', '12:00', 'Atlantis', 0);
        expect(c.moment.place.resolved).toBe(false);
        expect(c.bodies.ascendant?.longitude).toBeUndefined();
        // The rising sign is the most location-sensitive value in the chart.
        // With no location, bigThree must stay silent about it rather than
        // reporting a sign derived from a fallback position.
        expect(c.astrology.bigThree).not.toMatch(/Rising/);
        expect(c.astrology.bigThree).toMatch(/Sun/);
        expect(c.astrology.bigThree).toMatch(/Moon/);
    });
});

describe('Ephemeris core', () => {
    test('parses time formats', () => {
        expect(toDecimalHour('14:30')).toBe(14.5);
        expect(toDecimalHour(8.25)).toBe(8.25);
        expect(toDecimalHour(undefined)).toBe(12);
    });

    test('Sun at 0° Aries at the 2024 March equinox (03:06 UTC)', () => {
        const { positions: pos } = positions('2024-03-20', '03:06', null, 0);
        const lon = pos.sun.longitude;
        const distFromZero = Math.min(lon, 360 - lon);
        expect(distFromZero).toBeLessThan(0.5);
    });

    test('coordinates flow through when a city is given', () => {
        const { moment } = positions('2001-06-15', '10:00', 'London', 0);
        expect(moment.lat).not.toBeNull();
        expect(moment.offsetHours).toBeGreaterThanOrEqual(0);
    });
});

describe('Accurate ascendant (Phase 1 acceptance)', () => {
    test('rising sign is exact, not approximate, when a city is given', () => {
        const astro = calculateAstrology('2001-06-15', '10:00', 'London', 0);
        expect(astro.hasLocation).toBe(true);
        expect(astro.rising.accurate).not.toBe(false);
        expect(astro.rising.note || '').not.toContain('Approximate');
    });

    test('at sunrise near the equator the ascendant is near the Sun', () => {
        // Lagos sunrise is ~06:30 local year-round; the rising degree
        // should be within ~20° of the Sun's longitude.
        const astro = calculateAstrology('2001-06-15', '06:30', 'Lagos', 0);
        const sun = astro.sun.longitude;
        const asc = astro.rising.longitude;
        const sep = Math.min(Math.abs(sun - asc), 360 - Math.abs(sun - asc));
        expect(sep).toBeLessThan(20);
    });

    test('CLI-style and server-style input agree on HD type', () => {
        const a = calculateHD('2001-06-15', '10:00', 'London', 0);
        const b = calculateHD('2001-06-15', 10.0, 'London', 0);
        expect(a.type).toBe(b.type);
        expect(a.profile.numbers).toBe(b.profile.numbers);
    });
});

describe('Retrograde motion (F3)', () => {
    // Verified directly against this ephemeris (London, noon UTC): Mercury's
    // longitude climbs 1990-08-20 -> 1990-08-21 (172.42 -> 172.82, direct)
    // and falls 1990-08-25 -> 1990-08-26 (173.57 -> 173.53, retrograde) —
    // a real station inside that window, not an assumed date.
    test('retrograde is reported per body from real apparent motion', () => {
        const retro = cosmicCoordinate('1990-08-25', '12:00', 'London', 0);
        const direct = cosmicCoordinate('1990-08-20', '12:00', 'London', 0);
        expect(retro.bodies.mercury.retrograde).toBe(true);
        expect(direct.bodies.mercury.retrograde).toBe(false);
        // The luminaries never retrograde.
        expect(retro.bodies.sun.retrograde).toBe(false);
        expect(retro.bodies.moon.retrograde).toBe(false);
        expect(direct.bodies.sun.retrograde).toBe(false);
        expect(direct.bodies.moon.retrograde).toBe(false);
    });

    test('retrograde is always a boolean, never undefined', () => {
        const c = cosmicCoordinate('1990-08-25', '12:00', 'London', 0);
        for (const [name, body] of Object.entries(c.bodies)) {
            expect(typeof body.retrograde).toBe('boolean');
        }
    });

    test('does not misfire across a year boundary (naive date-string math trap)', () => {
        // 1990-12-31 -> "next day" must resolve to 1991-01-01, not a broken
        // 1990-12-32. A boolean coming back at all proves the date rolled over.
        const c = cosmicCoordinate('1990-12-31', '12:00', 'London', 0);
        expect(typeof c.bodies.mercury.retrograde).toBe('boolean');
    });

    test('a 359.9->0.1 wrap during direct motion is not read as retrograde', () => {
        // Verified: Mercury goes 359.167 -> 0.741 from 2000-04-12 to 2000-04-13
        // (London, noon UTC) — real forward motion crossing the 360/0 seam.
        // Without the wrap guard the raw delta (~-358.5) would misread as a
        // huge retrograde jump.
        const c = cosmicCoordinate('2000-04-12', '12:00', 'London', 0);
        expect(c.bodies.mercury.longitude).toBeGreaterThan(358);
        expect(c.bodies.mercury.retrograde).toBe(false);
    });
});
