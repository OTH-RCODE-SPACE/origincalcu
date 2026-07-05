/**
 * Orphic Hymns — 87 hymns to the Greek pantheon, composed c. 2nd–3rd
 * century CE. Each hymn addresses a deity or personified force.
 *
 * The coordinate stores a single chosen hymn index (0–86). Provenance
 * is ['orphic'] — a user-supplied divination index, fully disjoint
 * from sky-based measurements.
 */

const HYMNS = [
    { idx: 0,  name: 'Hecate',          epithet: 'Key-bearing goddess of crossroads',         element: 'Fire',    planet: 'Moon' },
    { idx: 1,  name: 'Prothyraia',      epithet: 'Guardian of the threshold',                 element: 'Fire',    planet: 'Moon' },
    { idx: 2,  name: 'Nyx',             epithet: 'Night — mother of all',                      element: 'Water',   planet: null },
    { idx: 3,  name: 'Ouranos',         epithet: 'Heaven — the starry vault',                  element: 'Air',     planet: null },
    { idx: 4,  name: 'Aether',          epithet: 'The upper air, the shining',                 element: 'Fire',    planet: null },
    { idx: 5,  name: 'Protogonos',      epithet: 'First-born — Phanes, the cosmic egg',        element: 'Fire',    planet: null },
    { idx: 6,  name: 'Stars',           epithet: 'The astral wanderers',                       element: 'Fire',    planet: null },
    { idx: 7,  name: 'Helios',          epithet: 'The Sun — all-seeing light',                  element: 'Fire',    planet: 'Sun' },
    { idx: 8,  name: 'Selene',          epithet: 'The Moon — silver sister',                   element: 'Water',   planet: 'Moon' },
    { idx: 9,  name: 'Physis',          epithet: 'Nature — the manifold creator',              element: 'Earth',   planet: null },
    { idx: 10, name: 'Pan',             epithet: 'The wild god, shepherd of the all',           element: 'Earth',   planet: null },
    { idx: 11, name: 'Heracles',        epithet: 'The divine hero, the labourer',               element: 'Fire',    planet: null },
    { idx: 12, name: 'Kronos',          epithet: 'Time — the devourer of days',                 element: 'Earth',   planet: 'Saturn' },
    { idx: 13, name: 'Rhea',            epithet: 'The mountain mother, the flow',               element: 'Earth',   planet: null },
    { idx: 14, name: 'Zeus',            epithet: 'King of the gods, the thunderer',             element: 'Air',     planet: 'Jupiter' },
    { idx: 15, name: 'Hera',            epithet: 'Queen of heaven, the marriage goddess',       element: 'Air',     planet: null },
    { idx: 16, name: 'Poseidon',        epithet: 'Lord of the sea, the earth-shaker',           element: 'Water',   planet: null },
    { idx: 17, name: 'Pluto',           epithet: 'Lord of the underworld, the unseen',          element: 'Earth',   planet: null },
    { idx: 18, name: 'Thunder Zeus',    epithet: 'The lightning-wielder, the rain-bringer',     element: 'Fire',    planet: 'Jupiter' },
    { idx: 19, name: 'Astrapaios',      epithet: 'The lightning-flash, the sudden',             element: 'Fire',    planet: 'Jupiter' },
    { idx: 20, name: 'Nephelai',        epithet: 'The clouds — the veiled ones',                element: 'Water',   planet: null },
    { idx: 21, name: 'Thalassa',        epithet: 'The sea — the deep embrace',                   element: 'Water',   planet: null },
    { idx: 22, name: 'Nereus',          epithet: 'The old man of the sea, the wise',            element: 'Water',   planet: null },
    { idx: 23, name: 'Nereids',         epithet: 'The sea-nymphs, the dancers of the deep',     element: 'Water',   planet: null },
    { idx: 24, name: 'Proteus',         epithet: 'The shape-shifter, the primordial',           element: 'Water',   planet: null },
    { idx: 25, name: 'Gaia',            epithet: 'Earth — the all-bearing mother',               element: 'Earth',   planet: null },
    { idx: 26, name: 'Mother of Gods',  epithet: 'Cybele — the mountain queen',                  element: 'Earth',   planet: null },
    { idx: 27, name: 'Hermes',          epithet: 'The messenger, the guide of souls',            element: 'Air',     planet: 'Mercury' },
    { idx: 28, name: 'Persephone',      epithet: 'The maiden queen of the underworld',           element: 'Earth',   planet: null },
    { idx: 29, name: 'Dionysos',        epithet: 'The liberated one, the vine god',              element: 'Fire',    planet: null },
    { idx: 30, name: 'Adonis',          epithet: 'The beautiful one, the dying and rising',      element: 'Earth',   planet: null },
    { idx: 31, name: 'Aphrodite',       epithet: 'The love-goddess, the foam-born',              element: 'Water',   planet: 'Venus' },
    { idx: 32, name: 'Eros',            epithet: 'Desire — the cosmic binding',                  element: 'Fire',    planet: null },
    { idx: 33, name: 'Nemesis',         epithet: 'Retribution — the inescapable balance',        element: 'Earth',   planet: null },
    { idx: 34, name: 'Dike',            epithet: 'Justice — the law of the cosmos',              element: 'Air',     planet: null },
    { idx: 35, name: 'Themis',          epithet: 'Divine order — the unwritten',                 element: 'Earth',   planet: null },
    { idx: 36, name: 'Nemeseis',        epithet: 'The two Nemeses, the dividers',                element: 'Earth',   planet: null },
    { idx: 37, name: 'Hestia',          epithet: 'The hearth — the centre of the home',          element: 'Fire',    planet: null },
    { idx: 38, name: 'Hephaistos',      epithet: 'The smith-god, the artisan of fire',           element: 'Fire',    planet: null },
    { idx: 39, name: 'Athena',          epithet: 'Wisdom — the warrior-maid',                    element: 'Air',     planet: null },
    { idx: 40, name: 'Ares',            epithet: 'The war-god, the raging',                      element: 'Fire',    planet: 'Mars' },
    { idx: 41, name: 'Artemis',         epithet: 'The huntress, the untamed',                    element: 'Water',   planet: 'Moon' },
    { idx: 42, name: 'Leto',            epithet: 'The gentle one, the dark mother',              element: 'Earth',   planet: null },
    { idx: 43, name: 'Apollo',          epithet: 'The far-shooter, the musician',                element: 'Fire',    planet: 'Sun' },
    { idx: 44, name: 'Dionysos Bassareus', epithet: 'The fox-skin god, the ecstatic',            element: 'Fire',  planet: null },
    { idx: 45, name: 'Kouretes',        epithet: 'The young dancers, the guardians of Zeus',     element: 'Fire',    planet: null },
    { idx: 46, name: 'Curetes',         epithet: 'The warrior-dancers, the shield-clashers',     element: 'Fire',    planet: null },
    { idx: 47, name: 'Muses',           epithet: 'The nine sisters, the inspirers',              element: 'Air',     planet: null },
    { idx: 48, name: 'Mnemosyne',       epithet: 'Memory — the mother of the Muses',             element: 'Water',   planet: null },
    { idx: 49, name: 'Aurora',          epithet: 'The dawn — the rosy-fingered',                 element: 'Fire',    planet: null },
    { idx: 50, name: 'Boreas',          epithet: 'The north wind — the winter-bringer',          element: 'Air',     planet: null },
    { idx: 51, name: 'Zephyros',        epithet: 'The west wind — the gentle spring',            element: 'Air',     planet: null },
    { idx: 52, name: 'Notos',           epithet: 'The south wind — the rain-bringer',            element: 'Water',   planet: null },
    { idx: 53, name: 'Euros',           epithet: 'The east wind — the storm-bringer',            element: 'Air',     planet: null },
    { idx: 54, name: 'Nephelai',        epithet: 'The rain-clouds, the veiled',                  element: 'Water',   planet: null },
    { idx: 55, name: 'Tethys',          epithet: 'The great deep, the nurse of the gods',        element: 'Water',   planet: null },
    { idx: 56, name: 'Okeanos',         epithet: 'The ocean-river, the encircling',              element: 'Water',   planet: null },
    { idx: 57, name: 'Hygieia',         epithet: 'Health — the whole and sound',                 element: 'Water',   planet: null },
    { idx: 58, name: 'Asklepios',       epithet: 'The healer, the serpent-bearer',               element: 'Water',   planet: null },
    { idx: 59, name: 'Hymen',           epithet: 'Marriage — the bridal torch',                  element: 'Fire',    planet: null },
    { idx: 60, name: 'Eileithyia',      epithet: 'Childbirth — the coming-forth',                element: 'Water',   planet: null },
    { idx: 61, name: 'Hebe',            epithet: 'Youth — the cupbearer of the gods',            element: 'Air',     planet: null },
    { idx: 62, name: 'Dionysos Lenaios', epithet: 'The wine-press god, the maenadic',            element: 'Fire',   planet: null },
    { idx: 63, name: 'Dionysos Trieterikos', epithet: 'The triennial god, the cycle',            element: 'Fire',   planet: null },
    { idx: 64, name: 'Dionysos Sabazios', epithet: 'The Phrygian god, the nocturnal',            element: 'Fire',   planet: null },
    { idx: 65, name: 'Dionysos Liknites', epithet: 'The cradle god, the winnowing-fan',          element: 'Fire',   planet: null },
    { idx: 66, name: 'Dionysos Perikionios', epithet: 'The pillar god, the boundary-breaker',    element: 'Fire',   planet: null },
    { idx: 67, name: 'Dionysos Kissos', epithet: 'The ivy-crowned, the clasping',               element: 'Fire',    planet: null },
    { idx: 68, name: 'Nymphs',          epithet: 'The maidens of springs and groves',            element: 'Water',   planet: null },
    { idx: 69, name: 'Triton',          epithet: 'The herald of the deep, the conch-blower',     element: 'Water',   planet: null },
    { idx: 70, name: 'Leukothea',       epithet: 'The white goddess, the sea-rescuer',           element: 'Water',   planet: null },
    { idx: 71, name: 'Palaimon',        epithet: 'The wrestler, the child of the sea',           element: 'Water',   planet: null },
    { idx: 72, name: 'Sirens',          epithet: 'The enchantresses, the voice of fate',         element: 'Water',   planet: null },
    { idx: 73, name: 'Hades',           epithet: 'The rich one, lord of the silent realm',       element: 'Earth',   planet: null },
    { idx: 74, name: 'Titanides',       epithet: 'The female titans, the ancient powers',        element: 'Earth',   planet: null },
    { idx: 75, name: 'Titans',          epithet: 'The elder gods, the bound ones',               element: 'Earth',   planet: null },
    { idx: 76, name: 'Iacchus',         epithet: 'The torch-bearer, the mystic cry',             element: 'Fire',    planet: null },
    { idx: 77, name: 'Demeter',         epithet: 'The grain-mother, the grieving',               element: 'Earth',   planet: null },
    { idx: 78, name: 'Pallas Athene',   epithet: 'The armed maiden, the city-goddess',           element: 'Air',     planet: null },
    { idx: 79, name: 'Korybas',         epithet: 'The dancer, the frenzied companion',           element: 'Fire',    planet: null },
    { idx: 80, name: 'Hekate',          epithet: 'The torch-bearing, the soul-conductor',        element: 'Fire',    planet: 'Moon' },
    { idx: 81, name: 'Angeloi',         epithet: 'The messengers, the divine heralds',           element: 'Air',     planet: null },
    { idx: 82, name: 'The Fates',       epithet: 'Moirai — the spinners of destiny',             element: 'Earth',   planet: null },
    { idx: 83, name: 'The Graces',      epithet: 'Charites — beauty, joy, abundance',            element: 'Air',     planet: null },
    { idx: 84, name: 'The Seasons',     epithet: 'Horai — the gatekeepers of the year',          element: 'Earth',   planet: null },
    { idx: 85, name: 'Dionysos',        epithet: 'The twice-born, the liberator',                element: 'Fire',    planet: null },
    { idx: 86, name: 'Selene',          epithet: 'The full-moon goddess, the all-seeing night',  element: 'Water',   planet: 'Moon' },
];

export function isValidHymn(n) {
    return Number.isInteger(n) && n >= 0 && n <= 86;
}

export function calculateHymn(hymnIndex) {
    if (!isValidHymn(hymnIndex)) return null;
    return { ...HYMNS[hymnIndex] };
}

export function allHymns() {
    return HYMNS.map(h => ({ ...h }));
}

// Traditional sign rulers — the seven the hymnists knew; the hymns are
// addressed to gods, not to planets found by telescope.
const SIGN_RULER = {
    Aries: 'Mars', Taurus: 'Venus', Gemini: 'Mercury', Cancer: 'Moon',
    Leo: 'Sun', Virgo: 'Mercury', Libra: 'Venus', Scorpio: 'Mars',
    Sagittarius: 'Jupiter', Capricorn: 'Saturn', Aquarius: 'Saturn', Pisces: 'Jupiter',
};

/**
 * The birth hymn — the hymn of the Sun-sign's traditional ruler; among the
 * ruler's hymns, the one whose element matches the chart's dominant element,
 * else the first by index. A derived block is the natal default; an explicit
 * hymn always overrides.
 */
export function deriveHymn(sunSign, dominantElement) {
    const ruler = SIGN_RULER[String(sunSign || '')];
    if (!ruler) return null;
    const candidates = HYMNS.filter(h => h.planet === ruler);
    if (!candidates.length) return null;
    const pick = candidates.find(h => h.element === dominantElement) || candidates[0];
    return { ...pick, derivedBy: `the hymn of the Sun-sign's traditional ruler (${sunSign} → ${ruler})` };
}
