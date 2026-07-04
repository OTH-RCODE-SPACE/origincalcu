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
 * mythSynthesis(coord, reading) → ordered blocks [{ theme, prose, sources }]
 *   The Confirmed Self — the top resonance, spoken as arrival, with the
 *                        authored lore of the agreed value.
 *   The Forge          — the top dissonance as tension-the-teacher; the
 *                        medicine quoted whole (it is authored prose).
 *   The Instrument     — the Sun's spine arc as vocation: gate, hexagram,
 *                        shadow → gift → siddhi, the Sabian image.
 *   The Tide           — how the person begins: birth moon phase + the
 *                        Cholq'ij tone.
 * Blocks whose sources are absent simply drop; an empty coordinate composes
 * an empty book. `sources` is the audit trail — every block names the lore
 * tables and findings its nouns came from.
 */

import { NAWAL_LORE, ELEMENT_POEM } from '../../api/interpret.js';
import { NUMEROLOGY_LORE } from '../../api/numerology-lore.js';

const MAX_BLOCKS = 4;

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
 * The composition: ordered, capped, every block auditable. One strong
 * paragraph per theme beats eight thin ones.
 */
export function mythSynthesis(coord, reading) {
    const top = reading?.top || {};
    return [
        confirmedSelf(top),
        theForge(top),
        theInstrument(coord),
        theTide(coord),
    ].filter(Boolean).slice(0, MAX_BLOCKS);
}
