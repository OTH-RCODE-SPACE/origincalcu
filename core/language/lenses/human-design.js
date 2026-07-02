/**
 * Human Design lens — the type's tempo. The type emerges from the whole
 * bodygraph's center topology, one composite measurement distinct from any
 * single longitude.
 */
import { loadAxes } from '../../vault.js';
import { claim } from '../claim.js';

// Authored in ORIGIN-LORE/language/tempo.md; the literal is the fallback.
const TYPE_TEMPO = loadAxes().tempo?.map?.['human-design.type'] || {
    'Manifestor': 'initiating',
    'Generator': 'sustaining',
    'Manifesting Generator': 'sustaining',
    'Projector': 'adapting',
    'Reflector': 'adapting',
};

export function claims(coord) {
    const out = [];
    const type = coord.humanDesign?.type;
    if (type && TYPE_TEMPO[type]) {
        out.push(claim('tempo', TYPE_TEMPO[type], `${type} by design`, 'human-design', ['hd.centers']));
    }
    return out;
}
