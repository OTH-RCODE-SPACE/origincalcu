/**
 * Vedic Lore — the 27 nakshatras (lunar mansions), each with its ruling
 * deity, symbol, planetary lord, and the codex's evolutionary arc
 * (shadow → gift). The birth nakshatra is the lunar counterpart to the
 * Mayan nawal — the Moon's mansion at the first breath.
 */

export const NAKSHATRA_LORE = {
    'Ashwini': { deity: 'Ashwini Kumaras', symbol: "Horse's head", lord: 'Ketu', shadow: 'Recklessness', gift: 'Swift healing', meaning: 'The twin horsemen of dawn — speed, fresh starts, and the medicine that arrives just in time.' },
    'Bharani': { deity: 'Yama', symbol: 'Yoni', lord: 'Venus', shadow: 'Excess', gift: 'Transformative restraint', meaning: 'The keeper of the threshold of death and birth — bearing what must be borne, the discipline of creation.' },
    'Krittika': { deity: 'Agni', symbol: 'Razor / flame', lord: 'Sun', shadow: 'Sharp judgment', gift: 'Purifying fire', meaning: 'The flame that cuts and cooks — burning away the false to reveal the true.' },
    'Rohini': { deity: 'Brahma', symbol: 'Chariot / ox-cart', lord: 'Moon', shadow: 'Possessiveness', gift: 'Fertile creation', meaning: 'The red one, beloved of the Moon — beauty, growth, and the magnetism that makes things flourish.' },
    'Mrigashira': { deity: 'Soma', symbol: "Deer's head", lord: 'Mars', shadow: 'Restlessness', gift: 'Gentle seeking', meaning: 'The searching deer — curiosity, the quest for the sweet and the subtle.' },
    'Ardra': { deity: 'Rudra', symbol: 'Teardrop', lord: 'Rahu', shadow: 'Storminess', gift: 'Cleansing release', meaning: 'The storm that washes the world — destruction that clears the way for renewal.' },
    'Punarvasu': { deity: 'Aditi', symbol: 'Quiver of arrows', lord: 'Jupiter', shadow: 'Repetition', gift: 'Return to wholeness', meaning: 'The return of the light — renewal, second chances, the home you come back to.' },
    'Pushya': { deity: 'Brihaspati', symbol: 'Cow udder / lotus', lord: 'Saturn', shadow: 'Rigidity', gift: 'Nourishing wisdom', meaning: 'The most auspicious mansion — nourishment, spiritual teaching, the fullness that feeds others.' },
    'Ashlesha': { deity: 'Nagas', symbol: 'Coiled serpent', lord: 'Mercury', shadow: 'Entanglement', gift: 'Hypnotic insight', meaning: 'The embrace of the serpent — kundalini, penetrating perception, the wisdom that coils inward.' },
    'Magha': { deity: 'Pitris', symbol: 'Throne', lord: 'Ketu', shadow: 'Pride of lineage', gift: 'Ancestral authority', meaning: 'The seat of the ancestors — honoring the line that made you, the dignity of the throne.' },
    'Purva Phalguni': { deity: 'Bhaga', symbol: 'Front of a bed / hammock', lord: 'Venus', shadow: 'Indulgence', gift: 'Creative pleasure', meaning: 'The bed of rest and union — enjoyment, romance, the rest that restores.' },
    'Uttara Phalguni': { deity: 'Aryaman', symbol: 'Back of a bed', lord: 'Sun', shadow: 'Aloofness', gift: 'Generous patronage', meaning: 'The bond of friendship and contract — generosity, the help freely given.' },
    'Hasta': { deity: 'Savitar', symbol: 'Hand', lord: 'Moon', shadow: 'Manipulation', gift: 'Skilled craft', meaning: 'The hand of the Sun — skill, dexterity, the power to grasp and to make.' },
    'Chitra': { deity: 'Tvashtar', symbol: 'Bright jewel', lord: 'Mars', shadow: 'Vanity', gift: 'Brilliant artistry', meaning: 'The celestial architect — beauty wrought by craft, the jewel that catches the eye.' },
    'Swati': { deity: 'Vayu', symbol: 'Sprout in the wind / coral', lord: 'Rahu', shadow: 'Scattered drift', gift: 'Independent flexibility', meaning: 'The self-going wind — independence, the reed that bends and does not break.' },
    'Vishakha': { deity: 'Indra-Agni', symbol: 'Triumphal arch', lord: 'Jupiter', shadow: 'Obsession', gift: 'Goal-forged focus', meaning: 'The forked branch of purpose — determination, the triumph reached through single-mindedness.' },
    'Anuradha': { deity: 'Mitra', symbol: 'Lotus / staff', lord: 'Saturn', shadow: 'Dependency', gift: 'Devoted friendship', meaning: 'The disciple of friendship — devotion, the bonds that thrive even in exile.' },
    'Jyeshtha': { deity: 'Indra', symbol: 'Circular amulet / umbrella', lord: 'Mercury', shadow: 'Arrogance', gift: 'Protective seniority', meaning: 'The eldest — courage, authority, the one who guards the rest.' },
    'Mula': { deity: 'Nirriti', symbol: 'Tied roots', lord: 'Ketu', shadow: 'Destruction', gift: 'Root-deep truth', meaning: 'The root that must be pulled — getting to the bottom of things, the dissolution before foundation.' },
    'Purva Ashadha': { deity: 'Apas', symbol: 'Fan / winnowing basket', lord: 'Venus', shadow: 'Stubborn pride', gift: 'Invincible conviction', meaning: 'The early victory — undefeated optimism, the water that cannot be held back.' },
    'Uttara Ashadha': { deity: 'Vishwadevas', symbol: 'Elephant tusk / planks', lord: 'Sun', shadow: 'Stubborn idealism', gift: 'Lasting triumph', meaning: 'The later victory — the win that endures, integrity that outlasts the contest.' },
    'Shravana': { deity: 'Vishnu', symbol: 'Ear / three footprints', lord: 'Moon', shadow: 'Gossip', gift: 'Deep listening', meaning: 'The ear of the cosmos — learning by listening, the wisdom carried in what is heard.' },
    'Dhanishta': { deity: 'Vasus', symbol: 'Drum', lord: 'Mars', shadow: 'Hollow wealth', gift: 'Rhythmic abundance', meaning: 'The drum of the gods — wealth, music, the rhythm that moves the world.' },
    'Shatabhisha': { deity: 'Varuna', symbol: 'Empty circle / 100 healers', lord: 'Rahu', shadow: 'Secrecy', gift: 'Mystic healing', meaning: 'The hundred physicians — healing, the veil, the cure hidden in the void.' },
    'Purva Bhadrapada': { deity: 'Aja Ekapada', symbol: 'Front of a funeral cot / two-faced', lord: 'Jupiter', shadow: 'Fanaticism', gift: 'Transformative intensity', meaning: 'The one-footed goat — fierce austerity, the fire of transformation seen through both faces.' },
    'Uttara Bhadrapada': { deity: 'Ahir Budhnya', symbol: 'Back of a funeral cot / serpent of the deep', lord: 'Saturn', shadow: 'Withdrawal', gift: 'Deep-water calm', meaning: 'The serpent of the depths — stillness, the calm that holds the floodwaters of the unconscious.' },
    'Revati': { deity: 'Pushan', symbol: 'Fish / drum', lord: 'Mercury', shadow: 'Over-giving', gift: 'Safe passage', meaning: 'The shepherd of souls — the final mansion, nourishing the journey and guiding it home.' },
};

// The fifteen lunar days, by quality, for the daily almanac.
export const TITHI_LORE = {
    Pratipada: 'Beginnings — plant the seed of the fortnight.',
    Dwitiya: 'Foundation — steady the new venture.',
    Tritiya: 'Energy — vigor for action and creation.',
    Chaturthi: 'Obstacles — remove what blocks (Ganesha\'s day).',
    Panchami: 'Learning — clarity, knowledge, healing.',
    Shashthi: 'Vitality — strength and victory.',
    Saptami: 'Movement — travel and momentum.',
    Ashtami: 'Power — confront and master difficulty.',
    Navami: 'Caution — guard against haste.',
    Dashami: 'Virtue — righteous, accomplished action.',
    Ekadashi: 'Devotion — fasting, spirit, restraint.',
    Dwadashi: 'Service — giving and charity.',
    Trayodashi: 'Allure — auspicious for union and joy.',
    Chaturdashi: 'Fierce — intensity, endings, the edge.',
    Purnima: 'Fullness — the full moon, culmination and light.',
    Amavasya: 'Darkness — the new moon, ancestors, the fertile void.',
};
