import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { claimsFromCoordinate } from '../core/lenses.js';
import { detectResonance, detectDissonance } from '../core/detect.js';
import { readingFromCoordinate, readingFromPair } from '../core/reading.js';
import { renderShort, renderOdyssey } from '../api/interpret.js';

const coord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0);
const other = cosmicCoordinate('1999-12-01', '09:00', 'Paris', 0);
const reading = readingFromCoordinate(coord);

const provDisjoint = (a, b) => !a.some(p => b.includes(p));

describe('Lenses', () => {
    const claims = claimsFromCoordinate(coord);

    test('every claim carries provenance and a weight', () => {
        for (const c of claims) {
            expect(c.provenance.length).toBeGreaterThan(0);
            expect(c.weight).toBeGreaterThan(0);
            expect(c.statement).toBeTruthy();
        }
    });

    test('at least one element is claimed by both astrology and cholqij', () => {
        const byElement = new Map();
        for (const c of claims.filter(c => c.axis === 'element')) {
            if (!byElement.has(c.value)) byElement.set(c.value, new Set());
            byElement.get(c.value).add(c.source);
        }
        const crossSystem = [...byElement.values()].filter(s => s.has('astrology') && s.has('cholqij'));
        expect(crossSystem.length).toBeGreaterThan(0);
    });
});

describe('The honesty rule', () => {
    test('no resonance finding ever has fully overlapping provenance', () => {
        for (const f of reading.findings.filter(f => f.kind === 'resonance')) {
            const roots = [...new Set(f.provenance)];
            expect(roots.length).toBeGreaterThan(1);
        }
    });

    test('claims sharing provenance never resonate', () => {
        const fake = [
            { axis: 'element', value: 'Air', statement: 'Sun in Gemini', source: 'astrology', weight: 1, provenance: ['sun.longitude'] },
            { axis: 'element', value: 'Air', statement: 'Sun gate element', source: 'spine', weight: 1, provenance: ['sun.longitude'] },
        ];
        expect(detectResonance(fake)).toEqual([]);
    });

    test('claims sharing provenance never clash either', () => {
        const fake = [
            { axis: 'element', value: 'Air', statement: 'a', source: 'x', weight: 1, provenance: ['sun.longitude'] },
            { axis: 'element', value: 'Water', statement: 'b', source: 'y', weight: 1, provenance: ['sun.longitude'] },
        ];
        expect(detectDissonance(fake)).toEqual([]);
    });
});

describe('Detected findings on the test chart', () => {
    test('the top element resonance crosses at least two independent systems', () => {
        const f = reading.findings.find(f => f.kind === 'resonance' && f.axis === 'element');
        expect(f).toBeTruthy();
        const sources = new Set(f.provenance);
        expect(sources.size).toBeGreaterThan(1);
    });

    test('an element dissonance (when present) carries medicine', () => {
        const f = reading.findings.find(f => f.kind === 'dissonance' && f.axis === 'element');
        if (f) {
            expect(f.poles.length).toBe(2);
            expect(f.medicine).toBeTruthy();
        }
    });

    test('identity stacks wear four hats (Gate, Hexagram, Gene Key, Sabian) on sun/moon/ascendant and never claim resonance', () => {
        const ids = reading.findings.filter(f => f.kind === 'identity');
        expect(ids.length).toBeGreaterThan(0);
        for (const f of ids) {
            expect(f.provenance.length).toBe(1);
        }
        for (const body of ['sun', 'moon', 'ascendant']) {
            const f = ids.find(i => i.body === body);
            expect(f).toBeTruthy();
            expect(f.hats.length).toBe(4);
            expect(f.hats[3]).toMatch(/^Sabian —/);
        }
        const sun = ids.find(f => f.body === 'sun');
        expect(sun.archetype).toBe(coord.bodies.sun.spine.gate);
    });

    test('polyphony surfaces where codex and engine vocabularies diverge', () => {
        const f = reading.findings.find(f => f.kind === 'polyphony');
        if (f) {
            expect(f.voices.codex).toBeTruthy();
            expect(f.voices.engine).toBeTruthy();
            expect(f.divergent.length).toBeGreaterThan(0);
        }
    });
});

describe('Pair reading', () => {
    const pair = readingFromPair(coord, other);

    test('uses the same finding vocabulary as natal readings', () => {
        const kinds = new Set(pair.findings.map(f => f.kind));
        for (const k of kinds) expect(['resonance', 'dissonance']).toContain(k);
        expect(pair.findings.length).toBeGreaterThan(0);
    });

    test('electromagnetic channels become strong resonance findings', () => {
        const em = pair.synastry.channels.filter(c => c.kind === 'electromagnetic');
        const emFindings = pair.findings.filter(f => f.mechanics === 'electromagnetic');
        expect(emFindings.length).toBe(em.length);
        for (const f of emFindings) expect(f.strength).toBe(2);
    });
});

describe('Renderer honesty', () => {
    const short = renderShort(coord, reading);
    const odyssey = renderOdyssey(coord, reading, {
        bdayLang: { description: 'Born under the Harmonic Balance of the summer solstice, you are a wanderer' },
        naturalRhythm: { sabbat: { name: 'Litha' }, lunarPhase: 'Waning Crescent', totem: 'the River Serpent' },
        dailyResonance: { quality: 'Gift', effect: 'A supportive flow of energy.' },
    });

    test('no object soup or undefined leaks in either rendering', () => {
        for (const text of [short, odyssey]) {
            expect(text).not.toContain('[object Object]');
            expect(text).not.toContain('undefined');
            expect(text).not.toContain('Born under Born under');
        }
    });

    test('the short synthesis cites the computed findings', () => {
        // The codex reads the Sun through the spine (gate/hexagram/gene key),
        // so the synthesis cites its gate identity, not the tropical sign.
        expect(short).toContain(`Gate ${coord.bodies.sun.spine.gate}`);
        expect(short).toContain(coord.tzolkin.nawal);
        expect(short).toContain(coord.bodies.sun.spine.hexagram.name);
        if (reading.top.dissonance) expect(short).toContain(reading.top.dissonance.medicine);
    });

    test('the odyssey names the real cross arms from Phase 0 math', () => {
        const c = coord.tzolkin.cross;
        expect(odyssey).toContain(c.north.nawal);
        expect(odyssey).toContain(c.west.nawal);
        expect(odyssey).toContain(c.east.nawal);
        expect(odyssey).toContain(c.south.nawal);
    });

    test('the epilogue reports honest counts', () => {
        const nRes = reading.findings.filter(f => f.kind === 'resonance').length;
        if (nRes > 0) expect(odyssey).toContain('independent traditions agree');
    });
});
