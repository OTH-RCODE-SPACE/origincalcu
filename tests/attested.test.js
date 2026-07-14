import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { cosmicCoordinate } from '../core/coordinate.js';
import { claimsFromCoordinate } from '../core/lenses.js';
import { readingFromCoordinate, selfReading } from '../core/reading.js';
import { attestedClaims, ATTESTED_QUESTIONS } from '../core/language/attested.js';
// setAttested/readAttested only read process.env.ORIGIN_LORE_DIR at call
// time (via writeRoot()), so a static import here is safe even though the
// temp-vault env var is set later, inside beforeAll.
import { setAttested, readAttested } from '../core/profile.js';

// Manila: astrology and human-design both independently call the tempo
// "adapting" (Mutable Sun in Pisces; Projector by design) — disjoint
// provenance already, which is exactly what makes it a clean surface to test
// attested testimony meeting the chart honestly.
const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);

describe('Attested claims', () => {
    test('no answers yields no claims', () => {
        expect(attestedClaims({})).toEqual([]);
        expect(attestedClaims()).toEqual([]);
    });

    test('an answered question becomes a claim on its axis, sourced from the weaver', () => {
        const claims = attestedClaims({ 'attested-tempo': 'initiating' });
        expect(claims.length).toBe(1);
        expect(claims[0].axis).toBe('tempo');
        expect(claims[0].value).toBe('initiating');
        expect(claims[0].source).toBe('weaver');
        expect(claims[0].provenance).toEqual(['attested.tempo']);
        expect(claims[0].weight).toBe(0.4);
    });

    test('an unrecognized value for a question is silently ignored (never a bad claim)', () => {
        expect(attestedClaims({ 'attested-tempo': 'sideways' })).toEqual([]);
    });

    test('two questions may share an axis; answers are keyed by unique question key', () => {
        // element-seen and element (home) both probe the element axis.
        const claims = attestedClaims({ 'attested-element': 'Water', 'attested-element-seen': 'Fire' });
        expect(claims.length).toBe(2);
        expect(claims.every(c => c.axis === 'element')).toBe(true);
        expect(claims.map(c => c.value).sort()).toEqual(['Fire', 'Water']);
    });

    test('every question has at least two options and a unique key', () => {
        const keys = new Set();
        for (const q of ATTESTED_QUESTIONS) {
            expect(q.options.length).toBeGreaterThanOrEqual(2);
            expect(q.key).toBeTruthy();
            expect(keys.has(q.key)).toBe(false);
            keys.add(q.key);
        }
    });
});

describe('Self reading: testimony meets the sky', () => {
    test('with no answers, selfReading returns no findings', () => {
        const self = selfReading(manila, {});
        expect(self.schema).toBe('reading/self/1');
        expect(self.findings).toEqual([]);
    });

    test('testimony that matches the chart confirms — a resonance with mixed provenance', () => {
        const self = selfReading(manila, { 'attested-tempo': 'adapting' });
        const f = self.findings.find(x => x.kind === 'resonance' && x.axis === 'tempo' && x.value === 'adapting');
        expect(f).toBeTruthy();
        expect(f.sources).toContain('weaver');
        expect(f.provenance).toContain('attested.tempo');
        // Honesty rule: testimony's provenance is disjoint from the chart's own.
        expect(f.provenance.some(p => p === 'sun.longitude' || p === 'hd.centers')).toBe(true);
    });

    test('testimony that opposes the chart clashes — a dissonance naming both poles', () => {
        const self = selfReading(manila, { 'attested-tempo': 'initiating' });
        const f = self.findings.find(x => x.kind === 'dissonance' && x.axis === 'tempo');
        expect(f).toBeTruthy();
        expect(f.poles.sort()).toEqual(['adapting', 'initiating']);
        expect(f.sources).toContain('weaver');
        expect(f.medicine).toBeTruthy();
    });

    test('every self-reading finding involves testimony (chart-only pairs are excluded)', () => {
        const self = selfReading(manila, { 'attested-tempo': 'initiating', 'attested-element': 'Fire' });
        for (const f of self.findings) expect(f.sources).toContain('weaver');
    });

    test('answering nothing never changes the default reading (byte-identical claims)', () => {
        const claims = claimsFromCoordinate(manila);
        const reading = readingFromCoordinate(manila);
        expect(claims.every(c => c.source !== 'weaver')).toBe(true);
        expect(reading.findings.every(f => !f.sources || !f.sources.includes('weaver'))).toBe(true);
    });
});

describe('Attested storage on a person profile', () => {
    let tmpVault;
    beforeAll(() => {
        tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-attested-'));
        process.env.ORIGIN_LORE_DIR = tmpVault;
        const peopleDir = path.join(tmpVault, 'people');
        fs.mkdirSync(peopleDir, { recursive: true });
        fs.writeFileSync(path.join(peopleDir, 'Test Weaver.md'),
            '---\ntype: person\nperson: Test Weaver\nrelation: Self\ndate: 1987-03-03\n---\n# Test Weaver\n');
    });
    afterAll(() => {
        delete process.env.ORIGIN_LORE_DIR;
        fs.rmSync(tmpVault, { recursive: true, force: true });
    });

    test('setAttested writes a valid answer and readAttested reads it back', () => {
        setAttested('Test Weaver', 'attested-tempo', 'sustaining');
        expect(readAttested('Test Weaver')).toEqual({ 'attested-tempo': 'sustaining' });
    });

    test('setAttested rejects a question key or value outside the enumerated set', () => {
        expect(() => setAttested('Test Weaver', 'not-a-question', 'x')).toThrow();
        expect(() => setAttested('Test Weaver', 'attested-tempo', 'sideways')).toThrow();
    });

    test('setAttested with null clears the answer', () => {
        setAttested('Test Weaver', 'attested-tempo', null);
        expect(readAttested('Test Weaver')['attested-tempo']).toBeUndefined();
    });

    test('multiple questions accumulate independently, including two on one axis', () => {
        setAttested('Test Weaver', 'attested-tempo', 'initiating');
        setAttested('Test Weaver', 'attested-element', 'Water');
        setAttested('Test Weaver', 'attested-element-seen', 'Fire');
        expect(readAttested('Test Weaver')).toEqual({
            'attested-tempo': 'initiating', 'attested-element': 'Water', 'attested-element-seen': 'Fire',
        });
    });
});
