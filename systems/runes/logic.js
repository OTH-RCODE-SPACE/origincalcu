/**
 * Elder Futhark — 24 runes. A user-supplied rune index (0–23)
 * resolved into name, glyph, element, meaning, and ætt.
 *
 * Provenance is always ['runes'], disjoint from every sky-based
 * measurement.
 */

const RUNES = [
    { idx: 0,  glyph: '\u16A0', name: 'Fehu',     meaning: 'Cattle, wealth, abundance',        element: 'Fire',   aett: "Freyr's" },
    { idx: 1,  glyph: '\u16A2', name: 'Uruz',     meaning: 'Aurochs, strength, endurance',     element: 'Earth',  aett: "Freyr's" },
    { idx: 2,  glyph: '\u16A6', name: 'Thurisaz', meaning: 'Giant, thorn, defence',            element: 'Fire',   aett: "Freyr's" },
    { idx: 3,  glyph: '\u16A8', name: 'Ansuz',    meaning: 'God, message, inspiration',        element: 'Air',    aett: "Freyr's" },
    { idx: 4,  glyph: '\u16B1', name: 'Raidho',   meaning: 'Wagon, journey, rhythm',           element: 'Fire',   aett: "Freyr's" },
    { idx: 5,  glyph: '\u16B2', name: 'Kenaz',    meaning: 'Torch, fire, creativity',          element: 'Fire',   aett: "Freyr's" },
    { idx: 6,  glyph: '\u16B7', name: 'Gebo',     meaning: 'Gift, partnership, generosity',    element: 'Air',    aett: "Freyr's" },
    { idx: 7,  glyph: '\u16B9', name: 'Wunjo',    meaning: 'Joy, harmony, kinship',            element: 'Air',    aett: "Freyr's" },
    { idx: 8,  glyph: '\u16BA', name: 'Hagalaz',  meaning: 'Hail, disruption, crisis',         element: 'Water',  aett: "Heimdall's" },
    { idx: 9,  glyph: '\u16BE', name: 'Naudhiz',  meaning: 'Need, constraint, resilience',     element: 'Fire',   aett: "Heimdall's" },
    { idx: 10, glyph: '\u16C1', name: 'Isa',      meaning: 'Ice, stillness, clarity',          element: 'Water',  aett: "Heimdall's" },
    { idx: 11, glyph: '\u16C3', name: 'Jera',     meaning: 'Year, harvest, cycles',            element: 'Earth',  aett: "Heimdall's" },
    { idx: 12, glyph: '\u16C7', name: 'Eihwaz',   meaning: 'Yew, endurance, the axis',         element: 'Earth',  aett: "Heimdall's" },
    { idx: 13, glyph: '\u16C8', name: 'Perthro',  meaning: 'Lot-cup, fate, the unknown',       element: 'Water',  aett: "Heimdall's" },
    { idx: 14, glyph: '\u16C9', name: 'Algiz',    meaning: 'Elk, protection, connection',      element: 'Air',    aett: "Heimdall's" },
    { idx: 15, glyph: '\u16CA', name: 'Sowilo',   meaning: 'Sun, victory, wholeness',          element: 'Fire',   aett: "Heimdall's" },
    { idx: 16, glyph: '\u16CF', name: 'Tiwaz',    meaning: 'Tyr, justice, the warrior',        element: 'Fire',   aett: "Tyr's" },
    { idx: 17, glyph: '\u16D2', name: 'Berkano',  meaning: 'Birch, growth, renewal',           element: 'Earth',  aett: "Tyr's" },
    { idx: 18, glyph: '\u16D6', name: 'Ehwaz',    meaning: 'Horse, trust, partnership',        element: 'Earth',  aett: "Tyr's" },
    { idx: 19, glyph: '\u16D7', name: 'Mannaz',   meaning: 'Human, the self, community',       element: 'Air',    aett: "Tyr's" },
    { idx: 20, glyph: '\u16DA', name: 'Laguz',    meaning: 'Water, flow, intuition',           element: 'Water',  aett: "Tyr's" },
    { idx: 21, glyph: '\u16DC', name: 'Ingwaz',   meaning: 'Ing, fertility, the seed',         element: 'Earth',  aett: "Tyr's" },
    { idx: 22, glyph: '\u16DE', name: 'Dagaz',    meaning: 'Day, awakening, breakthrough',     element: 'Fire',   aett: "Tyr's" },
    { idx: 23, glyph: '\u16DF', name: 'Othala',   meaning: 'Ancestral property, heritage',     element: 'Earth',  aett: "Tyr's" },
];

export function isValidRune(n) {
    return Number.isInteger(n) && n >= 0 && n <= 23;
}

export function calculateRune(runeIndex) {
    if (!isValidRune(runeIndex)) return null;
    return { ...RUNES[runeIndex] };
}

export function allRunes() {
    return RUNES.map(r => ({ ...r }));
}

// The runic half-month calendar: 24 runes, each ruling roughly fifteen days,
// Fehu opening at midsummer's wane (Jun 29). Start dates in year order; a
// date before Jan 13 belongs to Eihwaz, whose half-month wraps the year end.
const HALF_MONTHS = [
    { m: 1,  d: 13, idx: 13 },  // Perthro
    { m: 1,  d: 28, idx: 14 },  // Algiz
    { m: 2,  d: 13, idx: 15 },  // Sowilo
    { m: 2,  d: 27, idx: 16 },  // Tiwaz
    { m: 3,  d: 14, idx: 17 },  // Berkano
    { m: 3,  d: 30, idx: 18 },  // Ehwaz
    { m: 4,  d: 14, idx: 19 },  // Mannaz
    { m: 4,  d: 29, idx: 20 },  // Laguz
    { m: 5,  d: 14, idx: 21 },  // Ingwaz
    { m: 5,  d: 29, idx: 23 },  // Othala
    { m: 6,  d: 14, idx: 22 },  // Dagaz
    { m: 6,  d: 29, idx: 0 },   // Fehu
    { m: 7,  d: 14, idx: 1 },   // Uruz
    { m: 7,  d: 29, idx: 2 },   // Thurisaz
    { m: 8,  d: 13, idx: 3 },   // Ansuz
    { m: 8,  d: 29, idx: 4 },   // Raidho
    { m: 9,  d: 13, idx: 5 },   // Kenaz
    { m: 9,  d: 28, idx: 6 },   // Gebo
    { m: 10, d: 13, idx: 7 },   // Wunjo
    { m: 10, d: 28, idx: 8 },   // Hagalaz
    { m: 11, d: 13, idx: 9 },   // Naudhiz
    { m: 11, d: 28, idx: 10 },  // Isa
    { m: 12, d: 13, idx: 11 },  // Jera
    { m: 12, d: 28, idx: 12 },  // Eihwaz
];

/**
 * The birth rune — the Elder Futhark half-month calendar: the rune whose
 * half-month holds the birth date. A derived block is the natal default;
 * an explicit rune always overrides.
 */
export function deriveRune(dateStr) {
    const m = String(dateStr || '').match(/^\d{4}-(\d{2})-(\d{2})/);
    if (!m) return null;
    const [month, day] = [Number(m[1]), Number(m[2])];
    let ruling = HALF_MONTHS[HALF_MONTHS.length - 1]; // before Jan 13 → Eihwaz
    for (const hm of HALF_MONTHS) {
        if (month > hm.m || (month === hm.m && day >= hm.d)) ruling = hm;
    }
    return { ...RUNES[ruling.idx], derivedBy: 'the Elder Futhark half-month calendar — the rune whose half-month holds the birth date' };
}
