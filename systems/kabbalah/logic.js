/**
 * Kabbalah — 10 Sephiroth of the Tree of Life.
 * Each Sephirah carries a name, number (1–10), divine name,
 * archangel, sphere, and elemental affinity.
 *
 * Also exports 22 Paths (Hebrew letters 1–22 / Tarot trumps 0–21),
 * stored as a separate index.
 *
 * Provenance is ['kabbalah'] — a user-supplied divination index,
 * disjoint from sky-based measurements.
 */

const SEPHIROTH = [
    { idx: 0,  name: 'Kether',     number: 1,  english: 'Crown',         keywords: ['the primal point', 'the unknowable source'],  divineName: 'Eheieh',        archangel: 'Metatron',  sphere: 'Primordial', element: 'None' },
    { idx: 1,  name: 'Chokmah',    number: 2,  english: 'Wisdom',        keywords: ['the first flash', 'the seed of creation'],     divineName: 'Yah',           archangel: 'Raziel',    sphere: 'Primordial', element: 'Fire' },
    { idx: 2,  name: 'Binah',      number: 3,  english: 'Understanding', keywords: ['the great mother', 'form and limit'],          divineName: 'Elohim',        archangel: 'Tzaphkiel', sphere: 'Primordial', element: 'Water' },
    { idx: 3,  name: 'Chesed',     number: 4,  english: 'Mercy',         keywords: ['love', 'expansion', 'the right pillar'],       divineName: 'El',            archangel: 'Tzadkiel',  sphere: 'Moral',     element: 'Water' },
    { idx: 4,  name: 'Geburah',    number: 5,  english: 'Severity',      keywords: ['strength', 'judgement', 'the left pillar'],    divineName: 'Elohim Gibor',  archangel: 'Khamael',   sphere: 'Moral',     element: 'Fire' },
    { idx: 5,  name: 'Tiphereth',  number: 6,  english: 'Beauty',        keywords: ['harmony', 'the sun', 'the heart of the tree'], divineName: 'Eloah Va-Da\'at', archangel: 'Raphael', sphere: 'Moral',   element: 'Air' },
    { idx: 6,  name: 'Netzach',    number: 7,  english: 'Victory',       keywords: ['endurance', 'passion', 'the right leg'],       divineName: 'Elohim Tzabaoth', archangel: 'Haniel',  sphere: 'Moral',   element: 'Fire' },
    { idx: 7,  name: 'Hod',        number: 8,  english: 'Splendor',      keywords: ['intellect', 'form', 'the left leg'],           divineName: 'Elohim Tzabaoth', archangel: 'Michael', sphere: 'Moral',   element: 'Water' },
    { idx: 8,  name: 'Yesod',      number: 9,  english: 'Foundation',    keywords: ['the moon', 'the astral', 'the filter'],        divineName: 'Shaddai El Chai', archangel: 'Gabriel', sphere: 'Moral',   element: 'Air' },
    { idx: 9,  name: 'Malkuth',    number: 10, english: 'Kingdom',       keywords: ['the earth', 'the manifest', 'the queen'],      divineName: 'Adonai Ha-Aretz', archangel: 'Sandalphon', sphere: 'Material', element: 'Earth' },
];

const PATHS = [
    { idx: 0,  hebrew: 'Aleph',   letter: 'א', number: 1,  name: 'The Fool',     tarot: 0,  connecting: 'Kether–Chokmah',     element: 'Air' },
    { idx: 1,  hebrew: 'Beth',    letter: 'ב', number: 2,  name: 'The Magician',  tarot: 1,  connecting: 'Kether–Binah',       element: 'Mercury' },
    { idx: 2,  hebrew: 'Gimel',   letter: 'ג', number: 3,  name: 'The High Priestess', tarot: 2, connecting: 'Kether–Tiphereth', element: 'Moon' },
    { idx: 3,  hebrew: 'Daleth',  letter: 'ד', number: 4,  name: 'The Empress',   tarot: 3,  connecting: 'Chokmah–Binah',      element: 'Venus' },
    { idx: 4,  hebrew: 'He',      letter: 'ה', number: 5,  name: 'The Emperor',   tarot: 4,  connecting: 'Chokmah–Tiphereth',  element: 'Aries' },
    { idx: 5,  hebrew: 'Vav',     letter: 'ו', number: 6,  name: 'The Hierophant', tarot: 5, connecting: 'Chokmah–Chesed',     element: 'Taurus' },
    { idx: 6,  hebrew: 'Zayin',   letter: 'ז', number: 7,  name: 'The Lovers',    tarot: 6,  connecting: 'Binah–Tiphereth',    element: 'Gemini' },
    { idx: 7,  hebrew: 'Cheth',   letter: 'ח', number: 8,  name: 'The Chariot',   tarot: 7,  connecting: 'Binah–Geburah',      element: 'Cancer' },
    { idx: 8,  hebrew: 'Teth',    letter: 'ט', number: 9,  name: 'Strength',      tarot: 8,  connecting: 'Chesed–Geburah',     element: 'Leo' },
    { idx: 9,  hebrew: 'Yod',     letter: 'י', number: 10, name: 'The Hermit',    tarot: 9,  connecting: 'Chesed–Tiphereth',   element: 'Virgo' },
    { idx: 10, hebrew: 'Kaph',    letter: 'כ', number: 11, name: 'Wheel of Fortune', tarot: 10, connecting: 'Chesed–Netzach',   element: 'Jupiter' },
    { idx: 11, hebrew: 'Lamed',   letter: 'ל', number: 12, name: 'Justice',       tarot: 11, connecting: 'Geburah–Tiphereth',  element: 'Libra' },
    { idx: 12, hebrew: 'Mem',     letter: 'מ', number: 13, name: 'The Hanged Man', tarot: 12, connecting: 'Geburah–Hod',       element: 'Water' },
    { idx: 13, hebrew: 'Nun',     letter: 'נ', number: 14, name: 'Death',         tarot: 13, connecting: 'Tiphereth–Netzach',   element: 'Scorpio' },
    { idx: 14, hebrew: 'Samekh',  letter: 'ס', number: 15, name: 'Temperance',    tarot: 14, connecting: 'Tiphereth–Yesod',     element: 'Sagittarius' },
    { idx: 15, hebrew: 'Ayin',    letter: 'ע', number: 16, name: 'The Devil',     tarot: 15, connecting: 'Tiphereth–Hod',       element: 'Capricorn' },
    { idx: 16, hebrew: 'Pe',      letter: 'פ', number: 17, name: 'The Tower',     tarot: 16, connecting: 'Netzach–Hod',         element: 'Mars' },
    { idx: 17, hebrew: 'Tsade',   letter: 'צ', number: 18, name: 'The Star',      tarot: 17, connecting: 'Netzach–Yesod',      element: 'Aquarius' },
    { idx: 18, hebrew: 'Qoph',    letter: 'ק', number: 19, name: 'The Moon',      tarot: 18, connecting: 'Netzach–Malkuth',    element: 'Pisces' },
    { idx: 19, hebrew: 'Resh',    letter: 'ר', number: 20, name: 'The Sun',       tarot: 19, connecting: 'Hod–Yesod',          element: 'Sun' },
    { idx: 20, hebrew: 'Shin',    letter: 'ש', number: 21, name: 'Judgement',     tarot: 20, connecting: 'Hod–Malkuth',        element: 'Fire' },
    { idx: 21, hebrew: 'Tav',     letter: 'ת', number: 22, name: 'The World',     tarot: 21, connecting: 'Yesod–Malkuth',      element: 'Saturn' },
];

export function isValidSephirah(n) {
    return Number.isInteger(n) && n >= 0 && n <= 9;
}

export function calculateSephirah(sephirahIndex) {
    if (!isValidSephirah(sephirahIndex)) return null;
    return { ...SEPHIROTH[sephirahIndex] };
}

export function allSephiroth() {
    return SEPHIROTH.map(s => ({ ...s }));
}

export function isValidPath(n) {
    return Number.isInteger(n) && n >= 0 && n <= 21;
}

export function calculatePath(pathIndex) {
    if (!isValidPath(pathIndex)) return null;
    return { ...PATHS[pathIndex] };
}

export function allPaths() {
    return PATHS.map(p => ({ ...p }));
}

/**
 * The birth sephirah — the sephirah of the life path: birth-date digits
 * reduced (masters 11/22/33 kept by the numerology lens, but the Tree has
 * ten emanations, so here they reduce on: 11→2, 22→4, 33→6). A derived
 * block is the natal default; an explicit sephirah always overrides.
 */
export function deriveSephirah(dateStr) {
    const digits = String(dateStr || '').replace(/\D/g, '');
    if (!digits) return null;
    let sum = [...digits].reduce((a, d) => a + Number(d), 0);
    while (sum > 9 && ![11, 22, 33].includes(sum)) {
        sum = [...String(sum)].reduce((a, d) => a + Number(d), 0);
    }
    const master = [11, 22, 33].includes(sum) ? sum : null;
    const n = master ? (master === 11 ? 2 : master === 22 ? 4 : 6) : sum;
    return {
        ...SEPHIROTH[n - 1],
        derivedBy: master
            ? `the sephirah of the life path (master ${master}, grounded to ${n} — the Tree has ten emanations)`
            : `the sephirah of the life path (${n})`,
    };
}

/**
 * The birth path — the path of the tarot birth card, by the Golden Dawn
 * letter↔trump correspondence already declared in PATHS. A derived block is
 * the natal default; an explicit path always overrides.
 */
export function derivePathFromBirthCard(cardNumber) {
    const p = PATHS.find(x => x.tarot === cardNumber);
    if (!p) return null;
    return { ...p, derivedBy: 'the path of the birth card — the Golden Dawn letter↔trump correspondence' };
}
