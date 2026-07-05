/**
 * The Cosmic Coordinate — the unified schema of the ORIGIN Codex.
 * One birth (or any moment) resolved once through the ephemeris core,
 * then read through every tradition: each body carries its zodiac
 * position AND its gate/hexagram/Gene Key from the 64-codon spine,
 * alongside the Human Design summary, the hologenetic sequences, the
 * Tzolk'in coordinates, the Western astrology aspects and houses, and
 * the Vedic grahas with their dasha timeline.
 */

import { positions } from './ephemeris.js';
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

export function cosmicCoordinate(dateStr, time, city, timezone, gender, enneagramType, tarotCard, runeIndex, oghamIndex, figureIndex, nakshatraIndex, sephirahIndex, pathIndex, lenormandIndex, hymnIndex) {
    const { moment, positions: pos } = positions(dateStr, time, city, timezone);

    const bodies = {};
    for (const [name, body] of Object.entries(pos)) {
        if (!body || typeof body.longitude !== 'number') continue;
        bodies[name] = {
            longitude: body.longitude,
            sign: body.sign,
            degree: body.degree,
            spine: spineFromLongitude(body.longitude),
            sabian: sabianForLongitude(body.longitude),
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
