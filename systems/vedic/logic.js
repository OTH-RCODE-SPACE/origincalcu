/**
 * Vedic (Jyotish) calendar logic for the ORIGIN Codex.
 *
 * The Panchanga — the "five limbs" of the Hindu calendar for a moment:
 *   tithi (lunar day), vara (weekday), nakshatra (lunar mansion),
 *   yoga (sun+moon arc), karana (half-tithi).
 * Plus the sidereal zodiac (tropical − ayanamsa, Lahiri) and the birth
 * nakshatra + pada — the Vedic identity marker, the lunar counterpart to
 * the Mayan nawal.
 *
 * All nine grahas (Sun through Ketu) are resolved in sidereal: rashi,
 * nakshatra + pada, navamsa, and vargottama status. The sidereal Lagna
 * (Ascendant) is included when birth coordinates are known.
 *
 * Longitudes come from the shared ephemeris core (VSOP87 via astronomy-engine,
 * ~±1 arcminute; Swiss-Ephemeris-grade when that lands), so Vedic reads the
 * same sky as every other system. The Lahiri ayanamsa here is a linear model
 * (arcminute-grade, no nutation) — matched to that precision, verified against
 * DrikPanchang in the 2026 audit.
 */

import { positions } from '../../core/ephemeris.js';

const norm = (d) => ((d % 360) + 360) % 360;
const NAK_ARC = 360 / 27;   // 13°20'
const PADA_ARC = NAK_ARC / 4; // 3°20'

export const NAKSHATRAS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu',
    'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta',
    'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
    'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
    'Uttara Bhadrapada', 'Revati',
];

export const RASHIS = [
    'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
    'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena',
];
const RASHI_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

export const TITHIS = [
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami',
    'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
];
const TITHI_KRISHNA_15 = 'Amavasya'; // the new moon closes the waning fortnight

export const YOGAS = [
    'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma',
    'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra',
    'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha',
    'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

export const VARAS = ['Ravivara', 'Somavara', 'Mangalavara', 'Budhavara', 'Guruvara', 'Shukravara', 'Shanivara'];
const VARA_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const VARA_LORD = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

// The 11 karanas: 7 movable repeat through the month, 4 fixed bracket the ends.
const KARANA_MOVABLE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti'];

/**
 * Lahiri ayanamsa (degrees) — the precessional offset between the tropical
 * and sidereal zodiacs. Linear model anchored at J2000 (≈23.853°, +50.29"/yr);
 * accurate to arcminutes, which matches the engine's Meeus-grade Moon.
 */
export function lahiriAyanamsa(dateStr) {
    const [y, mo, d] = String(dateStr).split('-').map(Number);
    const frac = y + (mo - 1) / 12 + (d - 1) / 365.25;
    return 23.853 + (frac - 2000) * (50.2388475 / 3600);
}

function nakshatraOf(siderealLong) {
    const idx = Math.floor(siderealLong / NAK_ARC) % 27;
    const pada = Math.floor((siderealLong % NAK_ARC) / PADA_ARC) + 1;
    return { index: idx, name: NAKSHATRAS[idx], pada, degreeInto: siderealLong % NAK_ARC };
}

function rashiOf(siderealLong) {
    const idx = Math.floor(siderealLong / 30) % 12;
    return { index: idx, name: RASHIS[idx], english: RASHI_EN[idx], degree: siderealLong % 30 };
}

function karanaOf(phaseAngle) {
    const half = Math.floor(phaseAngle / 6); // 0..59 across the lunar month
    if (half === 0) return 'Kimstughna';
    if (half >= 57) return ['Shakuni', 'Chatushpada', 'Naga'][half - 57];
    return KARANA_MOVABLE[(half - 1) % 7];
}

// ─── Navamsa (D9) ────────────────────────────────────────────────────────────
// Each sign is divided into 9 navamsas of 3°20'. The navamsa sign cycles
// through the zodiac: floor(siderealLong / (30/9)) % 12. A planet is
// vargottama ("in its best division") when its D1 and D9 signs match.

const NAV_AMS = 30 / 9; // 3°20'

function navamsaOf(siderealLong) {
    const idx = Math.floor(siderealLong / NAV_AMS) % 12;
    return { index: idx, name: RASHIS[idx], english: RASHI_EN[idx] };
}

function isVargottama(siderealLong) {
    const rashiIdx = Math.floor(siderealLong / 30) % 12;
    const navIdx = Math.floor(siderealLong / NAV_AMS) % 12;
    return rashiIdx === navIdx;
}

// ─── Graha definitions ───────────────────────────────────────────────────────
// The nine traditional Vedic planets (navagraha), mapped from the
// ephemeris body names. Rahu = north node, Ketu = south node.

export const GRAHA_NAMES = {
    sun: 'Surya', moon: 'Chandra', mars: 'Mangala', mercury: 'Budha',
    venus: 'Shukra', jupiter: 'Brihaspati', saturn: 'Shani',
    northNode: 'Rahu', southNode: 'Ketu',
};

const GRAHA_KEYS = Object.keys(GRAHA_NAMES);

/** Resolve one graha: sidereal longitude, rashi, nakshatra + pada, navamsa. */
function grahaOf(tropicalLong, ayanamsa) {
    const sid = norm(tropicalLong - ayanamsa);
    return {
        sidereal: Number(sid.toFixed(4)),
        rashi: rashiOf(sid),
        nakshatra: nakshatraOf(sid),
        navamsa: navamsaOf(sid),
        vargottama: isVargottama(sid),
    };
}

// ─── Planetary dignity ───────────────────────────────────────────────────────
// Exaltation (uchcha), debilitation (neecha), and own sign (swakshetra)
// for each graha. A planet in its exaltation sign operates at peak strength;
// debilitated, at its weakest; own sign, with natural authority.

const EXALTATION = {
    sun: 'Mesha', moon: 'Vrishabha', mars: 'Makara', mercury: 'Kanya',
    venus: 'Meena', jupiter: 'Karka', saturn: 'Tula',
    northNode: 'Vrishabha', southNode: 'Vrishchika',
};
const DEBILITATION = {
    sun: 'Tula', moon: 'Vrishchika', mars: 'Karka', mercury: 'Meena',
    venus: 'Kanya', jupiter: 'Makara', saturn: 'Mesha',
    northNode: 'Vrishchika', southNode: 'Vrishabha',
};
const OWN_SIGNS = {
    sun: ['Simha'], moon: ['Karka'], mars: ['Mesha', 'Vrishchika'],
    mercury: ['Mithuna', 'Kanya'], venus: ['Vrishabha', 'Tula'],
    jupiter: ['Dhanu', 'Meena'], saturn: ['Makara', 'Kumbha'],
};

function dignityOf(grahaKey, rashiName) {
    if (EXALTATION[grahaKey] === rashiName) return 'Exalted';
    if (DEBILITATION[grahaKey] === rashiName) return 'Debilitated';
    if (OWN_SIGNS[grahaKey]?.includes(rashiName)) return 'Own Sign';
    return null;
}

/**
 * The full Vedic reading for a moment: sidereal Sun/Moon, the birth
 * nakshatra + pada, the Moon rashi, the Panchanga, all nine grahas in
 * sidereal (rashi, nakshatra, navamsa, dignity), and the sidereal Lagna.
 */
export function calculateVedic(birthDate, birthTime, city, timezone) {
    const { positions: pos, moment } = positions(birthDate, birthTime, city, timezone);
    const ayanamsa = lahiriAyanamsa(birthDate);

    const sunTrop = pos.sun.longitude;
    const moonTrop = pos.moon.longitude;
    const sunSid = norm(sunTrop - ayanamsa);
    const moonSid = norm(moonTrop - ayanamsa);

    const moonNak = nakshatraOf(moonSid);
    const moonRashi = rashiOf(moonSid);
    const sunRashi = rashiOf(sunSid);

    // Tithi: the Moon's elongation from the Sun, 12° per lunar day.
    const phase = norm(moonTrop - sunTrop);
    const tithiNum = Math.floor(phase / 12) + 1; // 1..30
    const paksha = tithiNum <= 15 ? 'Shukla' : 'Krishna';
    const inPaksha = ((tithiNum - 1) % 15); // 0..14
    const tithiName = inPaksha === 14 ? (paksha === 'Shukla' ? 'Purnima' : TITHI_KRISHNA_15) : TITHIS[inPaksha];

    // Yoga: the sum of sidereal Sun and Moon, in 13°20' bands.
    const yogaIdx = Math.floor(norm(sunSid + moonSid) / NAK_ARC) % 27;

    // Vara: the weekday and its planetary lord.
    const dow = new Date(`${birthDate}T00:00:00Z`).getUTCDay();

    // All nine grahas in sidereal — rashi, nakshatra + pada, navamsa, dignity.
    const grahas = {};
    for (const key of GRAHA_KEYS) {
        const body = pos[key];
        if (!body || typeof body.longitude !== 'number') continue;
        const g = grahaOf(body.longitude, ayanamsa);
        grahas[key] = {
            sanskrit: GRAHA_NAMES[key],
            ...g,
            dignity: dignityOf(key, g.rashi.name),
        };
    }

    // Sidereal Lagna (Ascendant) — available when birth coordinates are known.
    let lagna = null;
    if (pos.ascendant && typeof pos.ascendant.longitude === 'number') {
        const lagnaSid = norm(pos.ascendant.longitude - ayanamsa);
        const lagnaRashi = rashiOf(lagnaSid);
        lagna = {
            sidereal: Number(lagnaSid.toFixed(4)),
            rashi: lagnaRashi,
            nakshatra: nakshatraOf(lagnaSid),
            navamsa: navamsaOf(lagnaSid),
        };
    }

    return {
        ayanamsa: Number(ayanamsa.toFixed(4)),
        moment,
        sun: { sidereal: sunSid, rashi: sunRashi },
        moon: { sidereal: moonSid, rashi: moonRashi, nakshatra: moonNak },
        // The two Vedic identity markers, surfaced for convenience.
        birthNakshatra: { name: moonNak.name, pada: moonNak.pada },
        moonRashi: { name: moonRashi.name, english: moonRashi.english },
        panchanga: {
            tithi: { number: tithiNum, name: tithiName, paksha },
            vara: { name: VARAS[dow], english: VARA_EN[dow], lord: VARA_LORD[dow] },
            nakshatra: { name: moonNak.name, pada: moonNak.pada },
            yoga: { name: YOGAS[yogaIdx] },
            karana: { name: karanaOf(phase) },
        },
        // All nine grahas in sidereal with dignity, navamsa, and vargottama.
        grahas,
        lagna,
    };
}
