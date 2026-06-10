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
    return astro;
}

export { ZODIAC_SIGNS, ELEMENTS, MODALITIES, ASPECTS, PLANET_SYMBOLS };
