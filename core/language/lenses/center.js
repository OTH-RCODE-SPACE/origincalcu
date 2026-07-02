/**
 * Center lens — the defined centres of the bodygraph, spoken on the `center`
 * axis. A centre is defined when a complete channel runs through it, so the
 * defined set is the union of the centres touched by the active channels.
 *
 * Every centre claim shares one provenance (`hd.centers`, the whole bodygraph
 * as a single measurement), so centres never resonate with each other — a
 * chart is one design, not nine agreements. No other tradition speaks this axis
 * yet, so for now these claims describe the chart without crossing it; the axis
 * is awake, ready for synastry and weather to meet it. The source is
 * 'hd-center', distinct from the founding 'human-design' claim, so the original
 * type/tempo claim is left exactly as it was.
 */
import { CHANNEL_DEFS as CHANNELS } from '../../../systems/human-design/bodygraph.js';
import { claim } from '../claim.js';

// bodygraph centre id → the label used on the `center` axis (language/center.md).
const CENTER_LABEL = {
    head: 'Head', ajna: 'Ajna', throat: 'Throat', g: 'G', heart: 'Heart',
    spleen: 'Spleen', sacral: 'Sacral', solarPlexus: 'Solar Plexus', root: 'Root',
};

function sameGates(a, b) {
    return (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
}

export function claims(coord) {
    const defined = new Set();
    for (const ch of coord.humanDesign?.channels || []) {
        if (!Array.isArray(ch.gates)) continue;
        const match = CHANNELS.find(x => sameGates(x.gates, ch.gates));
        if (match) for (const c of match.centers) defined.add(c);
    }
    return [...defined].map(id =>
        claim('center', CENTER_LABEL[id] || id, `${CENTER_LABEL[id] || id} centre defined`, 'hd-center', ['hd.centers'], 0.5));
}
