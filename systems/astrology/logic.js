import { calculateAstrology as natalCalc, ZODIAC_SIGNS, ELEMENTS, MODALITIES, ASPECTS, PLANET_SYMBOLS } from '../../node_modules/natalengine/src/calculators/astrology.js';

/**
 * Astrology logic wrapper for the ORIGIN Codex
 * Bridges the natalengine astrology calculator to the OCX system
 */

export function calculateAstrology(birthDate, birthTime, city, timezone) {
    const tz = typeof timezone === 'number' ? timezone : 0;
    // ... logic ...
    const [hour, minute] = time.split(':').map(Number);
    const decimalHour = hour + minute / 60;

    // In a full implementation, we would resolve city to latitude/longitude
    // For now, we pass nulls and let natalengine use approximations/defaults
    // but the structure is ready for Geo-API integration.
    return natalCalc(date, decimalHour, timezone, null, null);
}

export { ZODIAC_SIGNS, ELEMENTS, MODALITIES, ASPECTS, PLANET_SYMBOLS };
