/**
 * Vedic lens — the sidereal Moon's lunar mansion (nakshatra). A distinct
 * measurement from the tropical Moon: the same body read against the
 * fixed-star zodiac, so its provenance is marked sidereal.
 */
import { claim } from '../claim.js';

export function claims(coord) {
    const out = [];
    const nak = coord.vedic?.birthNakshatra;
    if (nak?.name) {
        out.push(claim('archetype', nak.name, `Moon in nakshatra ${nak.name}${nak.pada ? ` pada ${nak.pada}` : ''}`, 'vedic', ['moon.longitude.sidereal'], 0.85));
    }
    return out;
}
