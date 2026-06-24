/**
 * Enrich the 64 spine/gate notes with narrative depth, to match the richness
 * the channel notes already carry. The build-lore-vault generator only writes a
 * skeleton (Voices table, Body, Channels); this pass APPENDS woven narrative
 * sections — The Gift in the Body, The Shadow, The Path to the Siddhi, and Lived
 * Experience — synthesized from each gate's own data (theme, center, the Gene
 * Key shadow→gift→siddhi spectrum, the I Ching meaning, and its channels).
 *
 * No line-level (1–6) content is invented — that data isn't in the engine. Every
 * sentence is grounded in structured data this codex already trusts.
 *
 * Idempotent: everything below the marker is regenerated on each run; the
 * authored skeleton above it is never touched.
 *
 * Usage: bun scripts/enrich-gates.js
 */

import fs from 'fs';
import path from 'path';
import { SPINE, WHEEL } from '../core/spine.js';
import { CENTERS, CHANNELS } from 'natalengine/humandesign';

const VAULT = path.join(import.meta.dir, '..', '..', 'ORIGIN-LORE');
const SPINE_DIR = path.join(VAULT, 'spine');
const MARKER = '<!-- ✦ enriched ✦ -->';
const sanitize = (s) => String(s).replace(/[\\/:*?"<>|]/g, '');

const centerName = (key) => {
    const name = (CENTERS[key]?.name || String(key)).replace(/\//g, '-');
    return name.endsWith('Center') ? name : `${name} Center`;
};
// Vault notes are named by hexagram name (matching build-lore-vault.js), which
// can differ from the HD gate name — e.g. Gate 8 is "Holding Together", not
// "Contribution". Wikilinks must use this name to resolve.
const spineFile = (n) => `${n} ${sanitize(SPINE[n].hexagram.name)}`;
const channelLink = (c) => `[[Channel ${c.gates.join('-')} ${sanitize(c.name)}|Channel of ${c.name}]]`;
const lc = (s) => (s ? String(s).charAt(0).toLowerCase() + String(s).slice(1) : s);   // sentence: first char only
const lcw = (s) => (s ? String(s).toLowerCase() : s);                                  // noun phrase: every word

// Programming Partner — the gate 180° opposite on the I Ching wheel (32 of 64
// positions away). This is the Gene Keys "Programming Partner": the polarity
// that holds the gate in tension. The relation is symmetric (n ⇄ partner).
function programmingPartner(n) {
    const order = WHEEL?.GATE_ORDER;
    if (!Array.isArray(order) || order.length !== 64) return null;
    const i = order.indexOf(n);
    return i === -1 ? null : order[(i + 32) % 64];
}

// The narrative body appended below the marker, woven from one gate's data.
function enrichment(n) {
    const e = SPINE[n];
    const { name, center, theme } = e.gate;
    const { shadow, gift, siddhi, meaning: gkMeaning } = e.geneKey;
    const hexMeaning = e.hexagram.meaning || '';
    const { shadow: hexShadow, gift: hexGift } = e.hexagram;
    const { shadow: ruddS, gift: ruddG, siddhi: ruddSid } = e.voices?.rudd || {};
    const cName = centerName(center);
    const cTheme = CENTERS[center]?.theme || theme;
    const chans = CHANNELS.filter((c) => c.gates.includes(n));

    // How this gate reaches the body — its channels, named with their partner.
    const channelLines = chans.map((c) => {
        const partner = c.gates.find((g) => g !== n);
        return `the ${channelLink(c)} ([[${spineFile(partner)}]], *${c.theme}*)`;
    });
    const channelProse = channelLines.length === 0
        ? `Gate ${n} forms no full channel on its own — it waits, a single note, until the chart around it supplies a neighbouring gate.`
        : channelLines.length === 1
            ? `It completes into ${channelLines[0]}.`
            : `It can complete into ${channelLines.length} channels — ${channelLines.slice(0, -1).join(', ')}, and ${channelLines.slice(-1)}.`;

    const gift_ = `## The Gift in the Body

Lived at its gift frequency, Gate ${n} brings **${gift}** into the [[${cName}]] — the seat of *${lcw(cTheme)}*. Its theme is **${lcw(theme)}**: this is where ${lcw(gift)} stops being an idea and becomes something the body actually does. ${channelProse}`;

    const shadow_ = `## The Shadow — ${shadow}

Out of alignment, the same current collapses into **${shadow}**. ${hexMeaning ? `The I Ching reads the hexagram as *${lc(hexMeaning).replace(/\.$/, '')}* — and the shadow is what that becomes when it is forced, feared, or rushed. ` : ''}It is not a flaw to be cut out but the unripe form of the gift: ${lcw(shadow)} is ${lcw(gift)} that has not yet trusted its own timing. Met honestly, it points the way back up.`;

    const climb_ = `## The Path to the Siddhi

> ${gkMeaning || `${shadow} → ${gift} → ${siddhi}`}

The spectrum runs **${shadow} → ${gift} → ${siddhi}** — one frequency climbing. **${shadow}** is the reactive floor, **${gift}** the gift made usable in daily life, and **${siddhi}** the transpersonal pole, where the gate's gift dissolves into something no longer personal at all. Most living happens in the middle; the siddhi is the horizon it leans toward.`;

    const lived_ = `## Lived Experience

A person with Gate ${n} defined carries **${lcw(theme)}** as a constant hum, whether or not they name it — the ${lcw(cTheme)} of the [[${cName}]] always pressing toward ${lcw(gift)}. ${chans.length ? `The energy wants to move through its wiring: ${channelLines.length === 1 ? channelLines[0] : channelLines.join('; ')}. Where the channel is whole in their own design it runs on its own; where only this half is defined, it stays latent until someone who holds the other gate brings it briefly online — borrowed wiring, vivid while it lasts.` : channelProse}`;

    // Programming partner — the gate's polar opposite on the wheel.
    const p = programmingPartner(n);
    const partner_ = p ? `## Programming Partner

Across the wheel sits **Gate ${p}**, [[${spineFile(p)}]] — Gate ${n}'s *programming partner*, the hexagram exactly opposite in the I Ching round. The two are read as a single axis: the ${lcw(theme)} of this gate is held in tension by the opposite pole, each the other's counterweight. What one end asserts, the other receives; neither is fully understood alone.` : '';

    // Cross-system bridge — the three lenses this codex holds on every gate,
    // each grounded in its own data field, plus the wiring that reaches the body.
    const hexLens = (hexShadow && hexGift)
        ? `- **I Ching (hexagram)** — *${e.hexagram.name}*: ${hexShadow} → ${hexGift}`
        : `- **I Ching (hexagram)** — *${e.hexagram.name}*`;
    const ruddVoice = ruddS && ruddG && ruddSid
        ? `\n- **Gene Keys (Rudd voice)** — ${ruddS} → ${ruddG} → ${ruddSid}`
        : '';
    const bridge_ = `## Cross-System Bridge

${hexLens}
- **Gene Keys (codex)** — ${shadow} → ${gift} → ${siddhi}${ruddVoice}
- **Human Design** — Gate ${n}, *${name}*, seated in the [[${cName}]] (${lcw(cTheme)})${chans.length ? `, wired through ${channelLines.length === 1 ? channelLines[0] : `${chans.length} channels`}` : ''}${p ? `\n- **Programming partner** — [[${spineFile(p)}]] (Gate ${p}), the opposite pole on the wheel` : ''}`;

    return [gift_, shadow_, climb_, lived_, partner_, bridge_].filter(Boolean).join('\n\n') + '\n';
}

let updated = 0;
for (let n = 1; n <= 64; n++) {
    const file = path.join(SPINE_DIR, `${spineFile(n)}.md`);
    if (!fs.existsSync(file)) { console.warn(`! missing ${path.basename(file)}`); continue; }
    let text = fs.readFileSync(file, 'utf-8');
    const cut = text.indexOf(MARKER);
    const base = (cut === -1 ? text : text.slice(0, cut)).replace(/\s+$/, '');
    const next = `${base}\n\n${MARKER}\n\n${enrichment(n)}`;
    if (next !== text) { fs.writeFileSync(file, next); updated++; }
}
console.log(`Enriched ${updated} / 64 gate notes.`);
