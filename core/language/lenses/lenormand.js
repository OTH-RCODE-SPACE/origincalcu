/**
 * Lenormand lens — 36 narrative cards. A user-supplied index emits
 * claims on the number, element, and tempo axes, with provenance
 * ['lenormand'] fully disjoint from sky-based measurements.
 */
import { claim } from '../claim.js';

const ELEMENT_TEMPO = { Fire: 'initiating', Air: 'initiating', Earth: 'sustaining', Water: 'adapting' };

export function claims(coord) {
    const c = coord.lenormand;
    if (!c) return [];
    const out = [];
    out.push(claim('number', String(c.card), `Card ${c.card} — ${c.name}`, 'lenormand', ['lenormand'], 0.55));
    if (c.element) {
        out.push(claim('element', c.element, `${c.name} — ${c.element}`, 'lenormand', ['lenormand'], 0.5));
        const tempo = ELEMENT_TEMPO[c.element];
        if (tempo) {
            out.push(claim('tempo', tempo, `${c.name} — ${c.element} (${tempo})`, 'lenormand', ['lenormand'], 0.35));
        }
    }
    return out;
}
