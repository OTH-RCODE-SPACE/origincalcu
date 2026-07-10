/**
 * Ephemeris core for the ORIGIN Codex
 * The single module that talks to the astronomical engine. natalengine wraps
 * astronomy-engine (VSOP87 theory, ~±1 arcminute — verified against JPL
 * Horizons to 0.001° in the 2026 audit); only the lunar node is a Meeus
 * series. Swap these imports for Swiss Ephemeris later and nothing upstream
 * changes. Every system reads the sky through this file.
 */

import {
    calculateBirthPositions,
    calculateAscendant,
    dateToJulianDay,
    getZodiacSign,
} from 'natalengine/astronomy';
import { resolveBirthPlace } from './geocode.js';

/** "HH:MM", "HH:MM:SS", or a decimal number -> decimal hour. */
export function toDecimalHour(time, fallback = 12) {
    if (typeof time === 'number' && Number.isFinite(time)) return time;
    if (typeof time === 'string' && time.includes(':')) {
        const [h, m, s] = time.split(':').map(Number);
        return (h || 0) + (m || 0) / 60 + (s || 0) / 3600;
    }
    return fallback;
}

/**
 * Normalize raw birth input into one exact moment + place.
 * This is the canonical "when and where", consumed by every system.
 */
export function birthMoment(dateStr, time, city, timezone) {
    const decimalHour = toDecimalHour(time);
    const hh = String(Math.floor(decimalHour)).padStart(2, '0');
    const mm = String(Math.round((decimalHour % 1) * 60)).padStart(2, '0');
    const place = resolveBirthPlace(dateStr, `${hh}:${mm}`, city, timezone);
    return {
        date: dateStr,
        decimalHour,
        offsetHours: place.offsetHours,
        lat: place.lat,
        lon: place.lon,
        place,
    };
}

/**
 * Planetary positions for a birth moment.
 * Returns natalengine's position set (sun, moon, planets, ascendant and
 * midheaven when coordinates are known), plus the resolved moment.
 */
export function positions(dateStr, time, city, timezone) {
    const moment = birthMoment(dateStr, time, city, timezone);
    const [y, mo, d] = String(dateStr).split('-').map(Number);
    const pos = calculateBirthPositions(
        y, mo, d, moment.decimalHour, moment.offsetHours, moment.lat, moment.lon
    );
    return { moment, positions: pos };
}

/**
 * Raw positions for an already-resolved moment — no geocoding. Used by the
 * temporal layer (progressions, lunar returns) where the place is the natal
 * place, already known, and only Sun/Moon longitudes are needed. `offsetHours`
 * of 0 with a UT decimal hour treats the time as universal time.
 */
export function positionsAt(dateStr, decimalHour, offsetHours = 0, lat = 0, lon = 0) {
    const [y, mo, d] = String(dateStr).split('-').map(Number);
    return calculateBirthPositions(y, mo, d, decimalHour, offsetHours, lat, lon);
}

export { calculateAscendant, dateToJulianDay, getZodiacSign };
