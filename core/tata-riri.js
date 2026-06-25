/**
 * TATA RIRI — the day-keeper.
 *
 * The elder aspect: she walks the 260-day Chol Q'ij thread, draws the
 * daily Mayan Cross, reads the trecena, and synthesizes a grounded
 * affirmation and one question in her slow, ancestral voice. Where the
 * engine elsewhere reads a birth, Tata reads the *day* — and reads it
 * against the whole circle, holding today's kin to each person's natal
 * kin so the constellation can be seen under today's sky.
 *
 * Orientation over optimization. She thinks in trecenas, not deadlines.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot, parseFrontmatter } from './vault.js';
import { calculateMayan, getCurrentTzolkinDate, calculateDailyResonance, kinToTzolkin } from '../systems/mayan-cross/logic.js';
import { NAWAL_LORE, NUMBER_LORE } from '../api/interpret.js';
import { TRECENA_LORE } from '../api/trecena-lore.js';
import { listPeople } from './profile.js';
import { originDayNameForDate } from './day-name.js';

const NAWAL_LIST = ['Imox', "Iq'", "Aq'ab'al", "K'at", 'Kan', 'Kame', 'Kej', "Q'anil", 'Toj', "Tz'i'", "B'atz'", 'E', 'Aj', 'Ix', "Tz'ikin", 'Ajmaq', "No'j", 'Tijax', 'Kawoq', 'Ajpu'];

function todayStr() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function trecenaOf(kin) {
    const startKin = Math.floor((kin - 1) / 13) * 13 + 1;
    const nawal = NAWAL_LIST[(startKin - 1) % 20];
    const day = ((kin - 1) % 13) + 1;
    const lore = TRECENA_LORE[nawal] || {};
    return {
        startKin, nawal, day, total: 13, meaning: NUMBER_LORE[day]?.meaning || '',
        english: lore.english || '', theme: lore.theme || '', reading: lore.reading || '',
        gift: lore.gift || '', shadow: lore.shadow || '',
    };
}

/** Tata's synthesis: an affirmation and one question, from cross + trecena. */
function synthesize(center, cross, trecena) {
    const c = NAWAL_LORE[center.nawal] || {};
    const east = NAWAL_LORE[cross.east.nawal] || {};
    const west = NAWAL_LORE[cross.west.nawal] || {};
    const toneMeaning = NUMBER_LORE[center.tone]?.meaning || '';

    const affirmation =
        `Siwa'n. Today the nawal ${center.nawal} (${center.english}) sits at the center, carried on the ${ordinal(center.tone)} tone — ${toneMeaning} ` +
        `${c.meaning || ''} Your ally rises in the East as ${cross.east.nawal}, offering the gift of ${east.gift || 'its medicine'}. ` +
        `The growth-edge waits in the West with ${cross.west.nawal}, where the shadow of ${west.shadow || 'old habit'} asks to be met. ` +
        `It is day ${trecena.day} of 13 in the trecena of ${trecena.nawal}${trecena.theme ? ` — ${trecena.theme}` : ''}: ${trecena.meaning} Walk slow. Let the day weave you.`;

    const question = `Where today are you asked to move from the shadow of ${west.shadow || 'fear'} toward the gift of ${(NAWAL_LORE[center.nawal] || {}).gift || 'presence'}?`;

    return { affirmation, question, opener: `Siwa'n — let us see what the nawals have woven for ${center.tone} ${center.nawal}.` };
}

const ordinal = (n) => `${n}${['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]}`;

/** Draw the full day: cross, trecena, and Tata's reading. */
export function drawDay(dateStr = todayStr()) {
    const mayan = calculateMayan(dateStr);
    const center = { tone: mayan.tone, nawal: mayan.nawal, english: mayan.english };
    const trecena = trecenaOf(mayan.kin);
    const reading = synthesize(center, mayan.cross, trecena);
    return {
        date: dateStr,
        kin: mayan.kin,
        center,
        cross: mayan.cross,
        trecena,
        originName: originDayNameForDate(dateStr),
        ...reading,
    };
}

/**
 * The circle under today's sky: today's kin held against each person's
 * natal kin. This is the day-keeper reading the relational map.
 */
export function circleToday(dateStr = todayStr()) {
    const todayKin = calculateMayan(dateStr).kin;
    return listPeople()
        .filter(p => Number.isInteger(p.kin))
        .map(p => {
            const r = calculateDailyResonance(p.kin, todayKin);
            return { name: p.name, relation: p.relation, nawal: p.nawal, quality: r.quality, effect: r.effect };
        })
        // Mirror first, then the rarer resonances, Gift last
        .sort((a, b) => rank(a.quality) - rank(b.quality));
}

const rank = (q) => ({ Mirror: 0, 'Tonal Harmony': 1, 'Nawal Resonance': 2, Challenge: 3, Gift: 4 }[q] ?? 5);

const sanitize = (s) => String(s).replace(/[\\/:*?"<>|]/g, '');

const daysDir = () => path.join(writeRoot(), 'weavings', 'days');

/** List the woven day-weavings, newest first — for the journal. */
export function listDays() {
    if (!fs.existsSync(daysDir())) return [];
    return fs.readdirSync(daysDir())
        .filter(f => f.endsWith('.md'))
        .map(f => {
            const front = parseFrontmatter(fs.readFileSync(path.join(daysDir(), f), 'utf-8'));
            return {
                date: front.date,
                kin: Number(front.kin),
                tone: Number(front.tone),
                nawal: front.nawal,
                trecenaNawal: front['trecena-nawal'],
                trecenaDay: Number(front['trecena-day']),
            };
        })
        .filter(d => d.date)
        .sort((a, b) => b.date.localeCompare(a.date));
}

/** Read one day-weaving's markdown by date (YYYY-MM-DD). */
export function readDay(dateStr) {
    if (!fs.existsSync(daysDir())) return null;
    const match = fs.readdirSync(daysDir()).find(f => f.startsWith(`${dateStr} — `));
    return match ? fs.readFileSync(path.join(daysDir(), match), 'utf-8') : null;
}

/**
 * Weave the day into ORIGIN-LORE/weavings/days/ — a browsable trecena
 * journal. Idempotent per date unless force. Returns the note path.
 */
export function weaveDay(dateStr = todayStr(), { force = false } = {}) {
    const day = drawDay(dateStr);
    const circle = circleToday(dateStr);
    const dir = path.join(writeRoot(), 'weavings', 'days');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${dateStr} — ${day.center.tone} ${sanitize(day.center.nawal)}.md`);
    if (fs.existsSync(file) && !force) return file;

    const armLine = (label, p) => `- **${label}** — ${p.tone} [[${sanitize(p.nawal)}]] (${p.english})`;
    const circleLines = circle.length
        ? circle.map(p => `- [[${sanitize(p.name)}]]${p.relation ? ` (${p.relation})` : ''} — ${p.quality}: ${p.effect}`).join('\n')
        : '_The circle is empty — weave the first profile to read it under the day._';

    const note = `---
type: day-weaving
date: ${dateStr}
kin: ${day.kin}
tone: ${day.center.tone}
nawal: ${day.center.nawal}
trecena-nawal: ${day.trecena.nawal}
trecena-day: ${day.trecena.day}
---
# ${day.center.tone} ${day.center.nawal} — ${dateStr}

> ${day.opener}

## The Daily Cross

- **Center** — ${day.center.tone} [[${sanitize(day.center.nawal)}]] (${day.center.english})
${armLine('North · Conception', day.cross.north)}
${armLine('South · Destiny', day.cross.south)}
${armLine('East · Gift', day.cross.east)}
${armLine('West · Challenge', day.cross.west)}

## Tata's Reading

${day.affirmation}

**The question to sit with:** ${day.question}

## The Circle Under Today's Sky

${circleLines}
`;
    fs.writeFileSync(file, note);
    return file;
}
