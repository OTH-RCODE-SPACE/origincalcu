/**
 * Backfill transit stamps onto journal entries and distillations authored
 * before the stamp existed.
 *
 * saveJournal and distillToLore now both record the transit Sun/Moon spine
 * gates of the day a reflection was written under (see core/journal.js),
 * which is what lets a lived day resonate with the natal blueprint on the
 * archetype axis. Notes written earlier carry kin/tone/nawal but no transit
 * gates, so the Synthesis can only match them on tone. This script computes
 * the missing gates from each note's own date — same recipe as
 * distillToLore, noon UTC, location-independent — and inserts them into the
 * frontmatter, touching nothing else. Idempotent: a note that already has
 * transit-sun-gate is left exactly as-is. Sweeps both weavings/distillations/
 * and journal/.
 *
 *   bun scripts/backfill-distill-stamps.js
 */

import fs from 'fs';
import path from 'path';
import { writeRoot } from '../core/vault.js';
import { cosmicCoordinate } from '../core/coordinate.js';

const ROOMS = [
    path.join(writeRoot(), 'weavings', 'distillations'),
    path.join(writeRoot(), 'journal'),
];

function transitGates(dateStr) {
    try {
        const tc = cosmicCoordinate(dateStr, '12:00', null, 0);
        return { sun: tc.bodies?.sun?.spine?.gate, moon: tc.bodies?.moon?.spine?.gate };
    } catch {
        return {};
    }
}

function backfillDir(dir) {
    if (!fs.existsSync(dir)) {
        console.log(`No ${dir} — nothing to backfill.`);
        return { scanned: 0, stamped: 0 };
    }
    let scanned = 0, stamped = 0;
    for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith('.md')) continue;
        scanned++;
        const full = path.join(dir, file);
        const raw = fs.readFileSync(full, 'utf-8');
        if (/^transit-sun-gate:/m.test(raw)) continue;               // already stamped
        const date = (raw.match(/^date:\s*(\S+)/m) || [])[1];
        // Insert right after the last of trecena-day / trecena-nawal / nawal,
        // whichever is present — both journal and distillation frontmatter
        // carry at least one of these.
        const anchor = raw.match(/^(trecena-day:.*)$/m) || raw.match(/^(trecena-nawal:.*)$/m) || raw.match(/^(nawal:.*)$/m);
        if (!date || !anchor) { console.warn(`  skipped ${file}: no date/anchor`); continue; }
        const { sun, moon } = transitGates(date);
        const lines = [
            Number.isInteger(sun) ? `transit-sun-gate: ${sun}` : '',
            Number.isInteger(moon) ? `transit-moon-gate: ${moon}` : '',
        ].filter(Boolean);
        if (!lines.length) { console.warn(`  skipped ${file}: no transit gates computed`); continue; }
        const next = raw.replace(anchor[0], `${anchor[0]}\n${lines.join('\n')}`);
        fs.writeFileSync(full, next);
        stamped++;
        console.log(`  ✦ ${path.basename(dir)}/${file}: ${lines.join(', ')}`);
    }
    return { scanned, stamped };
}

function backfill() {
    let totalScanned = 0, totalStamped = 0;
    for (const dir of ROOMS) {
        const { scanned, stamped } = backfillDir(dir);
        totalScanned += scanned;
        totalStamped += stamped;
    }
    console.log(`Backfill complete — ${totalStamped} stamped of ${totalScanned} scanned.`);
    return { scanned: totalScanned, stamped: totalStamped };
}

backfill();
