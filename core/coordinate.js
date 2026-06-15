/**
 * The Cosmic Coordinate — the unified schema of the ORIGIN Codex.
 * One birth (or any moment) resolved once through the ephemeris core,
 * then read through every tradition: each body carries its zodiac
 * position AND its gate/hexagram/Gene Key from the 64-codon spine,
 * alongside the Human Design summary, the hologenetic sequences, and
 * the Tzolk'in coordinates.
 */

import { positions } from './ephemeris.js';
import { spineFromLongitude } from './spine.js';
import { calculateHD } from '../systems/human-design/logic.js';
import { calculateMayan } from '../systems/mayan-cross/logic.js';
import { calculateVedic } from '../systems/vedic/logic.js';
import { calculateChinese } from '../systems/chinese-zodiac/logic.js';
import { calculateLunarPhase } from '../systems/lunar-phase/logic.js';
import { calculateGeneKeys } from 'natalengine/humandesign';

export function cosmicCoordinate(dateStr, time, city, timezone) {
    const { moment, positions: pos } = positions(dateStr, time, city, timezone);

    const bodies = {};
    for (const [name, body] of Object.entries(pos)) {
        if (!body || typeof body.longitude !== 'number') continue;
        bodies[name] = {
            longitude: body.longitude,
            sign: body.sign,
            degree: body.degree,
            spine: spineFromLongitude(body.longitude),
        };
    }

    const hd = calculateHD(dateStr, time, city, timezone);
    const geneKeys = hd.fullData ? calculateGeneKeys(hd.fullData) : null;
    const tzolkin = calculateMayan(dateStr, time, city, timezone);
    const vedic = calculateVedic(dateStr, time, city, timezone);
    const chinese = calculateChinese(dateStr);
    const moonPhase = calculateLunarPhase(bodies.sun?.longitude, bodies.moon?.longitude);

    const keyLines = (side) => Object.fromEntries(
        Object.entries(hd.fullData?.gates?.[side] || {}).map(([body, g]) => [body, `${g.gate}.${g.line}`])
    );
    const allGates = [...new Set(
        ['personality', 'design'].flatMap(side =>
            Object.values(hd.fullData?.gates?.[side] || {}).map(g => g.gate)
        )
    )].sort((a, b) => a - b);

    return {
        schema: 'cosmic-coordinate/1',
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
        tzolkin,
        vedic,
        chinese,
        moonPhase,
    };
}
