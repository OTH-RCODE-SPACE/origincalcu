import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate, selfReading, weatherReading, readingFromPair } from '../core/reading.js';
import { voiceOf, splitVoices, narrateFinding } from '../core/language/tongue.js';

// The Manila fixture chart: Mutable Sun in Pisces and Projector by design
// independently call the tempo "adapting" — a reliable resonance surface.
const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);

describe('The voice registry', () => {
    test('recognizes the three time-borne voices by provenance id', () => {
        expect(voiceOf('attested.tempo')).toBe('testimony');
        expect(voiceOf('journal.2026-07-01')).toBe('lived');
        expect(voiceOf('transit.sun.longitude')).toBe('weather');
    });

    test('recognizes the three time-borne voices by statement prefix', () => {
        expect(voiceOf('You say: adapting')).toBe('testimony');
        expect(voiceOf('Lived 2026-07-01 — the sky held Gate 63')).toBe('lived');
        expect(voiceOf('Today — Mutable Sun in Virgo')).toBe('weather');
    });

    test('everything else is the chart itself', () => {
        expect(voiceOf('Mutable Sun in Pisces')).toBe('natal');
        expect(voiceOf('sun.longitude')).toBe('natal');
        expect(voiceOf('')).toBe('natal');
        expect(voiceOf(undefined)).toBe('natal');
    });

    test('splitVoices partitions statements and names the time-borne voice', () => {
        const f = { claims: ['You say: adapting', 'Mutable Sun in Pisces', 'Projector by design'] };
        const { timeBorne, natal, voice } = splitVoices(f);
        expect(timeBorne).toEqual(['You say: adapting']);
        expect(natal).toEqual(['Mutable Sun in Pisces', 'Projector by design']);
        expect(voice).toBe('testimony');
        expect(splitVoices({ claims: ['Mutable Sun in Pisces'] }).voice).toBe(null);
    });
});

describe('Law 2 — narration quotes, never paraphrases', () => {
    test('every claim statement survives verbatim inside its narration', () => {
        const reading = readingFromCoordinate(manila, { narrate: true });
        expect(reading.findings.length).toBeGreaterThan(0);
        for (const f of reading.findings) {
            expect(f.narration).toBeTruthy();
            expect(typeof f.narration.heading).toBe('string');
            expect(typeof f.narration.line).toBe('string');
            for (const stmt of f.claims || []) expect(f.narration.line).toContain(stmt);
            for (const hat of f.hats || []) expect(f.narration.line).toContain(hat);
        }
    });

    test('dissonance medicine passes through untouched', () => {
        const self = selfReading(manila, { 'attested-tempo': 'initiating' });
        const d = self.findings.find(f => f.kind === 'dissonance');
        expect(d).toBeTruthy();
        expect(d.narration.medicine).toBe(d.medicine);
    });
});

describe('Narration is additive and opt-in on reading/1', () => {
    test('the default reading carries no narration field', () => {
        const reading = readingFromCoordinate(manila);
        for (const f of reading.findings) expect('narration' in f).toBe(false);
    });

    test('the default pair reading carries no narration field', () => {
        const other = cosmicCoordinate('1990-06-15', '12:00', 'London', 0);
        const pair = readingFromPair(manila, other);
        for (const f of pair.findings) expect('narration' in f).toBe(false);
        const narrated = readingFromPair(manila, other, null, { narrate: true });
        for (const f of narrated.findings) expect(f.narration).toBeTruthy();
    });
});

describe('The verbs keep their jurisdiction', () => {
    test('testimony that matches the chart is in tune', () => {
        const self = selfReading(manila, { 'attested-tempo': 'adapting' });
        const r = self.findings.find(f => f.kind === 'resonance' && f.axis === 'tempo');
        expect(r.narration.line).toContain('You say:');
        expect(r.narration.line).toContain('in tune with');
    });

    test('testimony that opposes the chart beats against it, testimony first', () => {
        const self = selfReading(manila, { 'attested-tempo': 'initiating' });
        const d = self.findings.find(f => f.kind === 'dissonance' && f.axis === 'tempo');
        expect(d.narration.line).toContain('beats against');
        expect(d.narration.line.indexOf('You say:')).toBeLessThan(d.narration.line.indexOf('beats against'));
    });

    test('weather narration is attached unconditionally and speaks weather verbs', () => {
        const weather = weatherReading(manila);
        for (const f of weather.findings) {
            expect(f.narration).toBeTruthy();
            expect(f.narration.line).toContain('Today — ');
            if (f.kind === 'resonance') expect(f.narration.line).toContain('meets');
            if (f.kind === 'dissonance') expect(f.narration.line).toContain('pulls against');
        }
    });

    test('lived voice echoes or strains (synthetic findings, no vault needed)', () => {
        const echo = narrateFinding({
            kind: 'resonance', axis: 'archetype', value: 63,
            claims: ['Lived 2026-07-01 — the sky held Gate 63', 'Sun in Gate 63 — Doubt (After Completion)'],
        });
        expect(echo.line).toContain('echoes');
        const strain = narrateFinding({
            kind: 'dissonance', axis: 'tempo', poles: ['adapting', 'initiating'],
            claimsByPole: { adapting: ['Lived 2026-07-01 — adapting day'], initiating: ['Fixed Sun in Taurus'] },
            claims: ['Lived 2026-07-01 — adapting day', 'Fixed Sun in Taurus'],
            medicine: 'Neither is wrong.',
        });
        expect(strain.line).toContain('strains against');
        expect(strain.line.indexOf('Lived')).toBeLessThan(strain.line.indexOf('strains against'));
    });

    test('natal voices sound unisons and hold tensions', () => {
        const reading = readingFromCoordinate(manila, { narrate: true });
        const r = reading.findings.find(f => f.kind === 'resonance');
        expect(r.narration.heading).toContain('Unison');
        const d = reading.findings.find(f => f.kind === 'dissonance');
        if (d) expect(d.narration.line).toContain('holds a tension with');
    });
});

describe('Narration is total — no finding kind throws', () => {
    test('identity stacks narrate as depth', () => {
        const reading = readingFromCoordinate(manila, { narrate: true });
        const sun = reading.findings.find(f => f.kind === 'identity' && f.body === 'sun');
        expect(sun.narration.heading).toContain('The Sun');
        expect(sun.narration.heading).toContain('hats');
    });

    test('polyphony names the divergence and the holding', () => {
        const n = narrateFinding({ kind: 'polyphony', archetype: 55, voices: {}, divergent: ['gift', 'siddhi'] });
        expect(n.heading).toContain('Gene Key 55');
        expect(n.line).toContain('gift and siddhi');
        expect(n.line).toContain('hold all of them');
    });

    test('an unknown kind and a malformed finding narrate quietly', () => {
        expect(narrateFinding({ kind: 'someday', claims: ['A claim'] }).line).toBe('A claim');
        expect(narrateFinding(null)).toEqual({ heading: '', line: '' });
    });
});
