/**
 * Nakshatra lens — 27 lunar mansions. A user-supplied index emits
 * claims on the number, element, and tempo axes, plus planet (lord)
 * and symbol, with provenance ['nakshatra'].
 *
 * Unlike Runes/Ogham/Geomancy, Nakshatras share the element axis with
 * sky-based systems — this is intentional: the Moon's nightly station
 * is a celestial measurement, even when hand-picked.
 */
import { claim } from '../claim.js';

const ELEMENT_TEMPO = { Fire: 'initiating', Air: 'initiating', Earth: 'sustaining', Water: 'adapting', Ether: 'transcending' };

export function claims(coord) {
    const n = coord.nakshatra;
    if (!n) return [];
    const out = [];
    const nakNum = n.idx + 1;
    out.push(claim('number', String(nakNum), `Nakshatra ${nakNum} — ${n.name}`, 'nakshatra', ['nakshatra'], 0.55));
    if (n.element) {
        out.push(claim('element', n.element, `${n.name} — ${n.element}`, 'nakshatra', ['nakshatra'], 0.5));
        const tempo = ELEMENT_TEMPO[n.element];
        if (tempo) {
            out.push(claim('tempo', tempo, `${n.name} — ${n.element} (${tempo})`, 'nakshatra', ['nakshatra'], 0.35));
        }
    }
    if (n.lord) {
        out.push(claim('planet', n.lord, `${n.name} — ruled by ${n.lord}`, 'nakshatra', ['nakshatra'], 0.4));
    }
    if (n.symbol) {
        out.push(claim('symbol', n.symbol, `${n.name} — ${n.symbol}`, 'nakshatra', ['nakshatra'], 0.25));
    }
    return out;
}
