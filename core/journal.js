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
import { TRECENA_LORE } from '../api/trecena-lore.js';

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
    const note = `---
type: journal
date: ${dateStr}
kin: ${stamp.kin}
tone: ${stamp.tone}
nawal: ${stamp.nawal}
trecena-nawal: ${stamp.trecenaNawal}
trecena-day: ${stamp.trecenaDay}
---
# Reflection — ${dateStr} · ${stamp.tone} ${stamp.nawal}

> Written under [[${sanitize(stamp.nawal)}]] (${stamp.english}), tone ${stamp.tone} — day ${stamp.trecenaDay}/13 of the trecena of ${stamp.trecenaNawal}.

${trimmed}
`;
    fs.writeFileSync(file, note);
    return { ...stamp, text: trimmed, written: true };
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
