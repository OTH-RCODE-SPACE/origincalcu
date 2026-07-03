/**
 * Lenormand — 36 narrative cards of the Petit Lenormand oracle.
 * Each card carries a number (1–36), name, meaning, and element.
 *
 * Provenance is ['lenormand'] — a user-supplied divination index,
 * disjoint from every sky-based measurement.
 */

const CARDS = [
    { idx: 0,  card: 1,  name: 'Rider',       meaning: 'News, arrival, movement, messenger',               element: 'Air' },
    { idx: 1,  card: 2,  name: 'Clover',       meaning: 'Luck, chance, small hope, opportunity',             element: 'Earth' },
    { idx: 2,  card: 3,  name: 'Ship',         meaning: 'Journey, travel, distance, departure',              element: 'Water' },
    { idx: 3,  card: 4,  name: 'House',        meaning: 'Home, family, security, foundation',                element: 'Earth' },
    { idx: 4,  card: 5,  name: 'Tree',         meaning: 'Health, growth, roots, the body',                   element: 'Earth' },
    { idx: 5,  card: 6,  name: 'Clouds',       meaning: 'Confusion, doubt, uncertainty, disturbance',        element: 'Water' },
    { idx: 6,  card: 7,  name: 'Snake',        meaning: 'Betrayal, cunning, wisdom, the coiled',             element: 'Fire' },
    { idx: 7,  card: 8,  name: 'Coffin',       meaning: 'Ending, transformation, grief, the sealed',         element: 'Earth' },
    { idx: 8,  card: 9,  name: 'Bouquet',      meaning: 'Gift, beauty, invitation, generosity',              element: 'Air' },
    { idx: 9,  card: 10, name: 'Scythe',       meaning: 'Cutting, danger, sudden change, severance',         element: 'Fire' },
    { idx: 10, card: 11, name: 'Whip',         meaning: 'Conflict, repetition, discipline, the lash',        element: 'Fire' },
    { idx: 11, card: 12, name: 'Birds',        meaning: 'Conversation, worry, gossip, communication',        element: 'Air' },
    { idx: 12, card: 13, name: 'Child',        meaning: 'New beginning, innocence, youth, the small',        element: 'Water' },
    { idx: 13, card: 14, name: 'Fox',          meaning: 'Cunning, caution, trickery, the clever',            element: 'Earth' },
    { idx: 14, card: 15, name: 'Bear',         meaning: 'Strength, power, authority, the guardian',           element: 'Earth' },
    { idx: 15, card: 16, name: 'Stars',        meaning: 'Guidance, inspiration, destiny, the celestial',      element: 'Air' },
    { idx: 16, card: 17, name: 'Stork',        meaning: 'Change, arrival, the new, migration',               element: 'Air' },
    { idx: 17, card: 18, name: 'Dog',          meaning: 'Loyalty, friendship, fidelity, the companion',       element: 'Earth' },
    { idx: 18, card: 19, name: 'Tower',        meaning: 'Isolation, authority, solitude, the pillar',         element: 'Fire' },
    { idx: 19, card: 20, name: 'Garden',       meaning: 'Community, society, the public, gathering',          element: 'Air' },
    { idx: 20, card: 21, name: 'Mountain',     meaning: 'Obstacle, challenge, burden, the immovable',         element: 'Earth' },
    { idx: 21, card: 22, name: 'Crossroads',   meaning: 'Choice, decision, paths, the fork',                  element: 'Water' },
    { idx: 22, card: 23, name: 'Mice',         meaning: 'Loss, worry, decay, the nibbler',                    element: 'Earth' },
    { idx: 23, card: 24, name: 'Heart',        meaning: 'Love, emotion, passion, the core',                   element: 'Water' },
    { idx: 24, card: 25, name: 'Ring',         meaning: 'Commitment, contract, union, the circle',             element: 'Air' },
    { idx: 25, card: 26, name: 'Book',         meaning: 'Knowledge, mystery, secrets, the hidden',             element: 'Water' },
    { idx: 26, card: 27, name: 'Letter',       meaning: 'Message, communication, document, the written',       element: 'Air' },
    { idx: 27, card: 28, name: 'Man',          meaning: 'The masculine principle, the querent, the other',     element: 'Fire' },
    { idx: 28, card: 29, name: 'Woman',        meaning: 'The feminine principle, the querent, the other',      element: 'Water' },
    { idx: 29, card: 30, name: 'Lily',         meaning: 'Peace, virtue, maturity, the serene',                 element: 'Earth' },
    { idx: 30, card: 31, name: 'Sun',          meaning: 'Success, vitality, triumph, the radiant',             element: 'Fire' },
    { idx: 31, card: 32, name: 'Moon',         meaning: 'Intuition, fear, emotion, the nocturnal',              element: 'Water' },
    { idx: 32, card: 33, name: 'Key',          meaning: 'Solution, clarity, unlocking, the answer',             element: 'Earth' },
    { idx: 33, card: 34, name: 'Fish',         meaning: 'Money, abundance, flow, the shoal',                   element: 'Water' },
    { idx: 34, card: 35, name: 'Anchor',       meaning: 'Stability, security, rest, the grounded',              element: 'Earth' },
    { idx: 35, card: 36, name: 'Cross',        meaning: 'Burden, faith, suffering, the sacred',                 element: 'Fire' },
];

export function isValidLenormand(n) {
    return Number.isInteger(n) && n >= 0 && n <= 35;
}

export function calculateLenormand(lenormandIndex) {
    if (!isValidLenormand(lenormandIndex)) return null;
    return { ...CARDS[lenormandIndex] };
}

export function allLenormand() {
    return CARDS.map(c => ({ ...c }));
}
