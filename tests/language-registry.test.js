import { describe, test, expect } from 'bun:test';
import fs from 'fs';
import path from 'path';
import { cosmicCoordinate } from '../core/coordinate.js';
import { claimsFromCoordinate } from '../core/lenses.js';
import { LENSES, allClaims } from '../core/language/registry.js';

const LEGACY_SOURCES = ['astrology', 'cholqij', 'human-design', 'spine'];
const fixture = JSON.parse(
    fs.readFileSync(path.join(import.meta.dir, 'fixtures', 'legacy-claims.json'), 'utf-8'),
);

const charts = {
    manila: cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8, undefined, 4, 0, 0, 3, 0, 1, 5, 14, 23, 14),
    london: cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, 7, 10, 15, 8, 4, 21, 0, 3, 0, 25),
};

describe('The lens registry', () => {
    test('every lens contributes at least one claim to the Manila coordinate', () => {
        for (const [name, lens] of Object.entries(LENSES)) {
            const c = lens.claims(charts.manila);
            expect(Array.isArray(c), name).toBe(true);
            expect(c.length, name).toBeGreaterThan(0);
        }
    });

    test('every claim carries all six fields with a non-empty provenance', () => {
        for (const claim of allClaims(charts.manila)) {
            for (const field of ['axis', 'value', 'statement', 'source', 'weight', 'provenance']) {
                expect(claim[field], `${claim.source}.${field}`).not.toBeUndefined();
            }
            expect(Array.isArray(claim.provenance)).toBe(true);
            expect(claim.provenance.length).toBeGreaterThan(0);
            expect(claim.weight).toBeGreaterThan(0);
        }
    });

    test('the founding four sources are byte-identical to the pre-registry output', () => {
        for (const [name, coord] of Object.entries(charts)) {
            const legacy = claimsFromCoordinate(coord).filter(c => LEGACY_SOURCES.includes(c.source));
            expect(legacy, name).toEqual(fixture[name]);
        }
    });

    test('the new lenses speak on their own axes', () => {
        const axes = new Set(allClaims(charts.manila).map(c => c.axis));
        // Manila is a Fire Rabbit with a Revati Moon and a New-Moon lunation.
        expect(axes.has('polarity')).toBe(true);   // chinese yin/yang
        expect(axes.has('rhythm')).toBe(true);      // moon phase
        expect(axes.has('number')).toBe(true);      // life path + enneagram + tarot
        // Enneagram Type 4 — speaks center, number, and tempo.
        expect(axes.has('center')).toBe(true);
        // Tarot The Fool (0) — speaks number and element.
        expect(axes.has('element')).toBe(true);
    });
});
