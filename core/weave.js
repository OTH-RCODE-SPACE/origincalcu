/**
 * The weave-back half: generated readings land in the ORIGIN-LORE vault
 * as weaving notes whose wikilinks tie each person into the lore graph.
 * Open the graph view and the circle gathers around its shared archetypes.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot } from './vault.js';
import { calculateLongCount, calculateHaab } from '../systems/mayan-cross/logic.js';
import { calculateBazi, calculateChinese } from '../systems/chinese-zodiac/logic.js';

const sanitize = (s) => String(s).replace(/[\\/:*?"<>|]/g, '');
const slug = (s) => String(s || 'unnamed').trim();

/**
 * The Origin Circle, rendered as a Markdown section for the Book of Origin —
 * the whole self across six traditions, gathered around one coordinate.
 */
function originCircleSection(coordinate) {
    const t = coordinate.tzolkin;
    const c = t.cross || {};
    const date = coordinate.moment?.date;
    const dh = coordinate.moment?.decimalHour;
    const time = (typeof dh === 'number') ? `${String(Math.floor(dh)).padStart(2, '0')}:${String(Math.round((dh % 1) * 60)).padStart(2, '0')}` : undefined;
    const signOf = (b) => coordinate.bodies?.[b]?.sign || '—';

    const bazi = date ? calculateBazi(date, time) : null;
    const chinese = date ? calculateChinese(date) : null;
    const lc = date ? calculateLongCount(date) : null;
    const haab = date ? calculateHaab(date) : null;
    const sunSpine = coordinate.bodies?.sun?.spine;
    const hexGlyph = sunSpine ? String.fromCodePoint(0x4DC0 + (sunSpine.gate - 1)) : '';

    // The heart — one line of cross-system coordinate.
    const mp = coordinate.moonPhase;
    const heart = `> ✺ **The Origin Circle** — ${t.tone} [[${t.nawal}]] · ☉ [[${signOf('sun')}]] · ☽ ${signOf('moon')}${mp ? ` ${mp.glyph}` : ''} · ${signOf('ascendant')} ↑`
        + `${bazi ? ` · ${bazi.dayMaster.label} day master` : ''}${chinese ? ` · ${chinese.sexagenary}` : ''}`;

    // ☀️ The Mayan cross as ASCII.
    const arm = (a) => a ? `${a.number} ${a.nawal}` : '';
    const center = `${t.tone} ${t.nawal}`;
    const padC = (s, w) => { const p = w - s.length; const l = Math.floor(p / 2); return ' '.repeat(Math.max(0, l)) + s + ' '.repeat(Math.max(0, p - l)); };
    const W = 13;
    const crossArt = [
        padC(arm(c.north), W),
        padC('|', W),
        `${(arm(c.west)).padStart(W)} ── ${center} ── ${arm(c.east)}`,
        padC('|', W),
        padC(arm(c.south), W),
    ].join('\n');

    // 🌌 The heavens — every body with sign and spine gate.
    const order = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'ascendant', 'midheaven'];
    const heavens = order.filter(b => coordinate.bodies?.[b]).map(b => {
        const body = coordinate.bodies[b];
        const label = b === 'ascendant' ? 'Asc' : b === 'midheaven' ? 'MC' : b[0].toUpperCase() + b.slice(1);
        return `| ${label} | [[${body.sign}]] | ${body.spine ? `[[${body.spine.gate} ${sanitize(body.spine.hexagram.name)}]]` : '—'} |`;
    }).join('\n');

    // ☷ Four Pillars.
    const pillarRow = bazi ? `| ${bazi.year.ganzhi} | ${bazi.month.ganzhi} | ${bazi.day.ganzhi} | ${bazi.hasTime ? bazi.hour.ganzhi : '—'} |` : '';

    const v = coordinate.vedic;
    return `## ✺ The Origin Circle

${heart}

### ☀️ The Mayan Cross
\`\`\`
${crossArt}
\`\`\`
${lc ? `**Long Count** ${lc.notation} · **Haab'** ${haab.notation}${haab.isWayeb ? ' ⚠ *Wayeb (one of the five nameless days)*' : ''}\n` : ''}
### 🌌 The Heavens
| Body | Sign | Gate · Hexagram |
| --- | --- | --- |
${heavens}

### ☯️ The I Ching
${hexGlyph} **${sunSpine ? `${sunSpine.gate} — ${sunSpine.hexagram.name}` : ''}** *(from the Sun gate)*
${bazi ? `
### ☷ The Four Pillars (BaZi)
| Year | Month | Day · 日主 | Hour |
| --- | --- | --- | --- |
${pillarRow}

**Day Master** ${bazi.dayMaster.label} — *${bazi.dayMaster.strength}*${bazi.dayMaster.favorable?.length ? ` · favours ${bazi.dayMaster.favorable.join(', ')}` : ''}
` : ''}${v ? `
### 🕉️ The Vedic Sky
**Janma Rāśi** [[${v.moonRashi?.english || ''}]] (${v.moonRashi?.name || ''}) · **Nakshatra** [[${v.birthNakshatra?.name || ''}]]
` : ''}${chinese ? `
### 🐉 The Chinese Year
${chinese.sexagenary} — ${chinese.animal} (${chinese.animalCn}) · trine of ${chinese.trine}
` : ''}`;
}

const spineLink = (spine) => `[[${spine.gate} ${sanitize(spine.hexagram.name)}]]`;

function threads(coordinate, reading) {
    const t = coordinate.tzolkin;
    const hd = coordinate.humanDesign;
    const lines = [];
    lines.push(`- Center: [[${t.nawal}]] · [[Tone ${t.tone}]] · kin ${t.kin}`);
    lines.push(`- Cross: north [[${t.cross.north.nawal}]] · west [[${t.cross.west.nawal}]] · east [[${t.cross.east.nawal}]] · south [[${t.cross.south.nawal}]]`);
    for (const body of ['sun', 'moon', 'ascendant']) {
        const b = coordinate.bodies?.[body];
        if (!b?.spine) continue;
        const label = body === 'ascendant' ? 'Rising' : body[0].toUpperCase() + body.slice(1);
        lines.push(`- ${label}: ${spineLink(b.spine)} in [[${b.sign}]]`);
    }
    lines.push(`- Design: [[${hd.type}]] · [[${hd.authority}]] · [[Profile ${String(hd.profile?.numbers || '').replace('/', '-')}]]`);
    for (const ch of hd.channels || []) {
        lines.push(`- Channel: [[Channel ${ch.gates.join('-')} ${sanitize(ch.name)}]]`);
    }
    for (const f of reading?.findings || []) {
        if (f.kind === 'resonance' && f.axis === 'element') {
            lines.push(`- Resonance: [[${f.value}]] from ${f.claims.length} independent directions`);
        }
        if (f.kind === 'dissonance' && f.axis === 'element') {
            lines.push(`- Tension: [[${f.poles[0]}]] against [[${f.poles[1]}]]`);
        }
    }
    return lines.join('\n');
}

/** Build a Book of Origin's full markdown (no side effects) — shared by the
 *  filesystem weave and the per-account, generate-on-read path. */
export function buildBookMarkdown({ name, narrative, coordinate, reading }) {
    const t = coordinate.tzolkin;
    const place = coordinate.moment?.place;
    const nRes = (reading?.findings || []).filter(f => f.kind === 'resonance').length;
    const nDis = (reading?.findings || []).filter(f => f.kind === 'dissonance').length;

    const frontmatter = [
        '---',
        'type: weaving',
        'weave: book-of-origin',
        `person: ${slug(name)}`,
        `birth: ${coordinate.moment.date} ${coordinate.moment.decimalHour}`,
        place?.resolved ? `place: ${place.city}, ${place.country}` : null,
        `kin: ${t.kin}`,
        `tone: ${t.tone}`,
        `nawal: ${t.nawal}`,
        `hd-type: ${coordinate.humanDesign.type}`,
        `sun-gate: ${coordinate.bodies?.sun?.spine?.gate}`,
        `resonances: ${nRes}`,
        `dissonances: ${nDis}`,
        `woven: ${new Date().toISOString().slice(0, 10)}`,
        '---',
    ].filter(Boolean).join('\n');

    return `${frontmatter}\n# Book of Origin — ${slug(name)}\n\n${narrative}\n\n${originCircleSection(coordinate)}\n\n## Threads\n\n${threads(coordinate, reading)}\n`;
}

/** Write a Book of Origin into the vault. Returns the note's path. */
export function weaveBookOfOrigin({ name, narrative, coordinate, reading, dir }) {
    const note = buildBookMarkdown({ name, narrative, coordinate, reading });
    const outDir = dir || path.join(writeRoot(), 'weavings', 'books');
    fs.mkdirSync(outDir, { recursive: true });
    const file = path.join(outDir, `${sanitize(slug(name))} — Book of Origin.md`);
    fs.writeFileSync(file, note);
    return file;
}
