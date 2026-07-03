/**
 * Ogham — 20 primary tree-letters (feda) of the Celtic oracle.
 * Each carries a letter, tree name, meaning, element, colour, and aicme.
 *
 * Provenance is always ['ogham'], fully disjoint from every
 * sky-based measurement — like Runes, this is a willed divination.
 */

const OGHAM = [
    { idx: 0,  letter: 'B', name: 'Beith',     tree: 'Birch',     meaning: 'Birth, beginnings, purification',     element: 'Fire',   colour: 'White',   aicme: 'Beith' },
    { idx: 1,  letter: 'L', name: 'Luis',      tree: 'Rowan',     meaning: 'Quickening, protection, inspiration',   element: 'Air',    colour: 'Red',     aicme: 'Beith' },
    { idx: 2,  letter: 'F', name: 'Fearn',     tree: 'Alder',     meaning: 'Strength, courage, the warrior',        element: 'Fire',   colour: 'Crimson', aicme: 'Beith' },
    { idx: 3,  letter: 'S', name: 'Saille',    tree: 'Willow',    meaning: 'Intuition, cycles, the moon',           element: 'Water',  colour: 'Silver',  aicme: 'Beith' },
    { idx: 4,  letter: 'N', name: 'Nion',      tree: 'Ash',       meaning: 'The world-tree, connection, passage',   element: 'Earth',  colour: 'Green',   aicme: 'Beith' },
    { idx: 5,  letter: 'H', name: 'Huathe',    tree: 'Hawthorn',  meaning: 'Fertility, restraint, the thorn',       element: 'Fire',   colour: 'Grey',    aicme: 'Huathe' },
    { idx: 6,  letter: 'D', name: 'Duir',      tree: 'Oak',       meaning: 'Strength, endurance, kingship',         element: 'Earth',  colour: 'Brown',   aicme: 'Huathe' },
    { idx: 7,  letter: 'T', name: 'Tinne',     tree: 'Holly',     meaning: 'Protection, balance, the sacred king',  element: 'Earth',  colour: 'Green',   aicme: 'Huathe' },
    { idx: 8,  letter: 'C', name: 'Coll',      tree: 'Hazel',     meaning: 'Wisdom, poetry, the salmon of knowldege', element: 'Water', colour: 'Purple',  aicme: 'Huathe' },
    { idx: 9,  letter: 'Q', name: 'Quert',     tree: 'Apple',     meaning: 'Choice, love, the otherworld',          element: 'Earth',  colour: 'Green',   aicme: 'Huathe' },
    { idx: 10, letter: 'M', name: 'Muin',      tree: 'Vine',      meaning: 'Harvest, joy, the spiral',              element: 'Air',    colour: 'Gold',    aicme: 'Muin' },
    { idx: 11, letter: 'G', name: 'Gort',      tree: 'Ivy',       meaning: 'Tenacity, growth, the binding',         element: 'Earth',  colour: 'Green',   aicme: 'Muin' },
    { idx: 12, letter: 'NG',name: 'nGéatal',   tree: 'Broom',     meaning: 'Purity, craft, the broom',              element: 'Fire',   colour: 'Yellow',  aicme: 'Muin' },
    { idx: 13, letter: 'Z', name: 'Straif',    tree: 'Blackthorn', meaning: 'Challenge, fate, the dark thorn',      element: 'Water',  colour: 'Black',   aicme: 'Muin' },
    { idx: 14, letter: 'R', name: 'Ruis',      tree: 'Elder',     meaning: 'Endings, transition, the crone',        element: 'Water',  colour: 'Red',     aicme: 'Muin' },
    { idx: 15, letter: 'A', name: 'Ailm',      tree: 'Fir / Pine', meaning: 'Clarity, perspective, the high place',  element: 'Air',    colour: 'White',   aicme: 'Ailm' },
    { idx: 16, letter: 'O', name: 'Onn',       tree: 'Gorse',     meaning: 'Light, hope, the golden dawn',          element: 'Fire',   colour: 'Gold',    aicme: 'Ailm' },
    { idx: 17, letter: 'U', name: 'Úr',        tree: 'Heather',   meaning: 'Healing, the earth, the deep well',     element: 'Earth',  colour: 'Purple',  aicme: 'Ailm' },
    { idx: 18, letter: 'E', name: 'Eadhadh',   tree: 'Aspen',     meaning: 'Endurance, trembling, the threshold',   element: 'Air',    colour: 'Silver',  aicme: 'Ailm' },
    { idx: 19, letter: 'I', name: 'Ioho',      tree: 'Yew',       meaning: 'Death, rebirth, the eternal',           element: 'Water',  colour: 'Dark Green', aicme: 'Ailm' },
];

export function isValidOgham(n) {
    return Number.isInteger(n) && n >= 0 && n <= 19;
}

export function calculateOgham(oghamIndex) {
    if (!isValidOgham(oghamIndex)) return null;
    return { ...OGHAM[oghamIndex] };
}

export function allOgham() {
    return OGHAM.map(f => ({ ...f }));
}
