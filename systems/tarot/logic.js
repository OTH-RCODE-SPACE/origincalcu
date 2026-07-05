/**
 * Tarot — 22 Major Arcana keys. A user-supplied card number (0–21)
 * resolved into name, element, astrological correspondence, Hebrew
 * letter, and keyword.
 *
 * Provenance is always ['tarot'], disjoint from every sky-based
 * measurement. Astrological and elemental correspondences are
 * symbolic associations from the Western esoteric tradition, not
 * measurements of the sky — when a Tarot card's element matches
 * an astronomical element, it is a genuine convergence of
 * independent traditions.
 */

const CARDS = [
    { n: 0,  name: 'The Fool',       element: 'Air',   astro: 'Uranus',  hebrew: 'Aleph', keyword: 'Beginnings, trust, the leap' },
    { n: 1,  name: 'The Magician',   element: 'Air',   astro: 'Mercury', hebrew: 'Beth',  keyword: 'Will, skill, manifestation' },
    { n: 2,  name: 'The High Priestess', element: 'Water', astro: 'Moon', hebrew: 'Gimel', keyword: 'Intuition, mystery, the unseen' },
    { n: 3,  name: 'The Empress',    element: 'Earth',  astro: 'Venus',  hebrew: 'Daleth', keyword: 'Nature, abundance, fertility' },
    { n: 4,  name: 'The Emperor',    element: 'Fire',   astro: 'Aries',  hebrew: 'Tzaddi', keyword: 'Authority, structure, dominion' },
    { n: 5,  name: 'The Hierophant', element: 'Earth',  astro: 'Taurus', hebrew: 'Vau',    keyword: 'Tradition, wisdom, the teacher' },
    { n: 6,  name: 'The Lovers',     element: 'Air',    astro: 'Gemini', hebrew: 'Zain',   keyword: 'Choice, union, the beloved' },
    { n: 7,  name: 'The Chariot',    element: 'Water',  astro: 'Cancer', hebrew: 'Cheth',  keyword: 'Will, victory, the warrior' },
    { n: 8,  name: 'Strength',       element: 'Fire',   astro: 'Leo',    hebrew: 'Teth',   keyword: 'Courage, inner power, the beast' },
    { n: 9,  name: 'The Hermit',     element: 'Earth',  astro: 'Virgo',  hebrew: 'Yod',    keyword: 'Solitude, insight, the lamp' },
    { n: 10, name: 'The Wheel',      element: null,     astro: 'Jupiter', hebrew: 'Kaph',  keyword: 'Cycles, destiny, fortune' },
    { n: 11, name: 'Justice',        element: 'Air',    astro: 'Libra',  hebrew: 'Lamed',  keyword: 'Balance, truth, the scales' },
    { n: 12, name: 'The Hanged Man', element: 'Water',  astro: 'Neptune', hebrew: 'Mem',   keyword: 'Surrender, perspective, the sacrifice' },
    { n: 13, name: 'Death',          element: 'Water',  astro: 'Scorpio', hebrew: 'Nun',   keyword: 'Transformation, endings, release' },
    { n: 14, name: 'Temperance',     element: 'Fire',   astro: 'Sagittarius', hebrew: 'Samekh', keyword: 'Harmony, alchemy, the middle way' },
    { n: 15, name: 'The Devil',      element: 'Earth',  astro: 'Capricorn', hebrew: 'Ayin', keyword: 'Shadow, attachment, the chains' },
    { n: 16, name: 'The Tower',      element: 'Fire',   astro: 'Mars',   hebrew: 'Peh',    keyword: 'Awakening, upheaval, the bolt' },
    { n: 17, name: 'The Star',       element: 'Air',    astro: 'Aquarius', hebrew: 'Tzaddi', keyword: 'Hope, clarity, the pouring' },
    { n: 18, name: 'The Moon',       element: 'Water',  astro: 'Pisces', hebrew: 'Koph',   keyword: 'Illusion, fear, the depths' },
    { n: 19, name: 'The Sun',        element: 'Fire',   astro: 'Sun',    hebrew: 'Resh',   keyword: 'Joy, success, the child' },
    { n: 20, name: 'Judgement',      element: 'Fire',   astro: 'Pluto',  hebrew: 'Shin',   keyword: 'Reckoning, rebirth, the call' },
    { n: 21, name: 'The World',      element: 'Earth',  astro: 'Saturn', hebrew: 'Tau',    keyword: 'Completion, wholeness, the dance' },
];

export function isValidCard(n) {
    return Number.isInteger(n) && n >= 0 && n <= 21;
}

export function calculateTarot(cardNumber) {
    if (!isValidCard(cardNumber)) return null;
    return { ...CARDS[cardNumber] };
}

export function allCards() {
    return CARDS.map(c => ({ ...c }));
}

/**
 * The Birth Card — the tarot birth-card counting lineage: all digits of the
 * birth date summed, re-summed while above 22; a final 22 is The Fool (0).
 * A derived block is the natal default; an explicit card always overrides.
 */
export function deriveBirthCard(dateStr) {
    const digits = String(dateStr || '').replace(/\D/g, '');
    if (!digits) return null;
    let sum = [...digits].reduce((a, d) => a + Number(d), 0);
    while (sum > 22) sum = [...String(sum)].reduce((a, d) => a + Number(d), 0);
    const n = sum === 22 ? 0 : sum;
    return { ...CARDS[n], derivedBy: 'the birth-card counting — date digits summed and reduced (22 → The Fool)' };
}
