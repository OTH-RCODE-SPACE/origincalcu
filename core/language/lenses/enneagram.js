/**
 * Enneagram lens — the nine psychological types. Each type speaks
 * several codex axes from a genuinely independent (non-astronomical)
 * source. Provenance is always ['enneagram'], disjoint from every
 * sky-based measurement.
 *
 * Claims emitted:
 *   · center  — Gut / Heart / Head (the three centers of intelligence)
 *   · number  — 1–9 (the type number, for resonance with numerology)
 *   · tempo   — Assertive / Compliant / Withdrawn (Hornevian triads)
 */
import { claim } from '../claim.js';

const HORNEVIAN_TEMPO = { Assertive: 'initiating', Compliant: 'sustaining', Withdrawn: 'adapting' };

export function claims(coord) {
    const e = coord.enneagram;
    if (!e) return [];
    const out = [];
    out.push(claim('center', e.center, `Enneagram Type ${e.type} — ${e.center} Center`, 'enneagram', ['enneagram'], 0.65));
    out.push(claim('number', String(e.type), `Enneagram Type ${e.type} — ${e.name}`, 'enneagram', ['enneagram'], 0.6));
    const tempoValue = HORNEVIAN_TEMPO[e.hornevianTriad];
    if (tempoValue) {
        out.push(claim('tempo', tempoValue, `Enneagram Type ${e.type} — ${e.hornevianTriad} (${tempoValue})`, 'enneagram', ['enneagram'], 0.5));
    }
    return out;
}
