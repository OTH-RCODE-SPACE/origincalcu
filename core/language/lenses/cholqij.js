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
        // The tone is also a number, and so lets the calendars talk to the
        // date-numerology: a galactic tone and a life path landing on the same
        // figure is a real rhyme between two independent counts (day count vs
        // birth-date digits). A distinct source keeps the founding cholqij
        // claims byte-stable; the tone axis keeps its own cyclic character.
        out.push(claim('number', coord.tzolkin.tone, `Galactic tone ${coord.tzolkin.tone}`, 'tzolkin-number', ['birth.daycount'], 0.5));
    }
    return out;
}
