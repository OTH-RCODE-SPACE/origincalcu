/**
 * I Ching logic for the ORIGIN Codex
 * The birth hexagram shares its number with the Human Design gate and
 * the Gene Key — the 64-codon spine. Readings come from the full
 * 64-entry ICHING_LORE codex.
 */

import { ICHING_LORE } from '../../lore/iching-lore.js';

export function calculateIChing(geneKey) {
    const n = parseInt(geneKey);
    if (!Number.isInteger(n) || n < 1 || n > 64) {
        return { number: null, name: 'Unknown', hexagram: 'Unknown' };
    }
    const lore = ICHING_LORE[String(n)];
    return {
        number: n,
        name: lore.name,
        hexagram: `${n} — ${lore.name}`,
        shadow: lore.shadow,
        gift: lore.gift,
    };
}
