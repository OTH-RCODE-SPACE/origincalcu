/**
 * Kabbalah lens — 10 Sephiroth of the Tree of Life.
 * A user-supplied Sephirah index emits claims on the number, element,
 * and tempo axes, plus sphere and archangel, with provenance
 * ['kabbalah'].
 *
 * The 22 Paths are also available as a secondary coordinate field.
 */
import { claim } from '../claim.js';

const ELEMENT_TEMPO = { Fire: 'initiating', Air: 'initiating', Earth: 'sustaining', Water: 'adapting' };

export function claims(coord) {
    const out = [];
    const s = coord.kabbalah?.sephirah;
    if (s) {
        out.push(claim('number', String(s.number), `Sephirah ${s.number} — ${s.name}`, 'kabbalah', ['kabbalah'], 0.55));
        if (s.element && s.element !== 'None') {
            out.push(claim('element', s.element, `${s.name} — ${s.element}`, 'kabbalah', ['kabbalah'], 0.5));
            const tempo = ELEMENT_TEMPO[s.element];
            if (tempo) {
                out.push(claim('tempo', tempo, `${s.name} — ${s.element} (${tempo})`, 'kabbalah', ['kabbalah'], 0.35));
            }
        }
        if (s.sphere) {
            out.push(claim('sphere', s.sphere, `${s.name} — ${s.sphere} sphere`, 'kabbalah', ['kabbalah'], 0.4));
        }
    }
    const p = coord.kabbalah?.path;
    if (p) {
        out.push(claim('number', String(p.number), `Path ${p.number} — ${p.hebrew} (${p.letter}) ${p.name}`, 'kabbalah', ['kabbalah'], 0.55));
        if (p.element) {
            out.push(claim('element', p.element, `${p.name} — ${p.element}`, 'kabbalah', ['kabbalah'], 0.5));
            const tempo = ELEMENT_TEMPO[p.element];
            if (tempo) {
                out.push(claim('tempo', tempo, `${p.name} — ${p.element} (${tempo})`, 'kabbalah', ['kabbalah'], 0.35));
            }
        }
    }
    return out;
}
