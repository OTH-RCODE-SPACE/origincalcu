/**
 * Geomancy — 16 figures of earth-divination (ilm al-raml).
 * Each figure is a 4-row binary pattern (Fire · Air · Water · Earth
 * top-to-bottom) with a name, meaning, element, and planetary ruler.
 *
 * Provenance is always ['geomancy'], fully disjoint from every
 * sky-based measurement — like Runes and Ogham, this is a willed
 * divination a user brings to the reading.
 *
 * In traditional practice a full shield chart uses 4 mothers → 4
 * daughters → 4 nieces → 2 witnesses → 1 judge, but the coordinate
 * stores a single chosen figure as the speaker's anchor.
 */

const FIGURES = [
    { idx: 0,  name: 'Via',            pattern: '****', meaning: 'The Way — path, journey, transition',                   element: 'Water', planet: 'Moon',       zodiac: 'Pisces' },
    { idx: 1,  name: 'Cauda Draconis', pattern: '*···', meaning: 'Dragon\'s Tail — exit, release, karma departing',        element: 'Earth', planet: 'South Node', zodiac: 'Taurus' },
    { idx: 2,  name: 'Puella',         pattern: '*·*·', meaning: 'The Maiden — beauty, gentleness, harmony',               element: 'Water', planet: 'Venus',      zodiac: 'Libra' },
    { idx: 3,  name: 'Amissio',        pattern: '·*·*', meaning: 'Loss — release, letting go, what vanishes',              element: 'Fire',  planet: 'Mars',       zodiac: 'Leo' },
    { idx: 4,  name: 'Fortuna Maior',  pattern: '*·**', meaning: 'Greater Fortune — outer success, protection',            element: 'Earth', planet: 'Sun',        zodiac: 'Leo' },
    { idx: 5,  name: 'Fortuna Minor',  pattern: '·*··', meaning: 'Lesser Fortune — inner strength, contained power',       element: 'Fire',  planet: 'Sun',        zodiac: 'Leo' },
    { idx: 6,  name: 'Acquisitio',     pattern: '·***', meaning: 'Gain — acquisition, increase, what comes in',            element: 'Air',   planet: 'Jupiter',   zodiac: 'Sagittarius' },
    { idx: 7,  name: 'Populus',        pattern: '····', meaning: 'The People — community, cycles, the crowd',              element: 'Water', planet: 'Moon',       zodiac: 'Cancer' },
    { idx: 8,  name: 'Laetitia',       pattern: '·**·', meaning: 'Joy — laughter, lightness, the leap',                   element: 'Water', planet: 'Jupiter',   zodiac: 'Sagittarius' },
    { idx: 9,  name: 'Rubeus',         pattern: '**·*', meaning: 'The Red — passion, chaos, the raw',                     element: 'Fire',  planet: 'Mars',       zodiac: 'Scorpio' },
    { idx: 10, name: 'Caput Draconis', pattern: '**··', meaning: 'Dragon\'s Head — entry, growth, karma arriving',         element: 'Air',   planet: 'North Node', zodiac: 'Gemini' },
    { idx: 11, name: 'Albus',          pattern: '*·**', meaning: 'The White — wisdom, calm, clarity',                     element: 'Water', planet: 'Mercury',    zodiac: 'Virgo' },
    { idx: 12, name: 'Coniunctio',     pattern: '***·', meaning: 'Union — meeting, synthesis, the crossroads',             element: 'Air',   planet: 'Mercury',    zodiac: 'Virgo' },
    { idx: 13, name: 'Carcer',         pattern: '*··*', meaning: 'Prison — restriction, delay, the bind',                 element: 'Earth', planet: 'Saturn',     zodiac: 'Capricorn' },
    { idx: 14, name: 'Tristitia',      pattern: '****', meaning: 'Sorrow — grief, endurance, the slow ascent',            element: 'Earth', planet: 'Saturn',     zodiac: 'Aquarius' },
    { idx: 15, name: 'Puer',           pattern: '·**·', meaning: 'The Boy — daring, impulse, the untamed',                element: 'Fire',  planet: 'Mars',       zodiac: 'Scorpio' },
];

export function isValidFigure(n) {
    return Number.isInteger(n) && n >= 0 && n <= 15;
}

export function calculateFigure(figureIndex) {
    if (!isValidFigure(figureIndex)) return null;
    return { ...FIGURES[figureIndex] };
}

export function allFigures() {
    return FIGURES.map(f => ({ ...f }));
}

// Traditional sign rulers — the Orphic-era seven; geomancy predates the
// outer planets and its figures are attributed accordingly.
const SIGN_RULER = {
    Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
    Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
    Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter',
};

/**
 * The birth figure — the figure whose zodiacal attribution holds the natal
 * Sun; among several, the one whose planet is the sign's traditional ruler,
 * else the first by index. If no figure holds the sign at all, the first
 * figure of the sign's ruler stands in. A derived block is the natal
 * default; an explicit figure always overrides.
 */
export function deriveFigure(sunSign) {
    const sign = String(sunSign || '');
    const ruler = SIGN_RULER[sign];
    if (!ruler) return null;
    let candidates = FIGURES.filter(f => f.zodiac === sign);
    let lineage = `the figure whose zodiacal attribution holds the natal Sun (${sign})`;
    if (!candidates.length) {
        candidates = FIGURES.filter(f => f.planet === ruler);
        lineage = `no figure holds ${sign} — the first figure of its traditional ruler (${ruler}) stands in`;
    }
    if (!candidates.length) return null;
    const pick = candidates.find(f => f.planet === ruler) || candidates[0];
    return { ...pick, derivedBy: lineage };
}
