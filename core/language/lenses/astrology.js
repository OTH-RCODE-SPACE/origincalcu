/**
 * Astrology lens — element per luminary, tempo from the Sun's modality.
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

    const bodyClaims = [['sun', 1], ['moon', 1], ['ascendant', placeWeight]];
    for (const [body, weight] of bodyClaims) {
        const sign = coord.bodies?.[body]?.sign;
        if (!sign) continue;
        const el = SIGN_ELEMENT[sign];
        if (el) out.push(claim('element', el, `${body === 'ascendant' ? 'Rising' : body[0].toUpperCase() + body.slice(1)} in ${sign}`, 'astrology', [`${body}.longitude`], weight));
    }
    const sunSign = coord.bodies?.sun?.sign;
    if (sunSign && SIGN_MODALITY[sunSign]) {
        out.push(claim('tempo', MODALITY_TEMPO[SIGN_MODALITY[sunSign]], `${SIGN_MODALITY[sunSign]} Sun in ${sunSign}`, 'astrology', ['sun.longitude']));
    }
    return out;
}
