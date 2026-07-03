/**
 * Geomancy lens — 16 earth-divination figures. A user-supplied figure
 * index emits claims on the number, element, and tempo axes, with
 * provenance ['geomancy'] fully disjoint from all sky-based measurements.
 */
import { claim } from '../claim.js';

const ELEMENT_TEMPO = { Fire: 'initiating', Air: 'initiating', Earth: 'sustaining', Water: 'adapting' };

export function claims(coord) {
    const g = coord.geomancy;
    if (!g) return [];
    const out = [];
    const figNum = g.idx + 1;
    out.push(claim('number', String(figNum), `Figure ${figNum} — ${g.name} (${g.pattern})`, 'geomancy', ['geomancy'], 0.55));
    if (g.element) {
        out.push(claim('element', g.element, `${g.name} — ${g.element}`, 'geomancy', ['geomancy'], 0.5));
        const tempo = ELEMENT_TEMPO[g.element];
        if (tempo) {
            out.push(claim('tempo', tempo, `${g.name} — ${g.element} (${tempo})`, 'geomancy', ['geomancy'], 0.35));
        }
    }
    if (g.planet) {
        out.push(claim('planet', g.planet, `${g.name} — ruled by ${g.planet}`, 'geomancy', ['geomancy'], 0.4));
    }
    if (g.zodiac) {
        out.push(claim('zodiac', g.zodiac, `${g.name} — ${g.zodiac}`, 'geomancy', ['geomancy'], 0.3));
    }
    return out;
}
