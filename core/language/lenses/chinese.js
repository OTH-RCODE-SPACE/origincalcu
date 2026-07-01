/**
 * Chinese lens — the birth year's Wu Xing element and yin/yang polarity, from
 * the sexagenary stem-branch. Independent of any ecliptic longitude. The five
 * Chinese elements overlap the four Western ones only in name (Fire/Earth/
 * Water); Wood and Metal simply never find a partner on the element axis.
 */
import { claim } from '../claim.js';

export function claims(coord) {
    const out = [];
    const c = coord.chinese;
    if (!c) return out;
    if (c.yearElement) {
        out.push(claim('element', c.yearElement, `${c.sexagenary} — ${c.animal}`, 'chinese', ['birth.year'], 0.6));
    }
    if (c.polarity) {
        out.push(claim('polarity', c.polarity, `${c.polarity} ${c.animal}`, 'chinese', ['birth.year'], 0.6));
    }
    return out;
}
