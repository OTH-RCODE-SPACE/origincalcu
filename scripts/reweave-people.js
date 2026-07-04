/**
 * Reweave every ORIGIN PROFILE (and its Book of Origin) in place.
 *
 * Unlike seed-people.js — which sources the legacy ui/profiles.json and does
 * not carry relations — this reads each person note as the source of truth and
 * recomputes through the live engine, preserving the relation, title, and the
 * birthplace/anchor that were stored. Use it after a lore or engine change
 * (e.g. a new layer like the moon phase) to refresh the whole circle without
 * losing the relational map.
 *
 * Usage: bun scripts/reweave-people.js
 */

import fs from 'fs';
import path from 'path';
import { writeRoot, parseFrontmatter } from '../core/vault.js';
import { weaveProfile, reweaveAllBonds } from '../core/profile.js';

const peopleDir = path.join(writeRoot(), 'people');
if (!fs.existsSync(peopleDir)) {
    console.error('No people/ directory in the vault — nothing to reweave.');
    process.exit(1);
}

const files = fs.readdirSync(peopleDir).filter(f => f.endsWith('.md'));
let rewoven = 0;

for (const file of files) {
    const f = parseFrontmatter(fs.readFileSync(path.join(peopleDir, file), 'utf-8'));
    if (f.type !== 'person' || !f.date) continue;

    // Reconstruct the weave inputs from the note's own frontmatter. Passing the
    // stored anchor-city as `near` reproduces the original anchoring for
    // birthplaces that are not in the offline gazetteer; the geocoder prefers
    // the real birthplace whenever it resolves.
    const anchorCity = f['anchor-city'] || null;
    const birthplace = f.birthplace && f.birthplace !== 'unknown' ? f.birthplace : anchorCity;

    await weaveProfile({
        name: f.person,
        title: f.title || undefined,
        date: f.date,
        time: f.time || '',
        city: birthplace,
        near: anchorCity && anchorCity !== birthplace ? anchorCity : undefined,
        timezone: f['anchor-tz'] != null ? Number(f['anchor-tz']) : 0,
        relation: f.relation || undefined,   // preserve the relational map
    });

    console.log(`✓ rewoven ${f.person}${f.relation ? ` (${f.relation})` : ''}`);
    rewoven++;
}

// Bonds and the To-All-Our-Relations chapters are symmetric only after every
// profile exists, so refresh them once at the end.
const updated = reweaveAllBonds();
console.log(`\n${rewoven} profile(s) rewoven · bonds refreshed across ${updated} profile(s).`);
