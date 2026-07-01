/**
 * Numerology lens — the life-path root of the birth date. Digit-reduction with
 * master numbers 11/22/33 preserved. The prose renderer keeps its own copy of
 * this reduction in api/interpret.js; the claim layer stays independent of the
 * renderer, so the arithmetic lives here too.
 */
import { claim } from '../claim.js';

function lifePath(dateStr) {
    const digits = String(dateStr || '').replace(/\D/g, '');
    if (!digits) return null;
    let sum = digits.split('').reduce((a, d) => a + Number(d), 0);
    while (sum > 9 && ![11, 22, 33].includes(sum)) {
        sum = String(sum).split('').reduce((a, d) => a + Number(d), 0);
    }
    return sum;
}

export function claims(coord) {
    const out = [];
    const n = lifePath(coord.moment?.date);
    if (n != null) {
        out.push(claim('number', n, `Life path ${n}`, 'numerology', ['birth.date'], 0.6));
    }
    return out;
}
