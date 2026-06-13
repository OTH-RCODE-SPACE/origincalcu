/**
 * Ashtakuta Milan — the eight-fold Vedic compatibility, computed from two
 * Moon nakshatras and rashis. The 36-point system used across traditional
 * matchmaking. Variants differ by school (especially the Nadi and Bhakoot
 * doshas); we compute the common North-Indian Ashtakuta and name the
 * doshas rather than hide them — polyphony, not false canon.
 *
 *   Varna 1 · Vashya 2 · Tara 3 · Yoni 4 · Graha Maitri 5 · Gana 6 ·
 *   Bhakoot 7 · Nadi 8   →   36 points
 *
 * Nakshatra and rashi indices are 0-based, as the Vedic engine emits them.
 */

import { NAKSHATRAS, RASHIS } from './logic.js';

const nakIndex = (name) => NAKSHATRAS.indexOf(name);
const rashiIndex = (name) => RASHIS.indexOf(name);

// — Varna (1): the spiritual/ego order of the rashis (by element) —
// Brahmin(water) > Kshatriya(fire) > Vaishya(earth) > Shudra(air).
const RASHI_VARNA = [1, 2, 0, 3, 1, 2, 0, 3, 1, 2, 0, 3]; // Mesha..Meena → varna level
const VARNA_NAME = ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra'];

// — Vashya (2): mutual control groups —
// 0 quadruped, 1 human, 2 water, 3 wild-beast, 4 insect.
const RASHI_VASHYA = [3, 0, 1, 2, 3, 1, 1, 2, 1, 2, 1, 2]; // Mesha..Meena (Makara split simplified)

// — Yoni (4): 14 animal yonis per nakshatra (sexual/instinctual fit) —
const NAK_YONI = {
    Ashwini: 'Horse', Shatabhisha: 'Horse',
    Bharani: 'Elephant', Revati: 'Elephant',
    Krittika: 'Sheep', Pushya: 'Sheep',
    Rohini: 'Serpent', Mrigashira: 'Serpent',
    Ardra: 'Dog', Mula: 'Dog',
    Punarvasu: 'Cat', Ashlesha: 'Cat',
    Magha: 'Rat', 'Purva Phalguni': 'Rat',
    'Uttara Phalguni': 'Cow', 'Uttara Bhadrapada': 'Cow',
    Hasta: 'Buffalo', Swati: 'Buffalo',
    Chitra: 'Tiger', Vishakha: 'Tiger',
    Anuradha: 'Deer', Jyeshtha: 'Deer',
    'Purva Ashadha': 'Monkey', Shravana: 'Monkey',
    'Purva Bhadrapada': 'Lion', Dhanishta: 'Lion',
    'Uttara Ashadha': 'Mongoose',
};
// Sexual polarity (male/female) and natural enmities drive the score.
const YONI_ENEMY = { Cat: 'Rat', Rat: 'Cat', Serpent: 'Mongoose', Mongoose: 'Serpent', Lion: 'Elephant', Elephant: 'Lion', Horse: 'Buffalo', Buffalo: 'Horse', Dog: 'Deer', Deer: 'Dog', Monkey: 'Sheep', Sheep: 'Monkey', Cow: 'Tiger', Tiger: 'Cow' };

// — Gana (6): temperament — Deva (divine), Manushya (human), Rakshasa (demonic) —
const NAK_GANA = {
    Ashwini: 'Deva', Mrigashira: 'Deva', Punarvasu: 'Deva', Pushya: 'Deva', Hasta: 'Deva', Swati: 'Deva', Anuradha: 'Deva', Shravana: 'Deva', Revati: 'Deva',
    Bharani: 'Manushya', Rohini: 'Manushya', Ardra: 'Manushya', 'Purva Phalguni': 'Manushya', 'Uttara Phalguni': 'Manushya', 'Purva Ashadha': 'Manushya', 'Uttara Ashadha': 'Manushya', 'Purva Bhadrapada': 'Manushya', 'Uttara Bhadrapada': 'Manushya',
    Krittika: 'Rakshasa', Ashlesha: 'Rakshasa', Magha: 'Rakshasa', Chitra: 'Rakshasa', Vishakha: 'Rakshasa', Jyeshtha: 'Rakshasa', Mula: 'Rakshasa', Dhanishta: 'Rakshasa', Shatabhisha: 'Rakshasa',
};

// — Nadi (8): the three pulses (Vata/Pitta/Kapha) — same nadi = dosha —
const NAK_NADI = {
    Ashwini: 0, Ardra: 0, Punarvasu: 0, 'Uttara Phalguni': 0, Hasta: 0, Jyeshtha: 0, Mula: 0, Shatabhisha: 0, 'Purva Bhadrapada': 0,
    Bharani: 1, Mrigashira: 1, Pushya: 1, 'Purva Phalguni': 1, Chitra: 1, Anuradha: 1, 'Purva Ashadha': 1, Dhanishta: 1, 'Uttara Bhadrapada': 1,
    Krittika: 2, Rohini: 2, Ashlesha: 2, Magha: 2, Swati: 2, Vishakha: 2, 'Uttara Ashadha': 2, Shravana: 2, Revati: 2,
};

// — Graha Maitri (5): friendship of the rashi lords —
const RASHI_LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const FRIENDS = {
    Sun: ['Moon', 'Mars', 'Jupiter'], Moon: ['Sun', 'Mercury'], Mars: ['Sun', 'Moon', 'Jupiter'],
    Mercury: ['Sun', 'Venus'], Jupiter: ['Sun', 'Moon', 'Mars'], Venus: ['Mercury', 'Saturn'], Saturn: ['Mercury', 'Venus'],
};
const ENEMIES = {
    Sun: ['Venus', 'Saturn'], Moon: [], Mars: ['Mercury'], Mercury: ['Moon'],
    Jupiter: ['Mercury', 'Venus'], Venus: ['Sun', 'Moon'], Saturn: ['Sun', 'Moon', 'Mars'],
};

function relation(a, b) {
    if (a === b) return 'same';
    if (FRIENDS[a]?.includes(b)) return 'friend';
    if (ENEMIES[a]?.includes(b)) return 'enemy';
    return 'neutral';
}

function varnaKuta(rA, rB) {
    const va = RASHI_VARNA[rA], vb = RASHI_VARNA[rB];
    // Groom's varna ≥ bride's gives the point; treat a (self) as groom here.
    return { points: va >= vb ? 1 : 0, max: 1, a: VARNA_NAME[va], b: VARNA_NAME[vb] };
}
function vashyaKuta(rA, rB) {
    const same = RASHI_VASHYA[rA] === RASHI_VASHYA[rB];
    return { points: same ? 2 : (Math.abs(RASHI_VASHYA[rA] - RASHI_VASHYA[rB]) === 1 ? 1 : 0.5), max: 2 };
}
function taraKuta(nA, nB) {
    const fwd = ((nB - nA + 27) % 27 + 1) % 9;
    const bwd = ((nA - nB + 27) % 27 + 1) % 9;
    const good = (n) => ![3, 5, 0].includes(n); // 3rd, 5th, 7th(→0 of 9 cycle) counts are inauspicious
    const pts = (good(fwd) ? 1.5 : 0) + (good(bwd) ? 1.5 : 0);
    return { points: pts, max: 3 };
}
function yoniKuta(nA, nB) {
    const ya = NAK_YONI[nA], yb = NAK_YONI[nB];
    if (ya === yb) return { points: 4, max: 4, a: ya, b: yb, note: 'same yoni' };
    if (YONI_ENEMY[ya] === yb) return { points: 0, max: 4, a: ya, b: yb, note: 'enemy yonis' };
    return { points: 3, max: 4, a: ya, b: yb, note: 'friendly/neutral' };
}
function grahaMaitriKuta(rA, rB) {
    const la = RASHI_LORD[rA], lb = RASHI_LORD[rB];
    const rel = relation(la, lb), rev = relation(lb, la);
    const score = { 'same|same': 5, 'friend|friend': 5, 'friend|neutral': 4, 'neutral|friend': 4, 'neutral|neutral': 3, 'friend|enemy': 1, 'enemy|friend': 1, 'neutral|enemy': 0.5, 'enemy|neutral': 0.5, 'enemy|enemy': 0 };
    return { points: score[`${rel}|${rev}`] ?? (rel === 'friend' || rev === 'friend' ? 4 : 3), max: 5, a: la, b: lb };
}
function ganaKuta(nA, nB) {
    const ga = NAK_GANA[nA], gb = NAK_GANA[nB];
    if (ga === gb) return { points: 6, max: 6, a: ga, b: gb };
    const pair = [ga, gb].sort().join('-');
    const table = { 'Deva-Manushya': 5, 'Deva-Rakshasa': 1, 'Manushya-Rakshasa': 0 };
    return { points: table[pair] ?? 5, max: 6, a: ga, b: gb };
}
function bhakootKuta(rA, rB) {
    const diff = ((rB - rA + 12) % 12) + 1; // 1..12
    const dosha = [6, 8, 5, 9, 2, 12].includes(diff);
    return { points: dosha ? 0 : 7, max: 7, dosha, relation: `${diff}` };
}
function nadiKuta(nA, nB) {
    const dosha = NAK_NADI[nA] === NAK_NADI[nB];
    return { points: dosha ? 0 : 8, max: 8, dosha, a: ['Vata', 'Pitta', 'Kapha'][NAK_NADI[nA]], b: ['Vata', 'Pitta', 'Kapha'][NAK_NADI[nB]] };
}

const verdictFor = (total) =>
    total >= 28 ? 'excellent' : total >= 18 ? 'good' : total >= 12 ? 'acceptable' : 'challenging';

/**
 * Full Ashtakuta for two Vedic readings (each the `vedic` block of a
 * cosmic coordinate). Returns the eight kutas, the 36-point total,
 * the doshas raised, and a verdict band.
 */
export function ashtakuta(vedicA, vedicB) {
    const nA = vedicA.birthNakshatra.name, nB = vedicB.birthNakshatra.name;
    const rA = rashiIndex(vedicA.moonRashi.name), rB = rashiIndex(vedicB.moonRashi.name);

    const kutas = {
        varna: varnaKuta(rA, rB),
        vashya: vashyaKuta(rA, rB),
        tara: taraKuta(nakIndex(nA), nakIndex(nB)),
        yoni: yoniKuta(nA, nB),
        grahaMaitri: grahaMaitriKuta(rA, rB),
        gana: ganaKuta(nA, nB),
        bhakoot: bhakootKuta(rA, rB),
        nadi: nadiKuta(nA, nB),
    };
    const total = Object.values(kutas).reduce((s, k) => s + k.points, 0);
    const doshas = [];
    if (kutas.nadi.dosha) doshas.push('Nadi dosha — the deepest caution (shared pulse; health and progeny)');
    if (kutas.bhakoot.dosha) doshas.push('Bhakoot dosha — emotional/prosperity friction in the rashi distance');

    return {
        nakshatras: [nA, nB],
        rashis: [vedicA.moonRashi.name, vedicB.moonRashi.name],
        kutas,
        total: Math.round(total * 10) / 10,
        max: 36,
        doshas,
        verdict: verdictFor(total),
    };
}
