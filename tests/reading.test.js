import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { claimsFromCoordinate } from '../core/lenses.js';
import { detectResonance, detectDissonance } from '../core/detect.js';
import { readingFromCoordinate, readingFromPair } from '../core/reading.js';
import { renderShort, renderOdyssey } from '../api/interpret.js';

const coord = cosmicCoordinate('2000-01-01', '14:30', 'Lagos', 0);
const other = cosmicCoordinate('1985-11-03', '08:00', 'London', 0);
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

    test('the test chart claims Air twice from independent machinery', () => {
        const air = claims.filter(c => c.axis === 'element' && c.value === 'Air');
        const sources = new Set(air.map(c => c.source));
        expect(sources.has('astrology')).toBe(true);
        expect(sources.has('cholqij')).toBe(true);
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
    test('Sun-Air and nawal-Air resonate (longitude vs day count)', () => {
        const f = reading.findings.find(f => f.kind === 'resonance' && f.axis === 'element' && f.value === 'Air');
        expect(f).toBeTruthy();
        expect(f.claims.join(' ')).toContain('Gemini');
        expect(f.claims.join(' ')).toContain("Tz'ikin");
    });

    test('Moon-Water against the Air chorus is a dissonance with medicine', () => {
        const f = reading.findings.find(f => f.kind === 'dissonance' && f.axis === 'element');
        expect(f).toBeTruthy();
        expect(f.poles.sort()).toEqual(['Air', 'Water']);
        expect(f.medicine).toBeTruthy();
    });

    test('identity stacks wear exactly three hats and never claim resonance', () => {
        const ids = reading.findings.filter(f => f.kind === 'identity');
        expect(ids.length).toBeGreaterThan(0);
        for (const f of ids) {
            expect(f.hats.length).toBe(3);
            expect(f.provenance.length).toBe(1);
        }
        expect(ids.find(f => f.body === 'sun').archetype).toBe(coord.bodies.sun.spine.gate);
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
        expect(short).toContain('Gemini');
        expect(short).toContain("Tz'ikin");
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
