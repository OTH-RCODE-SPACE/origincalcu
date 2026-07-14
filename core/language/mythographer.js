/**
 * THE MYTHOGRAPHER — the third voice (PEDAGOGY-WEAVERS-TONGUE.md, ruling IV.8).
 *
 * Lenses claim. The tongue relates. The Mythographer composes: it takes the
 * detected findings and the coordinate's own lore fields and arranges them
 * into meaning — a few strong paragraphs, not a catalogue. Its jurisdiction
 * is register and connective grammar ONLY: every archetype, gift, shadow,
 * number and image in its prose is quoted or drawn verbatim from an authored
 * lore field. It never invents; it arranges. Deterministic, offline, no LLM.
 *
 * mythSynthesis(coord, reading) → ordered blocks
 *   [{ theme, prose, sources, proof }]
 *   The Confirmed Self — the top resonance, spoken as arrival, with the
 *                        authored lore of the agreed value.
 *   The Forge          — the top dissonance as tension-the-teacher; the
 *                        medicine quoted whole (it is authored prose).
 *   The Instrument     — the Sun's spine arc as vocation: gate, hexagram,
 *                        shadow → gift → siddhi, the Sabian image.
 *   The Omens          — the counted and drawn signs: birth card, rune,
 *                        few, figure, hymn, sephirah — each naming the
 *                        lineage it was counted by.
 *   The Tide           — how the person begins: birth moon phase + the
 *                        Cholq'ij tone.
 * Blocks whose sources are absent simply drop; an empty coordinate composes
 * an empty book. `sources` is the audit trail — every block names the lore
 * tables and findings its nouns came from. `proof` indexes into
 * reading.findings: the detected findings the block rests on, so the UI can
 * stage the story as message and the connections as its proof (Clear Pool
 * law 1) without re-deriving the link.
 */

import { NAWAL_LORE, ELEMENT_POEM } from '../../api/interpret.js';
import { NUMEROLOGY_LORE } from '../../api/numerology-lore.js';
import { ATTESTED_QUESTIONS } from './attested.js';

// The inquiry loop (PLAN-THE-CLEAR-POOL W3): a reading ends in a question, not
// a verdict. Attest inquiries reuse the existing attested question for the
// block's own axis — answering flows through /api/attested unchanged.
const ATTEST_BY_AXIS = Object.fromEntries(ATTESTED_QUESTIONS.map(q => [q.axis, q]));

const MAX_BLOCKS = 5;

// Lore meaning fields can run several sentences; a woven clause wants only
// the first breath of one (same convention as core/person-name.js).
const firstBreath = (s) => String(s || '').trim().split(/\.\s+/)[0].replace(/\.$/, '');
const sentence = (s) => {
    const t = String(s || '').trim();
    return t ? (/[.!?…]$/.test(t) ? t : t + '.') : '';
};
const joinAnd = (xs) => xs.length <= 1 ? (xs[0] || '')
    : xs.length === 2 ? `${xs[0]} and ${xs[1]}`
    : `${xs.slice(0, -1).join(', ')}, and ${xs[xs.length - 1]}`;

// How a lens source is spoken of in prose — proper names, not slugs.
const SOURCE_NAMES = {
    astrology: 'the Western sky', cholqij: "the Cholq'ij", 'human-design': 'the bodygraph',
    spine: 'the spine', vedic: 'the Vedic moon', chinese: 'the Chinese year',
    'gene-keys': 'the Gene Keys', 'moon-phase': 'the lunation', numerology: 'the numbers',
    season: 'the season', 'mayan-direction': 'the directions', 'hd-center': 'the centers',
    'tzolkin-number': 'the tones', enneagram: 'the Enneagram', tarot: 'the Tarot',
    runes: 'the runes', ogham: 'the ogham', geomancy: 'the geomantic figures',
    nakshatra: 'the nakshatras', kabbalah: 'the Tree', lenormand: 'the Lenormand',
    orphic: 'the Orphic hymns', weaver: 'your own testimony', pair: 'the bond',
};
const speakSources = (sources) => joinAnd((sources || []).map(s => SOURCE_NAMES[s] || `the ${s}`));

// The authored lore of an agreed axis value — where the Mythographer finds
// prose for what the systems converged on. Returns { prose, ref } or null.
function valueLore(axis, value) {
    if (axis === 'element') {
        const key = String(value).toLowerCase();
        const poem = ELEMENT_POEM[key];
        return poem ? { prose: poem, ref: `ELEMENT_POEM.${key}` } : null;
    }
    if (axis === 'tone') {
        const t = NUMEROLOGY_LORE.tones?.[String(value)];
        return t?.meaning ? { prose: `${t.essence ? `The ${t.essence} tone — ` : ''}${sentence(t.meaning)}`, ref: `NUMEROLOGY_LORE.tones.${value}` } : null;
    }
    if (axis === 'archetype') {
        const n = NAWAL_LORE[String(value)];
        return n?.meaning ? { prose: sentence(n.meaning), ref: `NAWAL_LORE.${value}` } : null;
    }
    return null;
}

// ── The Confirmed Self — the top resonance, spoken as arrival ──
function confirmedSelf(top) {
    const f = top?.resonance;
    if (!f || !f.value) return null;
    const srcs = f.sources || [];
    const voices = speakSources(srcs);
    const cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
    const lore = valueLore(f.axis, f.value);
    // One tradition can still resonate with itself when its measurements are
    // independent (disjoint provenance) — but it is spoken in the singular.
    const arrival = srcs.length >= 2
        ? `${cap(voices)} arrive at the same word by different roads: ${f.value}. This is not one oracle repeating itself — it is the strongest chord in the chart, and it was detected, not asserted.`
        : `${cap(voices) || 'The chart'} arrives at the same word twice, by separate measurements: ${f.value}. The agreement is between independent readings — detected, not asserted.`;
    const prose = [
        `Where independent voices agree, believe them. ${arrival}`,
        lore ? sentence(lore.prose) : '',
    ].filter(Boolean).join(' ');
    return {
        theme: 'The Confirmed Self',
        prose,
        sources: [`finding.resonance.${f.axis}.${f.value}`, ...(f.sources || []), ...(lore ? [lore.ref] : [])],
    };
}

// ── The Forge — the top dissonance as tension-the-teacher ──
function theForge(top) {
    const f = top?.dissonance;
    if (!f || !Array.isArray(f.poles) || f.poles.length < 2) return null;
    const [a, b] = f.poles;
    const prose = [
        `Every true chart carries a forge — a place where two of its voices refuse to merge, and the refusal is the point.`,
        `Here it is ${a} against ${b}: neither pole is a flaw in the other, and the chart does not ask you to choose.`,
        f.medicine ? sentence(f.medicine) : '',
        `Tension held this way is not a crack in the design. It is where the design is worked.`,
    ].filter(Boolean).join(' ');
    return {
        theme: 'The Forge',
        prose,
        sources: [`finding.dissonance.${f.axis}.${a}|${b}`, ...(f.medicine ? [`axes.${f.axis}.tension`] : [])],
    };
}

// ── The Instrument — the Sun's spine arc as vocation ──
function theInstrument(coord) {
    const sun = coord?.bodies?.sun;
    const s = sun?.spine;
    if (!s?.gate) return null;
    const gk = s.geneKey || {};
    const refs = [`spine.sun.gate.${s.gate}`];
    const parts = [
        `The Sun — the note the whole life is tuned to — sounds through Gate ${s.gate}${s.name ? `, ${s.name}` : ''}${s.hexagram?.name ? `, the hexagram called ${s.hexagram.name}` : ''}.`,
    ];
    if (gk.meaning) { parts.push(sentence(firstBreath(gk.meaning))); refs.push(`geneKey.${s.gate}.meaning`); }
    if (gk.shadow && gk.gift && gk.siddhi) {
        parts.push(`Its arc runs from ${gk.shadow} through ${gk.gift} toward ${gk.siddhi} — the shadow is where the instrument sticks, the gift is how it plays, the siddhi is what it was carved for.`);
        refs.push(`geneKey.${s.gate}.arc`);
    }
    if (sun.sabian?.symbol) {
        parts.push(`The old wheel marks the exact degree with an image: ${sentence(sun.sabian.symbol)}`);
        refs.push('sabian.sun');
    }
    return { theme: 'The Instrument', prose: parts.join(' '), sources: refs };
}

// ── The Omens — the counted and drawn signs, one paragraph ──
// Only blocks the coordinate actually carries speak; each clause quotes the
// sign's own table and the paragraph closes by naming how the signs were
// counted. Chosen signs (no derivedBy) are honoured as chosen.
function theOmens(coord) {
    const clauses = [];
    const refs = [];
    let anyDerived = false;
    const add = (block, clause, ref) => {
        if (!block) return;
        clauses.push(clause);
        refs.push(ref);
        if (block.derivedBy) anyDerived = true;
    };
    const t = coord?.tarot;
    if (t?.name) add(t, `the birth card is ${t.name}${t.keyword ? ` — ${t.keyword.toLowerCase()}` : ''}`, `tarot.${t.n}`);
    const r = coord?.runes;
    if (r?.name) add(r, `the half-month rune is ${r.glyph ? `${r.glyph} ` : ''}${r.name}${r.meaning ? ` — ${r.meaning.toLowerCase()}` : ''}`, `runes.${r.idx}`);
    const o = coord?.ogham;
    if (o?.name) add(o, `the tree month is ${o.name}${o.tree ? `, the ${o.tree}` : ''}${o.meaning ? ` — ${o.meaning.toLowerCase()}` : ''}`, `ogham.${o.idx}`);
    const g = coord?.geomancy;
    if (g?.name) add(g, `the earth speaks ${g.name}${g.meaning ? ` — ${g.meaning.toLowerCase()}` : ''}`, `geomancy.${g.idx}`);
    const h = coord?.orphic;
    if (h?.name) add(h, `the hymn is sung to ${h.name}${h.epithet ? `, ${h.epithet.toLowerCase()}` : ''}`, `orphic.${h.idx}`);
    const s = coord?.kabbalah?.sephirah;
    if (s?.name) add(s, `on the Tree the life path rests in ${s.name}${s.meaning ? ` — ${s.meaning.toLowerCase()}` : ''}`, `kabbalah.sephirah.${s.number}`);
    if (!clauses.length) return null;
    const prose = [
        `Around the chart stand the omens — signs counted from the same birth, each by its own old arithmetic.`,
        clauses.map(c => `${c[0].toUpperCase()}${c.slice(1)}.`).join(' '),
        anyDerived
            ? `None of these were drawn from a deck at random; each was counted from the day itself, by the lineage its tradition has always used.`
            : `These signs were chosen by the keeper's own hand, and stand as testimony.`,
    ].join(' ');
    return { theme: 'The Omens', prose, sources: refs };
}

// ── The Tide — how the person begins: moon phase + Cholq'ij tone ──
function theTide(coord) {
    const moon = coord?.moonPhase;
    const tone = coord?.tzolkin?.tone;
    const toneLore = NUMEROLOGY_LORE.tones?.[String(tone)];
    if (!moon?.name && !toneLore) return null;
    const parts = [];
    const refs = [];
    if (moon?.name) {
        parts.push(`You arrived under a ${moon.name}${moon.archetype ? ` — ${moon.archetype}` : ''}.`);
        if (moon.essence) parts.push(sentence(moon.essence));
        if (moon.meaning) parts.push(sentence(firstBreath(moon.meaning)));
        refs.push(`moonPhase.${moon.key || moon.name}`);
    }
    if (toneLore?.meaning) {
        parts.push(`The Cholq'ij counts the day as tone ${tone}${toneLore.essence ? `, the ${toneLore.essence} tone` : ''}: ${sentence(firstBreath(toneLore.meaning)).toLowerCase()}`);
        refs.push(`NUMEROLOGY_LORE.tones.${tone}`);
    }
    parts.push(`This is the shape your beginnings take — not what you do, but how you enter.`);
    return { theme: 'The Tide', prose: parts.join(' '), sources: refs };
}

/**
 * The proof: indexes into reading.findings for the detected findings a block
 * rests on — the story is the message, these are its evidence (never
 * re-derived downstream). Matching is by identity where the block came from
 * a top finding, and by source-involvement for the coordinate-born blocks.
 */
function proofFor(theme, reading, coord) {
    const findings = reading?.findings || [];
    const idxWhere = (pred) => findings.reduce((acc, f, i) => (pred(f) ? [...acc, i] : acc), []);
    switch (theme) {
        case 'The Confirmed Self':
            return idxWhere(f => f === reading?.top?.resonance);
        case 'The Forge':
            return idxWhere(f => f === reading?.top?.dissonance);
        case 'The Instrument':
            return idxWhere(f => (f.kind === 'identity' && f.body === 'sun')
                || (f.kind === 'polyphony' && f.archetype === coord?.bodies?.sun?.spine?.gate));
        case 'The Omens': {
            const omenSources = ['tarot', 'runes', 'ogham', 'geomancy', 'orphic', 'kabbalah'];
            return idxWhere(f => (f.sources || []).some(s => omenSources.includes(s)));
        }
        case 'The Tide':
            return idxWhere(f => (f.sources || []).includes('moon-phase') || (f.kind === 'identity' && f.body === 'moon'));
        default:
            return [];
    }
}

/**
 * Attach the mythology layer's mirrors (canon IV.9) to the blocks. A mirror
 * is offered — never composed — so the Mythographer only *places* it: a block
 * receives the best mirror whose reflected finding it already rests on
 * (findingIndex ∈ proof). The passage is carried verbatim; the myth's `tone`
 * words ride along as register for the M3 book pass — never as content, never
 * as a load-bearing noun in this deterministic prose.
 */
function attachMirrors(blocks, mirrors) {
    if (!mirrors || !mirrors.length) return;
    const taken = new Set();
    for (const b of blocks) {
        const proof = b.proof || [];
        const mirror = mirrors.find(m => !taken.has(m.myth) && proof.includes(m.findingIndex));
        if (!mirror) continue;
        taken.add(mirror.myth);
        b.mirror = {
            myth: mirror.myth, tradition: mirror.tradition, cycle: mirror.cycle,
            passage: mirror.passage, why: mirror.why, note: mirror.note,
        };
        b.tone = mirror.tone || undefined;
    }
}

/**
 * The block's closing inquiry — the reading asks back. An attest inquiry
 * offers the existing attested question for the finding's own axis (so the
 * answer meets the chart through the unchanged selfReading path); a
 * contemplate inquiry is an open question carried to the journal, composed
 * from the block's own lore field.
 */
function inquiryFor(theme, top, coord) {
    if (theme === 'The Confirmed Self' || theme === 'The Forge') {
        const axis = (theme === 'The Forge' ? top?.dissonance : top?.resonance)?.axis;
        const q = ATTEST_BY_AXIS[axis];
        return q ? { kind: 'attest', axis, key: q.key, question: q.question, options: q.options } : null;
    }
    if (theme === 'The Tide') {
        const q = ATTEST_BY_AXIS['rhythm'];
        return q ? { kind: 'attest', axis: 'rhythm', key: q.key, question: q.question, options: q.options } : null;
    }
    if (theme === 'The Instrument') {
        const gift = coord?.bodies?.sun?.spine?.geneKey?.gift;
        return { kind: 'contemplate', question: gift ? `Where did ${gift} show up this week — and where did its shadow?` : 'Where did this gift show up this week?' };
    }
    if (theme === 'The Omens') {
        return { kind: 'contemplate', question: 'Which of these signs do you recognise in yourself — and which feels foreign?' };
    }
    return null;
}

/**
 * The composition: ordered, capped, every block auditable. One strong
 * paragraph per theme beats eight thin ones. Pass `{ mirrors }` (from
 * mythicMirrors) to hang the old stories beside the findings they reflect.
 */
export function mythSynthesis(coord, reading, { mirrors = [] } = {}) {
    const top = reading?.top || {};
    const blocks = [
        confirmedSelf(top),
        theForge(top),
        theInstrument(coord),
        theOmens(coord),
        theTide(coord),
    ].filter(Boolean).slice(0, MAX_BLOCKS);
    for (const b of blocks) {
        b.proof = proofFor(b.theme, reading, coord);
        b.inquiry = inquiryFor(b.theme, top, coord);
    }
    attachMirrors(blocks, mirrors);
    return blocks;
}
