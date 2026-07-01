/**
 * Gene Keys lens — the Life's Work sphere (Personality Sun). Its provenance is
 * the Sun's longitude, the SAME measurement the spine reads, so this is depth
 * (identity), never independent agreement. The honesty rule enforces that: a
 * shared provenance can never manufacture resonance.
 */
import { claim } from '../claim.js';

export function claims(coord) {
    const out = [];
    const lw = coord.geneKeys?.activationSequence?.lifeWork;
    if (lw?.key) {
        out.push(claim('archetype', lw.key, `Life's Work — Gene Key ${lw.key} (${lw.shadow} → ${lw.gift} → ${lw.siddhi})`, 'gene-keys', ['sun.longitude']));
    }
    return out;
}
