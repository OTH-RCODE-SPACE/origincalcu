import { describe, test, expect } from 'bun:test';
import { RELATION_PROFILES, DEFAULT_RELATION, relationProfile, relationEmphasis, RELATION_EMPHASIS, RELATION_LORE, RELATION_GROUPS } from '../api/relation-lore.js';
import { RELATIONS } from '../core/profile.js';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromPair } from '../core/reading.js';

const LENS_KEYS = ['em', 'comp', 'dominance', 'compromise', 'sharedGate', 'kin'];

describe('Relation codex completeness', () => {
    test('every selectable relation has a full profile', () => {
        for (const rel of RELATIONS) {
            const p = RELATION_PROFILES[rel];
            expect(p).toBeTruthy();
            expect(p.archetype).toBeTruthy();
            expect(p.essence).toBeTruthy();
            expect(p.frame).toBeTruthy();
            expect(Array.isArray(p.reads) && p.reads.length).toBeTruthy();
            expect(p.thriving).toBeTruthy();
            expect(p.strained).toBeTruthy();
            for (const k of LENS_KEYS) expect(typeof p.lens[k]).toBe('string');
        }
    });

    test('unknown relation falls back to the default profile', () => {
        expect(relationProfile('Nemesis')).toBe(DEFAULT_RELATION);
        expect(relationProfile(null)).toBe(DEFAULT_RELATION);
    });

    test('RELATION_LORE covers everyone but Self; groups partition Blood/Heart/Road', () => {
        expect(RELATION_LORE.Self).toBeUndefined();
        expect(RELATION_LORE.Mother).toBeTruthy();
        const grouped = RELATION_GROUPS.flatMap(([, kinds]) => kinds).sort();
        expect(grouped).toEqual(['Brother', 'Colleague', 'Father', 'Friend', 'Lover', 'Mother', 'Sister']);
    });
});

describe('Relation parameters differentiate the reading', () => {
    test('parents are directional and de-emphasize the marriage score; lovers do not', () => {
        expect(RELATION_PROFILES.Mother.directional).toBe(true);
        expect(RELATION_PROFILES.Father.directional).toBe(true);
        expect(RELATION_PROFILES.Friend.directional).toBe(false);
        expect(RELATION_PROFILES.Mother.vedic).toBe('minimal');
        expect(RELATION_PROFILES.Lover.vedic).toBe('full');
        expect(RELATION_PROFILES.Colleague.vedic).toBe('minimal');
    });

    const a = cosmicCoordinate('2000-01-01', '11:11', 'Lisbon, Portugal', 8);
    const b = cosmicCoordinate('1992-01-18', '07:36', 'Asuncion, Paraguay', -3);

    test('the same bond reads differently as Mother vs Friend', () => {
        const mother = readingFromPair(a, b, 'Mother');
        const friend = readingFromPair(a, b, 'Friend');

        expect(mother.lens.frame).not.toBe(friend.lens.frame);
        expect(mother.lens.directional).toBe(true);
        expect(friend.lens.directional).toBe(false);
        expect(mother.lens.reads).toContain('imprinting');
        expect(friend.lens.reads).toContain('loyalty');

        // The electromagnetic channel voice is relation-specific.
        expect(mother.lens.channelVoice.electromagnetic).toMatch(/imprint/i);
        expect(friend.lens.channelVoice.electromagnetic).not.toBe(mother.lens.channelVoice.electromagnetic);
    });

    test('numeric emphasis: every relation weights the four axes, unknown is neutral', () => {
        const AXES = ['channel', 'kin', 'archetype', 'lunation'];
        for (const rel of RELATIONS) {
            const e = RELATION_EMPHASIS[rel];
            expect(e).toBeTruthy();
            for (const ax of AXES) expect(typeof e[ax]).toBe('number');
        }
        const neutral = relationEmphasis('Nemesis');
        expect(neutral).toEqual({ channel: 1, kin: 1, archetype: 1, lunation: 1 });
        // The stated intent: channels louder for colleagues, lineage for family.
        expect(RELATION_EMPHASIS.Colleague.channel).toBeGreaterThan(RELATION_EMPHASIS.Mother.channel);
        expect(RELATION_EMPHASIS.Mother.archetype).toBeGreaterThan(RELATION_EMPHASIS.Colleague.archetype);
        expect(RELATION_EMPHASIS.Lover.lunation).toBeGreaterThan(RELATION_EMPHASIS.Colleague.lunation);
    });

    test('emphasis scales finding strength from a preserved base, and the lens reports it', () => {
        const r = readingFromPair(a, b, 'Colleague');
        expect(r.lens.emphasis.channel).toBe(RELATION_EMPHASIS.Colleague.channel);
        for (const f of r.findings) {
            expect(f.baseStrength).toBeDefined();
            const expected = Number((f.baseStrength * RELATION_EMPHASIS.Colleague[f.axis]).toFixed(3));
            expect(f.strength).toBeCloseTo(expected, 3);
        }
    });

    test('the same lunation finding outranks itself for a Lover vs a Colleague', () => {
        const lover = readingFromPair(a, b, 'Lover').findings.find(f => f.axis === 'lunation');
        const colleague = readingFromPair(a, b, 'Colleague').findings.find(f => f.axis === 'lunation');
        if (lover && colleague) {
            expect(lover.baseStrength).toBe(colleague.baseStrength); // same raw finding
            expect(lover.strength).toBeGreaterThan(colleague.strength); // weighted apart
        }
    });

    test('a dominance channel takes its medicine from the relationship', () => {
        const reads = {};
        for (const rel of ['Mother', 'Friend', 'Colleague']) {
            const r = readingFromPair(a, b, rel);
            const dom = r.findings.find(f => f.axis === 'channel' && f.mechanics === 'dominance');
            if (dom) reads[rel] = dom.medicine;
        }
        // If this pair has a dominance channel at all, the three readings differ.
        const values = Object.values(reads);
        if (values.length === 3) {
            expect(new Set(values).size).toBe(3);
            expect(reads.Mother).toMatch(/mother|conditioning/i);
        }
    });
});
