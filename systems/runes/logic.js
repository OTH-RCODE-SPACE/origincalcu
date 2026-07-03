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
