/**
 * The authored half of the day-keeping loop.
 *
 * TATA RIRI draws each day's cosmic cross (see tata-riri.js); this module
 * lets you write *into* that day — a reflection and a set of kept practices.
 * Entries are stamped with the day's nawal/tone so, over a trecena, you can
 * see which cosmic energies you actually show up for. Habit streaks run on
 * the 13-day Chol Q'ij trecena, not arbitrary weeks.
 *
 * Storage is Markdown in the vault, matching the project's ethos: journal
 * notes land in ORIGIN-LORE/journal/ wikilinked to the day's archetype, and
 * are kept separate from weavings/days/ so re-weaving never clobbers your
 * words. Authored content is never overwritten by the engine.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot, parseFrontmatter } from './vault.js';
import { calculateMayan } from '../systems/mayan-cross/logic.js';

const NAWAL_LIST = ['Imox', "Iq'", "Aq'ab'al", "K'at", 'Kan', 'Kame', 'Kej', "Q'anil", 'Toj', "Tz'i'", "B'atz'", 'E', 'Aj', 'Ix', "Tz'ikin", 'Ajmaq', "No'j", 'Tijax', 'Kawoq', 'Ajpu'];

function todayStr() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** Shift a YYYY-MM-DD by n days (UTC-anchored, so DST never drifts it). */
function shiftDate(dateStr, n) {
    const [y, mo, d] = String(dateStr).split('-').map(Number);
    const t = Date.UTC(y, mo - 1, d) + n * 86400000;
    const dt = new Date(t);
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function trecenaOf(kin) {
    const startKin = Math.floor((kin - 1) / 13) * 13 + 1;
    const nawal = NAWAL_LIST[(startKin - 1) % 20];
    const day = ((kin - 1) % 13) + 1;
    return { startKin, nawal, day, total: 13 };
}

/** Cosmic stamp for a date: kin, tone, nawal, and its trecena position. */
function stampFor(dateStr) {
    const m = calculateMayan(dateStr);
    const trecena = trecenaOf(m.kin);
    return {
        date: dateStr,
        kin: m.kin,
        tone: m.tone,
        nawal: m.nawal,
        english: m.english,
        trecenaNawal: trecena.nawal,
        trecenaDay: trecena.day,
    };
}

const sanitize = (s) => String(s).replace(/[\\/:*?"<>|]/g, '');
const journalDir = () => path.join(writeRoot(), 'journal');
const habitsFile = () => path.join(writeRoot(), 'habits', '_habits.md');
const journalPath = (dateStr) => path.join(journalDir(), `${dateStr}.md`);

// ── Habit registry ────────────────────────────────────────────────────────
// Stored as a frontmatter list of "id|label|glyph" so Obsidian shows it
// cleanly and the flat frontmatter parser round-trips it.

const DEFAULT_HABITS = [
    { id: 'meditate', label: 'Sit in stillness', glyph: '🧘' },
    { id: 'move', label: 'Move the body', glyph: '🏃' },
    { id: 'write', label: 'Write / reflect', glyph: '✍️' },
];

const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'habit';

/** The practices being kept: [{ id, label, glyph }]. Seeds defaults once. */
export function listHabits() {
    if (!fs.existsSync(habitsFile())) {
        setHabits(DEFAULT_HABITS);
        return DEFAULT_HABITS;
    }
    const front = parseFrontmatter(fs.readFileSync(habitsFile(), 'utf-8'));
    const raw = Array.isArray(front.habits) ? front.habits : [];
    return raw.map(line => {
        const [id, label, glyph] = String(line).split('|');
        return { id: id?.trim(), label: (label || id || '').trim(), glyph: (glyph || '✦').trim() };
    }).filter(h => h.id);
}

/** Replace the registry. Normalizes/ensures unique ids. Returns the saved list. */
export function setHabits(habits) {
    const seen = new Set();
    const clean = (Array.isArray(habits) ? habits : []).map(h => {
        let id = h.id ? slugify(h.id) : slugify(h.label || 'habit');
        let base = id, i = 2;
        while (seen.has(id)) id = `${base}-${i++}`;
        seen.add(id);
        return { id, label: (h.label || id).trim(), glyph: (h.glyph || '✦').trim() };
    });
    const dir = path.dirname(habitsFile());
    fs.mkdirSync(dir, { recursive: true });
    const lines = clean.map(h => `  - ${h.id}|${h.label}|${h.glyph}`).join('\n');
    const body = clean.length
        ? clean.map(h => `- ${h.glyph} **${h.label}**`).join('\n')
        : '_No practices kept yet._';
    fs.writeFileSync(habitsFile(), `---
type: habit-registry
habits:
${lines}
---
# Practices — the habits I keep

These run on the 13-day trecena, not the week. Edit here or in the app.

${body}
`);
    return clean;
}

// ── Journal entries ───────────────────────────────────────────────────────

/** The reflection + kept practices for one date (null text if unwritten). */
export function readJournal(dateStr = todayStr()) {
    const stamp = stampFor(dateStr);
    const file = journalPath(dateStr);
    if (!fs.existsSync(file)) {
        return { ...stamp, text: '', habitsDone: [], written: false };
    }
    const raw = fs.readFileSync(file, 'utf-8');
    const front = parseFrontmatter(raw);
    const body = raw.replace(/^---\n[\s\S]*?\n---\n?/, '').trim();
    // Strip the generated heading + blockquote stamp; keep the reflection.
    const text = body
        .replace(/^#\s+.*\n?/, '')
        .replace(/^>\s?.*\n?/gm, '')
        .replace(/^##\s+Reflection\n?/m, '')
        .trim();
    return {
        ...stamp,
        text,
        habitsDone: Array.isArray(front['habits-done']) ? front['habits-done'] : [],
        written: true,
    };
}

/** Write (or clear) a day's reflection + habit ticks. Returns the entry. */
export function saveJournal(dateStr, { text = '', habitsDone = [] } = {}) {
    const stamp = stampFor(dateStr);
    const known = new Set(listHabits().map(h => h.id));
    const done = [...new Set((habitsDone || []).filter(id => known.has(id)))];
    const file = journalPath(dateStr);
    const trimmed = String(text || '').trim();

    // Nothing authored and nothing ticked → remove any prior note.
    if (!trimmed && done.length === 0) {
        if (fs.existsSync(file)) fs.unlinkSync(file);
        return { ...stamp, text: '', habitsDone: [], written: false };
    }

    fs.mkdirSync(journalDir(), { recursive: true });
    const doneLines = done.length ? '\n' + done.map(id => `  - ${id}`).join('\n') : ' []';
    const note = `---
type: journal
date: ${dateStr}
kin: ${stamp.kin}
tone: ${stamp.tone}
nawal: ${stamp.nawal}
trecena-nawal: ${stamp.trecenaNawal}
trecena-day: ${stamp.trecenaDay}
habits-done:${doneLines}
---
# Reflection — ${dateStr} · ${stamp.tone} ${stamp.nawal}

> Written under [[${sanitize(stamp.nawal)}]] (${stamp.english}), tone ${stamp.tone} — day ${stamp.trecenaDay}/13 of the trecena of ${stamp.trecenaNawal}.

${trimmed || '_(no words today — only the practices were kept)_'}
`;
    fs.writeFileSync(file, note);
    return { ...stamp, text: trimmed, habitsDone: done, written: true };
}

/** Every written day, newest first — for the journal index. */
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
                trecenaNawal: front['trecena-nawal'],
                trecenaDay: Number(front['trecena-day']),
                habitsDone: Array.isArray(front['habits-done']) ? front['habits-done'] : [],
            };
        })
        .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * The 13-day trecena grid around a date: each day's cosmic stamp plus which
 * habits were kept, and the current streak per habit. This is the tracker —
 * a Chol Q'ij cycle instead of a calendar week.
 */
export function trecenaGrid(dateStr = todayStr()) {
    const stamp = stampFor(dateStr);
    const firstDate = shiftDate(dateStr, -(stamp.trecenaDay - 1));
    const today = todayStr();
    const habits = listHabits();

    const days = [];
    for (let i = 0; i < 13; i++) {
        const d = shiftDate(firstDate, i);
        const s = stampFor(d);
        const entry = readJournal(d);
        days.push({
            date: d,
            tone: s.tone,
            nawal: s.nawal,
            trecenaDay: i + 1,
            isToday: d === today,
            isFuture: d > today,
            isSelected: d === dateStr,
            habitsDone: entry.habitsDone,
            hasText: !!entry.text,
        });
    }

    // Current streak per habit: consecutive kept days counting back from the
    // most recent non-future day in the trecena.
    const streaks = {};
    const past = days.filter(d => !d.isFuture);
    for (const h of habits) {
        let n = 0;
        for (let i = past.length - 1; i >= 0; i--) {
            if (past[i].habitsDone.includes(h.id)) n++;
            else break;
        }
        streaks[h.id] = n;
    }

    return {
        date: dateStr,
        trecenaNawal: stamp.trecenaNawal,
        startDate: firstDate,
        habits,
        days,
        streaks,
    };
}
