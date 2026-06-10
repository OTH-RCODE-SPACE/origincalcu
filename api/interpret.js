import { GENE_KEY_LORE } from './gene-key-lore.js';
import { ZODIAC_LORE } from './astrology-lore.js';
import { ICHING_LORE } from './iching-lore.js';
import { MEDICINE_WHEEL_LORE } from './medicine-wheel-lore.js';
import { NUMEROLOGY_LORE } from './numerology-lore.js';
import { KABBALAH_LORE } from './kabbalah-lore.js';
import { MAYAN_AXIS_LORE } from './mayan-axis-lore.js';







const NAWAL_LORE = {
    "Imox": { medicine: "Intuition", shadow: "Confusion", gift: "Vision", meaning: "Crocodile — the deep waters of the unconscious. Dreams, intuition, chaos before creation." },
    "Iq'": { medicine: "Breath", shadow: "Anxiety", gift: "Inspiration", meaning: "Wind — spirit, breath, the wind that carries prayers. Communication is charged today." },
    "Aq'ab'al": { medicine: "Renewal", shadow: "Fear", gift: "New Beginnings", meaning: "Dawn — the first light of dawn. New beginnings, home, hearth." },
    "K'at": { medicine: "Abundance", shadow: "Entanglement", gift: "Weaving", meaning: "Net — the net that traps or releases. Abundance woven here, but so is entanglement." },
    "Kan": { medicine: "Wisdom", shadow: "Toxicity", gift: "Transformation", meaning: "Snake — shedding, wisdom, transformation. Old skin must be shed." },
    "Kame": { medicine: "Release", shadow: "Grief", gift: "Renewal", meaning: "Death — not of the body, but of what no longer serves. Transition, ancestors." },
    "Kej": { medicine: "Strength", shadow: "Rigidity", gift: "Orientation", meaning: "Deer — strength, the four directions, the Maya cross. Stand firm." },
    "Q'anil": { medicine: "Fertility", shadow: "Lack", gift: "Growth", meaning: "Rabbit — fertility, abundance, gratitude. The earth is giving." },
    "Toj": { medicine: "Justice", shadow: "Debt", gift: "Balance", meaning: "Offering — offering, payment, justice. What you put out returns today." },
    "Tz'i'": { medicine: "Loyalty", shadow: "Judgment", gift: "Protection", meaning: "Dog — loyalty, the guide. You are being led. Trust your protector." },
    "B'atz'": { medicine: "Artistry", shadow: "Chaos", gift: "Creativity", meaning: "Monkey — the weaver of time, art, destiny. Weave your story into form." },
    "E": { medicine: "Journey", shadow: "Stagnation", gift: "Destiny", meaning: "Road — journey, destiny, travel. The path opens before you." },
    "Aj": { medicine: "Authority", shadow: "Tyranny", gift: "Leadership", meaning: "Cane — authority, leadership, harvest. Stand tall. Lead with heart." },
    "Ix": { medicine: "Vision", shadow: "Fear", gift: "Intuition", meaning: "Jaguar — the shaman, guardian of the hearth, sees in the dark." },
    "Tz'ikin": { medicine: "Freedom", shadow: "Greed", gift: "Wealth", meaning: "Bird — freedom, wealth, messenger between worlds. Let your spirit fly." },
    "Ajmaq": { medicine: "Forgiveness", shadow: "Guilt", gift: "Release", meaning: "Vulture — forgiveness, release, karma. Old debts are being cleared." },
    "No'j": { medicine: "Wisdom", shadow: "Confusion", gift: "Insight", meaning: "Earthquake — wisdom that shakes the ground. An aha moment is brewing." },
    "Tijax": { medicine: "Healing", shadow: "Severance", gift: "Clarity", meaning: "Knife — healing that cuts. Something needs to be severed for you to heal." },
    "Kawoq": { medicine: "Passion", shadow: "Anger", gift: "Celebration", meaning: "Storm — the tempest, celebration, passion. Full expression is the way today." },
    "Ajpu": { medicine: "Enlightenment", shadow: "Pride", gift: "Victory", meaning: "Sun — enlightenment, victory, the hero. You are whole." },
};

const NUMBER_LORE = {
    1: { meaning: "Unity — the seed, beginning, pure potential." },
    2: { meaning: "Duality — relationship, balance, the space between. Poles are meeting." },
    3: { meaning: "Action — creation, growth, the spark of life." },
    4: { meaning: "Stability — order, foundation, the four corners. Solid ground." },
    5: { meaning: "Challenge — crisis, change, the push you didn't ask for but need." },
    6: { meaning: "Flow — rhythm, harmony, the easy path. Trust the current." },
    7: { meaning: "Reflection — the inner world, pause, the mirror. Turn inward." },
    8: { meaning: "Justice — alignment, balance, things clicking into place." },
    9: { meaning: "Completion — endings, wisdom, the last chapter before a new one." },
    10: { meaning: "Manifestation — what was planted is now visible. Harvest time." },
    11: { meaning: "Catalyst — breakdown before breakthrough. Structure crumbles to rebuild." },
    12: { meaning: "Transformation — deep, fundamental change. You are not who you were." },
    13: { meaning: "Ascension — cosmic alignment, the peak, the dance with the divine." },
};

const ELEMENT_POEM = {
    fire: "Fire dances in the blood, a spark that wakes the soul. It burns the old to make way for the new.",
    earth: "Earth holds the root, the steady beat of the mountain. It is the sanctuary where we land.",
    air: "Air whispers the secret, the breath that carries the dream. It is the bridge between worlds.",
    water: "Water flows in the depths, the mirror of the moon. It washes away the dust of the road.",
};

const NAWAL_DIRECTION = {
    "North": "Conception",
    "South": "Destiny",
    "West": "Challenge",
    "East": "Gift",
};

const CROSS_POSITION = {
    "North": "The seed of your origin, where you were conceived in the cosmic mind.",
    "South": "The destination of your journey, the harvest of your life's work.",
    "West": "The mountain you must climb, the challenge that triggers your growth.",
    "East": "The gift you bring to the world, the light you shine for others.",
};

const POSITION_POEM = {
    "North": "In the silent North, the seed is sown in the dark of the void.",
    "South": "In the golden South, the fruit ripens and the harvest is gathered.",
    "West": "In the stormy West, the fire tests the spirit and the gold is refined.",
    "East": "In the radiant East, the sun rises and the gift is unveiled.",
};

const CENTER_POEM = "At the center, you stand where the four directions meet. This is the point that is no point — the still axis around which all of life rotates. From here, you are neither in the past nor the future, neither above nor below. You are simply HERE.";

const HD_STORIES = {
    type: {
        "Manifesting Generator": "The Multi-Passionate Dynamo. You are designed to move fast, respond to life, and pivot quickly. Your power is in your speed and your ability to master many things.",
        "Generator": "The Sustainable Builder. You are the life-force of the planet. Your power is in your response and your ability to build with enduring energy.",
        "Projector": "The Guided Visionary. You are designed to see the potential in others and guide them. Your power is in your perspective and your wisdom.",
        "Manifestor": "The Initiating Force. You are the spark that starts the fire. Your power is in your ability to initiate and lead without waiting.",
        "Reflector": "The Cosmic Mirror. You are the witness of the world. Your power is in your neutrality and your ability to reflect the truth of the environment.",
    },
    authority: {
        "Sacral Authority": "The Gut Response. A deep, visceral 'uh-huh' or 'un-un'. Trust the sound of your body.",
        "Emotional Authority": "The Emotional Wave. Clarity comes with time. Wait for the wave to settle before deciding.",
        "Spleen Authority": "The Intuitive Hit. A sudden, quiet knowing in the moment. Trust the instant flash.",
        "Ego Authority": "The Heart's Desire. A clear 'I want'. Trust your will and your passion.",
        "Self-Projected Authority": "The Spoken Truth. You need to talk it out to hear your own truth.",
        "Mental Authority": "The Logical Process. Not a true authority, but a need for mental clarity.",
    },
    profile: {
        "1/3": "The Investigator/Martyr. Learning through depth and trial and error.",
        "1/4": "The Investigator/Opportunist. Learning through depth and networking.",
        "1/2": "The Investigator/Hermit. Learning through depth and natural talent.",
        "2/4": "The Hermit/Opportunist. Natural talent meeting the right people.",
        "2/5": "The Hermit/Heretic. Natural talent solving others' problems.",
        "2/3": "The Hermit/Martyr. Natural talent tested by experience.",
        "3/5": "The Martyr/Heretic. Learning through experience to save others.",
        "3/4": "The Martyr/Opportunist. Learning through experience and networking.",
        "3/1": "The Martyr/Investigator. Learning through experience to find the root.",
        "4/6": "The Opportunist/Role Model. Networking to become a beacon of wisdom.",
        "4/1": "The Opportunist/Investigator. Networking to find the depth.",
        "4/2": "The Opportunist/Hermit. Networking based on natural talent.",
        "5/1": "The Heretic/Investigator. Practical solutions based on deep research.",
        "5/4": "The Heretic/Opportunist. Practical solutions through networking.",
        "5/2": "The Heretic/Hermit. Practical solutions from natural talent.",
        "6/2": "The Role Model/Hermit. A life of three stages leading to wisdom.",
        "6/3": "The Role Model/Martyr. A life of three stages learned through error.",
        "6/4": "The Role Model/Opportunist. A life of three stages shared with others.",
    },
    incarnationCross: {
        "The Right Angle Cross of The Sleeping Phoenix": "A powerful call to awaken the spirit and lead others toward a new way of being. The phoenix must burn the old world to build the new.",
        "The Right Angle, Cross of the Planetary": "Bringing the wisdom of the stars down to earth, translating cosmic laws into human experience.",
        "The Left Angle Cross of Explanation": "Designed to explain the unseen and make the complex simple for others to understand.",
        "The Right Angle Cross of Maya": "Living the illusion to understand the truth, teaching others how to see through the veil.",
    },
};

const THEMES = {
    vision: "an amplified capacity for seeing through the veil, where your biological design and cosmic timing align to reveal hidden truths",
    power: "a potent current of manifestation, blending your innate drive with the rhythmic force of the universe",
    healing: "a profound resonance of restoration, where your presence becomes a catalyst for healing in others",
    stillness: "a deep anchor of presence, allowing you to be the still point around which the world rotates",
    transformation: "a powerful alchemy of change, where you are designed to burn away the old to birth the new",
};

const HYBRID_ARCHETYPES = {
    "Solar Phoenix": { 
        condition: (astro, mayan) => astro?.sun?.element === 'Fire' && mayan?.cross?.center?.nawal === 'Tz\'ikin',
        description: "The Solar Phoenix—a rare alignment of fire and flight, designed for rapid spiritual ascent and the courage to burn away the old world to birth the new."
    },
    "Deep Anchor": { 
        condition: (astro, mayan) => astro?.sun?.element === 'Earth' && mayan?.cross?.center?.nawal === 'Imox',
        description: "The Deep Anchor—a fusion of terrestrial stability and primordial intuition, designed to manifest the unseen whispers of the void into enduring physical form."
    },
    "Ethereal Bridge": { 
        condition: (astro, mayan) => astro?.sun?.element === 'Air' && (mayan?.cross?.center?.nawal === 'Tz\'ikin' || astro?.sun?.sign === 'Gemini'),
        description: "The Ethereal Bridge—a frequency of high-altitude communication, designed to translate the complex geometry of the stars into a language the human heart can understand."
    },
    "Lunar Mirror": { 
        condition: (astro, mayan) => astro?.sun?.element === 'Water' && (mayan?.cross?.center?.nawal === 'Imox' || astro?.sun?.sign === 'Cancer'),
        description: "The Lunar Mirror—a resonance of deep emotional reflection, designed to act as a psychic mirror for the collective, healing others by reflecting their own divine nature back to them."
    },
};

function detectHybridArchetype(astro, mayan) {
    for (const [name, data] of Object.entries(HYBRID_ARCHETYPES)) {
        if (data.condition(astro, mayan)) return { name, description: data.description };
    }
    return null;
}

function getKabbalahResonance(hexagram) {
    if (!hexagram) return null;
    const sephirot = Object.keys(KABBALAH_LORE);
    const index = hexagram % sephirot.length;
    const sephirah = sephirot[index];
    return {
        name: sephirah,
        ...KABBALAH_LORE[sephirah]
    };
}

function calculateLifePath(birthday) {
    if (!birthday) return "Unknown";
    const digits = birthday.replace(/\D/g, '');
    let sum = digits.split('').reduce((a, b) => parseInt(a) + parseInt(b), 0);
    while (sum > 9 && ![11, 22, 33].includes(sum)) {
        sum = sum.toString().split('').reduce((a, b) => parseInt(a) + parseInt(b), 0);
    }
    return sum.toString();
}

function getThematicBridge(hd, mayan, astro) {
    const type = hd.type;
    const nawal = mayan.cross.center.nawal;

    const themes = [];

    if ((type === 'Projector' || type === 'Reflector') && (nawal === 'Ix' || nawal === 'Men')) {
        themes.push(THEMES.vision);
    }
    if ((type === 'Manifestor' || type === 'Manifesting Generator') && (nawal === 'Kawoq' || nawal === 'Kaban')) {
        themes.push(THEMES.power);
    }
    if (nawal === 'Kan' && (type === 'Manifesting Generator' || type === 'Manifestor')) {
        themes.push(THEMES.transformation);
    }
    if (type === 'Reflector' && (nawal === 'Eb' || nawal === 'Akbal')) {
        themes.push(THEMES.stillness);
    }

    if (themes.length > 0) {
        return `This creates ${themes[0]},`;
    }
    return `This aligns your structural design with your cosmic timing,`;
}

function getAstrologyInsight(astro) {
    if (!astro) return "";
    const sun = astro.sun?.sign || "Unknown";
    const moon = astro.moon?.sign || "Unknown";
    const asc = astro.ascendant?.sign || "Unknown";
    const sunLore = ZODIAC_LORE[sun];

    if (!sunLore) return `Your cosmic psyche is anchored in ${sun}, moving with the tide of a ${moon} moon and presenting to the world as ${asc}.`;

    return `Your cosmic psyche is anchored in ${sun} (${sunLore.essence}), moving with the tide of a ${moon} moon and presenting to the world as ${asc}. This alignment brings the energy of ${sunLore.trait}, grounded in ${sunLore.element} ${sunLore.modality} energy.`;
}

function synthesizeShort(hd, mayan, astro, iching, bdayLang) {
    const { type, strategy, authority } = hd;
    const center = mayan.cross.center;
    const centerLore = NAWAL_LORE[center.nawal];
    const ichingLore = ICHING_LORE[iching?.hexagram];

    const bridge = getThematicBridge(hd, mayan, astro);

    const archetype = type === 'Projector' ? 'guiding others with clarity' : type === 'Manifesting Generator' ? 'manifesting with speed' : type === 'Generator' ? 'building with endurance' : type === 'Manifestor' ? 'initiating change' : 'witnessing the world';

    return `${bridge} meaning you are not just a ${type} or a ${center.english}, but a synthesis of both. Your path is ${archetype}, and is fully activated when you trust your ${authority} and follow your strategy of ${strategy}. You are the living bridge between ${centerLore?.medicine || 'the flow'}, the archetypal energy of ${astro?.sun?.sign || 'the stars'}, the dynamic flux of ${ichingLore?.name || 'the void'} (${ichingLore?.gift || 'the unknown'}), the whisper of ${bdayLang?.essence || 'the dates'}, and the genetic potential of your design.`;
}

function synthesize(hd, mayan, astro, cross) {
    const short = synthesizeShort(hd, mayan, astro);
    const astroInsight = getAstrologyInsight(astro);
    return `${short}\n\n${astroInsight}`;
}

function generateOdyssey(hd, mayan, astro, iching, bdayLang, naturalRhythm, cross) {
    const { type, authority, profile } = hd;
    const center = mayan.cross.center;
    const centerLore = NAWAL_LORE[center.nawal];
    const astroInsight = getAstrologyInsight(astro);
    const sunLore = ZODIAC_LORE[astro?.sun?.sign];
    const ichingLore = ICHING_LORE[iching?.hexagram];
    const geneKeyLore = GENE_KEY_LORE[iching?.hexagram];
    const kabRes = getKabbalahResonance(iching?.hexagram);

    // PROLOGUE
    const lifePath = calculateLifePath(bdayLang?.date || "");
    const rootLore = NUMEROLOGY_LORE.roots[lifePath];
    const toneLore = NUMEROLOGY_LORE.tones[mayan?.cross?.center?.tone || "Unknown"];
    const numText = rootLore ? ` Your soul vibrates at the frequency of ${lifePath}, the root of ${rootLore.trait}, which teaches you ${rootLore.meaning}` : '';
    const toneText = toneLore ? ` This is further tuned by the ${toneLore.essence} tone, providing the ${toneLore.gift} necessary for your evolution.` : '';
    const hybrid = detectHybridArchetype(astro, mayan);
    const hybridText = hybrid ? ` You carry the signature of ${hybrid.name}, ${hybrid.description}` : '';
    const prologue = `## 🌌 PROLOGUE: The North (Conception)\n\nThere was a time, before the clocks began their tedious ticking, when the universe decided to write a poem. Your arrival was not an accident, but a coordinate—a specific frequency woven into the Cosmic Void.${hybridText}${numText}${toneText} Born under ${bdayLang?.description || 'a unique celestial alignment'}, you entered the world as a seed of potential, aligned with the North's energy of conception. Under the white light of the North, you are guided by the ${MEDICINE_WHEEL_LORE.North.animal}, bringing the gift of ${MEDICINE_WHEEL_LORE.North.gift} to your beginning.`;

    // ACT I
    const actI = `\n\n## 🎭 ACT I: The West (The Challenge)\n\nAs you move West, you encounter the friction of the Cosmic Void. You entered the world as a ${type}, a structural blueprint designed for ${HD_STORIES.type[type]}. With your ${authority} and a ${profile} profile, your "hardware" is tuned for a specific kind of interaction with reality. Yet, this machine is draped in the archetypal mask of ${astroInsight}. ${sunLore ? `The solar pressure of your ${astro.sun?.sign} sun confronts you with the shadow of ${sunLore.shadow}, forcing you to reconcile this tension to unlock the gift of ${sunLore.gift}. ${sunLore.meaning} This journey is mirrored by the medicine of the West, where the ${MEDICINE_WHEEL_LORE.West.animal} teaches you the art of ${MEDICINE_WHEEL_LORE.West.gift}.` : 'Your struggle is the forge in which your true identity is tempered.'}`;

    // ACT II
    const actII = `\n\n## 🌀 ACT II: The East (The Gift)\n\nTurning East, you encounter the same frequency of your spirit companion, the ${center.english} (${center.nawal}). Your arrival coincided with ${naturalRhythm?.sabbat?.name || 'the turning of the wheel'}, during a ${naturalRhythm?.lunarPhase || 'mysterious moon phase'}, mirroring the energy of ${naturalRhythm?.totem || 'the nameless spirit'}. This is where you claim your gift—the ability to align your structural design with the rhythmic pulse of the galaxy. Here in the East, you are aligned with the ${MEDICINE_WHEEL_LORE.East.color} light of the ${MEDICINE_WHEEL_LORE.East.animal}, activating your gift of ${MEDICINE_WHEEL_LORE.East.gift}.`;

    // ACT III
    const actIII = `\n\n## ☯️ ACT III: The South (The Destiny)\n\nFinally, you move South, toward the harvest of your life's work. Now we enter the Cosmic Void. Your current state is ${iching?.hexagram || 'the void'}, ${iching?.meaning || 'a state of transition'}. ${geneKeyLore ? `This journey leads you toward the Siddhi of ${geneKeyLore.siddhi}, the highest frequency of your being. Through the alchemy of ${geneKeyLore.gift}, you are learning to transmute the shadow of ${geneKeyLore.shadow} into a state of divine realization: ${geneKeyLore.meaning}.` : 'This is the same Cosmic Void that pushes you toward your highest potential.'} ${kabRes ? ` At this peak, your resonance aligns with ${kabRes.name} (${kabRes.attribute}), moving you from the shadow of ${kabRes.shadow} toward the gift of ${kabRes.gift}. ${kabRes.meaning}` : ''} You are not just living a life; you are conducting an alchemical experiment in consciousness. Under the red sun of the South, the ${MEDICINE_WHEEL_LORE.South.animal} fuels your journey with ${MEDICINE_WHEEL_LORE.South.gift}, turning your passion into a sacred fire.`;

    // EPILOGUE
    const epilogue = `\n\n## 📖 EPILOGUE: The Return\n\n${getThematicBridge(hd, mayan, astro)} meaning you are a synthesis of the heights and the depths. You are the Alchemical Bridge, translating the whispers of the void into a language the heart can understand. Walk your path with the curiosity of a student and the confidence of a master. The Cosmic Void is your home.`;

    const flux = ichingLore ? `\n\n## 🌀 THE CURRENT FLUX: The I Ching\n\nYour present vibration is aligned with Hexagram ${iching?.hexagram} — ${ichingLore.name}. ${ichingLore.meaning} In this moment, you are moving from the shadow of ${ichingLore.shadow} toward the gift of ${ichingLore.gift}.` : '';

    const sky = MAYAN_AXIS_LORE["Heart of the Sky"];
    const earth = MAYAN_AXIS_LORE["Heart of the Earth"];
    const humanity = MAYAN_AXIS_LORE["Heart of Humanity"];
    const verticalAlignment = `\n\n## 🏔️ THE VERTICAL ALIGNMENT: The 7 Directions\n\nBeyond the horizontal journey, you are anchored by the vertical axis of the void. Above you is the ${sky.direction}, the ${sky.energy}, which calls you toward ${sky.gift}. Below you is the ${earth.direction}, the ${earth.energy}, grounding you in ${earth.gift}. At the center stands the ${humanity.direction}, the Heart of Humanity, where you are called to move beyond ${humanity.shadow} to embody ${humanity.gift}. This is the still point where you are neither above nor below, but simply Present.`;

    return `${prologue}${actI}${actII}${actIII}${verticalAlignment}${flux}${epilogue}`;
}

const LoreCodex = {
    getZodiac: (sign) => ZODIAC_LORE[sign],
    getNawal: (nawal) => NAWAL_LORE[nawal],
    getHD: (key) => HD_STORIES[key],
};

export {
    NAWAL_LORE, NUMBER_LORE, ELEMENT_POEM, NAWAL_DIRECTION,
    CROSS_POSITION, POSITION_POEM, CENTER_POEM, HD_STORIES,
    THEMES, LoreCodex, synthesizeShort, synthesize, generateOdyssey, getAstrologyInsight
};
