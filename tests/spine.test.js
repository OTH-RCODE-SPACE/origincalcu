import { describe, test, expect } from 'bun:test';
import { gateFromLongitude, spineEntry, spineFromLongitude, SPINE } from '../core/spine.js';
import { cosmicCoordinate } from '../core/coordinate.js';
import { calculateIChing } from '../systems/iching/logic.js';
import { calculateHD } from '../systems/human-design/logic.js';
import { calculateHumanDesign } from 'natalengine';

describe('The 64-codon spine', () => {
    test('all 64 entries have a gate, hexagram, and Gene Key spectrum', () => {
        for (let n = 1; n <= 64; n++) {
            const e = SPINE[n];
            expect(e.gate.name, `gate ${n} name`).toBeTruthy();
            expect(e.hexagram.name, `hexagram ${n} name`).toBeTruthy();
            expect(e.hexagram.shadow, `hexagram ${n} shadow`).toBeTruthy();
            expect(e.hexagram.gift, `hexagram ${n} gift`).toBeTruthy();
            expect(e.geneKey.shadow, `gene key ${n} shadow`).toBeTruthy();
            expect(e.geneKey.gift, `gene key ${n} gift`).toBeTruthy();
            expect(e.geneKey.siddhi, `gene key ${n} siddhi`).toBeTruthy();
        }
    });

    test('the wheel covers 360° hitting each gate exactly once', () => {
        const seen = new Set();
        for (let i = 0; i < 64; i++) {
            const lon = (358.25 + i * 5.625 + 2.8) % 360;
            seen.add(gateFromLongitude(lon).gate);
        }
        expect(seen.size).toBe(64);
    });

    test('known anchors: Gate 25 spans 0° Aries; lines split each gate in six', () => {
        expect(gateFromLongitude(0).gate).toBe(25);
        expect(gateFromLongitude(358.3).gate).toBe(25);
        expect(gateFromLongitude(358.3).line).toBe(1);
        expect(gateFromLongitude(358.25 + 5 * 0.9375 + 0.1).line).toBe(6);
    });

    test('spine entry rejects out-of-range numbers', () => {
        expect(spineEntry(0)).toBeNull();
        expect(spineEntry(65)).toBeNull();
        expect(spineEntry('nope')).toBeNull();
    });
});

describe('I Ching reads the full codex', () => {
    test('every hexagram 1-64 returns real lore, not a generic fallback', () => {
        for (let n = 1; n <= 64; n++) {
            const r = calculateIChing(n);
            expect(r.number).toBe(n);
            expect(r.name).not.toBe('Unknown');
            expect(r.shadow).toBeTruthy();
            expect(r.gift).toBeTruthy();
        }
    });

    test('hexagram 37 is The Family, not a stub theme', () => {
        expect(calculateIChing(37).name).toContain('Famil');
    });
});

describe('Cosmic coordinate (unified schema)', () => {
    const coord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0);

    test('one object carries all five readings', () => {
        expect(coord.schema).toBe('cosmic-coordinate/2');
        expect(coord.moment.place.resolved).toBe(true);
        expect(coord.bodies.sun.sign).toBe('Gemini');
        expect(coord.bodies.sun.spine.gate).toBeGreaterThan(0);
        expect(coord.bodies.sun.spine.hexagram.name).toBeTruthy();
        expect(coord.bodies.sun.spine.geneKey.gift).toBeTruthy();
        expect(coord.humanDesign.type).toBeTruthy();
        expect(coord.tzolkin.kin).toBeGreaterThan(0);
        expect(coord.tzolkin.kin).toBeLessThanOrEqual(260);
        expect(coord.tzolkin.nawal).toBeTruthy();
    });

    test('spine agrees with natalengine: sun gate matches the HD chart', () => {
        const hd = calculateHD('2001-06-15', '10:00', 'London', 0);
        expect(coord.bodies.sun.spine.gate).toBe(hd.fullData.gates.personality.sun.gate);
        expect(hd.primaryKey).toBe(hd.fullData.gates.personality.sun.gate);
    });

    test('hologenetic sequences come from real gates', () => {
        const a = coord.geneKeys.activationSequence;
        expect(a.lifeWork.key).toBe(coord.bodies.sun.spine.gate);
        expect(a.lifeWork.shadow).toBeTruthy();
        expect(a.purpose.sphere).toBe('Purpose');
    });

    test('ascendant and midheaven carry spine readings too', () => {
        expect(coord.bodies.ascendant.spine.keyLine).toMatch(/^\d+\.\d$/);
        expect(coord.bodies.midheaven.spine.hexagram.name).toBeTruthy();
    });
});

describe('spineEntry returns canon only', () => {
    test('no meaning fields and no vault voices', () => {
        const e = spineEntry(36);
        expect(e.hexagram.name).toBeTruthy();
        expect(e.geneKey.gift).toBeTruthy();
        expect(e.hexagram.meaning).toBeUndefined();
        expect(e.geneKey.meaning).toBeUndefined();
        expect(e.voices).toBeUndefined();
    });
});

describe('Gate wheel offset is pinned to natalengine', () => {
    // core/spine.js hardcodes GATE_WHEEL_OFFSET = 358.25, mirrored by hand from
    // natalengine's humandesign.js, which does not export it. A dependency bump
    // that moved the wheel would silently reassign every gate in every chart —
    // the continuity check cannot catch it, since continuity survives any
    // rotation. This asserts agreement with natalengine's own HD output.
    test('spineFromLongitude agrees with natalengine gate assignment', () => {
        // 2000-02-19 is deliberately chosen: its sun longitude falls within
        // 0.02° of a gate boundary under the current offset, so a 0.5°
        // offset drift is guaranteed to reassign its gate. A date picked at
        // random lands mid-gate ~82% of the time and would let this test
        // pass even with a broken offset (see Step 3 in the task-4 report).
        const hd = calculateHumanDesign('2000-02-19', 12, 0);
        const sunLongitude = hd.gates.personality.sun.longitude;
        const sunGate = hd.gates.personality.sun.gate;
        expect(typeof sunLongitude).toBe('number');
        expect(typeof sunGate).toBe('number');
        expect(spineFromLongitude(sunLongitude).gate).toBe(sunGate);
    });
});
