import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { coordinateNow, transits, synastry } from '../core/compare.js';
import { getCurrentTzolkinDate } from '../systems/mayan-cross/logic.js';

const angelo = cosmicCoordinate('2000-01-01', '14:30', 'Lagos', 0);
const other = cosmicCoordinate('1985-11-03', '08:00', 'London', 0);

describe('Coordinate gate sets', () => {
    test('carries both personality and design keylines plus the union', () => {
        const g = angelo.humanDesign.gates;
        expect(Object.keys(g.personality).length).toBe(13);
        expect(Object.keys(g.design).length).toBe(13);
        expect(g.all.length).toBeGreaterThan(0);
        expect(g.personality.sun).toMatch(/^\d+\.\d$/);
        expect(g.all).toContain(Number(g.personality.sun.split('.')[0]));
    });
});

describe('Transits', () => {
    test('a chart transiting itself activates its own sun', () => {
        const t = transits(angelo, angelo);
        expect(t.activations.map(a => a.body)).toContain('sun');
        expect(t.tzolkin.resonance.quality).toBe('Mirror');
    });

    test('activations and bridges reference real natal gates', () => {
        const t = transits(angelo, other);
        const natalGates = new Set(angelo.humanDesign.gates.all);
        for (const a of t.activations) {
            expect(natalGates.has(Number(a.keyLine.split('.')[0]))).toBe(true);
        }
        for (const b of t.bridges) {
            expect(natalGates.has(b.natalGate)).toBe(true);
            expect(natalGates.has(b.transitGate)).toBe(false);
        }
    });

    test('defaults to the present moment', () => {
        const t = transits(angelo);
        expect(t.tzolkin.currentKin).toBe(getCurrentTzolkinDate().kin);
    });
});

describe('Synastry (Void Bond)', () => {
    test('a chart against itself is pure companionship', () => {
        const s = synastry(angelo, angelo);
        expect(s.channels.every(c => c.kind === 'companionship')).toBe(true);
        expect(s.sharedGates.map(g => g.gate)).toEqual(angelo.humanDesign.gates.all);
        expect(s.tzolkin.resonance.quality).toBe('Mirror');
        expect(s.tzolkin.sameNawal).toBe(true);
    });

    test('two different charts produce classified channels with valid mechanics', () => {
        const s = synastry(angelo, other);
        const ga = new Set(angelo.humanDesign.gates.all);
        const gb = new Set(other.humanDesign.gates.all);
        const kinds = new Set(['electromagnetic', 'companionship', 'dominance', 'compromise']);
        for (const c of s.channels) {
            expect(kinds.has(c.kind)).toBe(true);
            if (c.kind === 'electromagnetic') {
                const [g1, g2] = c.gates;
                const aHalf = (ga.has(g1) && !ga.has(g2)) || (ga.has(g2) && !ga.has(g1));
                const bHalf = (gb.has(g1) && !gb.has(g2)) || (gb.has(g2) && !gb.has(g1));
                expect(aHalf && bHalf).toBe(true);
            }
        }
        for (const g of s.sharedGates) {
            expect(ga.has(g.gate) && gb.has(g.gate)).toBe(true);
            expect(g.gift).toBeTruthy();
        }
    });

    test('synastry is symmetric in its channel classification', () => {
        const ab = synastry(angelo, other);
        const ba = synastry(other, angelo);
        const key = (c) => `${c.kind}:${c.gates.join('-')}`;
        expect(ab.channels.map(key).sort()).toEqual(ba.channels.map(key).sort());
        expect(ab.sharedGates.map(g => g.gate)).toEqual(ba.sharedGates.map(g => g.gate));
    });
});

describe('coordinateNow', () => {
    test("agrees with the day-keeper's current kin", () => {
        const c = coordinateNow();
        expect(c.tzolkin.kin).toBe(getCurrentTzolkinDate().kin);
        expect(c.schema).toBe('cosmic-coordinate/1');
    });
});
