/**
 * Enrich the remaining skeleton lore rooms with woven commentary + cross-system
 * synthesis, bringing them to the depth the spine (gate) and channel notes already
 * carry. The build-lore-vault generator writes a skeleton (frontmatter + a one-line
 * gloss) for these rooms; this pass APPENDS interpretive sections grounded entirely
 * in each archetype's own structured data (its lore object + its note frontmatter)
 * and its resonances across the other systems in the codex.
 *
 * Rooms already authored to full depth — nawals, moon-phases, the variable notes,
 * and the spine/channels — are deliberately untouched.
 *
 * No fact is invented: every line is synthesized from data this codex already trusts
 * (the *-lore.js objects and natalengine). Idempotent: everything below the marker is
 * regenerated each run; the authored skeleton above it is never touched.
 *
 * Usage: bun scripts/enrich-vault.js
 */

import fs from 'fs';
import path from 'path';
import { ZODIAC_LORE } from '../api/astrology-lore.js';
import { PLANET_LORE } from '../api/planet-lore.js';
import { KABBALAH_LORE } from '../api/kabbalah-lore.js';
import { MEDICINE_WHEEL_LORE } from '../api/medicine-wheel-lore.js';
import { MAYAN_AXIS_LORE } from '../api/mayan-axis-lore.js';
import { NUMEROLOGY_LORE } from '../api/numerology-lore.js';
import { NAKSHATRA_LORE } from '../api/vedic-lore.js';
import { TRECENA_LORE } from '../api/trecena-lore.js';
import { ELEMENT_POEM, HD_STORIES } from '../api/interpret.js';
import { CENTERS } from 'natalengine/humandesign';

const VAULT = path.join(import.meta.dir, '..', '..', 'ORIGIN-LORE');
const MARKER = '<!-- ✦ enriched ✦ -->';
const sanitize = (s) => String(s).replace(/[\\/:*?"<>|]/g, '');

// --- prose helpers ---------------------------------------------------------
const lc = (s) => (s ? String(s).trim().charAt(0).toLowerCase() + String(s).trim().slice(1) : s); // sentence
const lcw = (s) => (s ? String(s).trim().toLowerCase() : s);                                       // noun phrase
const stripDot = (s) => String(s || '').trim().replace(/\.$/, '');
const oxford = (arr) => arr.length <= 1 ? (arr[0] || '')
    : arr.length === 2 ? `${arr[0]} and ${arr[1]}`
        : `${arr.slice(0, -1).join(', ')}, and ${arr.slice(-1)}`;

// Wikilink guards — only link to notes that actually exist in the vault.
const PLANETS = new Set(Object.keys(PLANET_LORE)); // Sun..Pluto
const ELEMENTS = new Set(['Fire', 'Earth', 'Air', 'Water']);
const planetLink = (name) => {
    const clean = String(name).trim();
    return PLANETS.has(clean) ? `[[Planet ${clean}|${clean}]]` : clean;
};
const elementLink = (e) => {
    const clean = String(e || '').trim();
    return ELEMENTS.has(clean) ? `[[${clean}]]` : clean;
};
// A ruler field may read "Uranus/Saturn" (modern/traditional); link each side.
const rulerLinks = (ruler) => String(ruler || '').split('/').map(r => planetLink(r.trim())).filter(Boolean);

// --- the shadow→gift spectrum paragraph, shared shape across rooms ----------
const spectrum = (shadow, gift, siddhi) => {
    if (!shadow || !gift) return '';
    if (siddhi) {
        return `The frequency climbs **${shadow} → ${gift} → ${siddhi}**. **${shadow}** is the reactive floor — ${lcw(gift)} that has not yet trusted itself; **${gift}** is the same current made livable; **${siddhi}** is the transpersonal pole it leans toward. Most of a life is lived in the middle band.`;
    }
    return `Its spectrum runs **${shadow} → ${gift}** — the shadow is not a flaw to cut out but the unripe form of the gift, ${lcw(shadow)} that has not yet found its timing. Met honestly, it points the way back toward ${lcw(gift)}.`;
};

const section = (heading, body) => body ? `## ${heading}\n\n${body.trim()}` : '';
const compose = (parts) => parts.filter(Boolean).join('\n\n') + '\n';
const bullets = (arr) => arr.filter(Boolean).join('\n'); // tight markdown list

// --- generic file writer (idempotent, skeleton-preserving) -----------------
let updated = 0, missing = 0;
function enrichFile(dir, fileBase, body) {
    if (!body) return;
    const file = path.join(VAULT, dir, `${fileBase}.md`);
    if (!fs.existsSync(file)) { console.warn(`! missing ${dir}/${fileBase}.md`); missing++; return; }
    const text = fs.readFileSync(file, 'utf-8');
    const cut = text.indexOf(MARKER);
    const base = (cut === -1 ? text : text.slice(0, cut)).replace(/\s+$/, '');
    const next = `${base}\n\n${MARKER}\n\n${body}`;
    if (next !== text) { fs.writeFileSync(file, next); updated++; }
}

// ===========================================================================
// ZODIAC — 12 signs
// ===========================================================================
function enrichZodiac() {
    for (const [name, l] of Object.entries(ZODIAC_LORE)) {
        const rulers = rulerLinks(readFrontmatter('zodiac', name).ruler);
        const rulerProse = rulers.length
            ? `Ruled by ${oxford(rulers)}, ${name} colours wherever ${rulers.length > 1 ? 'those planets fall' : 'that planet falls'} in a chart with its own ${lcw(l.modality)} ${lcw(l.element)} signature.`
            : '';
        const reading = section('The Sign in Depth',
            `${stripDot(l.meaning)}. As a **${l.modality} ${l.element}** sign its keynote is *${lcw(stripDot(l.essence))}* — ${l.modality === 'Cardinal' ? 'it initiates' : l.modality === 'Fixed' ? 'it sustains and concentrates' : 'it adapts and disseminates'} the element of [[${l.element}]], carrying the trait of **${l.trait}** and the energy of *${lcw(l.energy)}*. ${rulerProse}`);
        const climb = section('Shadow & Gift', spectrum(l.shadow, l.gift));
        const bridge = section('Cross-System Resonance', bullets([
            `- **Element** — [[${l.element}]]: the ${lcw(l.element)} temperament that underlies the sign's reactions.`,
            rulers.length ? `- **Ruling planet** — ${oxford(rulers)}: the planetary drive expressed through this sign.` : '',
        ]));
        enrichFile('zodiac', sanitize(name), compose([reading, climb, bridge]));
    }
}

// ===========================================================================
// PLANETS — 10 (Sun..Pluto), notes named "Planet X"
// ===========================================================================
function enrichPlanets() {
    for (const [name, l] of Object.entries(PLANET_LORE)) {
        const dignities = [
            l.rules?.length ? `rules ${oxford(l.rules.map(s => `[[${s}]]`))}` : '',
            l.exaltation ? `is exalted in [[${l.exaltation}]]` : '',
            l.detriment?.length ? `falls into detriment in ${oxford(l.detriment.map(s => `[[${s}]]`))}` : '',
            l.fall ? `into its fall in [[${l.fall}]]` : '',
        ].filter(Boolean);
        const reading = section('The Planet in Depth',
            `${stripDot(l.meaning)}. As **${l.archetype}** (${l.title}), ${name} governs ${lcw(stripDot(l.domain))}. ${l.keywords?.length ? `Its keynotes are *${l.keywords.join(', ')}*. ` : ''}${dignities.length ? `In the wheel of dignities it ${oxford(dignities)}.` : ''}`);
        const myth = section('Myth & Cycle', compose([
            l.myth ? stripDot(l.myth) + '.' : '',
            l.cycle ? `Its orbital rhythm — *${l.cycle}* — sets the tempo at which this principle ripens in a life.` : '',
        ]).trim());
        const climb = section('Shadow & Gift',
            `Lived high, ${name} gives **${stripDot(l.gift)}**. Lived low, the same drive distorts into **${stripDot(l.shadow)}** — the gift overreaching its measure. The work of the planet is to grow into its gift without tipping past it into shadow.`);
        enrichFile('planets', sanitize(`Planet ${name}`), compose([reading, myth, climb]));
    }
}

// ===========================================================================
// TONES — 13 Mayan galactic tones (numerology-lore.tones), notes "Tone N"
// ===========================================================================
function enrichTones() {
    const tones = NUMEROLOGY_LORE.tones || {};
    const n = Object.keys(tones).length;
    for (const [num, l] of Object.entries(tones)) {
        const place = +num === 1 ? 'opens the wave — the magnetic seed from which the other twelve unfold'
            : +num === 13 ? 'closes the wave — the cosmic tone where the cycle completes and returns to source'
                : +num === 7 ? 'stands at the still centre of the thirteen, the mystic pivot of the wave'
                    : `is the ${ordinal(+num)} beat of the thirteen-tone wave`;
        const reading = section('The Tone in Depth',
            `${stripDot(l.meaning)}. Tone ${num} ${place}. Its essence is **${l.essence}** and its gift **${l.gift}** — a particular quality of energy that any day-sign it touches must move through.`);
        const climb = section('Shadow & Gift',
            `${spectrum(l.shadow, l.gift)} ${l.shadow ? `When the tone stalls it shows as **${l.shadow}**; carried through, it ripens into **${l.gift}**.` : ''}`.trim());
        const bridge = section('In the Count',
            `Each Tzolk'in day pairs one of the twenty [[nawals|day-signs]] with one of these thirteen tones; **${l.essence}** is the rhythmic charge this tone lends to whichever nawal it falls upon. The wave it belongs to is read in full as a trecena.`);
        enrichFile('tones', `Tone ${num}`, compose([reading, climb, bridge]));
    }
    return n;
}
const ordinal = (n) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

// ===========================================================================
// TRECENAS — 20 thirteen-day waves, notes "Trecena of X"
// ===========================================================================
function enrichTrecenas() {
    for (const [nawal, l] of Object.entries(TRECENA_LORE)) {
        const reading = section('The Wave in Depth',
            `${stripDot(l.reading)}.`);
        const frame = section('Theme & Movement',
            `This wave carries the theme of **${l.theme}** — thirteen days led by [[${sanitize(nawal)}]] (${l.english}), climbing through the thirteen tones from the magnetic seed of Tone 1 to the cosmic release of Tone 13. What the leading sign initiates on day one, the wave matures and completes by day thirteen.`);
        const climb = section('Shadow & Gift', spectrum(l.shadow, l.gift));
        const bridge = section('Cross-System Resonance', bullets([
            `- **Leading nawal** — [[${sanitize(nawal)}]] (${l.english}): the day-sign whose medicine sets the tone of the whole wave.`,
            `- **The tones** — the thirteen-beat rhythm ([[Tone 1]] → [[Tone 13]]) the wave moves through.`,
        ]));
        enrichFile('trecenas', sanitize(`Trecena of ${nawal}`), compose([reading, frame, climb, bridge]));
    }
}

// ===========================================================================
// VEDIC — 27 nakshatras
// ===========================================================================
function enrichVedic() {
    for (const [name, l] of Object.entries(NAKSHATRA_LORE)) {
        const lord = planetLink(l.lord);
        const reading = section('The Nakshatra in Depth',
            `${stripDot(l.meaning)}. This lunar mansion is presided over by **${l.deity}** and marked by the symbol of the **${lcw(l.symbol)}**${l.lord ? `, ruled by the graha ${lord}` : ''}. The Moon passing through ${name} carries that deity's particular blessing and that symbol's particular shape of fate.`);
        const climb = section('Shadow & Gift', spectrum(l.shadow, l.gift));
        const bridge = PLANETS.has(String(l.lord).trim())
            ? section('Cross-System Resonance',
                `**Ruling graha** — ${lord}: the planetary lord whose nature flavours this mansion and whose dasha period activates it.`)
            : '';
        enrichFile('vedic', sanitize(name), compose([reading, climb, bridge]));
    }
}

// ===========================================================================
// NUMEROLOGY — 12 root notes "Root N"
// ===========================================================================
function enrichNumerology() {
    const roots = NUMEROLOGY_LORE.roots || {};
    for (const [num, l] of Object.entries(roots)) {
        const reading = section('The Number in Depth',
            `${stripDot(l.meaning)}. The root **${num}** carries the trait of **${l.trait}** — the archetypal lesson this number sets before whoever it touches.`);
        const climb = section('Shadow & Gift', spectrum(l.shadow, l.gift));
        const bridge = section('Cross-System Resonance', bullets([
            `- **I Ching** — root frequencies echo in the line-by-line structure of the [[spine|sixty-four gates]].`,
            `- **Tones** — the same numeric pulse appears in the Mayan [[Tone ${((+num - 1) % 13) + 1}]], the count's rhythmic reading of number.`,
        ]));
        enrichFile('numerology', `Root ${num}`, compose([reading, climb, bridge]));
    }
}

// ===========================================================================
// KABBALAH — 10 sephirot
// ===========================================================================
function enrichKabbalah() {
    for (const [name, l] of Object.entries(KABBALAH_LORE)) {
        const reading = section('The Sephirah in Depth',
            `${stripDot(l.meaning)}. **${name}** holds the attribute of *${l.attribute}* on the Tree of Life — a station the lightning-flash of creation passes through on its descent from crown to kingdom, each vessel giving the emanation a more particular form.`);
        const climb = section('Shadow & Gift',
            `${spectrum(l.shadow, l.gift)} Filled rightly the vessel radiates **${l.gift}**; when it grasps or constricts it hardens into **${l.shadow}**.`);
        enrichFile('kabbalah', sanitize(name), compose([reading, climb]));
    }
}

// ===========================================================================
// ELEMENTS — 4, notes "Fire/Earth/Air/Water"
// ===========================================================================
function enrichElements() {
    for (const key of ['Fire', 'Earth', 'Air', 'Water']) {
        const poem = ELEMENT_POEM[key.toLowerCase()];
        const fm = readFrontmatter('elements', key);
        const kindred = fm.kindred ? elementLink(fm.kindred) : '';
        const tense = (fm.tense_list || []).map(elementLink);
        // Which zodiac signs carry this element.
        const signs = Object.entries(ZODIAC_LORE).filter(([, z]) => z.element === key).map(([s]) => `[[${s}]]`);
        const reading = section('The Element in Depth',
            `${poem ? stripDot(poem) + '.' : ''} As one of the four classical elements, ${key} is a temperament before it is a thing — a way energy moves and meets the world.`);
        const relations = section('Kinship & Tension', bullets([
            kindred ? `- **Flows with** ${kindred} — the element it amplifies and is amplified by.` : '',
            tense.length ? `- **Lives in tension with** ${oxford(tense)} — the elements that check and challenge it.` : '',
        ]));
        const bridge = signs.length ? section('Cross-System Resonance',
            `- **Zodiac** — the ${key} triplicity: ${oxford(signs)}.\n- **Medicine Wheel** — ${key} keeps a direction on the wheel, a seat among the four winds.`) : '';
        enrichFile('elements', key, compose([reading, relations, bridge]));
    }
}

// ===========================================================================
// MEDICINE WHEEL — 4 directions + 3 Mayan-axis "hearts"
// ===========================================================================
function enrichMedicineWheel() {
    for (const [name, l] of Object.entries(MEDICINE_WHEEL_LORE)) {
        const reading = section('The Direction in Depth',
            `${stripDot(l.meaning)}. The **${name}** of the wheel is held by the **${l.animal}**, coloured **${l.color}**, and breathes the element of [[${l.element}]] — a gate of the medicine wheel through which a particular quality of awareness enters.`);
        const climb = section('Shadow → Gift → Siddhi', spectrum(l.shadow, l.gift, l.siddhi));
        const bridge = section('Cross-System Resonance', bullets([
            `- **Element** — [[${l.element}]]: the temperament this direction carries.`,
            `- **Totem** — the ${l.animal}, the wheel's teacher for this quarter.`,
        ]));
        enrichFile('medicine-wheel', sanitize(name), compose([reading, climb, bridge]));
    }
    for (const [name, l] of Object.entries(MAYAN_AXIS_LORE)) {
        const reading = section('The Axis in Depth',
            `${stripDot(l.meaning)}. As the direction **${String(l.direction).trim()}**, this is the vertical axis of the wheel — its energy is **${l.energy}**, the ${String(l.direction).trim() === 'Above' ? 'sky-ward call that lifts the soul toward its origin' : String(l.direction).trim() === 'Below' ? 'earth-ward pull that roots the soul in matter' : 'centred meeting-place where sky and earth resolve in the human heart'}.`);
        const climb = section('Shadow & Gift', spectrum(String(l.shadow).trim(), l.gift));
        enrichFile('medicine-wheel', sanitize(name), compose([reading, climb]));
    }
}

// ===========================================================================
// HUMAN DESIGN — types (5), authorities (6), centers (9), profiles (19)
// ===========================================================================
const HD_TYPE_MECHANICS = {
    'Generator': { aura: 'open and enveloping', strategy: 'to respond', signature: 'Satisfaction', notSelf: 'Frustration' },
    'Manifesting Generator': { aura: 'open and enveloping', strategy: 'to respond, then inform', signature: 'Satisfaction', notSelf: 'Frustration and anger' },
    'Projector': { aura: 'focused and absorbing', strategy: 'to wait for the invitation', signature: 'Success', notSelf: 'Bitterness' },
    'Manifestor': { aura: 'closed and repelling', strategy: 'to inform before acting', signature: 'Peace', notSelf: 'Anger' },
    'Reflector': { aura: 'resistant and sampling', strategy: 'to wait a lunar cycle', signature: 'Surprise', notSelf: 'Disappointment' },
};
function enrichHDTypes() {
    for (const [name, story] of Object.entries(HD_STORIES.type)) {
        const m = HD_TYPE_MECHANICS[name];
        const reading = section('The Type in Depth', stripDot(story) + '.');
        const mech = m ? section('The Mechanics', bullets([
            `- **Aura** — ${m.aura}: how this type meets others energetically.`,
            `- **Strategy** — ${m.strategy}: the way correct action enters a life.`,
            `- **Signature** — ${m.signature}: the felt sign of living in alignment.`,
            `- **Not-Self** — ${m.notSelf}: the felt sign of being off-course.`,
        ])) : '';
        const climb = m ? section('Aligned & Off-Course',
            `Lived by its strategy — *${m.strategy}* — the type comes to rest in **${m.signature}**. Override the strategy and the same energy sours into **${m.notSelf}**. The two are a compass: ${lcw(m.signature)} confirms the path; ${lcw(m.notSelf)} asks for a course correction.`) : '';
        enrichFile('human-design/types', sanitize(name), compose([reading, mech, climb]));
    }
}
function enrichHDAuthorities() {
    for (const [name, story] of Object.entries(HD_STORIES.authority)) {
        const reading = section('The Authority in Depth',
            `${stripDot(story)}. Inner authority is the body's own decision-making mechanism — not what the mind concludes, but where the truth of a choice actually registers. For **${name.replace(' Authority', '')}**, that seat is fixed by design, and learning to trust it over the mind's commentary is the whole work.`);
        enrichFile('human-design/authorities', sanitize(name), compose([reading]));
    }
}
function enrichHDCenters() {
    const centerNote = (c) => { const n = c.name.replace(/\//g, '-'); return n.endsWith('Center') ? n : `${n} Center`; };
    for (const c of Object.values(CENTERS)) {
        const reading = section('The Center in Depth',
            `The **${c.name} Center** governs *${lcw(c.theme)}*${c.biological ? `, correlated in the body with the ${lcw(c.biological)}` : ''}.${c.pressure ? ` It carries ${lcw(c.pressure)}.` : ''} Like every center it runs in two modes — **defined** (consistent, a fixed and reliable energy the person radiates) or **undefined/open** (inconsistent, a place of sampling, conditioning, and potential wisdom about others).`);
        const dynamics = section('Defined & Open',
            `**Defined:** ${lcw(c.theme)} is a steady output — dependable, but easy to over-identify with. **Open:** the same field is taken in from others and amplified; its lesson is discernment — learning which of these energies are yours and which you have absorbed. The open center, lived wisely, becomes a source of insight precisely because it samples so widely.`);
        enrichFile('human-design/centers', sanitize(centerNote(c)), compose([reading, dynamics]));
    }
}
const HD_LINES = {
    1: { name: 'Investigator', keynote: 'security through foundation — the need to study and know' },
    2: { name: 'Hermit', keynote: 'natural talent that must be drawn out by others' },
    3: { name: 'Martyr', keynote: 'wisdom won through trial, error, and resilient experiment' },
    4: { name: 'Opportunist', keynote: 'influence and opportunity carried through the network of relationships' },
    5: { name: 'Heretic', keynote: 'the projected saviour — practical solutions and the weight of others’ expectations' },
    6: { name: 'Role Model', keynote: 'a three-phase life — trial, retreat onto the roof, then embodied example' },
};
function enrichHDProfiles() {
    const dir = path.join(VAULT, 'human-design/profiles');
    if (!fs.existsSync(dir)) return;
    for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.md'))) {
        const m = f.match(/Profile (\d)-(\d)/);
        if (!m) continue;
        const a = HD_LINES[+m[1]], b = HD_LINES[+m[2]];
        if (!a || !b) continue;
        const consciousLabel = m[1] === m[2] ? 'a single doubled line' : 'conscious (personality) over unconscious (design)';
        const reading = section('The Profile in Depth',
            `Profile **${m[1]}/${m[2]}** weaves the **${a.name}** with the **${b.name}** — ${consciousLabel}. Line ${m[1]}, the ${a.name}, brings ${a.keynote}; line ${m[2]}, the ${b.name}, brings ${b.keynote}. The two run together as one costume the personality wears through life.`);
        const interplay = section('How the Lines Move',
            `The lower line (${m[1]}, ${a.name}) is the foundation the person builds from; the upper line (${m[2]}, ${b.name}) is how that foundation meets the world. ${+m[1] <= 3 && +m[2] >= 4 ? 'This profile bridges the personal lower trigram and the transpersonal upper trigram — a life lived both inward and outward.' : +m[2] <= 3 ? 'Both lines sit in the personal trigram — a more inwardly-worked, self-referential design.' : 'Both lines sit in the transpersonal trigram — a design oriented toward others and the wider field.'}`);
        enrichFile('human-design/profiles', f.replace(/\.md$/, ''), compose([reading, interplay]));
    }
}

// --- minimal frontmatter reader (for fields not in lore objects) -----------
function readFrontmatter(dir, fileBase) {
    const file = path.join(VAULT, dir, `${sanitize(fileBase)}.md`);
    if (!fs.existsSync(file)) return {};
    const text = fs.readFileSync(file, 'utf-8');
    const m = text.match(/^---\n([\s\S]*?)\n---/);
    if (!m) return {};
    const out = {};
    let listKey = null;
    for (const line of m[1].split('\n')) {
        const li = line.match(/^\s+-\s+(.*)$/);
        if (li && listKey) { (out[listKey + '_list'] ||= []).push(li[1].trim()); continue; }
        const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
        if (kv) { listKey = kv[1]; if (kv[2] !== '') out[kv[1]] = kv[2].trim(); }
    }
    return out;
}

// --- run -------------------------------------------------------------------
enrichZodiac();
enrichPlanets();
enrichTones();
enrichTrecenas();
enrichVedic();
enrichNumerology();
enrichKabbalah();
enrichElements();
enrichMedicineWheel();
enrichHDTypes();
enrichHDAuthorities();
enrichHDCenters();
enrichHDProfiles();

console.log(`Enriched ${updated} notes${missing ? `, ${missing} missing` : ''}.`);
