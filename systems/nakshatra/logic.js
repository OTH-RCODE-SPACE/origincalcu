/**
 * Nakshatra — 27 lunar mansions of the Vedic sky.
 * Each spans 13°20′ of the ecliptic, indexed 0–26.
 *
 * Provenance is ['nakshatra'] — like Runes, Ogham, and Geomancy this
 * is a user-supplied index. Unlike those, it shares the element axis
 * with every sky-based system (intentional overlap: the Moon's nightly
 * station is still a sky measurement, even when hand-picked).
 */

const NAKSHATRAS = [
    { idx: 0,  name: 'Ashwini',       meaning: 'Horsewoman — swiftness, healing, beginning',    lord: 'Ketu',   deity: 'Ashwini Kumaras', symbol: 'Horse head',  element: 'Earth' },
    { idx: 1,  name: 'Bharani',       meaning: 'Bearer — restraint, birth, the threshold',       lord: 'Venus',  deity: 'Yama',           symbol: 'Yoni',       element: 'Earth' },
    { idx: 2,  name: 'Krittika',      meaning: 'Cutter — fire, sharpness, purification',         lord: 'Sun',    deity: 'Agni',          symbol: 'Knife',      element: 'Fire' },
    { idx: 3,  name: 'Rohini',        meaning: 'Red One — growth, beauty, the chariot',          lord: 'Moon',   deity: 'Brahma',        symbol: 'Chariot',    element: 'Earth' },
    { idx: 4,  name: 'Mrigashira',    meaning: 'Deer Head — searching, restlessness, softness', lord: 'Mars',   deity: 'Soma',          symbol: 'Deer head',  element: 'Earth' },
    { idx: 5,  name: 'Ardra',         meaning: 'Moist — storm, transformation, the tear',        lord: 'Rahu',   deity: 'Rudra',         symbol: 'Teardrop',   element: 'Earth' },
    { idx: 6,  name: 'Punarvasu',     meaning: 'Return of Light — renewal, resilience',          lord: 'Jupiter',deity: 'Aditi',         symbol: 'Quiver',     element: 'Earth' },
    { idx: 7,  name: 'Pushya',        meaning: 'Nourisher — sustenance, growth, the breast',     lord: 'Saturn', deity: 'Brihaspati',    symbol: 'Cow udder',  element: 'Water' },
    { idx: 8,  name: 'Ashlesha',      meaning: 'Embrace — entanglement, the serpentine coil',    lord: 'Mercury',deity: 'Shesha',        symbol: 'Serpent',    element: 'Water' },
    { idx: 9,  name: 'Magha',         meaning: 'Mighty — throne, ancestors, majesty',             lord: 'Ketu',   deity: 'Pitris',        symbol: 'Throne',     element: 'Water' },
    { idx: 10, name: 'Purva Phalguni',meaning: 'First Reddish One — love, playfulness',          lord: 'Venus',  deity: 'Bhaga',         symbol: 'Hammock',    element: 'Water' },
    { idx: 11, name: 'Uttara Phalguni',meaning: 'Latter Reddish One — friendship, marriage',     lord: 'Sun',    deity: 'Aryaman',       symbol: 'Bed',        element: 'Water' },
    { idx: 12, name: 'Hasta',         meaning: 'Hand — skill, craft, the open palm',              lord: 'Moon',   deity: 'Savitar',       symbol: 'Fist',       element: 'Water' },
    { idx: 13, name: 'Chitra',        meaning: 'Bright Jewel — beauty, art, the pearl',           lord: 'Mars',   deity: 'Vishwakarma',   symbol: 'Pearl',      element: 'Fire' },
    { idx: 14, name: 'Swati',         meaning: 'Independence — air, the sword, self-rule',        lord: 'Rahu',   deity: 'Vayu',          symbol: 'Coral',      element: 'Air' },
    { idx: 15, name: 'Vishakha',      meaning: 'Fork-Shaped — determination, the arch',           lord: 'Jupiter',deity: 'Indra-Agni',    symbol: 'Arch',       element: 'Fire' },
    { idx: 16, name: 'Anuradha',      meaning: 'Following Radha — devotion, focus, the lotus',   lord: 'Saturn', deity: 'Mitra',         symbol: 'Lotus',      element: 'Fire' },
    { idx: 17, name: 'Jyeshtha',      meaning: 'Eldest — seniority, protection, the umbrella',   lord: 'Mercury',deity: 'Indra',         symbol: 'Umbrella',   element: 'Air' },
    { idx: 18, name: 'Mula',          meaning: 'Root — destruction, foundation, the root',       lord: 'Ketu',   deity: 'Nirriti',       symbol: 'Tied roots', element: 'Water' },
    { idx: 19, name: 'Purva Ashadha', meaning: 'First Unsubdued — victory, purification',         lord: 'Venus',  deity: 'Apas',          symbol: 'Elephant tusk', element: 'Water' },
    { idx: 20, name: 'Uttara Ashadha',meaning: 'Latter Unsubdued — lasting victory, wisdom',      lord: 'Sun',    deity: 'Vishwadevas',   symbol: 'Elephant tusk', element: 'Water' },
    { idx: 21, name: 'Shravana',      meaning: 'Hearing — listening, learning, the ear',          lord: 'Moon',   deity: 'Vishnu',        symbol: 'Ear',        element: 'Air' },
    { idx: 22, name: 'Dhanishtha',    meaning: 'Wealthy — rhythm, prosperity, the drum',          lord: 'Mars',   deity: 'Dhruva',        symbol: 'Drum',       element: 'Ether' },
    { idx: 23, name: 'Shatabhisha',   meaning: 'Hundred Healers — medicine, secrecy, the circle',lord: 'Rahu',   deity: 'Varuna',        symbol: 'Empty circle', element: 'Air' },
    { idx: 24, name: 'Purva Bhadrapada',meaning: 'First Blessed Feet — fire, purification',      lord: 'Jupiter',deity: 'Ajaikapada',    symbol: 'Sword',      element: 'Air' },
    { idx: 25, name: 'Uttara Bhadrapada',meaning: 'Latter Blessed Feet — depth, the twins',      lord: 'Saturn', deity: 'Ahir Budhnya',  symbol: 'Twins',      element: 'Earth' },
    { idx: 26, name: 'Revati',        meaning: 'Wealth — abundance, journey, the fish',           lord: 'Mercury',deity: 'Pushan',        symbol: 'Fish',       element: 'Water' },
];

export function isValidNakshatra(n) {
    return Number.isInteger(n) && n >= 0 && n <= 26;
}

export function calculateNakshatra(nakshatraIndex) {
    if (!isValidNakshatra(nakshatraIndex)) return null;
    return { ...NAKSHATRAS[nakshatraIndex] };
}

export function allNakshatras() {
    return NAKSHATRAS.map(n => ({ ...n }));
}
