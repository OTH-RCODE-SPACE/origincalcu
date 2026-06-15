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
import { lunarPhaseCompatibility } from '../systems/lunar-phase/logic.js';

/** Coordinate for the present moment (UTC unless a city is given). */
export function coordinateNow(city = null, timezone = 0) {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = now.toISOString().slice(11, 16);
    return cosmicCoordinate(dateStr, timeStr, city, timezone);
}

const gateSet = (coord) => new Set(coord.humanDesign?.gates?.all || []);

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
