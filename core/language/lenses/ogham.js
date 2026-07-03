/**
 * Ogham lens — 20 tree-letters. A user-supplied Ogham index emits
 * claims on the number, element, and tempo axes, with provenance
 * ['ogham'] fully disjoint from all sky-based measurements.
 */
import { claim } from '../claim.js';

const ELEMENT_TEMPO = { Fire: 'initiating', Air: 'initiating', Earth: 'sustaining', Water: 'adapting' };

export function claims(coord) {
    const o = coord.ogham;
    if (!o) return [];
    const out = [];
    const oghamNum = o.idx + 1;
    out.push(claim('number', String(oghamNum), `Ogham ${oghamNum} — ${o.letter} ${o.name} (${o.tree})`, 'ogham', ['ogham'], 0.55));
    if (o.element) {
        out.push(claim('element', o.element, `${o.name} — ${o.element}`, 'ogham', ['ogham'], 0.5));
        const tempo = ELEMENT_TEMPO[o.element];
        if (tempo) {
            out.push(claim('tempo', tempo, `${o.name} — ${o.element} (${tempo})`, 'ogham', ['ogham'], 0.35));
        }
    }
    return out;
}
