import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { claimsFromCoordinate } from '../core/lenses.js';
import { deriveBirthCard } from '../systems/tarot/logic.js';
import { deriveRune } from '../systems/runes/logic.js';
import { deriveOgham } from '../systems/ogham/logic.js';
import { deriveFigure } from '../systems/geomancy/logic.js';
import { deriveHymn } from '../systems/orphic/logic.js';
import { deriveSephirah, derivePathFromBirthCard } from '../systems/kabbalah/logic.js';

describe('The stated lineages — each derivation is a tradition, not a hash', () => {
    test('tarot: the birth-card counting', () => {
        expect(deriveBirthCard('1987-03-03').name).toBe('The Emperor');   // 31 → 4
        expect(deriveBirthCard('1987-03-03').derivedBy).toContain('birth-card counting');
        // A sum landing exactly on 22 is The Fool.
        expect(deriveBirthCard('2000-09-29').name).toBe('The Fool');       // 22 → 0
        expect(deriveBirthCard('')).toBe(null);
    });

    test('runes: the half-month calendar, with boundaries and the year-end wrap', () => {
        expect(deriveRune('1987-03-03').name).toBe('Tiwaz');    // Feb 27 – Mar 14
        expect(deriveRune('1990-02-27').name).toBe('Tiwaz');    // first day
        expect(deriveRune('1990-02-26').name).toBe('Sowilo');   // day before
        expect(deriveRune('1990-01-05').name).toBe('Eihwaz');   // Dec 28 wraps the year
        expect(deriveRune('1990-12-30').name).toBe('Eihwaz');
        expect(deriveRune('1990-06-29').name).toBe('Fehu');     // the calendar's opening
        expect(deriveRune('not-a-date')).toBe(null);
    });

    test('ogham: the tree calendar, the nameless day, and the Beith wrap', () => {
        expect(deriveOgham('1987-03-03').name).toBe('Nion');    // Feb 18 – Mar 17, the Ash
        expect(deriveOgham('1990-12-23').name).toBe('Ioho');    // the nameless day → the Yew
        expect(deriveOgham('1990-12-24').name).toBe('Beith');   // midwinter birch
        expect(deriveOgham('1990-01-15').name).toBe('Beith');   // Beith wraps the year
        expect(deriveOgham('1990-01-21').name).toBe('Luis');
    });

    test('geomancy: the figure whose zodiac holds the Sun, ruler tie-break, ruler stand-in', () => {
        expect(deriveFigure('Pisces').name).toBe('Via');
        // Three figures hold Leo; the Sun rules Leo, so a Sun figure wins.
        expect(deriveFigure('Leo').name).toBe('Fortuna Maior');
        // No figure holds Aries — its ruler's (Mars) first figure stands in.
        const aries = deriveFigure('Aries');
        expect(aries.name).toBe('Amissio');
        expect(aries.derivedBy).toContain('stands in');
        expect(deriveFigure('Atlantis')).toBe(null);
    });

    test('orphic: the hymn of the traditional ruler, element tie-break', () => {
        expect(deriveHymn('Pisces', 'Water').name).toBe('Zeus');          // Jupiter; no Water hymn → first
        expect(deriveHymn('Pisces', 'Fire').name).toBe('Thunder Zeus');   // Jupiter; Fire matches
        expect(deriveHymn('Leo', 'Fire').name).toBe('Helios');            // Sun → the Sun hymn
        expect(deriveHymn(null)).toBe(null);
    });

    test('kabbalah: sephirah of the life path, path of the birth card', () => {
        expect(deriveSephirah('1987-03-03').name).toBe('Chesed');          // life path 4
        // A master life path grounds onto the Tree: 22 → 4 → Chesed.
        const master = deriveSephirah('2000-09-29');
        expect(master.name).toBe('Chesed');
        expect(master.derivedBy).toContain('master 22');
        expect(derivePathFromBirthCard(4).name).toBe('The Emperor');       // He, Chokmah–Tiphereth
        expect(derivePathFromBirthCard(99)).toBe(null);
    });

    test('every derivation is deterministic', () => {
        for (const fn of [() => deriveBirthCard('1987-03-03'), () => deriveRune('1987-03-03'),
                          () => deriveOgham('1987-03-03'), () => deriveFigure('Pisces'),
                          () => deriveHymn('Pisces', 'Water'), () => deriveSephirah('1987-03-03')]) {
            expect(fn()).toEqual(fn());
        }
    });
});

describe('The coordinate — every tradition speaks, or is asked', () => {
    const bare = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);

    test('a bare coordinate carries every derivable block, each naming its lineage', () => {
        for (const k of ['tarot', 'runes', 'ogham', 'geomancy', 'orphic']) {
            expect(bare[k], k).toBeTruthy();
            expect(typeof bare[k].derivedBy, k).toBe('string');
        }
        expect(bare.kabbalah.sephirah.derivedBy).toContain('life path');
        expect(bare.kabbalah.path.derivedBy).toContain('birth card');
    });

    test('enneagram and lenormand are never derived — testimony, not computation', () => {
        expect(bare.enneagram).toBe(null);
        expect(bare.lenormand).toBe(null);
    });

    test('an explicit index always overrides the derivation', () => {
        const chosen = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8, undefined, 4, 0, 0, 3, 0, 1, 5, 14, 23, 14);
        expect(chosen.tarot.name).toBe('The Fool');
        expect(chosen.tarot.derivedBy).toBeUndefined();
        expect(chosen.runes.idx).toBe(0);
        expect(chosen.orphic.idx).toBe(14);
    });

    test('the once-silent lenses now claim on a bare coordinate', () => {
        const sources = new Set(claimsFromCoordinate(bare).map(c => c.source));
        for (const s of ['tarot', 'runes', 'ogham', 'geomancy', 'orphic', 'kabbalah']) {
            expect(sources.has(s), s).toBe(true);
        }
    });
});
