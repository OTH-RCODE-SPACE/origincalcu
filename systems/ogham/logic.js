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

// The Celtic tree calendar (Beth-Luis-Nion, after Graves): thirteen
// twenty-eight-day tree months beginning at midwinter, plus the nameless
// day (Dec 23), which belongs to Ioho, the yew — death and rebirth.
const TREE_MONTHS = [
    { m: 1,  d: 21, idx: 1 },   // Luis (Rowan)      Jan 21 – Feb 17
    { m: 2,  d: 18, idx: 4 },   // Nion (Ash)        Feb 18 – Mar 17
    { m: 3,  d: 18, idx: 2 },   // Fearn (Alder)     Mar 18 – Apr 14
    { m: 4,  d: 15, idx: 3 },   // Saille (Willow)   Apr 15 – May 12
    { m: 5,  d: 13, idx: 5 },   // Huathe (Hawthorn) May 13 – Jun 9
    { m: 6,  d: 10, idx: 6 },   // Duir (Oak)        Jun 10 – Jul 7
    { m: 7,  d: 8,  idx: 7 },   // Tinne (Holly)     Jul 8 – Aug 4
    { m: 8,  d: 5,  idx: 8 },   // Coll (Hazel)      Aug 5 – Sep 1
    { m: 9,  d: 2,  idx: 10 },  // Muin (Vine)       Sep 2 – Sep 29
    { m: 9,  d: 30, idx: 11 },  // Gort (Ivy)        Sep 30 – Oct 27
    { m: 10, d: 28, idx: 12 },  // nGéatal (Broom)   Oct 28 – Nov 24
    { m: 11, d: 25, idx: 14 },  // Ruis (Elder)      Nov 25 – Dec 22
    { m: 12, d: 23, idx: 19 },  // Ioho (Yew)        Dec 23 — the nameless day
    { m: 12, d: 24, idx: 0 },   // Beith (Birch)     Dec 24 – Jan 20
];

/**
 * The birth tree — the Beth-Luis-Nion tree calendar: the few whose month
 * holds the birth date. A derived block is the natal default; an explicit
 * few always overrides.
 */
export function deriveOgham(dateStr) {
    const m = String(dateStr || '').match(/^\d{4}-(\d{2})-(\d{2})/);
    if (!m) return null;
    const [month, day] = [Number(m[1]), Number(m[2])];
    let rulingIdx = 0; // Jan 1–20 falls in Beith, whose month wraps the year end
    for (const tm of TREE_MONTHS) {
        if (month > tm.m || (month === tm.m && day >= tm.d)) rulingIdx = tm.idx;
    }
    return { ...OGHAM[rulingIdx], derivedBy: 'the Beth-Luis-Nion tree calendar — the few whose month holds the birth date' };
}
