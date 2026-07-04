/**
 * The authored half of the day-keeping loop — a writing-first day journal.
 *
 * TATA RIRI draws each day's cosmic cross (see tata-riri.js); this module lets
 * you write *into* that day. Each entry is stamped with the day's nawal/tone
 * and kept as Markdown in ORIGIN-LORE/journal/, wikilinked to the day's
 * archetype and separate from weavings/days/ so re-weaving never clobbers your
 * words. Authored content is never overwritten by the engine.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot, parseFrontmatter } from './vault.js';
import { calculateMayan } from '../systems/mayan-cross/logic.js';
import { cosmicCoordinate } from './coordinate.js';
import { TRECENA_LORE } from '../api/trecena-lore.js';
import { listPeople } from './profile.js';

const NAWAL_LIST = ['Imox', "Iq'", "Aq'ab'al", "K'at", 'Kan', 'Kame', 'Kej', "Q'anil", 'Toj', "Tz'i'", "B'atz'", 'E', 'Aj', 'Ix', "Tz'ikin", 'Ajmaq', "No'j", 'Tijax', 'Kawoq', 'Ajpu'];

export function todayStr() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function trecenaOf(kin) {
    const startKin = Math.floor((kin - 1) / 13) * 13 + 1;
    return { nawal: NAWAL_LIST[(startKin - 1) % 20], day: ((kin - 1) % 13) + 1 };
}

/** Cosmic stamp for a date: kin, tone, nawal, and its trecena position. */
export function stampFor(dateStr) {
    const m = calculateMayan(dateStr);
    const trecena = trecenaOf(m.kin);
    const lore = TRECENA_LORE[trecena.nawal] || {};
    return {
        date: dateStr,
        kin: m.kin,
        tone: m.tone,
        nawal: m.nawal,
        english: m.english,
        trecenaNawal: trecena.nawal,
        trecenaDay: trecena.day,
        trecenaTheme: lore.theme || '',
        trecenaReading: lore.reading || '',
    };
}

const sanitize = (s) => String(s).replace(/[\\/:*?"<>|]/g, '');
const journalDir = () => path.join(writeRoot(), 'journal');
const journalPath = (dateStr) => path.join(journalDir(), `${dateStr}.md`);

/**
 * The sky's spine gates at noon UTC for a date — location-independent, so the
 * Sun and Moon gates are the same no matter where the entry was written. This
 * is the transit stamp that lets a lived day resonate with the natal
 * blueprint (see core/language/lived.js); both a raw journal save and its
 * later distillation carry the identical stamp, computed once here.
 */
function transitGatesFor(dateStr) {
    try {
        const tc = cosmicCoordinate(dateStr, '12:00', null, 0);
        return { sunGate: tc.bodies?.sun?.spine?.gate, moonGate: tc.bodies?.moon?.spine?.gate };
    } catch {
        return {};
    }
}

function transitFrontmatterLines(dateStr) {
    const { sunGate, moonGate } = transitGatesFor(dateStr);
    return [
        Number.isInteger(sunGate) ? `transit-sun-gate: ${sunGate}` : '',
        Number.isInteger(moonGate) ? `transit-moon-gate: ${moonGate}` : '',
    ].filter(Boolean).join('\n');
}

/**
 * [[Name]] wikilinks in the entry that match a woven person — the mention
 * stamp that lets a bond remember its days (core/language/bond.js). Names
 * must match a people/ note exactly; fuzzy matching is out of scope, and a
 * wikilink to anything else (a nawal, a gate) is simply not a mention.
 */
export function mentionsIn(text) {
    const people = new Set(listPeople().map(p => p.name).filter(Boolean));
    const found = [];
    for (const m of String(text || '').matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)) {
        const name = m[1].trim();
        if (people.has(name) && !found.includes(name)) found.push(name);
    }
    return found;
}

/** The reflection for one date (empty text + written:false if unwritten). */
export function readJournal(dateStr = todayStr()) {
    const stamp = stampFor(dateStr);
    const file = journalPath(dateStr);
    if (!fs.existsSync(file)) return { ...stamp, text: '', written: false };
    const raw = fs.readFileSync(file, 'utf-8');
    const body = raw.replace(/^---\n[\s\S]*?\n---\n?/, '').trim();
    // Strip the generated heading + blockquote stamp; keep the reflection.
    // Also drop the legacy habit-only placeholder so it never loads as text.
    const text = body
        .replace(/^#\s+.*\n?/, '')
        .replace(/^>\s?.*\n?/gm, '')
        .replace(/^##\s+Reflection\n?/m, '')
        .replace(/^_\(no words today[^)]*\)_\s*$/m, '')
        .trim();
    return { ...stamp, text, written: true };
}

/** Write (or clear) a day's reflection. Empty text removes the note. */
export function saveJournal(dateStr, { text = '' } = {}) {
    const stamp = stampFor(dateStr);
    const file = journalPath(dateStr);
    const trimmed = String(text || '').trim();

    if (!trimmed) {
        if (fs.existsSync(file)) fs.unlinkSync(file);
        return { ...stamp, text: '', written: false };
    }

    fs.mkdirSync(journalDir(), { recursive: true });
    const transitLines = transitFrontmatterLines(dateStr);
    const mentions = mentionsIn(trimmed);
    const note = `---
type: journal
date: ${dateStr}
kin: ${stamp.kin}
tone: ${stamp.tone}
nawal: ${stamp.nawal}
trecena-nawal: ${stamp.trecenaNawal}
trecena-day: ${stamp.trecenaDay}${transitLines ? '\n' + transitLines : ''}${mentions.length ? '\nmentions: ' + mentions.join(', ') : ''}
---
# Reflection — ${dateStr} · ${stamp.tone} ${stamp.nawal}

> Written under [[${sanitize(stamp.nawal)}]] (${stamp.english}), tone ${stamp.tone} — day ${stamp.trecenaDay}/13 of the trecena of ${stamp.trecenaNawal}.

${trimmed}
`;
    fs.writeFileSync(file, note);
    return { ...stamp, text: trimmed, written: true };
}

/**
 * Distill a day's reflection into a permanent lore note — "writing becomes the
 * start of creation, not the end of it." The note lands in weavings/distillations/,
 * wikilinked to its nawal and trecena so it joins the constellation and the Lore
 * Codex. Idempotent per day (re-distilling overwrites). Throws if nothing's written.
 */
export function distillToLore(dateStr = todayStr()) {
    const entry = readJournal(dateStr);
    if (!entry.written || !entry.text.trim()) {
        throw new Error('Nothing to distill yet — write a reflection for this day first.');
    }
    const s = stampFor(dateStr);
    const transitLines = transitFrontmatterLines(dateStr);
    const dir = path.join(writeRoot(), 'weavings', 'distillations');
    fs.mkdirSync(dir, { recursive: true });
    const title = `${dateStr} — ${s.tone} ${s.nawal}`;
    const file = path.join(dir, `${sanitize(title)}.md`);
    const note = `---
type: distillation
date: ${dateStr}
kin: ${s.kin}
tone: ${s.tone}
nawal: ${s.nawal}
trecena-nawal: ${s.trecenaNawal}${transitLines ? '\n' + transitLines : ''}
source: journal
distilled: ${todayStr()}
---
# Distillation — ${dateStr} · ${s.tone} ${s.nawal}

> Drawn from the Weaver's Journal under [[${sanitize(s.nawal)}]] (${s.english}), day ${s.trecenaDay}/13 of the trecena of [[${sanitize(s.trecenaNawal)}]].

${entry.text.trim()}
`;
    fs.writeFileSync(file, note);
    return { file, title, nawal: s.nawal };
}

/** Every written day, newest first — for the journal's "earlier" list. */
export function journalHistory() {
    if (!fs.existsSync(journalDir())) return [];
    return fs.readdirSync(journalDir())
        .filter(f => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
        .map(f => {
            const front = parseFrontmatter(fs.readFileSync(path.join(journalDir(), f), 'utf-8'));
            return {
                date: front.date || f.replace('.md', ''),
                tone: Number(front.tone),
                nawal: front.nawal,
            };
        })
        .sort((a, b) => b.date.localeCompare(a.date));
}
