/**
 * ORIGIN-LORE vault generator
 * Compiles every lore table in the codex into an Obsidian vault:
 * one note per entity, machine-readable frontmatter + prose + wikilinks.
 *
 * Idempotent: existing notes are never overwritten, so your edits in
 * Obsidian are safe. Delete a note to regenerate it from code.
 *
 * Usage: bun scripts/build-lore-vault.js
 */

import fs from 'fs';
import path from 'path';
import { SPINE, WHEEL } from '../core/spine.js';
import { kinToTzolkin } from '../systems/mayan-cross/logic.js';
import { CHANNELS, CENTERS, calculateGeneKeys } from 'natalengine/humandesign';
import { ZODIAC_SIGNS } from 'natalengine/astrology';
import { NAWAL_LORE, NUMBER_LORE, HD_STORIES, ELEMENT_POEM } from '../api/interpret.js';
import { ZODIAC_LORE } from '../api/astrology-lore.js';
import { MEDICINE_WHEEL_LORE } from '../api/medicine-wheel-lore.js';
import { KABBALAH_LORE } from '../api/kabbalah-lore.js';
import { NUMEROLOGY_LORE } from '../api/numerology-lore.js';
import { MAYAN_AXIS_LORE } from '../api/mayan-axis-lore.js';
import { MOON_PHASE_LORE } from '../api/moon-phase-lore.js';
import { PHASES as MOON_PHASES } from '../systems/lunar-phase/logic.js';

const VAULT = path.join(import.meta.dir, '..', '..', 'ORIGIN-LORE');

let created = 0, skipped = 0;
function write(relPath, content) {
    const file = path.join(VAULT, relPath);
    if (fs.existsSync(file)) { skipped++; return; }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    created++;
}

const fm = (obj) => '---\n' + Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => Array.isArray(v) ? `${k}:\n${v.map(x => `  - ${x}`).join('\n')}` : `${k}: ${v}`)
    .join('\n') + '\n---\n';

const ZODIAC_NAMES = ZODIAC_SIGNS.map(s => s.name);
function zodiacAt(longitude) {
    const lon = ((longitude % 360) + 360) % 360;
    const sign = ZODIAC_NAMES[Math.floor(lon / 30)];
    const deg = lon % 30;
    const d = Math.floor(deg);
    const m = Math.round((deg - d) * 60);
    return `${sign} ${d}°${String(m).padStart(2, '0')}'`;
}

// Rudd's published spectrum lives inside natalengine; extract it per gate
// by asking the Gene Keys calculator about a synthetic chart.
function ruddVoice(gate) {
    const fake = { gates: { personality: { sun: { gate, line: 1 }, earth: { gate, line: 1 }, venus: { gate, line: 1 }, mars: { gate, line: 1 }, jupiter: { gate, line: 1 } }, design: { sun: { gate, line: 1 }, earth: { gate, line: 1 }, moon: { gate, line: 1 }, venus: { gate, line: 1 }, mars: { gate, line: 1 } } } };
    const s = calculateGeneKeys(fake).activationSequence.lifeWork;
    return { shadow: s.shadow, gift: s.gift, siddhi: s.siddhi };
}

const spineFile = (n) => `${n} ${SPINE[n].hexagram.name.replace(/[\\/:*?"<>|]/g, '')}`;
const channelFile = (ch) => `Channel ${ch.gates.join('-')} ${ch.name.replace(/[\\/:*?"<>|]/g, '')}`;
const centerFile = (key) => {
    const name = (CENTERS[key]?.name || String(key)).replace(/\//g, '-');
    return name.endsWith('Center') ? name : `${name} Center`;
};

// ─── The 64-codon spine ──────────────────────────────────────────────────────
for (let n = 1; n <= 64; n++) {
    const e = SPINE[n];
    const idx = WHEEL.GATE_ORDER.indexOf(n);
    const start = (WHEEL.GATE_WHEEL_OFFSET + idx * WHEEL.GATE_SPAN) % 360;
    const end = (start + WHEEL.GATE_SPAN) % 360;
    const rudd = ruddVoice(n);
    const partners = CHANNELS.filter(c => c.gates.includes(n));
    const body = `# ${n} — ${e.hexagram.name}

> ${e.hexagram.meaning}

One number, three tongues: Human Design **Gate ${n} — ${e.gate.name}**, the I Ching hexagram **${e.hexagram.name}**, and **Gene Key ${n}**.

## Voices

| voice | shadow | gift | siddhi |
| --- | --- | --- | --- |
| codex | ${e.geneKey.shadow} | ${e.geneKey.gift} | ${e.geneKey.siddhi} |
| rudd | ${rudd.shadow} | ${rudd.gift} | ${rudd.siddhi} |

${e.geneKey.meaning || ''}

## Body

Seated in the [[${centerFile(e.gate.center)}]] · theme: ${e.gate.theme}.
Zodiac span: ${zodiacAt(start)} → ${zodiacAt(end)}.

## Channels

${partners.length ? partners.map(c => `- [[${channelFile(c)}]] with [[${spineFile(c.gates.find(g => g !== n))}]] — ${c.theme}`).join('\n') : '- none'}
`;
    write(`spine/${spineFile(n)}.md`, fm({
        type: 'spine', number: n,
        'gate-name': e.gate.name, center: e.gate.center, theme: e.gate.theme,
        hexagram: e.hexagram.name,
        shadow: e.geneKey.shadow, gift: e.geneKey.gift, siddhi: e.geneKey.siddhi,
        'rudd-shadow': rudd.shadow, 'rudd-gift': rudd.gift, 'rudd-siddhi': rudd.siddhi,
        'zodiac-start': zodiacAt(start),
        aliases: [`Gate ${n}`, `Hexagram ${n}`, `Gene Key ${n}`, e.gate.name],
    }) + body);
}

// ─── Nawals ──────────────────────────────────────────────────────────────────
for (let k = 1; k <= 20; k++) {
    const t = kinToTzolkin(k);
    const lore = NAWAL_LORE[t.nawal];
    write(`nawals/${t.nawal}.md`, fm({
        type: 'nawal', number: k, english: t.english, element: t.element,
        medicine: lore.medicine, shadow: lore.shadow, gift: lore.gift,
        aliases: [t.english],
    }) + `# ${t.nawal} — ${t.english}

> ${lore.meaning}

Element: [[${t.element}]] · medicine: ${lore.medicine} · shadow: ${lore.shadow} · gift: ${lore.gift}
`);
}

// ─── Moon phases ─────────────────────────────────────────────────────────────
// The eight natal lunations — the soul-phase you were born under.
const phaseName = (key) => (MOON_PHASES.find(x => x.key === key) || {}).name;
for (let i = 0; i < MOON_PHASES.length; i++) {
    const p = MOON_PHASES[i];
    const lore = MOON_PHASE_LORE[p.key] || {};
    const polarity = phaseName(lore.polarity);
    write(`moon-phases/${p.name}.md`, fm({
        type: 'moon-phase', order: i + 1, glyph: p.glyph,
        archetype: lore.archetype, gift: lore.gift, shadow: lore.shadow,
        hemisphere: lore.hemisphere, polarity,
        elongation: `${i * 45}–${(i + 1) * 45}°`,
        aliases: [lore.archetype].filter(Boolean),
    }) + `# ${p.glyph} ${p.name} — ${lore.archetype || ''}

> ${lore.essence || ''}

${lore.keynote ? `**Keynote** — *${lore.keynote}*\n` : ''}
${lore.meaning || ''}

## Commentary

${lore.commentary || ''}

## Purpose

${lore.purpose || ''}

## In relationship

${lore.relationship || ''}

## In the cycle

This is a **${lore.hemisphere || ''}** phase${polarity ? `, completed by its polarity [[${polarity}]]` : ''} — the ${i * 45}–${(i + 1) * 45}° band of the Sun–Moon elongation.

Gift: ${lore.gift || ''} · shadow: ${lore.shadow || ''}

*${lore.image || ''}*
`);
}

// ─── Galactic tones ──────────────────────────────────────────────────────────
for (let n = 1; n <= 13; n++) {
    const numLore = NUMBER_LORE[n];
    const toneLore = NUMEROLOGY_LORE.tones?.[String(n)] || {};
    write(`tones/Tone ${n}.md`, fm({
        type: 'tone', number: n, essence: toneLore.essence, gift: toneLore.gift,
    }) + `# Tone ${n}

> ${numLore.meaning}

${toneLore.meaning || ''}
`);
}

// ─── Zodiac ──────────────────────────────────────────────────────────────────
for (const sign of ZODIAC_SIGNS) {
    const lore = ZODIAC_LORE[sign.name] || {};
    write(`zodiac/${sign.name}.md`, fm({
        type: 'zodiac', element: sign.element, modality: sign.modality, ruler: sign.ruler,
        essence: lore.essence, trait: lore.trait, shadow: lore.shadow, gift: lore.gift,
    }) + `# ${sign.name} ${sign.symbol}

> ${lore.meaning || sign.traits}

Element: [[${sign.element}]] · modality: ${sign.modality} · ruler: ${sign.ruler}
Traits: ${sign.traits} · shadow side: ${sign.shadow}
`);
}

// ─── Elements ────────────────────────────────────────────────────────────────
const ELEMENT_RELATIONS = {
    Fire: { kindred: 'Air', tense: ['Water', 'Earth'] },
    Air: { kindred: 'Fire', tense: ['Earth', 'Water'] },
    Earth: { kindred: 'Water', tense: ['Air', 'Fire'] },
    Water: { kindred: 'Earth', tense: ['Fire', 'Air'] },
};
for (const [el, rel] of Object.entries(ELEMENT_RELATIONS)) {
    write(`elements/${el}.md`, fm({ type: 'element', kindred: rel.kindred, tense: rel.tense })
        + `# ${el}

> ${ELEMENT_POEM[el.toLowerCase()]}

Flows with [[${rel.kindred}]] · lives in tension with ${rel.tense.map(t => `[[${t}]]`).join(' and ')}.
`);
}

// ─── Human Design ────────────────────────────────────────────────────────────
for (const [name, story] of Object.entries(HD_STORIES.type)) {
    write(`human-design/types/${name}.md`, fm({ type: 'hd-type' }) + `# ${name}\n\n> ${story}\n`);
}
for (const [name, story] of Object.entries(HD_STORIES.authority)) {
    write(`human-design/authorities/${name}.md`, fm({ type: 'hd-authority' }) + `# ${name}\n\n> ${story}\n`);
}
for (const [numbers, story] of Object.entries(HD_STORIES.profile)) {
    write(`human-design/profiles/Profile ${numbers.replace('/', '-')}.md`, fm({ type: 'hd-profile', numbers }) + `# Profile ${numbers}\n\n> ${story}\n`);
}
for (const [key, c] of Object.entries(CENTERS)) {
    write(`human-design/centers/${centerFile(key)}.md`, fm({
        type: 'hd-center', key, theme: c.theme, biological: c.biological,
    }) + `# ${centerFile(key)}\n\n> ${c.theme}${c.pressure ? ` — ${c.pressure}` : ''}\n\nBiological correlation: ${c.biological}.\n`);
}
for (const ch of CHANNELS) {
    write(`human-design/channels/${channelFile(ch)}.md`, fm({
        type: 'hd-channel', gates: ch.gates, centers: ch.centers, theme: ch.theme,
    }) + `# Channel ${ch.gates.join('-')} — ${ch.name}

> ${ch.theme}

Joins [[${spineFile(ch.gates[0])}]] and [[${spineFile(ch.gates[1])}]], connecting the ${ch.centers.map(c => `[[${centerFile(c)}]]`).join(' and ')}.
`);
}

// ─── Medicine wheel, vertical axis, Kabbalah, numerology ────────────────────
for (const [dir, m] of Object.entries(MEDICINE_WHEEL_LORE)) {
    write(`medicine-wheel/${dir}.md`, fm({
        type: 'medicine-wheel', color: m.color, element: m.element, animal: m.animal,
        shadow: m.shadow, gift: m.gift, siddhi: m.siddhi,
    }) + `# ${dir}\n\n> ${m.meaning}\n\nAnimal: ${m.animal} · color: ${m.color} · element: [[${m.element}]]\nShadow: ${m.shadow} → gift: ${m.gift} → siddhi: ${m.siddhi}\n`);
}
for (const [name, a] of Object.entries(MAYAN_AXIS_LORE)) {
    write(`medicine-wheel/${name}.md`, fm({
        type: 'vertical-axis', direction: a.direction, energy: a.energy,
        shadow: a.shadow, gift: a.gift,
    }) + `# ${name}\n\n> ${a.meaning || a.energy}\n\nDirection: ${a.direction} · energy: ${a.energy}\nShadow: ${a.shadow} → gift: ${a.gift}\n`);
}
for (const [name, s] of Object.entries(KABBALAH_LORE)) {
    write(`kabbalah/${name}.md`, fm({
        type: 'sephirah', attribute: s.attribute, shadow: s.shadow, gift: s.gift,
    }) + `# ${name}\n\n> ${s.meaning}\n\nAttribute: ${s.attribute}\nShadow: ${s.shadow} → gift: ${s.gift}\n`);
}
for (const [num, r] of Object.entries(NUMEROLOGY_LORE.roots)) {
    write(`numerology/Root ${num}.md`, fm({
        type: 'numerology-root', number: num, trait: r.trait, shadow: r.shadow, gift: r.gift,
    }) + `# Root ${num}\n\n> ${r.meaning}\n\nTrait: ${r.trait} · shadow: ${r.shadow} → gift: ${r.gift}\n`);
}

// ─── Home note and conventions ───────────────────────────────────────────────
write(`00 ORIGIN-LORE.md`, fm({ type: 'moc' }) + `# ORIGIN-LORE

The living lore database of the ORIGIN CODEX. Every archetype the
calculator can speak about is one note here: frontmatter is what the
engine reads, prose is yours to deepen, wikilinks are the weave.

## How the engine uses this vault

- **Read-back**: the calculator loads frontmatter overrides from
  \`spine/\` at startup — edit a shadow/gift/siddhi here and the next
  rendered Book of Origin uses your words.
- **Weave-back**: every generated Book of Origin lands in
  \`weavings/\` with wikilinks into this lore, so the graph view shows
  which archetypes your circle gathers around.
- **Regeneration**: \`bun scripts/build-lore-vault.js\` only creates
  missing notes. Your edits are never overwritten; delete a note to
  restore it from code.

## Rooms

- [[1 The Creative|The 64-codon spine]] — \`spine/\` (gate = hexagram = gene key)
- [[Imox|The 20 nawals]] — \`nawals/\`
- [[Tone 1|The 13 tones]] — \`tones/\`
- [[Aries|The zodiac]] — \`zodiac/\`
- [[New Moon|The 8 moon phases]] — \`moon-phases/\`
- [[Fire|The elements]] — \`elements/\`
- \`human-design/\` — types, authorities, profiles, centers, channels
- \`medicine-wheel/\`, \`kabbalah/\`, \`numerology/\`
- \`people/\` — ORIGIN PROFILES: the person hubs, with bonds
- \`weavings/\` — generated Books of Origin, Void Bonds, day readings

## Dataview seeds

\`\`\`dataview
TABLE shadow, gift, siddhi FROM "spine" SORT number
\`\`\`

\`\`\`dataview
LIST FROM "weavings" WHERE contains(file.outlinks, [[${'12 Standstill'}]])
\`\`\`
`);

fs.mkdirSync(path.join(VAULT, 'weavings', 'books'), { recursive: true });
fs.mkdirSync(path.join(VAULT, 'weavings', 'bonds'), { recursive: true });
fs.mkdirSync(path.join(VAULT, 'weavings', 'days'), { recursive: true });

console.log(`ORIGIN-LORE vault: ${created} notes created, ${skipped} already existed (preserved).`);
console.log(`Vault root: ${VAULT}`);
