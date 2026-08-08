/**
 * The Cosmic Coordinate — the unified schema of the ORIGIN Codex.
 * One birth (or any moment) resolved once through the ephemeris core,
 * then read through every tradition: each body carries its zodiac
 * position AND its gate/hexagram/Gene Key from the 64-codon spine,
 * alongside the Human Design summary, the hologenetic sequences, the
 * Tzolk'in coordinates, the Western astrology aspects and houses, and
 * the Vedic grahas with their dasha timeline.
 */

import { positions, positionsAt } from './ephemeris.js';
import { spineFromLongitude } from './spine.js';
import { calculateHD } from '../systems/human-design/logic.js';
import { calculateMayan } from '../systems/mayan-cross/logic.js';
import { calculateVedic } from '../systems/vedic/logic.js';
import { vimshottariDasha } from '../systems/vedic/dasha.js';
import { calculateChinese, calculateBazi } from '../systems/chinese-zodiac/logic.js';
import { calculateEnneagram } from '../systems/enneagram/logic.js';
import { calculateTarot, deriveBirthCard } from '../systems/tarot/logic.js';
import { calculateRune, deriveRune } from '../systems/runes/logic.js';
import { calculateOgham, deriveOgham } from '../systems/ogham/logic.js';
import { calculateFigure, deriveFigure } from '../systems/geomancy/logic.js';
import { calculateNakshatra } from '../systems/nakshatra/logic.js';
import { calculateSephirah, calculatePath, deriveSephirah, derivePathFromBirthCard } from '../systems/kabbalah/logic.js';
import { calculateLenormand } from '../systems/lenormand/logic.js';
import { calculateHymn, deriveHymn } from '../systems/orphic/logic.js';
import { sabianForLongitude } from '../systems/sabian/logic.js';
import { calculateLunarPhase } from '../systems/lunar-phase/logic.js';
import { calculateGeneKeys } from 'natalengine/humandesign';
import { calculateAstrology, wholeSignHouses } from '../systems/astrology/logic.js';

// Apparent retrograde motion: ecliptic longitude decreasing over 24h at a
// fixed observer position. The wrap guard keeps a 359.9->0.1 crossing (still
// direct motion) from reading as retrograde. Sun and Moon never retrograde
// (true apparent motion is always direct). Ascendant and midheaven are
// excluded too — their day-over-day change is Earth's rotation/orbit around
// the sun mapped onto the horizon, not a body's own orbit, and it was
// verified always increasing across a year of sample dates, so "retrograde"
// is meaningless for them. The lunar nodes are NOT excluded: this ephemeris
// computes the true (not mean) node, which measurably librates direct for a
// few days several times a year (verified: northNode's longitude rises
// 1990-08-28 -> 1990-08-30 before resuming its usual decrease) — that's real
// retrograde/direct motion, not an artifact.
const NEVER_RETROGRADE = new Set(['sun', 'moon', 'ascendant', 'midheaven']);
function isRetrograde(name, lonNow, lonNext) {
    if (NEVER_RETROGRADE.has(name) || typeof lonNext !== 'number') return false;
    let delta = lonNext - lonNow;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    return delta < 0;
}

// Calendar-correct "next day" (handles month/year rollover) for sampling
// apparent motion 24h out at the same clock time and place.
function nextDateStr(dateStr) {
    const [y, mo, d] = String(dateStr).split('-').map(Number);
    const next = new Date(Date.UTC(y, mo - 1, d + 1));
    return `${next.getUTCFullYear()}-${next.getUTCMonth() + 1}-${next.getUTCDate()}`;
}

export function cosmicCoordinate(dateStr, time, city, timezone, gender, enneagramType, tarotCard, runeIndex, oghamIndex, figureIndex, nakshatraIndex, sephirahIndex, pathIndex, lenormandIndex, hymnIndex) {
    const { moment, positions: pos } = positions(dateStr, time, city, timezone);
    // Same observer, same clock time, one calendar day later — isolates
    // apparent motion instead of re-resolving the place.
    const nextPos = positionsAt(nextDateStr(dateStr), moment.decimalHour, moment.offsetHours, moment.lat, moment.lon);

    const bodies = {};
    for (const [name, body] of Object.entries(pos)) {
        if (!body || typeof body.longitude !== 'number') continue;
        bodies[name] = {
            longitude: body.longitude,
            sign: body.sign,
            degree: body.degree,
            spine: spineFromLongitude(body.longitude),
            sabian: sabianForLongitude(body.longitude),
            retrograde: isRetrograde(name, body.longitude, nextPos[name]?.longitude),
        };
    }

    const hd = calculateHD(dateStr, time, city, timezone);
    const geneKeys = hd.fullData ? calculateGeneKeys(hd.fullData) : null;
    const tzolkin = calculateMayan(dateStr, time, city, timezone);
    const vedic = calculateVedic(dateStr, time, city, timezone);
    const chinese = calculateChinese(dateStr);
    const bazi = calculateBazi(dateStr, time, gender || 'male');
    // The hand-added traditions: an explicit index always wins; absent one,
    // each derives its natal selection along a stated lineage (never a hash).
    // Enneagram and Lenormand are never derived — typology is self-known and
    // cartomancy is drawn; both enter as testimony, not computation.
    const enneagram = calculateEnneagram(enneagramType);
    const tarot = calculateTarot(tarotCard) || deriveBirthCard(dateStr);
    const runes = calculateRune(runeIndex) || deriveRune(dateStr);
    const ogham = calculateOgham(oghamIndex) || deriveOgham(dateStr);
    const geomancy = calculateFigure(figureIndex) || deriveFigure(bodies.sun?.sign);
    const nakshatra = calculateNakshatra(nakshatraIndex);
    const kabbalah = {
        sephirah: calculateSephirah(sephirahIndex) || deriveSephirah(dateStr),
        path: calculatePath(pathIndex) || derivePathFromBirthCard(tarot?.n),
    };
    const lenormand = calculateLenormand(lenormandIndex);
    const moonPhase = calculateLunarPhase(bodies.sun?.longitude, bodies.moon?.longitude);

    // Western astrology — aspects, houses, and element/modality balance.
    const astro = calculateAstrology(dateStr, time, city, timezone);
    const houses = wholeSignHouses(bodies.ascendant?.sign, bodies);
    const astrology = {
        bigThree: astro.bigThree,
        midheaven: astro.midheaven
            ? { sign: astro.midheaven.sign.name, degree: astro.midheaven.degree, longitude: astro.midheaven.longitude }
            : null,
        aspects: (astro.aspects || []).map(a => ({
            planet1: a.planet1, planet2: a.planet2, aspect: a.aspect,
            symbol: a.symbol, orb: a.orb, nature: a.nature, meaning: a.meaning,
        })),
        balance: {
            elements: astro.balance?.elements,
            modalities: astro.balance?.modalities,
            dominantElement: astro.balance?.dominantElement?.name,
            dominantModality: astro.balance?.dominantModality?.name,
        },
        houses,
    };

    // Orphic derives last of the traditions: the birth hymn wants the chart's
    // dominant element (astrology.balance) to break ties among a ruler's hymns.
    const orphic = calculateHymn(hymnIndex) || deriveHymn(bodies.sun?.sign, astrology.balance.dominantElement);

    // Vimshottari Dasha — the 120-year planetary period timeline from Vedic.
    const dasha = vimshottariDasha(vedic);

    const keyLines = (side) => Object.fromEntries(
        Object.entries(hd.fullData?.gates?.[side] || {}).map(([body, g]) => [body, `${g.gate}.${g.line}`])
    );
    const allGates = [...new Set(
        ['personality', 'design'].flatMap(side =>
            Object.values(hd.fullData?.gates?.[side] || {}).map(g => g.gate)
        )
    )].sort((a, b) => a - b);

    return {
        schema: 'cosmic-coordinate/2',
        moment,
        bodies,
        humanDesign: {
            type: hd.type,
            strategy: hd.strategy,
            authority: hd.authority,
            profile: hd.profile,
            definition: hd.definition,
            incarnationCross: hd.incarnationCross,
            gates: {
                personality: keyLines('personality'),
                design: keyLines('design'),
                all: allGates,
            },
            channels: (hd.fullData?.channels || []).map(c => ({ gates: c.gates, name: c.name, theme: c.theme })),
        },
        geneKeys,
        astrology,
        tzolkin,
        vedic,
        dasha,
        chinese,
        bazi,
        enneagram,
        tarot,
        runes,
        ogham,
        geomancy,
        nakshatra,
        kabbalah,
        lenormand,
        orphic,
        moonPhase,
    };
}
