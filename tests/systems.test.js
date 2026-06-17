import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate, normalizeSystems, ALL_SYSTEMS } from '../core/reading.js';
import { renderShort, renderOdyssey } from '../api/interpret.js';

const coord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0);

describe('System selection', () => {
    test('normalizeSystems defaults to all and rejects unknowns', () => {
        expect(normalizeSystems()).toEqual(ALL_SYSTEMS);
        expect(normalizeSystems([])).toEqual(ALL_SYSTEMS);
        expect(normalizeSystems(['mayan', 'bogus', 'iching'])).toEqual(['mayan', 'iching']);
    });

    test('a reading records the systems that shaped it', () => {
        const r = readingFromCoordinate(coord, { systems: ['human-design', 'mayan'] });
        expect(r.systems).toEqual(['human-design', 'mayan']);
    });

    test('deselecting astrology removes astrology-sourced findings', () => {
        const full = readingFromCoordinate(coord);
        const noAstro = readingFromCoordinate(coord, { systems: ['human-design', 'mayan', 'gene-keys', 'iching'] });
        const astroClaims = (r) => r.claims.filter(c => c.source === 'astrology').length;
        expect(astroClaims(full)).toBeGreaterThan(0);
        expect(astroClaims(noAstro)).toBe(0);
        // The Air resonance (Sun+Rising+nawal) loses its astrology legs.
        const air = noAstro.findings.find(f => f.kind === 'resonance' && f.value === 'Air');
        expect(air).toBeUndefined();
    });

    test('the spine identity survives any selection — it is the backbone', () => {
        const justMayan = readingFromCoordinate(coord, { systems: ['mayan'] });
        expect(justMayan.findings.some(f => f.kind === 'identity' && f.body === 'sun')).toBe(true);
    });

    test('polyphony only appears when gene-keys is selected', () => {
        const withGK = readingFromCoordinate(coord, { systems: ['gene-keys'] });
        const withoutGK = readingFromCoordinate(coord, { systems: ['mayan'] });
        // (polyphony may or may not exist for this gate, but never without gene-keys)
        expect(withoutGK.findings.some(f => f.kind === 'polyphony')).toBe(false);
        expect(withGK.systems).toContain('gene-keys');
    });
});

describe('Renderer honors the selection', () => {
    test('Mayan-only short synthesis drops the HD opener, keeps the nawal', () => {
        const r = readingFromCoordinate(coord, { systems: ['mayan'] });
        const text = renderShort(coord, r);
        expect(text).toContain("Cholq'ij");
        expect(text).not.toContain('You are a Manifesting Generator');
    });

    test('HD-only odyssey omits cross arms and the vertical axis', () => {
        const r = readingFromCoordinate(coord, { systems: ['human-design'] });
        const text = renderOdyssey(coord, r, {});
        expect(text).toContain('You entered the world as a');
        expect(text).not.toContain('arm of your cross');
        expect(text).not.toContain('THE VERTICAL ALIGNMENT');
        // Journey frame and identity backbone remain.
        expect(text).toContain('ACT I: The West');
        expect(text).toContain('three tongues');
    });

    test('full odyssey keeps every system section', () => {
        const r = readingFromCoordinate(coord);
        const text = renderOdyssey(coord, r, { dailyResonance: { quality: 'Gift', effect: 'flow.' } });
        expect(text).toContain('arm of your cross');
        expect(text).toContain('You entered the world as a');
        expect(text).toContain('THE VERTICAL ALIGNMENT');
        expect(text).toContain('Hexagram');
        expect(text).toContain('Siddhi');
        // The epilogue counts the traditions ("N lights"); count-agnostic so adding
        // systems (e.g. the Vedic Lunar Mansion) doesn't break this assertion.
        expect(text).toMatch(/\d+ lights/);
        expect(text).not.toContain('undefined');
        expect(text).not.toContain('[object Object]');
    });

    test('a single-system reading reports "a single light"', () => {
        const r = readingFromCoordinate(coord, { systems: ['mayan'] });
        expect(renderOdyssey(coord, r, {})).toContain('a single light');
    });
});
