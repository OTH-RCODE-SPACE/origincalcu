/**
 * Tarot lens — 22 Major Arcana keys. A user-supplied card emits
 * claims on the number and element axes, with provenance ['tarot']
 * fully disjoint from all sky-based measurements.
 */
import { claim } from '../claim.js';

const ELEMENT_TEMPO = { Fire: 'initiating', Air: 'initiating', Earth: 'sustaining', Water: 'adapting' };

export function claims(coord) {
    const t = coord.tarot;
    if (!t) return [];
    const out = [];
    out.push(claim('number', String(t.n), `Major Arcana ${t.n} — ${t.name}`, 'tarot', ['tarot'], 0.6));
    if (t.element) {
        out.push(claim('element', t.element, `${t.name} — ${t.element}`, 'tarot', ['tarot'], 0.55));
        const tempo = ELEMENT_TEMPO[t.element];
        if (tempo) {
            out.push(claim('tempo', tempo, `${t.name} — ${t.element} (${tempo})`, 'tarot', ['tarot'], 0.4));
        }
    }
    return out;
}
