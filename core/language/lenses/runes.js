/**
 * Runes lens — 24 Elder Futhark runes. A user-supplied rune emits
 * claims on the number, element, and tempo axes, with provenance
 * ['runes'] fully disjoint from all sky-based measurements.
 */
import { claim } from '../claim.js';

const ELEMENT_TEMPO = { Fire: 'initiating', Air: 'initiating', Earth: 'sustaining', Water: 'adapting' };

export function claims(coord) {
    const r = coord.runes;
    if (!r) return [];
    const out = [];
    const runeNum = r.idx + 1;
    out.push(claim('number', String(runeNum), `Rune ${runeNum} — ${r.glyph} ${r.name}`, 'runes', ['runes'], 0.55));
    if (r.element) {
        out.push(claim('element', r.element, `${r.name} — ${r.element}`, 'runes', ['runes'], 0.5));
        const tempo = ELEMENT_TEMPO[r.element];
        if (tempo) {
            out.push(claim('tempo', tempo, `${r.name} — ${r.element} (${tempo})`, 'runes', ['runes'], 0.35));
        }
    }
    return out;
}
