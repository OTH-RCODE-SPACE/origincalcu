import { calculateAstrology as natalCalc, ZODIAC_SIGNS, ELEMENTS, MODALITIES, ASPECTS, PLANET_SYMBOLS } from 'natalengine/astrology';
import { birthMoment } from '../../core/ephemeris.js';

/**
 * Astrology logic wrapper for the ORIGIN Codex
 * Resolves the birth place through the ephemeris core so the ascendant
 * and houses are computed from real coordinates and a historically
 * correct UTC offset, not approximations.
 */

export function calculateAstrology(birthDate, birthTime, city, timezone) {
    const moment = birthMoment(birthDate, birthTime, city, timezone);
    const astro = natalCalc(birthDate, moment.decimalHour, moment.offsetHours, moment.lat, moment.lon);
    astro.location = moment.place;
    // Rising depends entirely on lat/lon. Without a resolved place,
    // natalCalc falls back to an approximate sign (no longitude) and still
    // folds it into bigThree — the most location-sensitive value in the
    // chart, asserted from a position with no honest answer. Strip that
    // clause rather than report a fallback as fact.
    if (!Number.isFinite(astro.rising?.longitude) && astro.bigThree) {
        astro.bigThree = astro.bigThree.split(', ').filter(clause => !clause.includes('Rising')).join(', ');
    }
    return astro;
}

export { ZODIAC_SIGNS, ELEMENTS, MODALITIES, ASPECTS, PLANET_SYMBOLS };

/**
 * Whole Sign houses — the oldest and simplest house system.
 *
 * The Ascendant's sign IS the 1st house; each subsequent sign is the
 * next house. Every planet falls into the house whose sign matches its
 * own sign. No cusp interpolation is needed, making this both the most
 * ancient and the most robust system when birth time is approximate.
 *
 * Returns a 12-entry array of { number, sign, planets: [body names] }.
 */
export function wholeSignHouses(ascendantSign, bodies) {
    if (!ascendantSign) return null;
    const ascIdx = ZODIAC_SIGNS.findIndex(s => s.name === ascendantSign);
    if (ascIdx === -1) return null;

    const houses = [];
    for (let i = 0; i < 12; i++) {
        const signIdx = (ascIdx + i) % 12;
        const signName = ZODIAC_SIGNS[signIdx].name;
        const planets = [];
        if (bodies) {
            for (const [name, body] of Object.entries(bodies)) {
                if (body?.sign === signName) planets.push(name);
            }
        }
        houses.push({
            number: i + 1,
            sign: signName,
            planets,
        });
    }
    return houses;
}
