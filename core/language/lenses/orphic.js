/**
 * Orphic Hymns lens — 87 hymns to the Greek pantheon. A user-supplied
 * hymn index emits claims on the number, element, and tempo axes,
 * plus planet (when assigned), with provenance ['orphic'].
 */
import { claim } from '../claim.js';

const ELEMENT_TEMPO = { Fire: 'initiating', Air: 'initiating', Earth: 'sustaining', Water: 'adapting' };

export function claims(coord) {
    const h = coord.orphic;
    if (!h) return [];
    const out = [];
    const hymnNum = h.idx + 1;
    out.push(claim('number', String(hymnNum), `Hymn ${hymnNum} — ${h.name}`, 'orphic', ['orphic'], 0.55));
    if (h.element) {
        out.push(claim('element', h.element, `${h.name} — ${h.element}`, 'orphic', ['orphic'], 0.5));
        const tempo = ELEMENT_TEMPO[h.element];
        if (tempo) {
            out.push(claim('tempo', tempo, `${h.name} — ${h.element} (${tempo})`, 'orphic', ['orphic'], 0.35));
        }
    }
    if (h.planet) {
        out.push(claim('planet', h.planet, `${h.name} — ${h.planet}`, 'orphic', ['orphic'], 0.4));
    }
    return out;
}
