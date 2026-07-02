/**
 * Lived claims — the Synthesis half of the codex.
 *
 * The blueprint is who you were born as; the journal is who you have been
 * living as. Each distilled day is stamped with the sky it was written under,
 * so it can speak the same claim language as the natal chart. A lived claim
 * carries a low weight (a day is a whisper, not a birth) and its provenance is
 * the journal date — fully disjoint from any natal measurement — so when a
 * lived day lands on a natal archetype or tone, the resonance is honest.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot, parseFrontmatter } from '../vault.js';
import { claim } from './claim.js';

const distillDir = () => path.join(writeRoot(), 'weavings', 'distillations');

function withinDays(dateStr, sinceDays) {
    if (!sinceDays) return true;
    const t = Date.parse(dateStr);
    if (Number.isNaN(t)) return true;
    return (Date.now() - t) <= sinceDays * 86400000;
}

/** Claims from the distilled journal of the last `sinceDays` days. */
export function livedClaims(sinceDays = 90) {
    const dir = distillDir();
    if (!fs.existsSync(dir)) return [];
    const out = [];
    for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith('.md')) continue;
        const f = parseFrontmatter(fs.readFileSync(path.join(dir, file), 'utf-8'));
        const date = f.date;
        if (!date || !withinDays(date, sinceDays)) continue;
        const prov = [`journal.${date}`];
        const sunGate = Number(f['transit-sun-gate']);
        if (Number.isInteger(sunGate)) {
            out.push(claim('archetype', sunGate, `Lived ${date} — the sky held Gate ${sunGate}`, 'lived', prov, 0.5));
        }
        const tone = Number(f.tone);
        if (Number.isInteger(tone)) {
            out.push(claim('tone', tone, `Lived ${date} — galactic tone ${tone}`, 'lived', prov, 0.5));
        }
    }
    return out;
}
