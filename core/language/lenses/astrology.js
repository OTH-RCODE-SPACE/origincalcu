/**
 * Astrology lens — element per luminary, tempo from the Sun's modality,
 * plus the full-chart element balance and major aspects surfaced as
 * relational claims when the astrology block is present.
 */
import { ZODIAC_SIGNS } from 'natalengine/astrology';
import { loadAxes } from '../../vault.js';
import { claim } from '../claim.js';

const SIGN_ELEMENT = Object.fromEntries(ZODIAC_SIGNS.map(s => [s.name, s.element]));
const SIGN_MODALITY = Object.fromEntries(ZODIAC_SIGNS.map(s => [s.name, s.modality]));

// How a system says you move through time. The correspondence is authored in
// ORIGIN-LORE/language/tempo.md; the literal here is the fallback when the
// vault note is absent.
const MODALITY_TEMPO = loadAxes().tempo?.map?.['astrology.modality']
    || { Cardinal: 'initiating', Fixed: 'sustaining', Mutable: 'adapting' };

export function claims(coord) {
    const out = [];
    const placeWeight = coord.moment?.place?.resolved ? 1 : 0.4;

    // Element claims for the big three (Sun, Moon, Ascendant).
    const bodyClaims = [['sun', 1], ['moon', 1], ['ascendant', placeWeight]];
    for (const [body, weight] of bodyClaims) {
        const sign = coord.bodies?.[body]?.sign;
        if (!sign) continue;
        const el = SIGN_ELEMENT[sign];
        if (el) out.push(claim('element', el, `${body === 'ascendant' ? 'Rising' : body[0].toUpperCase() + body.slice(1)} in ${sign}`, 'astrology', [`${body}.longitude`], weight));
    }

    // Sun modality → tempo.
    const sunSign = coord.bodies?.sun?.sign;
    if (sunSign && SIGN_MODALITY[sunSign]) {
        out.push(claim('tempo', MODALITY_TEMPO[SIGN_MODALITY[sunSign]], `${SIGN_MODALITY[sunSign]} Sun in ${sunSign}`, 'astrology', ['sun.longitude']));
    }

    // Element claims for the remaining planets (Mercury through Pluto).
    const otherPlanets = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
    for (const body of otherPlanets) {
        const sign = coord.bodies?.[body]?.sign;
        if (!sign) continue;
        const el = SIGN_ELEMENT[sign];
        if (el) out.push(claim('element', el, `${body[0].toUpperCase() + body.slice(1)} in ${sign}`, 'astrology', [`${body}.longitude`], 0.5));
    }

    // Dominant element from the astrology balance (if computed).
    const domEl = coord.astrology?.balance?.dominantElement;
    if (domEl) {
        out.push(claim('element', domEl, `Chart-dominant ${domEl}`, 'astrology', ['balance'], 0.7));
    }

    return out;
}
