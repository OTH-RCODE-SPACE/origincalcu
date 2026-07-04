/**
 * Bond memory — the shared panel's history.
 *
 * Weave-side by canon (PEDAGOGY-WEAVERS-TONGUE.md IV.3): this exists only
 * because days accumulated. A journal entry that wikilinks a woven person is
 * stamped `mentions:` at save time (core/journal.js); bond memory reads those
 * stamps back and returns the mentioned days' skies as pair-scoped lived
 * claims — same voice conventions as core/language/lived.js ('Lived <date>'
 * statements, `journal.<date>` provenance, source 'lived', weight 0.3), so
 * the tongue narrates them and the honesty rule holds against anything natal.
 *
 * Privacy is structural: this reads ONLY the keeper's own journal. Nothing
 * about the other person is computed from anything but the keeper's vault.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot, parseFrontmatter } from '../vault.js';
import { claim } from './claim.js';

const journalDir = () => path.join(writeRoot(), 'journal');

function withinDays(dateStr, sinceDays) {
    if (!sinceDays) return true;
    const t = Date.parse(dateStr);
    if (Number.isNaN(t)) return true;
    return (Date.now() - t) <= sinceDays * 86400000;
}

/**
 * The days this bond was lived: how often the keeper's journal mentioned
 * `name` in the window, which dates, and those days' skies as claims.
 */
export function bondMemory(name, sinceDays = 90) {
    const out = { name, sinceDays, count: 0, dates: [], claims: [] };
    if (!name || !fs.existsSync(journalDir())) return out;
    for (const file of fs.readdirSync(journalDir())) {
        if (!file.endsWith('.md')) continue;
        const f = parseFrontmatter(fs.readFileSync(path.join(journalDir(), file), 'utf-8'));
        if (!f.date || !withinDays(f.date, sinceDays)) continue;
        const mentions = String(f.mentions || '').split(',').map(s => s.trim()).filter(Boolean);
        if (!mentions.includes(name)) continue;
        out.count++;
        out.dates.push(f.date);
        const prov = [`journal.${f.date}`];
        const sunGate = Number(f['transit-sun-gate']);
        if (Number.isInteger(sunGate)) {
            out.claims.push(claim('archetype', sunGate, `Lived ${f.date} — with ${name}, the sky held Gate ${sunGate}`, 'lived', prov, 0.3));
        }
        const tone = Number(f.tone);
        if (Number.isInteger(tone)) {
            out.claims.push(claim('tone', tone, `Lived ${f.date} — with ${name}, galactic tone ${tone}`, 'lived', prov, 0.3));
        }
    }
    out.dates.sort((a, b) => b.localeCompare(a));
    return out;
}
