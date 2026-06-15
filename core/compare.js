/**
 * The comparison layer of the ORIGIN Codex.
 * Everything temporal and relational is the same operation: two cosmic
 * coordinates held against each other. A natal chart is coordinate(birth);
 * a transit reading is compare(natal, now); a Void Bond is
 * compare(natal A, natal B).
 */

import { CHANNELS } from 'natalengine/humandesign';
import { cosmicCoordinate } from './coordinate.js';
import { spineEntry } from './spine.js';
import { calculateDailyResonance } from '../systems/mayan-cross/logic.js';
import { calculateLunarPhase, lunarPhaseCompatibility } from '../systems/lunar-phase/logic.js';
import { positionsAt } from './ephemeris.js';

/** Coordinate for the present moment (UTC unless a city is given). */
export function coordinateNow(city = null, timezone = 0) {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = now.toISOString().slice(11, 16);
    return cosmicCoordinate(dateStr, timeStr, city, timezone);
}

const gateSet = (coord) => new Set(coord.humanDesign?.gates?.all || []);

const TROPICAL_YEAR = 365.2422;     // mean days per year (secondary-progression rate)
const MEAN_MOON_MOTION = 13.176358; // mean degrees the Moon travels per day
const norm360 = (deg) => ((deg % 360) + 360) % 360;

// Transiting Moon's ecliptic longitude at a UTC instant (location-independent).
function moonLongitudeAt(ms) {
    const d = new Date(ms);
    const decimalHour = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    return positionsAt(d.toISOString().slice(0, 10), decimalHour).moon?.longitude;
}

/**
 * The secondary-progressed lunation: the slow soul-cycle phase the person has
 * matured into. One day after birth = one year of life, so the progressed
 * Sun–Moon angle walks the whole 8-fold cycle across ~29.5 years. We compare
 * it to the natal phase to show how far around the wheel the life has turned.
 */
export function progressedLunation(natal, now = new Date()) {
    const m = natal.moment;
    if (!m || !natal.moonPhase) return null;
    const birthMs = Date.parse(`${m.date}T00:00:00Z`);
    if (Number.isNaN(birthMs)) return null;

    const ageYears = (now.getTime() - birthMs) / (TROPICAL_YEAR * 86400000);
    const progMs = birthMs + ageYears * 86400000; // 1 day ≙ 1 year
    const progDate = new Date(progMs).toISOString().slice(0, 10);

    const pos = positionsAt(progDate, m.decimalHour ?? 12, m.offsetHours ?? 0, m.lat ?? 0, m.lon ?? 0);
    const phase = calculateLunarPhase(pos.sun?.longitude, pos.moon?.longitude);
    if (!phase) return null;

    return {
        date: progDate,
        ageYears: Math.floor(ageYears),
        phase,
        natalPhase: { key: natal.moonPhase.key, name: natal.moonPhase.name, glyph: natal.moonPhase.glyph },
        // How the progressed phase stands to the natal one — distance 0 marks a
        // full progressed-lunation return (~29.5 years), a fresh inner cycle.
        movement: lunarPhaseCompatibility(natal.moonPhase, phase),
        returned: phase.key === natal.moonPhase.key,
    };
}

/**
 * The next lunar return: when the transiting Moon comes back to its natal
 * ecliptic longitude (~every 27.3 days), the monthly emotional reset. Found by
 * estimating from the Moon's mean motion, then refining against the ephemeris.
 */
export function lunarReturn(natal, from = new Date()) {
    const target = natal.bodies?.moon?.longitude;
    if (typeof target !== 'number') return null;

    const start = from.getTime();
    const aheadDeg = norm360(target - moonLongitudeAt(start)); // degrees still to travel
    let est = start + (aheadDeg / MEAN_MOON_MOTION) * 86400000;
    for (let i = 0; i < 6; i++) {
        let diff = norm360(target - moonLongitudeAt(est) + 180) - 180; // signed shortest arc
        est += (diff / MEAN_MOON_MOTION) * 86400000;
    }
    const daysAway = Math.round((est - start) / 86400000);
    return {
        date: new Date(est).toISOString().slice(0, 10),
        daysAway,
        natalMoonLongitude: Number(target.toFixed(2)),
        natalMoonSign: natal.bodies?.moon?.sign || null,
    };
}

/**
 * The Moon now, read against a natal chart: today's transiting phase, the
 * slow progressed soul-phase, and the next monthly lunar return.
 */
export function lunarTiming(natal, moment = coordinateNow(), now = new Date()) {
    const current = moment.moonPhase
        ? { phase: moment.moonPhase, relation: lunarPhaseCompatibility(natal.moonPhase, moment.moonPhase) }
        : null;
    return {
        natal: natal.moonPhase || null,
        current,
        progressed: progressedLunation(natal, now),
        nextReturn: lunarReturn(natal, now),
    };
}

/**
 * Transit reading: where the sky right now (or at any moment) touches
 * a natal coordinate.
 */
export function transits(natal, moment = coordinateNow()) {
    const natalGates = gateSet(natal);

    const activations = [];
    const bridges = [];
    for (const [body, data] of Object.entries(moment.bodies)) {
        const gate = data.spine.gate;
        if (natalGates.has(gate)) {
            activations.push({
                body,
                keyLine: data.spine.keyLine,
                name: data.spine.name,
                theme: data.spine.theme,
                geneKey: data.spine.geneKey,
            });
            continue;
        }
        for (const ch of CHANNELS) {
            const [g1, g2] = ch.gates;
            const partner = gate === g1 ? g2 : gate === g2 ? g1 : null;
            if (partner !== null && natalGates.has(partner)) {
                bridges.push({
                    body,
                    transitGate: gate,
                    natalGate: partner,
                    channel: ch.name,
                    theme: ch.theme,
                });
            }
        }
    }

    return {
        date: moment.moment.date,
        activations,
        bridges,
        tzolkin: {
            natalKin: natal.tzolkin.kin,
            currentKin: moment.tzolkin.kin,
            current: { tone: moment.tzolkin.tone, nawal: moment.tzolkin.nawal },
            resonance: calculateDailyResonance(natal.tzolkin.kin, moment.tzolkin.kin),
        },
        lunar: lunarTiming(natal, moment),
    };
}

/**
 * Synastry (the Void Bond): how two natal coordinates interlock.
 * Per channel, classic Human Design composite mechanics:
 * - electromagnetic: each person supplies one half — attraction
 * - companionship:   both carry the same definition — ease
 * - dominance:       one has the whole channel, the other is open to it
 * - compromise:      one has the whole channel, the other only half
 */
export function synastry(a, b) {
    const ga = gateSet(a);
    const gb = gateSet(b);

    const channels = [];
    for (const ch of CHANNELS) {
        const [g1, g2] = ch.gates;
        const a1 = ga.has(g1), a2 = ga.has(g2);
        const b1 = gb.has(g1), b2 = gb.has(g2);
        const aFull = a1 && a2, bFull = b1 && b2;
        const aAny = a1 || a2, bAny = b1 || b2;

        let kind = null;
        if (aFull && bFull) kind = 'companionship';
        else if (aFull && !bAny) kind = 'dominance';
        else if (bFull && !aAny) kind = 'dominance';
        else if (aFull || bFull) kind = 'compromise';
        else if ((a1 && b2 && !a2 && !b1) || (a2 && b1 && !a1 && !b2)) kind = 'electromagnetic';
        if (kind) channels.push({ kind, gates: ch.gates, channel: ch.name, theme: ch.theme });
    }

    const sharedGates = [...ga].filter(g => gb.has(g)).sort((x, y) => x - y)
        .map(g => {
            const e = spineEntry(g);
            return { gate: g, name: e.gate.name, gift: e.geneKey.gift };
        });

    return {
        channels,
        sharedGates,
        tzolkin: {
            kins: [a.tzolkin.kin, b.tzolkin.kin],
            nawals: [a.tzolkin.nawal, b.tzolkin.nawal],
            sameNawal: a.tzolkin.nawal === b.tzolkin.nawal,
            sameTone: a.tzolkin.tone === b.tzolkin.tone,
            resonance: calculateDailyResonance(a.tzolkin.kin, b.tzolkin.kin),
        },
        humanDesign: {
            types: [a.humanDesign.type, b.humanDesign.type],
            authorities: [a.humanDesign.authority, b.humanDesign.authority],
        },
        lunarPhase: lunarPhaseCompatibility(a.moonPhase, b.moonPhase),
    };
}
