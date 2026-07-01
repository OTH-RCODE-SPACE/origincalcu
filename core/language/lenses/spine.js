/**
 * Spine lens — every body's gate as an archetype claim. Two bodies landing
 * in the same gate is a genuine doubled activation.
 */
import { claim } from '../claim.js';

export function claims(coord) {
    const out = [];
    const placeWeight = coord.moment?.place?.resolved ? 1 : 0.4;
    for (const [body, data] of Object.entries(coord.bodies || {})) {
        const s = data.spine;
        if (!s) continue;
        const weight = body === 'ascendant' || body === 'midheaven' ? placeWeight : 1;
        out.push(claim('archetype', s.gate, `${body} in Gate ${s.gate} (${s.name})`, 'spine', [`${body}.longitude`], weight));
    }
    return out;
}
