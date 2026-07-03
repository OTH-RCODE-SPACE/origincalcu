/**
 * Lived claims — the Synthesis half of the codex.
 *
 * The blueprint is who you were born as; the journal is who you have been
 * living as. Every day you write is stamped with the sky it was written
 * under, so it can speak the same claim language as the natal chart — from
 * the moment you write it, not just once it's distilled. A lived claim
 * carries a low weight (a day is a whisper, not a birth) and its provenance is
 * the journal date — fully disjoint from any natal measurement — so when a
 * lived day lands on a natal archetype or tone, the resonance is honest.
 *
 * A raw journal entry counts at weight 0.3 (a day noticed); distillation
 * promotes it to 0.5 (a day kept). A date written in both rooms counts once,
 * at the distilled weight — distillation deepens a day, it doesn't add one.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot, parseFrontmatter } from '../vault.js';
import { claim } from './claim.js';

const distillDir = () => path.join(writeRoot(), 'weavings', 'distillations');
const journalDir = () => path.join(writeRoot(), 'journal');

function withinDays(dateStr, sinceDays) {
    if (!sinceDays) return true;
    const t = Date.parse(dateStr);
    if (Number.isNaN(t)) return true;
    return (Date.now() - t) <= sinceDays * 86400000;
}

/** Every dated note in a room, keyed by its `date` frontmatter field. */
function readDated(dir) {
    const out = new Map();
    if (!fs.existsSync(dir)) return out;
    for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith('.md')) continue;
        const f = parseFrontmatter(fs.readFileSync(path.join(dir, file), 'utf-8'));
        if (f.date) out.set(f.date, f);
    }
    return out;
}

/** Claims from the last `sinceDays` days of living, journal and distilled alike. */
export function livedClaims(sinceDays = 90) {
    const journal = readDated(journalDir());
    const distilled = readDated(distillDir());
    const dates = new Set([...journal.keys(), ...distilled.keys()]);
    const out = [];
    for (const date of dates) {
        if (!withinDays(date, sinceDays)) continue;
        const promoted = distilled.has(date);
        const f = promoted ? distilled.get(date) : journal.get(date);
        const weight = promoted ? 0.5 : 0.3;
        const prov = [`journal.${date}`];
        const sunGate = Number(f['transit-sun-gate']);
        if (Number.isInteger(sunGate)) {
            out.push(claim('archetype', sunGate, `Lived ${date} — the sky held Gate ${sunGate}`, 'lived', prov, weight));
        }
        const tone = Number(f.tone);
        if (Number.isInteger(tone)) {
            out.push(claim('tone', tone, `Lived ${date} — galactic tone ${tone}`, 'lived', prov, weight));
        }
    }
    return out;
}
