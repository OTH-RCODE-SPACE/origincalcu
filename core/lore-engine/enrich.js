/**
 * Lore Engine — enrichment layer.
 * For each archetype in the vault, gather what the corpus and the
 * structured harvests know about it, and weave a Commentary note into
 * ORIGIN-LORE/commentary/. Authored notes are never touched: commentary
 * is a sidecar that wikilinks to its archetype, so Obsidian backlinks
 * surface it. Every quotation carries source and license.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot } from '../vault.js';
import { SPINE } from '../spine.js';
import { kinToTzolkin } from '../../systems/mayan-cross/logic.js';
import { ZODIAC_SIGNS } from 'natalengine/astrology';
import { CENTERS, CHANNELS } from 'natalengine/humandesign';
import { HD_STORIES } from '../../api/interpret.js';
import { NAKSHATRA_LORE } from '../../api/vedic-lore.js';
import { TRECENA_LORE } from '../../api/trecena-lore.js';
import { PLANET_LORE } from '../../api/planet-lore.js';
import { loadCorpus } from './corpus.js';
import { buildIndex, search } from './search.js';
import { hexagramSections } from './harvesters.js';

const commentaryDir = () => path.join(writeRoot(), 'commentary');
const sanitize = (s) => String(s).replace(/[\\/:*?"<>|]/g, '');

/** Read an archetype's woven commentary markdown, if any. */
export function readCommentary(about) {
    const file = path.join(commentaryDir(), `${sanitize(String(about))} — Commentary.md`);
    return fs.existsSync(file) ? fs.readFileSync(file, 'utf-8') : null;
}

/** Set of archetype names that have woven commentary (for has-commentary flags). */
export function commentarySet() {
    if (!fs.existsSync(commentaryDir())) return new Set();
    return new Set(fs.readdirSync(commentaryDir())
        .filter(f => f.endsWith(' — Commentary.md'))
        .map(f => f.replace(/ — Commentary\.md$/, '')));
}

// K'iche' nawal -> Yucatec day-sign equivalent, for searching wider sources.
export const YUCATEC = {
    "Imox": "Imix", "Iq'": "Ik'", "Aq'ab'al": "Ak'b'al", "K'at": "K'an",
    "Kan": "Chikchan", "Kame": "Kimi", "Kej": "Manik'", "Q'anil": "Lamat",
    "Toj": "Muluk", "Tz'i'": "Ok", "B'atz'": "Chuwen", "E": "Eb'",
    "Aj": "B'en", "Ix": "Ix", "Tz'ikin": "Men", "Ajmaq": "Kib'",
    "No'j": "Kab'an", "Tijax": "Etz'nab'", "Kawoq": "Kawak", "Ajpu": "Ajaw",
};

const cite = (chunk) => {
    const license = chunk.license ? ` · ${chunk.license}` : '';
    const url = chunk.url ? ` · ${chunk.url}` : '';
    return `— *${chunk.source}*, ${chunk.locator || 'excerpt'}${license}${url}`;
};

const quote = (text, max = 900) => {
    let t = String(text).trim();
    if (t.length > max) t = t.slice(0, max).replace(/\s+\S*$/, '') + ' …';
    return t.split('\n').map(l => `> ${l}`).join('\n');
};

// Table-of-contents and index pages score high on BM25 (dense with terms
// and page numbers) but are useless as prose. Skip chunks that read like
// them: many bare page numbers, dot leaders, or a high digit ratio.
function looksLikeIndex(text) {
    const bareNumbers = (text.match(/\b\d{1,4}\b/g) || []).length;
    const dotLeaders = /\.{3,}/.test(text) || /\s\.\s\.\s\./.test(text);
    const digitRatio = (text.replace(/[^0-9]/g, '').length) / Math.max(text.length, 1);
    return bareNumbers >= 8 || dotLeaders || digitRatio > 0.04;
}

function corpusSection(index, query, k = 3) {
    if (!index.N) return null;
    const hits = search(index, query, k * 4)
        .filter(({ chunk }) => !looksLikeIndex(chunk.text))
        .slice(0, k);
    if (!hits.length) return null;
    return hits.map(({ chunk }) => `${quote(chunk.text)}\n>\n> ${cite(chunk)}`).join('\n\n');
}

function writeCommentary({ about, room, sections, force }) {
    const clean = sections.filter(s => s && s.body);
    if (!clean.length) return null;
    fs.mkdirSync(commentaryDir(), { recursive: true });
    const file = path.join(commentaryDir(), `${sanitize(about)} — Commentary.md`);
    if (!force && fs.existsSync(file)) return 'exists';
    const note = `---
type: commentary
about: "[[${about}]]"
room: ${room}
gathered: ${new Date().toISOString().slice(0, 10)}
---
# Commentary — [[${about}]]

_Gathered by the lore engine. Quotations belong to their sources; the codex voice lives in the archetype note itself._

${clean.map(s => `## ${s.heading}\n\n${s.body}`).join('\n\n')}
`;
    fs.writeFileSync(file, note);
    return 'written';
}

export function enrichSpine({ force = false } = {}) {
    // The hexagram-list page feeds the structured section below; keep it
    // out of the free-search corpus so passages aren't quoted twice.
    const corpus = loadCorpus().filter(c => !/List of hexagrams/i.test(c.source));
    const index = buildIndex(corpus);
    const hexes = hexagramSections();
    const report = { written: 0, exists: 0, empty: 0 };
    for (let n = 1; n <= 64; n++) {
        const e = SPINE[n];
        const about = `${n} ${sanitize(e.hexagram.name)}`;
        const sections = [];
        if (hexes[n]) {
            sections.push({
                heading: 'Wikipedia — List of hexagrams of the I Ching',
                body: `${quote(hexes[n])}\n>\n> — *Wikipedia: List of hexagrams of the I Ching* · CC BY-SA 4.0 · https://en.wikipedia.org/wiki/List_of_hexagrams_of_the_I_Ching`,
            });
        }
        const q = `hexagram ${n} ${e.hexagram.name} ${e.gate.name} ${e.geneKey.gift || ''}`;
        sections.push({ heading: 'From the corpus', body: corpusSection(index, q) });
        const r = writeCommentary({ about, room: 'spine', sections, force });
        report[r === 'written' ? 'written' : r === 'exists' ? 'exists' : 'empty']++;
    }
    return report;
}

export function enrichNawals({ force = false } = {}) {
    const corpus = loadCorpus();
    const index = buildIndex(corpus);
    const report = { written: 0, exists: 0, empty: 0 };
    for (let k = 1; k <= 20; k++) {
        const t = kinToTzolkin(k);
        const q = `${t.nawal} ${YUCATEC[t.nawal]} ${t.english} Maya day sign symbol glyph hieroglyph tzolkin nawal`;
        const sections = [{ heading: 'From the corpus', body: corpusSection(index, q) }];
        const r = writeCommentary({ about: t.nawal, room: 'nawals', sections, force });
        report[r === 'written' ? 'written' : r === 'exists' ? 'exists' : 'empty']++;
    }
    return report;
}

export function enrichZodiac({ force = false } = {}) {
    const corpus = loadCorpus();
    const index = buildIndex(corpus);
    const report = { written: 0, exists: 0, empty: 0 };
    for (const sign of ZODIAC_SIGNS) {
        const q = `${sign.name} zodiac astrology ${sign.element} ${sign.modality} ${sign.ruler}`;
        const sections = [{ heading: 'From the corpus', body: corpusSection(index, q) }];
        const r = writeCommentary({ about: sign.name, room: 'zodiac', sections, force });
        report[r === 'written' ? 'written' : r === 'exists' ? 'exists' : 'empty']++;
    }
    return report;
}

const centerNote = (key) => {
    const name = (CENTERS[key]?.name || String(key)).replace(/\//g, '-');
    return name.endsWith('Center') ? name : `${name} Center`;
};

export function enrichHumanDesign({ force = false } = {}) {
    const corpus = loadCorpus();
    const index = buildIndex(corpus);
    const report = { written: 0, exists: 0, empty: 0 };
    const tally = (r) => report[r === 'written' ? 'written' : r === 'exists' ? 'exists' : 'empty']++;

    for (const name of Object.keys(HD_STORIES.type)) {
        const q = `${name} aura type strategy signature not-self human design Ra Uru Hu`;
        tally(writeCommentary({ about: name, room: 'human-design', sections: [{ heading: 'From the corpus', body: corpusSection(index, q) }], force }));
    }
    for (const name of Object.keys(HD_STORIES.authority)) {
        const q = `${name} inner authority human design decision making ${name.replace(' Authority', '')}`;
        tally(writeCommentary({ about: name, room: 'human-design', sections: [{ heading: 'From the corpus', body: corpusSection(index, q) }], force }));
    }
    for (const key of Object.keys(CENTERS)) {
        const c = CENTERS[key];
        const about = centerNote(key);
        const q = `${c.name} center human design defined undefined ${c.theme} ${c.biological}`;
        tally(writeCommentary({ about, room: 'human-design', sections: [{ heading: 'From the corpus', body: corpusSection(index, q) }], force }));
    }
    for (const ch of CHANNELS) {
        const about = `Channel ${ch.gates.join('-')} ${sanitize(ch.name)}`;
        const q = `channel ${ch.gates.join(' ')} ${ch.name} ${ch.theme} human design circuit gates`;
        tally(writeCommentary({ about, room: 'human-design', sections: [{ heading: 'From the corpus', body: corpusSection(index, q) }], force }));
    }
    return report;
}

/**
 * Seed the 27 nakshatra archetype notes into ORIGIN-LORE/vedic/ from the
 * structured lore, if missing. Authored notes are never overwritten — this
 * only creates what isn't there, matching the spine/nawal vault generators.
 */
function seedNakshatras() {
    const dir = path.join(writeRoot(), 'vedic');
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, l] of Object.entries(NAKSHATRA_LORE)) {
        const file = path.join(dir, `${sanitize(name)}.md`);
        if (fs.existsSync(file)) continue;
        fs.writeFileSync(file, `---
type: nakshatra
nakshatra: ${name}
deity: ${l.deity || ''}
symbol: ${l.symbol || ''}
lord: ${l.lord || ''}
shadow: ${l.shadow || ''}
gift: ${l.gift || ''}
---
# ${name}

> ${l.meaning || ''}

The ${name} nakshatra — ruled by ${l.lord || 'its graha'}, presided over by ${l.deity || 'its deity'}, marked by the ${l.symbol || 'symbol'}.
`);
    }
}

export function enrichVedic({ force = false } = {}) {
    seedNakshatras();
    const corpus = loadCorpus();
    const index = buildIndex(corpus);
    const report = { written: 0, exists: 0, empty: 0 };
    for (const [name, l] of Object.entries(NAKSHATRA_LORE)) {
        const q = `${name} nakshatra ${l.deity || ''} ${l.lord || ''} ${l.symbol || ''} Vedic astrology Jyotish lunar mansion`;
        const sections = [{ heading: 'From the corpus', body: corpusSection(index, q) }];
        const r = writeCommentary({ about: name, room: 'vedic', sections, force });
        report[r === 'written' ? 'written' : r === 'exists' ? 'exists' : 'empty']++;
    }
    return report;
}

/**
 * Seed the 20 trecena archetype notes into ORIGIN-LORE/trecenas/. Keyed by the
 * leading nawal but named "Trecena of X" so they don't collide with the nawal
 * room. Authored notes are never overwritten.
 */
function seedTrecenas() {
    const dir = path.join(writeRoot(), 'trecenas');
    fs.mkdirSync(dir, { recursive: true });
    for (const [nawal, l] of Object.entries(TRECENA_LORE)) {
        const about = `Trecena of ${nawal}`;
        const file = path.join(dir, `${sanitize(about)}.md`);
        if (fs.existsSync(file)) continue;
        fs.writeFileSync(file, `---
type: trecena
trecena: ${nawal}
english: ${l.english || ''}
theme: ${l.theme || ''}
gift: ${l.gift || ''}
shadow: ${l.shadow || ''}
---
# Trecena of [[${sanitize(nawal)}]] — ${l.theme || ''}

> ${l.reading || ''}

The thirteen-day wave led by [[${sanitize(nawal)}]] (${l.english}). Gift: ${l.gift}. Shadow: ${l.shadow}.
`);
    }
}

export function enrichTrecenas({ force = false } = {}) {
    seedTrecenas();
    const corpus = loadCorpus();
    const index = buildIndex(corpus);
    const report = { written: 0, exists: 0, empty: 0 };
    for (const [nawal, l] of Object.entries(TRECENA_LORE)) {
        const q = `${nawal} ${l.english} trecena thirteen day Maya Tzolkin ${l.theme} ${l.gift}`;
        const sections = [{ heading: 'From the corpus', body: corpusSection(index, q) }];
        const r = writeCommentary({ about: `Trecena of ${nawal}`, room: 'trecenas', sections, force });
        report[r === 'written' ? 'written' : r === 'exists' ? 'exists' : 'empty']++;
    }
    return report;
}

/**
 * Seed the 10 planet archetype notes into ORIGIN-LORE/planets/ from the
 * structured lore, named "Planet X" to avoid colliding with any sign or other
 * room. Authored notes are never overwritten.
 */
function seedPlanets() {
    const dir = path.join(writeRoot(), 'planets');
    fs.mkdirSync(dir, { recursive: true });
    for (const [name, l] of Object.entries(PLANET_LORE)) {
        const about = `Planet ${name}`;
        const file = path.join(dir, `${sanitize(about)}.md`);
        if (fs.existsSync(file)) continue;
        fs.writeFileSync(file, `---
type: planet
planet: ${name}
glyph: ${l.glyph || ''}
archetype: ${l.archetype || ''}
rules: ${(l.rules || []).join(', ')}
gift: ${l.gift || ''}
shadow: ${l.shadow || ''}
---
# ${l.glyph || ''} Planet ${name} — ${l.archetype || ''}

> ${l.meaning || ''}

${name} (${l.title}) rules ${(l.rules || []).join(' & ')}, exalted in ${l.exaltation}. Gift: ${l.gift}. Shadow: ${l.shadow}. ${l.myth || ''}
`);
    }
}

export function enrichPlanets({ force = false } = {}) {
    seedPlanets();
    const corpus = loadCorpus();
    const index = buildIndex(corpus);
    const report = { written: 0, exists: 0, empty: 0 };
    for (const [name, l] of Object.entries(PLANET_LORE)) {
        const q = `${name} planet astrology ${l.archetype} ${(l.rules || []).join(' ')} ${(l.keywords || []).join(' ')} transit natal`;
        const sections = [{ heading: 'From the corpus', body: corpusSection(index, q) }];
        const r = writeCommentary({ about: `Planet ${name}`, room: 'planets', sections, force });
        report[r === 'written' ? 'written' : r === 'exists' ? 'exists' : 'empty']++;
    }
    return report;
}

export function enrichAll(opts) {
    return {
        spine: enrichSpine(opts),
        nawals: enrichNawals(opts),
        zodiac: enrichZodiac(opts),
        humanDesign: enrichHumanDesign(opts),
        vedic: enrichVedic(opts),
        trecenas: enrichTrecenas(opts),
        planets: enrichPlanets(opts),
    };
}
