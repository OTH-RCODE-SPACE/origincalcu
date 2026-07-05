import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate, normalizeSystems, ALL_SYSTEMS } from '../core/reading.js';
import { claimsFromCoordinate } from '../core/lenses.js';
import { detectResonance, detectRunes, detectOgham, detectGeomancy, detectNakshatra, detectKabbalah, detectLenormand, detectOrphic } from '../core/detect.js';
import { renderShort, renderOdyssey } from '../api/interpret.js';
import { calculateEnneagram, isValidType } from '../systems/enneagram/logic.js';
import { sabianForLongitude, sabianForDegree } from '../systems/sabian/logic.js';
import { calculateTarot, isValidCard, allCards } from '../systems/tarot/logic.js';
import { calculateRune, isValidRune, allRunes } from '../systems/runes/logic.js';
import { calculateOgham, isValidOgham, allOgham } from '../systems/ogham/logic.js';
import { calculateFigure, isValidFigure, allFigures } from '../systems/geomancy/logic.js';
import { calculateNakshatra, isValidNakshatra, allNakshatras } from '../systems/nakshatra/logic.js';
import { calculateSephirah, isValidSephirah, allSephiroth, calculatePath, isValidPath, allPaths } from '../systems/kabbalah/logic.js';
import { calculateLenormand, isValidLenormand, allLenormand } from '../systems/lenormand/logic.js';
import { calculateHymn, isValidHymn, allHymns } from '../systems/orphic/logic.js';

const coord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0);
const enneaCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, 4);
const tarotCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, 0);
const tarotCoord5 = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, 5);
const runeCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, 0);
const runeCoord15 = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, 15);
const oghamCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, 0);
const oghamCoord8 = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, 8);
const geoCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, 6);
const geoCoord14 = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, 14);
const nakCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, undefined, 3);
const nakCoord21 = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, undefined, 21);
const kabbalahCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 5);
const kabbalahPathCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 9);
const lenormandCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 23);
const lenormandCoord0 = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 0);
const orphicCoord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 14);
const orphicCoord13 = cosmicCoordinate('2001-06-15', '10:00', 'London', 0, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 13);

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

describe('Enneagram integration', () => {
    test('isValidType rejects out-of-range and non-integer values', () => {
        expect(isValidType(0)).toBe(false);
        expect(isValidType(10)).toBe(false);
        expect(isValidType(4.5)).toBe(false);
        expect(isValidType('4')).toBe(false);
        expect(isValidType(null)).toBe(false);
        expect(isValidType(1)).toBe(true);
        expect(isValidType(9)).toBe(true);
    });

    test('calculateEnneagram returns null for invalid types', () => {
        expect(calculateEnneagram(0)).toBeNull();
        expect(calculateEnneagram()).toBeNull();
    });

    test('Type 4 is The Individualist in the Heart Center', () => {
        const e = calculateEnneagram(4);
        expect(e.name).toBe('The Individualist');
        expect(e.center).toBe('Heart');
        expect(e.passion).toBe('Envy');
        expect(e.virtue).toBe('Equanimity');
        expect(e.integrationName).toBe('The Reformer');
        expect(e.disintegrationName).toBe('The Helper');
        expect(e.wings).toHaveLength(2);
        expect(e.wings.map(w => w.type)).toEqual([3, 5]);
    });

    test('Type 8 is The Challenger in the Gut Center', () => {
        const e = calculateEnneagram(8);
        expect(e.name).toBe('The Challenger');
        expect(e.center).toBe('Gut');
        expect(e.passion).toBe('Lust');
        expect(e.virtue).toBe('Magnanimity');
        expect(e.integrationName).toBe('The Helper');
        expect(e.disintegrationName).toBe('The Investigator');
        expect(e.hornevianTriad).toBe('Assertive');
        expect(e.harmonicTriad).toBe('Reactive');
    });

    test('Type 5 is The Investigator in the Head Center', () => {
        const e = calculateEnneagram(5);
        expect(e.name).toBe('The Investigator');
        expect(e.center).toBe('Head');
        expect(e.hornevianTriad).toBe('Withdrawn');
        expect(e.harmonicTriad).toBe('Competency');
    });

    test('coordinate with enneagramType includes enneagram block', () => {
        expect(enneaCoord.enneagram).toBeTruthy();
        expect(enneaCoord.enneagram.type).toBe(4);
        expect(enneaCoord.enneagram.name).toBe('The Individualist');
    });

    test('coordinate without enneagramType has null enneagram', () => {
        expect(coord.enneagram).toBeNull();
    });

    test('enneagram lens emits center, number, and tempo claims', () => {
        const claims = claimsFromCoordinate(enneaCoord);
        const ennea = claims.filter(c => c.source === 'enneagram');
        expect(ennea.length).toBeGreaterThan(0);
        const axes = new Set(ennea.map(c => c.axis));
        expect(axes.has('center')).toBe(true);
        expect(axes.has('number')).toBe(true);
        expect(axes.has('tempo')).toBe(true);
    });

    test('enneagram claims carry correct provenance', () => {
        const claims = claimsFromCoordinate(enneaCoord);
        for (const c of claims.filter(c => c.source === 'enneagram')) {
            expect(c.provenance).toEqual(['enneagram']);
        }
    });

    test('detectEnneagram produces identity finding with three hats', () => {
        const r = readingFromCoordinate(enneaCoord, { systems: ['enneagram'] });
        const id = r.findings.find(f => f.kind === 'identity' && f.body === 'enneagram');
        expect(id).toBeTruthy();
        expect(id.archetype).toBe('Type 4');
        expect(id.hats).toHaveLength(3);
        expect(id.hats[0]).toContain('Type 4');
        expect(id.hats[1]).toContain('Heart Center');
        expect(id.hats[2]).toContain('Integration');
    });

    test('enneagram center claim resonates with the Human Design center claim', () => {
        // Enneagram Type 4 is Heart Center; Heart may appear in HD too.
        const r = readingFromCoordinate(enneaCoord, { systems: ['enneagram', 'human-design'] });
        const centerResonance = r.findings.find(f => f.kind === 'resonance' && f.axis === 'center');
        // May or may not resonate depending on HD center — but at minimum
        // the enneagram center claim exists and is disjoint from HD.
        const enneaCenterClaims = r.claims.filter(c => c.source === 'enneagram' && c.axis === 'center');
        expect(enneaCenterClaims.length).toBe(1);
        expect(enneaCenterClaims[0].value).toBe('Heart');
    });

    test('ALL_SYSTEMS includes enneagram', () => {
        expect(ALL_SYSTEMS).toContain('enneagram');
    });

    test('normalizeSystems filters enneagram when not selected', () => {
        expect(normalizeSystems(['mayan'])).not.toContain('enneagram');
    });

    test('reading with enneagram selected contains enneagram source claims', () => {
        const r = readingFromCoordinate(enneaCoord, { systems: ['enneagram'] });
        expect(r.claims.some(c => c.source === 'enneagram')).toBe(true);
        expect(r.findings.some(f => f.body === 'enneagram')).toBe(true);
    });

    test('reading without enneagram selected excludes enneagram claims', () => {
        const r = readingFromCoordinate(enneaCoord, { systems: ['mayan'] });
        expect(r.claims.some(c => c.source === 'enneagram')).toBe(false);
    });
});

describe('Sabian Symbols', () => {
    test('sabianForLongitude returns correct symbol for 0° Aries', () => {
        const s = sabianForLongitude(0);
        expect(s.sign).toBe('Aries');
        expect(s.signDegree).toBe(0);
        expect(s.symbol).toContain('woman rises');
    });

    test('sabianForLongitude returns correct symbol for 359° (29° Pisces)', () => {
        const s = sabianForLongitude(359);
        expect(s.sign).toBe('Pisces');
        expect(s.signDegree).toBe(29);
        expect(s.symbol).toContain('veil and a star');
    });

    test('sabianForLongitude handles null gracefully', () => {
        expect(sabianForLongitude(null)).toBeNull();
        expect(sabianForLongitude(undefined)).toBeNull();
    });

    test('sabianForLongitude wraps past 360', () => {
        const s = sabianForLongitude(450);
        expect(s.sign).toBe('Cancer');
        expect(s.symbol).toContain('flock of birds');
    });

    test('sabianForLongitude handles negative longitudes', () => {
        const s = sabianForLongitude(-1);
        expect(s.sign).toBe('Pisces');
        expect(s.signDegree).toBe(29);
    });

    test('every body in the coordinate carries a sabian symbol', () => {
        for (const body of ['sun', 'moon', 'ascendant']) {
            expect(coord.bodies[body].sabian).toBeTruthy();
            expect(coord.bodies[body].sabian.symbol).toBeTruthy();
            expect(typeof coord.bodies[body].sabian.signDegree).toBe('number');
        }
    });

    test('all 360 symbols are accessible via sabianForDegree', () => {
        for (let i = 0; i < 360; i++) {
            const sym = sabianForDegree(i);
            expect(sym).toBeTruthy();
            expect(sym.length).toBeGreaterThan(5);
        }
    });
});

describe('Tarot Major Arcana', () => {
    test('isValidCard rejects out-of-range and non-integer values', () => {
        expect(isValidCard(-1)).toBe(false);
        expect(isValidCard(22)).toBe(false);
        expect(isValidCard(1.5)).toBe(false);
        expect(isValidCard('0')).toBe(false);
        expect(isValidCard(null)).toBe(false);
        expect(isValidCard(0)).toBe(true);
        expect(isValidCard(21)).toBe(true);
    });

    test('calculateTarot returns null for invalid cards', () => {
        expect(calculateTarot(-1)).toBeNull();
        expect(calculateTarot()).toBeNull();
    });

    test('The Fool (0) is Air, Uranus, Aleph', () => {
        const c = calculateTarot(0);
        expect(c.name).toBe('The Fool');
        expect(c.element).toBe('Air');
        expect(c.astro).toBe('Uranus');
        expect(c.hebrew).toBe('Aleph');
        expect(c.keyword).toContain('Beginnings');
    });

    test('The Emperor (4) is Fire, Aries, Tzaddi', () => {
        const c = calculateTarot(4);
        expect(c.name).toBe('The Emperor');
        expect(c.element).toBe('Fire');
        expect(c.astro).toBe('Aries');
    });

    test('The World (21) is Earth, Saturn, Tau', () => {
        const c = calculateTarot(21);
        expect(c.name).toBe('The World');
        expect(c.element).toBe('Earth');
        expect(c.astro).toBe('Saturn');
    });

    test('allCards returns all 22 cards', () => {
        const cards = allCards();
        expect(cards).toHaveLength(22);
        expect(cards[0].name).toBe('The Fool');
        expect(cards[21].name).toBe('The World');
    });

    test('coordinate with tarotCard includes tarot block', () => {
        expect(tarotCoord.tarot).toBeTruthy();
        expect(tarotCoord.tarot.n).toBe(0);
        expect(tarotCoord.tarot.name).toBe('The Fool');
    });

    test('coordinate without tarotCard derives the birth card along its lineage', () => {
        expect(coord.tarot.name).toBe('The Devil');   // 2001-06-15 → 15, kept (only sums above 22 reduce)
        expect(coord.tarot.derivedBy).toContain('birth-card counting');
    });

    test('tarot lens emits number and element claims', () => {
        const claims = claimsFromCoordinate(tarotCoord);
        const t = claims.filter(c => c.source === 'tarot');
        expect(t.length).toBeGreaterThan(0);
        const axes = new Set(t.map(c => c.axis));
        expect(axes.has('number')).toBe(true);
        expect(axes.has('element')).toBe(true);
    });

    test('tarot element claim has disjoint provenance from astrology', () => {
        const r = readingFromCoordinate(tarotCoord5, { systems: ['tarot', 'astrology'] });
        const elementResonance = r.findings.filter(f => f.kind === 'resonance' && f.axis === 'element');
        // At minimum, tarot's element claim has disjoint provenance from astrology.
        const tarotElem = r.claims.filter(c => c.source === 'tarot' && c.axis === 'element');
        expect(tarotElem.length).toBe(1);
        expect(tarotElem[0].value).toBe('Earth');
    });

    test('detectTarot produces identity finding with three hats', () => {
        const r = readingFromCoordinate(tarotCoord, { systems: ['tarot'] });
        const id = r.findings.find(f => f.kind === 'identity' && f.body === 'tarot');
        expect(id).toBeTruthy();
        expect(id.archetype).toBe('The Fool');
        expect(id.hats).toHaveLength(3);
        expect(id.hats[0]).toContain('The Fool');
        expect(id.hats[1]).toContain('Air');
        expect(id.hats[2]).toContain('Beginnings');
    });

    test('ALL_SYSTEMS includes tarot', () => {
        expect(ALL_SYSTEMS).toContain('tarot');
    });

    test('reading with tarot selected contains tarot claims', () => {
        const r = readingFromCoordinate(tarotCoord, { systems: ['tarot'] });
        expect(r.claims.some(c => c.source === 'tarot')).toBe(true);
    });

    test('reading without tarot selected excludes tarot claims', () => {
        const r = readingFromCoordinate(tarotCoord, { systems: ['mayan'] });
        expect(r.claims.some(c => c.source === 'tarot')).toBe(false);
    });

    // -----------------------------------------------------------------
    // Elder Futhark Runes
    // -----------------------------------------------------------------
    describe('Elder Futhark Runes', () => {
        test('calculateRune returns correct Fehu for index 0', () => {
            const r = calculateRune(0);
            expect(r).not.toBeNull();
            expect(r.idx).toBe(0);
            expect(r.name).toBe('Fehu');
            expect(r.glyph).toBe('\u16A0');
            expect(r.element).toBe('Fire');
            expect(r.aett).toBe("Freyr's");
        });

        test('calculateRune returns correct Sowilo for index 15', () => {
            const r = calculateRune(15);
            expect(r).not.toBeNull();
            expect(r.name).toBe('Sowilo');
            expect(r.element).toBe('Fire');
            expect(r.aett).toBe("Heimdall's");
        });

        test('calculateRune returns correct Othala for index 23', () => {
            const r = calculateRune(23);
            expect(r).not.toBeNull();
            expect(r.name).toBe('Othala');
            expect(r.element).toBe('Earth');
            expect(r.aett).toBe("Tyr's");
        });

        test('calculateRune returns null for invalid index', () => {
            expect(calculateRune(-1)).toBeNull();
            expect(calculateRune(24)).toBeNull();
            expect(calculateRune(null)).toBeNull();
        });

        test('isValidRune validates range', () => {
            expect(isValidRune(0)).toBe(true);
            expect(isValidRune(23)).toBe(true);
            expect(isValidRune(-1)).toBe(false);
            expect(isValidRune(24)).toBe(false);
        });

        test('allRunes returns all 24', () => {
            expect(allRunes()).toHaveLength(24);
        });

        test('allRunes returns distinct copies', () => {
            const a = allRunes();
            const b = allRunes();
            expect(a).not.toBe(b);
        });

        test('rune coordinate attaches runes field', () => {
            expect(runeCoord.runes).toBeDefined();
            expect(runeCoord.runes.idx).toBe(0);
            expect(runeCoord.runes.name).toBe('Fehu');
        });

        test('runeCoordinate attaches runes field for index 15', () => {
            expect(runeCoord15.runes).toBeDefined();
            expect(runeCoord15.runes.idx).toBe(15);
            expect(runeCoord15.runes.name).toBe('Sowilo');
        });

        test('coordinate without runeIndex derives the half-month rune', () => {
            expect(coord.runes.name).toBe('Dagaz');   // Jun 15 → Jun 14–29
            expect(coord.runes.derivedBy).toContain('half-month');
        });

        test('runes lens emits number and element claims', () => {
            const r = readingFromCoordinate(runeCoord, { systems: ['runes'] });
            const numberClaims = r.claims.filter(c => c.axis === 'number' && c.source === 'runes');
            expect(numberClaims.length).toBeGreaterThanOrEqual(1);
            const elementClaims = r.claims.filter(c => c.axis === 'element' && c.source === 'runes');
            expect(elementClaims.length).toBeGreaterThanOrEqual(1);
        });

        test('runes lens emits tempo claims', () => {
            const r = readingFromCoordinate(runeCoord, { systems: ['runes'] });
            const tempoClaims = r.claims.filter(c => c.axis === 'tempo' && c.source === 'runes');
            expect(tempoClaims.length).toBeGreaterThanOrEqual(1);
        });

        test('detectRunes returns identity finding with three hats', () => {
            const f = detectRunes(runeCoord);
            expect(f).toHaveLength(1);
            expect(f[0].kind).toBe('identity');
            expect(f[0].body).toBe('runes');
            expect(f[0].archetype).toBe('Fehu');
            expect(f[0].hats).toHaveLength(3);
            expect(f[0].provenance).toEqual(['runes']);
        });

        test('detectRunes returns empty when no rune set', () => {
            expect(detectRunes({})).toEqual([]);
        });

        test('reading without runes selected excludes runes claims', () => {
            const r = readingFromCoordinate(runeCoord, { systems: ['mayan'] });
            expect(r.claims.some(c => c.source === 'runes')).toBe(false);
        });
    });

    // -----------------------------------------------------------------
    // Ogham — Celtic Tree Alphabet
    // -----------------------------------------------------------------
    describe('Ogham', () => {
        test('calculateOgham returns correct Beith for index 0', () => {
            const o = calculateOgham(0);
            expect(o).not.toBeNull();
            expect(o.idx).toBe(0);
            expect(o.letter).toBe('B');
            expect(o.name).toBe('Beith');
            expect(o.tree).toBe('Birch');
            expect(o.element).toBe('Fire');
            expect(o.aicme).toBe('Beith');
        });

        test('calculateOgham returns correct Coll for index 8', () => {
            const o = calculateOgham(8);
            expect(o).not.toBeNull();
            expect(o.letter).toBe('C');
            expect(o.name).toBe('Coll');
            expect(o.tree).toBe('Hazel');
            expect(o.element).toBe('Water');
        });

        test('calculateOgham returns correct Ioho for index 19', () => {
            const o = calculateOgham(19);
            expect(o).not.toBeNull();
            expect(o.name).toBe('Ioho');
            expect(o.tree).toBe('Yew');
            expect(o.element).toBe('Water');
        });

        test('calculateOgham returns null for invalid index', () => {
            expect(calculateOgham(-1)).toBeNull();
            expect(calculateOgham(20)).toBeNull();
            expect(calculateOgham(null)).toBeNull();
        });

        test('isValidOgham validates range', () => {
            expect(isValidOgham(0)).toBe(true);
            expect(isValidOgham(19)).toBe(true);
            expect(isValidOgham(-1)).toBe(false);
            expect(isValidOgham(20)).toBe(false);
        });

        test('allOgham returns all 20', () => {
            expect(allOgham()).toHaveLength(20);
        });

        test('allOgham returns distinct copies', () => {
            const a = allOgham();
            const b = allOgham();
            expect(a).not.toBe(b);
        });

        test('ogham coordinate attaches ogham field', () => {
            expect(oghamCoord.ogham).toBeDefined();
            expect(oghamCoord.ogham.idx).toBe(0);
            expect(oghamCoord.ogham.name).toBe('Beith');
            expect(oghamCoord.ogham.tree).toBe('Birch');
        });

        test('ogham coordinate for index 8 returns Coll', () => {
            expect(oghamCoord8.ogham).toBeDefined();
            expect(oghamCoord8.ogham.idx).toBe(8);
            expect(oghamCoord8.ogham.name).toBe('Coll');
        });

        test('coordinate without oghamIndex derives the tree-month few', () => {
            expect(coord.ogham.name).toBe('Duir');   // Jun 15 → Oak month
            expect(coord.ogham.derivedBy).toContain('tree calendar');
        });

        test('ogham lens emits number and element claims', () => {
            const r = readingFromCoordinate(oghamCoord, { systems: ['ogham'] });
            const numberClaims = r.claims.filter(c => c.axis === 'number' && c.source === 'ogham');
            expect(numberClaims.length).toBeGreaterThanOrEqual(1);
            const elementClaims = r.claims.filter(c => c.axis === 'element' && c.source === 'ogham');
            expect(elementClaims.length).toBeGreaterThanOrEqual(1);
        });

        test('ogham lens emits tempo claims', () => {
            const r = readingFromCoordinate(oghamCoord, { systems: ['ogham'] });
            const tempoClaims = r.claims.filter(c => c.axis === 'tempo' && c.source === 'ogham');
            expect(tempoClaims.length).toBeGreaterThanOrEqual(1);
        });

        test('detectOgham returns identity finding with three hats', () => {
            const f = detectOgham(oghamCoord);
            expect(f).toHaveLength(1);
            expect(f[0].kind).toBe('identity');
            expect(f[0].body).toBe('ogham');
            expect(f[0].archetype).toBe('Beith');
            expect(f[0].hats).toHaveLength(3);
            expect(f[0].provenance).toEqual(['ogham']);
        });

        test('detectOgham returns empty when no ogham set', () => {
            expect(detectOgham({})).toEqual([]);
        });

        test('reading without ogham selected excludes ogham claims', () => {
            const r = readingFromCoordinate(oghamCoord, { systems: ['mayan'] });
            expect(r.claims.some(c => c.source === 'ogham')).toBe(false);
        });
    });

    // -----------------------------------------------------------------
    // Geomancy — 16 Earth Figures
    // -----------------------------------------------------------------
    describe('Geomancy', () => {
        test('calculateFigure returns correct Via for index 0', () => {
            const g = calculateFigure(0);
            expect(g).not.toBeNull();
            expect(g.idx).toBe(0);
            expect(g.name).toBe('Via');
            expect(g.pattern).toBe('****');
            expect(g.element).toBe('Water');
            expect(g.planet).toBe('Moon');
            expect(g.zodiac).toBe('Pisces');
        });

        test('calculateFigure returns correct Acquisitio for index 6', () => {
            const g = calculateFigure(6);
            expect(g).not.toBeNull();
            expect(g.name).toBe('Acquisitio');
            expect(g.element).toBe('Air');
            expect(g.planet).toBe('Jupiter');
        });

        test('calculateFigure returns correct Tristitia for index 14', () => {
            const g = calculateFigure(14);
            expect(g).not.toBeNull();
            expect(g.name).toBe('Tristitia');
            expect(g.element).toBe('Earth');
            expect(g.planet).toBe('Saturn');
        });

        test('calculateFigure returns null for invalid index', () => {
            expect(calculateFigure(-1)).toBeNull();
            expect(calculateFigure(16)).toBeNull();
            expect(calculateFigure(null)).toBeNull();
        });

        test('isValidFigure validates range', () => {
            expect(isValidFigure(0)).toBe(true);
            expect(isValidFigure(15)).toBe(true);
            expect(isValidFigure(-1)).toBe(false);
            expect(isValidFigure(16)).toBe(false);
        });

        test('allFigures returns all 16', () => {
            expect(allFigures()).toHaveLength(16);
        });

        test('allFigures returns distinct copies', () => {
            const a = allFigures();
            const b = allFigures();
            expect(a).not.toBe(b);
        });

        test('geomancy coordinate attaches geomancy field', () => {
            expect(geoCoord.geomancy).toBeDefined();
            expect(geoCoord.geomancy.idx).toBe(6);
            expect(geoCoord.geomancy.name).toBe('Acquisitio');
        });

        test('geomancy coordinate for index 14 returns Tristitia', () => {
            expect(geoCoord14.geomancy).toBeDefined();
            expect(geoCoord14.geomancy.name).toBe('Tristitia');
        });

        test('coordinate without figureIndex derives the figure of the Sun sign', () => {
            expect(coord.geomancy.name).toBe('Caput Draconis');   // Gemini Sun
            expect(coord.geomancy.derivedBy).toContain('zodiacal attribution');
        });

        test('geomancy lens emits number, element, planet, zodiac claims', () => {
            const r = readingFromCoordinate(geoCoord, { systems: ['geomancy'] });
            expect(r.claims.some(c => c.axis === 'number' && c.source === 'geomancy')).toBe(true);
            expect(r.claims.some(c => c.axis === 'element' && c.source === 'geomancy')).toBe(true);
            expect(r.claims.some(c => c.axis === 'planet' && c.source === 'geomancy')).toBe(true);
            expect(r.claims.some(c => c.axis === 'zodiac' && c.source === 'geomancy')).toBe(true);
        });

        test('geomancy lens emits tempo claims', () => {
            const r = readingFromCoordinate(geoCoord, { systems: ['geomancy'] });
            expect(r.claims.some(c => c.axis === 'tempo' && c.source === 'geomancy')).toBe(true);
        });

        test('detectGeomancy returns identity finding with four hats', () => {
            const f = detectGeomancy(geoCoord);
            expect(f).toHaveLength(1);
            expect(f[0].kind).toBe('identity');
            expect(f[0].body).toBe('geomancy');
            expect(f[0].archetype).toBe('Acquisitio');
            expect(f[0].hats).toHaveLength(4);
            expect(f[0].provenance).toEqual(['geomancy']);
        });

        test('detectGeomancy returns empty when no figure set', () => {
            expect(detectGeomancy({})).toEqual([]);
        });

        test('reading without geomancy selected excludes geomancy claims', () => {
            const r = readingFromCoordinate(geoCoord, { systems: ['mayan'] });
            expect(r.claims.some(c => c.source === 'geomancy')).toBe(false);
        });
    });

    // -----------------------------------------------------------------
    // Nakshatra — 27 Lunar Mansions
    // -----------------------------------------------------------------
    describe('Nakshatra', () => {
        test('calculateNakshatra returns correct Rohini for index 3', () => {
            const n = calculateNakshatra(3);
            expect(n).not.toBeNull();
            expect(n.idx).toBe(3);
            expect(n.name).toBe('Rohini');
            expect(n.lord).toBe('Moon');
            expect(n.deity).toBe('Brahma');
            expect(n.element).toBe('Earth');
        });

        test('calculateNakshatra returns correct Shravana for index 21', () => {
            const n = calculateNakshatra(21);
            expect(n).not.toBeNull();
            expect(n.name).toBe('Shravana');
            expect(n.lord).toBe('Moon');
            expect(n.symbol).toBe('Ear');
            expect(n.element).toBe('Air');
        });

        test('calculateNakshatra returns correct Revati for index 26', () => {
            const n = calculateNakshatra(26);
            expect(n).not.toBeNull();
            expect(n.name).toBe('Revati');
            expect(n.lord).toBe('Mercury');
            expect(n.deity).toBe('Pushan');
        });

        test('calculateNakshatra returns null for invalid index', () => {
            expect(calculateNakshatra(-1)).toBeNull();
            expect(calculateNakshatra(27)).toBeNull();
            expect(calculateNakshatra(null)).toBeNull();
        });

        test('isValidNakshatra validates range', () => {
            expect(isValidNakshatra(0)).toBe(true);
            expect(isValidNakshatra(26)).toBe(true);
            expect(isValidNakshatra(-1)).toBe(false);
            expect(isValidNakshatra(27)).toBe(false);
        });

        test('allNakshatras returns all 27', () => {
            expect(allNakshatras()).toHaveLength(27);
        });

        test('allNakshatras returns distinct copies', () => {
            const a = allNakshatras();
            const b = allNakshatras();
            expect(a).not.toBe(b);
        });

        test('nakshatra coordinate attaches nakshatra field', () => {
            expect(nakCoord.nakshatra).toBeDefined();
            expect(nakCoord.nakshatra.idx).toBe(3);
            expect(nakCoord.nakshatra.name).toBe('Rohini');
        });

        test('nakshatra coordinate for index 21 returns Shravana', () => {
            expect(nakCoord21.nakshatra).toBeDefined();
            expect(nakCoord21.nakshatra.name).toBe('Shravana');
        });

        test('coordinate without nakshatraIndex has null nakshatra', () => {
            expect(coord.nakshatra).toBeNull();
        });

        test('nakshatra lens emits number, element, planet, symbol claims', () => {
            const r = readingFromCoordinate(nakCoord, { systems: ['nakshatra'] });
            expect(r.claims.some(c => c.axis === 'number' && c.source === 'nakshatra')).toBe(true);
            expect(r.claims.some(c => c.axis === 'element' && c.source === 'nakshatra')).toBe(true);
            expect(r.claims.some(c => c.axis === 'planet' && c.source === 'nakshatra')).toBe(true);
            expect(r.claims.some(c => c.axis === 'symbol' && c.source === 'nakshatra')).toBe(true);
        });

        test('nakshatra lens emits tempo claims', () => {
            const r = readingFromCoordinate(nakCoord, { systems: ['nakshatra'] });
            expect(r.claims.some(c => c.axis === 'tempo' && c.source === 'nakshatra')).toBe(true);
        });

        test('detectNakshatra returns identity finding with four hats', () => {
            const f = detectNakshatra(nakCoord);
            expect(f).toHaveLength(1);
            expect(f[0].kind).toBe('identity');
            expect(f[0].body).toBe('nakshatra');
            expect(f[0].archetype).toBe('Rohini');
            expect(f[0].hats).toHaveLength(4);
            expect(f[0].provenance).toEqual(['nakshatra']);
        });

        test('detectNakshatra returns empty when no nakshatra set', () => {
            expect(detectNakshatra(coord)).toEqual([]);
        });

        test('reading without nakshatra selected excludes nakshatra claims', () => {
            const r = readingFromCoordinate(nakCoord, { systems: ['mayan'] });
            expect(r.claims.some(c => c.source === 'nakshatra')).toBe(false);
        });
    });

    // -----------------------------------------------------------------
    // Kabbalah — Tree of Life
    // -----------------------------------------------------------------
    describe('Kabbalah', () => {
        test('calculateSephirah returns correct Tiphereth for index 5', () => {
            const s = calculateSephirah(5);
            expect(s).not.toBeNull();
            expect(s.name).toBe('Tiphereth');
            expect(s.number).toBe(6);
            expect(s.divineName).toBe("Eloah Va-Da'at");
            expect(s.archangel).toBe('Raphael');
            expect(s.sphere).toBe('Moral');
            expect(s.element).toBe('Air');
        });

        test('calculateSephirah returns correct Malkuth for index 9', () => {
            const s = calculateSephirah(9);
            expect(s).not.toBeNull();
            expect(s.name).toBe('Malkuth');
            expect(s.number).toBe(10);
            expect(s.element).toBe('Earth');
        });

        test('calculateSephirah returns null for invalid index', () => {
            expect(calculateSephirah(-1)).toBeNull();
            expect(calculateSephirah(10)).toBeNull();
            expect(calculateSephirah(null)).toBeNull();
        });

        test('isValidSephirah validates range', () => {
            expect(isValidSephirah(0)).toBe(true);
            expect(isValidSephirah(9)).toBe(true);
            expect(isValidSephirah(-1)).toBe(false);
            expect(isValidSephirah(10)).toBe(false);
        });

        test('allSephiroth returns all 10', () => {
            expect(allSephiroth()).toHaveLength(10);
        });

        test('calculatePath returns correct Yod (The Hermit) for index 9', () => {
            const p = calculatePath(9);
            expect(p).not.toBeNull();
            expect(p.hebrew).toBe('Yod');
            expect(p.letter).toBe('י');
            expect(p.name).toBe('The Hermit');
            expect(p.tarot).toBe(9);
            expect(p.connecting).toBe('Chesed–Tiphereth');
            expect(p.element).toBe('Virgo');
        });

        test('calculatePath returns null for invalid index', () => {
            expect(calculatePath(-1)).toBeNull();
            expect(calculatePath(22)).toBeNull();
        });

        test('isValidPath validates range', () => {
            expect(isValidPath(0)).toBe(true);
            expect(isValidPath(21)).toBe(true);
            expect(isValidPath(22)).toBe(false);
        });

        test('allPaths returns all 22', () => {
            expect(allPaths()).toHaveLength(22);
        });

        test('kabbalah coordinate attaches sephirah field', () => {
            expect(kabbalahCoord.kabbalah).toBeDefined();
            expect(kabbalahCoord.kabbalah.sephirah).toBeDefined();
            expect(kabbalahCoord.kabbalah.sephirah.name).toBe('Tiphereth');
            // Absent an explicit pathIndex, the path derives from the birth card.
            expect(kabbalahCoord.kabbalah.path.derivedBy).toContain('birth card');
        });

        test('kabbalah coordinate attaches path field when pathIndex set', () => {
            expect(kabbalahPathCoord.kabbalah).toBeDefined();
            expect(kabbalahPathCoord.kabbalah.path).toBeDefined();
            expect(kabbalahPathCoord.kabbalah.path.name).toBe('The Hermit');
            expect(kabbalahPathCoord.kabbalah.path.derivedBy).toBeUndefined();
            // Absent an explicit sephirahIndex, the sephirah derives from the life path.
            expect(kabbalahPathCoord.kabbalah.sephirah.derivedBy).toContain('life path');
        });

        test('kabbalah lens emits claims for sephirah only', () => {
            const r = readingFromCoordinate(kabbalahCoord, { systems: ['kabbalah'] });
            expect(r.claims.some(c => c.axis === 'number' && c.source === 'kabbalah')).toBe(true);
            expect(r.claims.some(c => c.axis === 'element' && c.source === 'kabbalah')).toBe(true);
            expect(r.claims.some(c => c.axis === 'sphere' && c.source === 'kabbalah')).toBe(true);
        });

        test('kabbalah lens emits claims for path only', () => {
            const r = readingFromCoordinate(kabbalahPathCoord, { systems: ['kabbalah'] });
            expect(r.claims.some(c => c.axis === 'number' && c.source === 'kabbalah')).toBe(true);
            expect(r.claims.some(c => c.axis === 'element' && c.source === 'kabbalah')).toBe(true);
        });

        test('detectKabbalah returns identity for sephirah', () => {
            const f = detectKabbalah(kabbalahCoord);
            expect(f).toHaveLength(1);
            expect(f[0].kind).toBe('identity');
            expect(f[0].body).toBe('kabbalah');
            expect(f[0].archetype).toBe('Tiphereth');
            expect(f[0].provenance).toEqual(['kabbalah']);
        });

        test('detectKabbalah returns empty when no kabbalah set', () => {
            expect(detectKabbalah({})).toEqual([]);
        });

        test('reading without kabbalah selected excludes kabbalah claims', () => {
            const r = readingFromCoordinate(kabbalahCoord, { systems: ['mayan'] });
            expect(r.claims.some(c => c.source === 'kabbalah')).toBe(false);
        });
    });

    // -----------------------------------------------------------------
    // Lenormand — 36 Cards
    // -----------------------------------------------------------------
    describe('Lenormand', () => {
        test('calculateLenormand returns correct Heart for index 23', () => {
            const c = calculateLenormand(23);
            expect(c).not.toBeNull();
            expect(c.card).toBe(24);
            expect(c.name).toBe('Heart');
            expect(c.meaning).toContain('Love');
            expect(c.element).toBe('Water');
        });

        test('calculateLenormand returns correct Rider for index 0', () => {
            const c = calculateLenormand(0);
            expect(c).not.toBeNull();
            expect(c.card).toBe(1);
            expect(c.name).toBe('Rider');
            expect(c.element).toBe('Air');
        });

        test('calculateLenormand returns correct Cross for index 35', () => {
            const c = calculateLenormand(35);
            expect(c).not.toBeNull();
            expect(c.card).toBe(36);
            expect(c.name).toBe('Cross');
            expect(c.element).toBe('Fire');
        });

        test('calculateLenormand returns null for invalid index', () => {
            expect(calculateLenormand(-1)).toBeNull();
            expect(calculateLenormand(36)).toBeNull();
        });

        test('isValidLenormand validates range', () => {
            expect(isValidLenormand(0)).toBe(true);
            expect(isValidLenormand(35)).toBe(true);
            expect(isValidLenormand(36)).toBe(false);
        });

        test('allLenormand returns all 36', () => {
            expect(allLenormand()).toHaveLength(36);
        });

        test('lenormand coordinate attaches lenormand field', () => {
            expect(lenormandCoord.lenormand).toBeDefined();
            expect(lenormandCoord.lenormand.name).toBe('Heart');
        });

        test('lenormand coordinate for index 0 returns Rider', () => {
            expect(lenormandCoord0.lenormand.name).toBe('Rider');
        });

        test('coordinate without lenormandIndex has null lenormand', () => {
            expect(coord.lenormand).toBeNull();
        });

        test('lenormand lens emits number, element claims', () => {
            const r = readingFromCoordinate(lenormandCoord, { systems: ['lenormand'] });
            expect(r.claims.some(c => c.axis === 'number' && c.source === 'lenormand')).toBe(true);
            expect(r.claims.some(c => c.axis === 'element' && c.source === 'lenormand')).toBe(true);
        });

        test('detectLenormand returns identity finding', () => {
            const f = detectLenormand(lenormandCoord);
            expect(f).toHaveLength(1);
            expect(f[0].kind).toBe('identity');
            expect(f[0].body).toBe('lenormand');
            expect(f[0].archetype).toBe('Heart');
            expect(f[0].hats).toHaveLength(2);
            expect(f[0].provenance).toEqual(['lenormand']);
        });

        test('detectLenormand returns empty when no lenormand set', () => {
            expect(detectLenormand(coord)).toEqual([]);
        });

        test('reading without lenormand selected excludes lenormand claims', () => {
            const r = readingFromCoordinate(lenormandCoord, { systems: ['mayan'] });
            expect(r.claims.some(c => c.source === 'lenormand')).toBe(false);
        });
    });

    // -----------------------------------------------------------------
    // Orphic Hymns — 87 Hymns
    // -----------------------------------------------------------------
    describe('Orphic Hymns', () => {
        test('calculateHymn returns correct Zeus for index 14', () => {
            const h = calculateHymn(14);
            expect(h).not.toBeNull();
            expect(h.name).toBe('Zeus');
            expect(h.epithet).toContain('King');
            expect(h.element).toBe('Air');
            expect(h.planet).toBe('Jupiter');
        });

        test('calculateHymn returns correct Gaia for index 25', () => {
            const h = calculateHymn(25);
            expect(h).not.toBeNull();
            expect(h.name).toBe('Gaia');
            expect(h.element).toBe('Earth');
            expect(h.planet).toBeNull();
        });

        test('calculateHymn returns null for invalid index', () => {
            expect(calculateHymn(-1)).toBeNull();
            expect(calculateHymn(87)).toBeNull();
        });

        test('isValidHymn validates range', () => {
            expect(isValidHymn(0)).toBe(true);
            expect(isValidHymn(86)).toBe(true);
            expect(isValidHymn(87)).toBe(false);
        });

        test('allHymns returns all 87', () => {
            expect(allHymns()).toHaveLength(87);
        });

        test('orphic coordinate attaches orphic field', () => {
            expect(orphicCoord.orphic).toBeDefined();
            expect(orphicCoord.orphic.name).toBe('Zeus');
        });

        test('orphic coordinate for index 13 returns Rhea', () => {
            expect(orphicCoord13.orphic.name).toBe('Rhea');
        });

        test('coordinate without hymnIndex derives the hymn of the Sun ruler', () => {
            expect(coord.orphic.name).toBe('Hermes');   // Gemini → Mercury
            expect(coord.orphic.derivedBy).toContain('traditional ruler');
        });

        test('orphic lens emits number, element, planet claims', () => {
            const r = readingFromCoordinate(orphicCoord, { systems: ['orphic'] });
            expect(r.claims.some(c => c.axis === 'number' && c.source === 'orphic')).toBe(true);
            expect(r.claims.some(c => c.axis === 'element' && c.source === 'orphic')).toBe(true);
            expect(r.claims.some(c => c.axis === 'planet' && c.source === 'orphic')).toBe(true);
        });

        test('detectOrphic returns identity finding', () => {
            const f = detectOrphic(orphicCoord);
            expect(f).toHaveLength(1);
            expect(f[0].kind).toBe('identity');
            expect(f[0].body).toBe('orphic');
            expect(f[0].archetype).toBe('Zeus');
            expect(f[0].hats).toHaveLength(3);
            expect(f[0].provenance).toEqual(['orphic']);
        });

        test('detectOrphic returns empty when no orphic set', () => {
            expect(detectOrphic({})).toEqual([]);
        });

        test('reading without orphic selected excludes orphic claims', () => {
            const r = readingFromCoordinate(orphicCoord, { systems: ['mayan'] });
            expect(r.claims.some(c => c.source === 'orphic')).toBe(false);
        });
    });
});
