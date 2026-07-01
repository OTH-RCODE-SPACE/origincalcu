/**
 * Moon-phase lens — the birth lunation on the eight-fold wheel. The Sun–Moon
 * angle is a composite of both luminaries, distinct from either alone.
 */
import { claim } from '../claim.js';

export function claims(coord) {
    const out = [];
    const mp = coord.moonPhase;
    if (mp?.name) {
        out.push(claim('rhythm', mp.key || mp.name, `${mp.glyph} ${mp.name} — ${mp.archetype}`, 'moon-phase', ['sun.longitude', 'moon.longitude'], 0.7));
    }
    return out;
}
