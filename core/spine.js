/**
 * The 64-codon spine of the ORIGIN Codex
 * One structure, five readings: an ecliptic degree falls in a Human Design
 * gate, whose number IS the I Ching hexagram and the Gene Key. This module
 * makes that identity first-class data instead of an implicit convention.
 */

import { GATES } from 'natalengine/humandesign';
import { ICHING_LORE } from '../api/iching-lore.js';
import { GENE_KEY_LORE } from '../api/gene-key-lore.js';
import { loadSpineOverrides } from './vault.js';

// The ORIGIN-LORE vault is the authorable voice: frontmatter edits to
// spine notes override the built-in lore at load time.
const VAULT_VOICES = loadSpineOverrides();

// Wheel constants mirrored from natalengine's humandesign.js (not exported
// there). Gate 25 starts at 358°15' tropical longitude; each gate spans
// 5.625° (360/64) and each line 0.9375° (5.625/6).
const GATE_WHEEL_OFFSET = 358.25;
const GATE_SPAN = 360 / 64;
const LINE_SPAN = GATE_SPAN / 6;

const GATE_ORDER = [
    25, 17, 21, 51, 42, 3,
    27, 24, 2, 23, 8, 20,
    16, 35, 45, 12, 15, 52,
    39, 53, 62, 56, 31, 33,
    7, 4, 29, 59, 40, 64,
    47, 6, 46, 18, 48, 57,
    32, 50, 28, 44, 1, 43,
    14, 34, 9, 5, 26, 11,
    10, 58, 38, 54, 61, 60,
    41, 19, 13, 49, 30, 55,
    37, 63, 22, 36,
];

/** Ecliptic longitude -> Human Design gate and line. */
export function gateFromLongitude(longitude) {
    const normalized = ((longitude % 360) + 360) % 360;
    const adjusted = (normalized - GATE_WHEEL_OFFSET + 360) % 360;
    const gate = GATE_ORDER[Math.floor(adjusted / GATE_SPAN)];
    const line = Math.floor((adjusted % GATE_SPAN) / LINE_SPAN) + 1;
    return { gate, line };
}

/**
 * Everything the codex knows about one of the 64 numbers:
 * the HD gate, the I Ching hexagram, and the Gene Key spectrum.
 */
export function spineEntry(number) {
    const n = Number(number);
    if (!Number.isInteger(n) || n < 1 || n > 64) return null;
    const gate = GATES[n] || {};
    const hex = ICHING_LORE[String(n)] || {};
    const gk = GENE_KEY_LORE[n] || {};
    const v = VAULT_VOICES[n] || {};
    return {
        number: n,
        gate: { name: v.gateName || gate.name, center: gate.center, theme: v.theme || gate.theme },
        hexagram: { name: v.hexagram || hex.name, shadow: hex.shadow, gift: hex.gift, meaning: hex.meaning },
        geneKey: {
            shadow: v.shadow || gk.shadow,
            gift: v.gift || gk.gift,
            siddhi: v.siddhi || gk.siddhi,
            meaning: gk.meaning,
        },
        voices: v.rudd?.gift ? { rudd: v.rudd } : undefined,
    };
}

/** Ecliptic longitude -> the full cross-system reading at that degree. */
export function spineFromLongitude(longitude) {
    const { gate, line } = gateFromLongitude(longitude);
    const entry = spineEntry(gate);
    return {
        gate,
        line,
        keyLine: `${gate}.${line}`,
        name: entry.gate.name,
        center: entry.gate.center,
        theme: entry.gate.theme,
        hexagram: entry.hexagram,
        geneKey: entry.geneKey,
    };
}

/** All 64 entries, for lore browsing and completeness checks. */
export const SPINE = Object.fromEntries(
    Array.from({ length: 64 }, (_, i) => [i + 1, spineEntry(i + 1)])
);

/** Wheel constants, exposed for lore tooling (vault generation, charts). */
export const WHEEL = { GATE_WHEEL_OFFSET, GATE_SPAN, LINE_SPAN, GATE_ORDER };
