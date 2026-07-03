/**
 * Vedic lens — the sidereal Moon's lunar mansion (nakshatra), its rashi
 * (sidereal sign), the Lagna, and the Tithi's lunation phase. Each is a
 * distinct measurement from the tropical sky: the same body read against
 * the fixed-star zodiac, so provenance is marked sidereal.
 */
import { claim } from '../claim.js';

export function claims(coord) {
    const out = [];
    const nak = coord.vedic?.birthNakshatra;
    if (nak?.name) {
        out.push(claim('archetype', nak.name, `Moon in nakshatra ${nak.name}${nak.pada ? ` pada ${nak.pada}` : ''}`, 'vedic', ['moon.longitude.sidereal'], 0.85));
    }

    // Moon rashi — the Vedic "sign" (sidereal), distinct from the Western tropical sign.
    const moonRashi = coord.vedic?.moonRashi;
    if (moonRashi?.english) {
        out.push(claim('archetype', `${moonRashi.english} (sidereal)`, `Moon in rashi ${moonRashi.name}`, 'vedic', ['moon.longitude.sidereal'], 0.6));
    }

    // Lagna — the sidereal ascendant, the Vedic "self" marker.
    const lagna = coord.vedic?.lagna;
    if (lagna?.rashi?.english) {
        out.push(claim('element', lagna.rashi.english, `Lagna (sidereal rising) in ${lagna.rashi.english}`, 'vedic', ['ascendant.longitude.sidereal'], 0.7));
    }

    // Tithi — the lunar day, surfacing the lunation phase.
    const tithi = coord.vedic?.panchanga?.tithi;
    if (tithi?.name) {
        out.push(claim('phase', `${tithi.name} (${tithi.paksha})`, `Tithi ${tithi.number}: ${tithi.name}`, 'vedic', ['sun.longitude', 'moon.longitude'], 0.5));
    }

    return out;
}
