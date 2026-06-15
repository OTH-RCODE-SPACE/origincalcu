/**
 * The Lore Keeper — audit engine.
 *
 * Gives the Lore Keeper agent's charter real machinery, against the vault:
 *  - auditArcs():     the Complete Arc protocol — shadow → gift → siddhi/meaning
 *                     present on every archetype note's frontmatter
 *  - auditSymmetry(): cross-system coherence — valid elements, resolvable
 *                     spine centers, orphaned wikilinks, commentary coverage,
 *                     and the polyphony inventory (voices held, not erased)
 *  - auditVoice():    honest heuristics only — placeholders and empty bodies;
 *                     "mythic voice" itself stays editorial, not mechanical
 *
 * keeperReport() bundles all three; writeReport() weaves a dated, wikilinked
 * report note into ORIGIN-LORE/keeper/ for Obsidian and Dataview.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot, parseFrontmatter } from '../vault.js';
import { CENTERS } from 'natalengine/humandesign';

const VALID_ELEMENTS = new Set(['Fire', 'Air', 'Earth', 'Water']);

// room -> required frontmatter fields for the Complete Arc
const ARC_REQUIREMENTS = {
    spine: ['shadow', 'gift', 'siddhi', 'rudd-shadow', 'rudd-gift', 'rudd-siddhi'],
    nawals: ['medicine', 'shadow', 'gift', 'element'],
    zodiac: ['element', 'modality', 'essence', 'trait', 'shadow', 'gift'],
    vedic: ['deity', 'symbol', 'lord', 'shadow', 'gift'],
    trecenas: ['theme', 'gift', 'shadow'],
    planets: ['archetype', 'rules', 'gift', 'shadow'],
    kabbalah: ['attribute', 'shadow', 'gift'],
    'medicine-wheel': ['shadow', 'gift'],
};

const COMMENTARY_ROOMS = ['spine', 'nawals', 'zodiac', 'vedic', 'trecenas', 'planets'];

function notesIn(room) {
    const dir = path.join(writeRoot(), room);
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter(f => f.endsWith('.md'))
        .map(f => {
            const text = fs.readFileSync(path.join(dir, f), 'utf-8');
            return { name: path.basename(f, '.md'), room, text, front: parseFrontmatter(text) };
        });
}

function allNotes() {
    const out = [];
    const walk = (dir, rel) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            if (entry.name.startsWith('.') || entry.name === '_sources') continue;
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(full, rel ? `${rel}/${entry.name}` : entry.name);
            else if (entry.name.endsWith('.md')) {
                const text = fs.readFileSync(full, 'utf-8');
                out.push({ name: path.basename(entry.name, '.md'), room: rel || '.', text, front: parseFrontmatter(text) });
            }
        }
    };
    if (fs.existsSync(writeRoot())) walk(writeRoot(), '');
    return out;
}

/** The Complete Arc protocol: list every note missing arc fields. */
export function auditArcs() {
    const gaps = [];
    for (const [room, required] of Object.entries(ARC_REQUIREMENTS)) {
        for (const note of notesIn(room)) {
            if (note.front.type === 'vertical-axis') continue; // axis notes follow the wheel schema
            const missing = required.filter(k => !note.front[k]);
            if (missing.length) gaps.push({ room, note: note.name, missing });
        }
    }
    return gaps;
}

/** Cross-system coherence. */
export function auditSymmetry() {
    const notes = allNotes();
    const known = new Set();
    for (const n of notes) {
        known.add(n.name);
        for (const alias of (Array.isArray(n.front.aliases) ? n.front.aliases : [])) known.add(alias);
    }

    const orphanLinks = [];
    for (const n of notes) {
        for (const m of n.text.matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)) {
            const target = m[1].trim();
            if (!known.has(target)) orphanLinks.push({ in: `${n.room}/${n.name}`, target });
        }
    }

    const badElements = [];
    for (const room of ['nawals', 'zodiac', 'medicine-wheel']) {
        for (const n of notesIn(room)) {
            if (n.front.element && !VALID_ELEMENTS.has(n.front.element)) {
                badElements.push({ room, note: n.name, element: n.front.element });
            }
        }
    }

    const badCenters = [];
    for (const n of notesIn('spine')) {
        if (n.front.center && !CENTERS[n.front.center]) {
            badCenters.push({ note: n.name, center: n.front.center });
        }
    }

    const commentaryDir = path.join(writeRoot(), 'commentary');
    const commentaries = fs.existsSync(commentaryDir)
        ? new Set(fs.readdirSync(commentaryDir).map(f => f.replace(/ — Commentary\.md$/, '')))
        : new Set();
    const commentaryCoverage = {};
    for (const room of COMMENTARY_ROOMS) {
        const all = notesIn(room);
        const covered = all.filter(n => commentaries.has(n.name)).length;
        commentaryCoverage[room] = { covered, total: all.length };
    }

    const polyphony = [];
    for (const n of notesIn('spine')) {
        const diverging = ['shadow', 'gift', 'siddhi'].filter(k =>
            n.front[k] && n.front[`rudd-${k}`] && n.front[k] !== n.front[`rudd-${k}`]);
        if (diverging.length) polyphony.push({ note: n.name, diverging });
    }

    return { orphanLinks, badElements, badCenters, commentaryCoverage, polyphony };
}

/** Honest voice heuristics: placeholders and hollow bodies only. */
export function auditVoice() {
    const flags = [];
    for (const room of Object.keys(ARC_REQUIREMENTS)) {
        for (const n of notesIn(room)) {
            const body = n.text.replace(/^---[\s\S]*?---/, '').replace(/^#.*$/gm, '').trim();
            if (/coming soon|TODO|TBD|lorem ipsum|placeholder/i.test(body)) {
                flags.push({ room, note: n.name, issue: 'placeholder text' });
            } else if (body.length < 40) {
                flags.push({ room, note: n.name, issue: 'hollow body (under 40 chars of prose)' });
            }
        }
    }
    return flags;
}

/** The full audit, with summary counts for dashboards. */
export function keeperReport() {
    const arcs = auditArcs();
    const symmetry = auditSymmetry();
    const voice = auditVoice();
    const rooms = Object.keys(ARC_REQUIREMENTS);
    const totalNotes = rooms.reduce((s, r) => s + notesIn(r).length, 0);
    return {
        date: new Date().toISOString().slice(0, 10),
        summary: {
            notesAudited: totalNotes,
            arcGaps: arcs.length,
            arcCompletePct: totalNotes ? Math.round(((totalNotes - arcs.length) / totalNotes) * 100) : 100,
            orphanLinks: symmetry.orphanLinks.length,
            badElements: symmetry.badElements.length,
            badCenters: symmetry.badCenters.length,
            voiceFlags: voice.length,
            polyphonicNotes: symmetry.polyphony.length,
        },
        arcs, symmetry, voice,
    };
}

/** Weave the report into ORIGIN-LORE/keeper/ as a dated, wikilinked note. */
export function writeReport(report = keeperReport()) {
    const dir = path.join(writeRoot(), 'keeper');
    fs.mkdirSync(dir, { recursive: true });
    const s = report.summary;
    const list = (items, fmt) => items.length ? items.map(fmt).join('\n') : '_none — the room is whole._';
    const note = `---
type: keeper-report
date: ${report.date}
notes-audited: ${s.notesAudited}
arc-complete-pct: ${s.arcCompletePct}
arc-gaps: ${s.arcGaps}
orphan-links: ${s.orphanLinks}
voice-flags: ${s.voiceFlags}
polyphonic-notes: ${s.polyphonicNotes}
---
# Keeper Report — ${report.date}

The Lore Keeper held ${s.notesAudited} archetype notes up to the light: the arc is whole in ${s.arcCompletePct}% of them.

## The Complete Arc (shadow → gift → siddhi)

${list(report.arcs, g => `- [[${g.note}]] (${g.room}) — missing: ${g.missing.join(', ')}`)}

## Symmetry

### Orphaned wikilinks
${list(report.symmetry.orphanLinks, o => `- ${o.in} → \`[[${o.target}]]\``)}

### Elements out of bounds
${list(report.symmetry.badElements, b => `- [[${b.note}]] (${b.room}) — element: ${b.element}`)}

### Unresolvable spine centers
${list(report.symmetry.badCenters, b => `- [[${b.note}]] — center: ${b.center}`)}

### Commentary coverage
${Object.entries(report.symmetry.commentaryCoverage).map(([room, c]) => `- ${room}: ${c.covered}/${c.total}`).join('\n')}

## Voice

${list(report.voice, v => `- [[${v.note}]] (${v.room}) — ${v.issue}`)}

## Polyphony (held, not erased)

${report.symmetry.polyphony.length} spine notes carry diverging codex/Rudd voices — this is the teaching, not a defect. The keeper records it so no future hand "fixes" it unknowingly.
`;
    const file = path.join(dir, `${report.date} — Keeper Report.md`);
    fs.writeFileSync(file, note);
    return file;
}
