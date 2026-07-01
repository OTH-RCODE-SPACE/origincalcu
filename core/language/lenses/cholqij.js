/**
 * Cholq'ij lens — the birth nawal's element and galactic tone.
 * Provenance is the continuous day count, fully independent of any longitude.
 */
import { claim } from '../claim.js';

export function claims(coord) {
    const out = [];
    if (coord.tzolkin?.element) {
        out.push(claim('element', coord.tzolkin.element, `Birth nawal ${coord.tzolkin.nawal} (${coord.tzolkin.english})`, 'cholqij', ['birth.daycount']));
    }
    if (coord.tzolkin?.tone) {
        out.push(claim('tone', coord.tzolkin.tone, `Galactic tone ${coord.tzolkin.tone}`, 'cholqij', ['birth.daycount']));
    }
    return out;
}
