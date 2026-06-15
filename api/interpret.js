import { GENE_KEY_LORE } from './gene-key-lore.js';
import { ZODIAC_LORE } from './astrology-lore.js';
import { ICHING_LORE } from './iching-lore.js';
import { MEDICINE_WHEEL_LORE } from './medicine-wheel-lore.js';
import { NUMEROLOGY_LORE } from './numerology-lore.js';
import { KABBALAH_LORE } from './kabbalah-lore.js';
import { MAYAN_AXIS_LORE } from './mayan-axis-lore.js';
import { NAKSHATRA_LORE } from './vedic-lore.js';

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
        condition: (sunSign, sunElement, nawal) => sunElement === 'Fire' && nawal === "Tz'ikin",
        description: "The Solar Phoenix—a rare alignment of fire and flight, designed for rapid spiritual ascent and the courage to burn away the old world to birth the new."
    },
    "Deep Anchor": {
        condition: (sunSign, sunElement, nawal) => sunElement === 'Earth' && nawal === 'Imox',
        description: "The Deep Anchor—a fusion of terrestrial stability and primordial intuition, designed to manifest the unseen whispers of the void into enduring physical form."
    },
    "Ethereal Bridge": {
        condition: (sunSign, sunElement, nawal) => sunElement === 'Air' && (nawal === "Tz'ikin" || sunSign === 'Gemini'),
        description: "The Ethereal Bridge—a frequency of high-altitude communication, designed to translate the complex geometry of the stars into a language the human heart can understand."
    },
    "Lunar Mirror": {
        condition: (sunSign, sunElement, nawal) => sunElement === 'Water' && (nawal === 'Imox' || sunSign === 'Cancer'),
        description: "The Lunar Mirror—a resonance of deep emotional reflection, designed to act as a psychic mirror for the collective, healing others by reflecting their own divine nature back to them."
    },
};

function detectHybridArchetype(coord) {
    const sunSign = coord.bodies?.sun?.sign;
    const sunElement = ZODIAC_LORE[sunSign]?.element;
    const nawal = coord.tzolkin?.nawal;
    for (const [name, data] of Object.entries(HYBRID_ARCHETYPES)) {
        if (data.condition(sunSign, sunElement, nawal)) return { name, description: data.description };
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

function getAstrologyInsight(coord) {
    const sun = coord.bodies?.sun?.sign || "Unknown";
    const moon = coord.bodies?.moon?.sign || "Unknown";
    const asc = coord.bodies?.ascendant?.sign || "Unknown";
    const sunLore = ZODIAC_LORE[sun];

    if (!sunLore) return `Your cosmic psyche is anchored in ${sun}, moving with the tide of a ${moon} moon and presenting to the world as ${asc} rising.`;

    return `Your cosmic psyche is anchored in ${sun} (${sunLore.essence}), moving with the tide of a ${moon} moon and presenting to the world as ${asc} rising. This alignment brings the energy of ${sunLore.trait}, grounded in ${sunLore.element} ${sunLore.modality} energy.`;
}

// ─── Renderers ───────────────────────────────────────────────────────────────
// Every interpretive sentence below traces to a finding in the reading or a
// direct field of the coordinate. Nothing asserts harmony it didn't compute.

function sentenceForResonance(f) {
    if (!f) return '';
    return ` Where your systems agree without conspiring: ${f.claims.join(' and ')} arrive at ${f.value} from entirely separate counts — trust this; it is reinforced from ${f.claims.length} independent directions.`;
}

function sentenceForDissonance(f) {
    if (!f) return '';
    if (f.claimsByPole) {
        const [p1, p2] = f.poles;
        return ` And where you are stretched: ${f.claimsByPole[p1].join(', ')} (${String(p1).toLowerCase()}) pulling against ${f.claimsByPole[p2].join(', ')} (${String(p2).toLowerCase()}). ${f.medicine}`;
    }
    return ` And where you are stretched: ${f.claims.join(' against ')}. ${f.medicine}`;
}

function sentenceForIdentity(f) {
    if (!f) return '';
    return `Your Sun holds one coordinate that speaks three tongues: ${f.hats[0]}; in the I Ching, ${f.hats[1]}; in the Gene Keys, the arc ${f.hats[2].split('— ')[1]}. One fact, three depths — read them as layers, not coincidence.`;
}

function sentenceForPolyphony(f) {
    if (!f) return '';
    const pairs = f.divergent.map(k => `the ${k} is called "${f.voices.codex[k]}" in this codex and "${f.voices.engine[k]}" in the engine's tradition`);
    return ` The traditions do not even agree on the words for Gene Key ${f.archetype}: ${pairs.join('; ')}. Hold all of them — the disagreement is part of the teaching.`;
}

// Which systems shaped this reading. Spine is always present.
const ALL_SYSTEMS = ['human-design', 'mayan', 'gene-keys', 'astrology', 'iching'];
const selectedSystems = (reading) => new Set(reading?.systems?.length ? reading.systems : ALL_SYSTEMS);

/** The short synthesis shown in the calculator. */
function renderShort(coord, reading) {
    const has = (s) => selectedSystems(reading).has(s);
    const { type, strategy, authority } = coord.humanDesign;
    const t = coord.tzolkin;
    const nawalLore = NAWAL_LORE[t.nawal];
    const hybrid = detectHybridArchetype(coord);

    const lines = [];
    if (has('human-design')) lines.push(`You are a ${type} — ${HD_STORIES.type[type] || 'a unique design'} Your compass is your ${authority}: ${HD_STORIES.authority[authority] || ''} Your strategy is to ${String(strategy || '').toLowerCase()}.`);
    lines.push(sentenceForIdentity(reading.top.identity));
    if (has('mayan')) lines.push(`In the Cholq'ij you are ${t.tone} ${t.nawal} — ${nawalLore?.meaning || ''} ${NUMBER_LORE[t.tone]?.meaning || ''}`);
    if (hybrid) lines.push(`You carry the signature of ${hybrid.name}: ${hybrid.description}`);
    lines.push(sentenceForResonance(reading.top.resonance).trim());
    lines.push(sentenceForDissonance(reading.top.dissonance).trim());
    return lines.filter(Boolean).join('\n\n');
}

// ── To All Our Relations ─────────────────────────────────────────────────────
// Relations are relative to Self (the keeper). Grouped Blood / Heart / Road.
const RELATION_LORE = {
    Father: 'the first sky — the authority you learned, and then outgrew into your own',
    Mother: 'the first earth — the holding that taught your body what safety feels like',
    Sister: 'the parallel road — one origin, two weathers, walking within shouting distance',
    Brother: 'the parallel road — one origin, two weathers, walking within shouting distance',
    Lover: 'the mirror-fire — the bond that shows you what you cannot see alone',
    Friend: 'chosen kin — the family the road gives you, owed nothing, given everything',
    Colleague: 'the shared forge — bonded not by blood but by the work your hands make together',
};
const RELATION_GROUPS = [
    ['Blood', ['Father', 'Mother', 'Sister', 'Brother']],
    ['Heart', ['Lover']],
    ['Road', ['Friend', 'Colleague']],
];

/**
 * The To All Our Relations chapter, wrapped in markers so the relational
 * map can re-render it in place when the circle changes.
 * data: { isSelf, rows: [{ name, relation, quality, em, shared }] }
 */
function renderRelationsChapter(data) {
    const open = '<!-- relations:start -->';
    const close = '<!-- relations:end -->';
    const rows = data?.rows || [];
    if (!rows.length) {
        return `${open}\n\n## 🫂 TO ALL OUR RELATIONS\n\nThe circle is still gathering. As others are woven into the codex, their bonds to you will appear here.\n\n${close}`;
    }
    const lunation = (r) => r.lunar ? ` · ${r.lunar.a.glyph}${r.lunar.b.glyph} ${r.lunar.kind} lunation` : '';
    const bondText = (r) => `**${r.name}** — ${r.quality} kin bond · ${r.em} electromagnetic channel${r.em === 1 ? '' : 's'} · ${r.shared} shared gate${r.shared === 1 ? '' : 's'}${lunation(r)}`;

    let body;
    if (data.isSelf) {
        const sections = [];
        for (const [group, kinds] of RELATION_GROUPS) {
            const members = rows.filter(r => kinds.includes(r.relation));
            if (!members.length) continue;
            sections.push(`### ${group}\n\n` + members.map(r =>
                `${bondText(r)} (${r.relation})\n*${r.relation}: ${RELATION_LORE[r.relation]}.*`
            ).join('\n\n'));
        }
        const unwoven = rows.filter(r => !r.relation || r.relation === 'Self');
        if (unwoven.length) {
            sections.push(`### Still unwoven\n\n` + unwoven.map(r =>
                `${bondText(r)} — the bond is computed; the relation awaits its name.`
            ).join('\n'));
        }
        body = sections.join('\n\n');
    } else {
        body = rows.map(r => `${bondText(r)}${r.relation ? ` *(the keeper's ${r.relation.toLowerCase()})*` : ''}`).join('\n\n');
    }
    return `${open}\n\n## 🫂 TO ALL OUR RELATIONS\n\nSister, brother, lover, friend, colleague — no coordinate exists alone. These are the bonds the codex has computed, ${data.isSelf ? 'named by you and held around you' : 'as they stand in the keeper\'s circle'}.\n\n${body}\n\n${close}`;
}

/** The full Book of Origin narrative. */
function renderOdyssey(coord, reading, extras = {}) {
    const { bdayLang, naturalRhythm, dailyResonance } = extras;
    const has = (s) => selectedSystems(reading).has(s);
    const { type, authority, profile } = coord.humanDesign;
    const t = coord.tzolkin;
    const cross = t.cross;
    const sunSign = coord.bodies?.sun?.sign;
    const sunLore = ZODIAC_LORE[sunSign];
    const sunSpine = coord.bodies?.sun?.spine;
    const gateNum = sunSpine?.gate;
    const ichingLore = gateNum ? ICHING_LORE[String(gateNum)] : null;
    const geneKey = sunSpine?.geneKey;
    const kabRes = getKabbalahResonance(gateNum);
    const hybrid = detectHybridArchetype(coord);
    const profileKey = profile?.numbers;
    const astroInsight = getAstrologyInsight(coord);

    // A cross-arm clause is Mayan content; gated out, the journey keeps
    // its directional frame and medicine-wheel guidance.
    const arm = (p) => has('mayan') ? ` The ${p.role || ''} arm of your cross is ${p.tone} ${p.nawal} (${p.english}): ${NAWAL_LORE[p.nawal]?.meaning || ''}` : '';

    // PROLOGUE — the North arm: conception
    const lifePath = calculateLifePath(coord.moment?.date || '');
    const rootLore = NUMEROLOGY_LORE.roots[lifePath];
    const toneLore = NUMEROLOGY_LORE.tones?.[String(t.tone)];
    const north = cross.north;
    const numText = rootLore ? ` Your soul vibrates at the frequency of ${lifePath}, the root of ${rootLore.trait}, which teaches you ${rootLore.meaning}` : '';
    const toneText = has('mayan') ? (toneLore ? ` This is further tuned by galactic tone ${t.tone} (${toneLore.essence}), providing the ${toneLore.gift} necessary for your evolution.` : ` Your galactic tone is ${t.tone}: ${NUMBER_LORE[t.tone]?.meaning || ''}`) : '';
    const hybridText = hybrid ? ` You carry the signature of ${hybrid.name}, ${hybrid.description}` : '';
    const bdayText = bdayLang?.description ? ` ${bdayLang.description.trim().replace(/\.?$/, '.')}` : '';
    const prologue = `## 🌌 PROLOGUE: The North (Conception)\n\nThere was a time, before the clocks began their tedious ticking, when the universe decided to write a poem. Your arrival was not an accident, but a coordinate—a specific frequency woven into the Cosmic Void.${arm({ ...north, role: 'North (Conception)' })} ${has('mayan') ? 'This is the pattern that wove you into being.' : ''}${hybridText}${numText}${toneText}${bdayText} Under the white light of the North, you are guided by the ${MEDICINE_WHEEL_LORE.North.animal}, bringing the gift of ${MEDICINE_WHEEL_LORE.North.gift} to your beginning.`;

    // ACT I — the West arm: challenge, the design, and the computed dissonance
    const west = cross.west;
    const dissonanceText = sentenceForDissonance(reading.top.dissonance);
    const hdText = has('human-design') ? ` You entered the world as a ${type}. ${HD_STORIES.type[type] || ''} With your ${authority} and a ${profileKey} profile (${HD_STORIES.profile[profileKey] || profile?.name || ''}), your "hardware" is tuned for a specific kind of interaction with reality.` : '';
    const maskText = has('astrology') ? ` Yet this machine is draped in an archetypal mask: ${astroInsight}${sunLore ? ` The solar pressure of your ${sunSign} sun confronts you with the shadow of ${sunLore.shadow}, forcing you to reconcile this tension to unlock the gift of ${sunLore.gift}.` : ''}` : '';
    const actI = `\n\n## 🎭 ACT I: The West (The Challenge)\n\nAs you move West, you encounter the friction that shapes you.${arm({ ...west, role: 'West (Challenge)' })}${hdText}${maskText}${dissonanceText} This journey is mirrored by the medicine of the West, where the ${MEDICINE_WHEEL_LORE.West.animal} teaches you the art of ${MEDICINE_WHEEL_LORE.West.gift}.`;

    // ACT II — the East arm: gift, and the computed resonance
    const east = cross.east;
    const resonanceText = sentenceForResonance(reading.top.resonance);
    const companion = has('mayan') ? ` Your spirit companion at the center is ${t.tone} ${t.nawal}, the ${t.english}.` : '';
    const phasePhrase = naturalRhythm?.lunarPhase || (coord.moonPhase ? `${coord.moonPhase.glyph} ${coord.moonPhase.name}` : 'mysterious moon phase');
    const actII = `\n\n## 🌀 ACT II: The East (The Gift)\n\nTurning East, you meet your ally.${arm({ ...east, role: 'East (Gift)' })}${companion}${resonanceText} Your arrival coincided with ${naturalRhythm?.sabbat?.name || 'the turning of the wheel'}, during a ${phasePhrase}, mirroring the energy of ${naturalRhythm?.totem || 'the nameless spirit'}. Here in the East, you are aligned with the ${MEDICINE_WHEEL_LORE.East.color} light of the ${MEDICINE_WHEEL_LORE.East.animal}, activating your gift of ${MEDICINE_WHEEL_LORE.East.gift}.`;

    // ACT III — the South arm: destiny, the spine identity, and the polyphony
    const south = cross.south;
    const identityText = sentenceForIdentity(reading.top.identity);
    const polyphonyText = sentenceForPolyphony(reading.top.polyphony);
    const siddhiText = (has('gene-keys') && geneKey) ? ` This journey leads you toward the Siddhi of ${geneKey.siddhi}, the highest frequency of your being. Through the alchemy of ${geneKey.gift}, you are learning to transmute the shadow of ${geneKey.shadow}: ${geneKey.meaning || ''}` : '';
    const actIII = `\n\n## ☯️ ACT III: The South (The Destiny)\n\nFinally, you move South, toward the harvest of your life's work.${arm({ ...south, role: 'South (Destiny)' })} ${identityText}${siddhiText}${polyphonyText}${kabRes ? ` At this peak, your resonance aligns with ${kabRes.name} (${kabRes.attribute}), moving you from the shadow of ${kabRes.shadow} toward the gift of ${kabRes.gift}.` : ''} Under the red sun of the South, the ${MEDICINE_WHEEL_LORE.South.animal} fuels your journey with ${MEDICINE_WHEEL_LORE.South.gift}, turning your passion into a sacred fire.`;

    // THE VERTICAL ALIGNMENT — the Mayan 7-directions axis
    const sky = MAYAN_AXIS_LORE["Heart of the Sky"];
    const earth = MAYAN_AXIS_LORE["Heart of the Earth"];
    const humanity = MAYAN_AXIS_LORE["Heart of Humanity"];
    const verticalAlignment = has('mayan') ? `\n\n## 🏔️ THE VERTICAL ALIGNMENT: The 7 Directions\n\nBeyond the horizontal journey, you are anchored by the vertical axis of the void. Above you is the ${sky.direction}, the ${sky.energy}, which calls you toward ${sky.gift}. Below you is the ${earth.direction}, the ${earth.energy}, grounding you in ${earth.gift}. At the center stands the ${humanity.direction}, the Heart of Humanity, where you are called to move beyond ${humanity.shadow} to embody ${humanity.gift}. This is the still point where you are neither above nor below, but simply Present.` : '';

    // THE MOON PHASE — the lunation you were born under (Western soul-phase)
    let moonPhaseSection = '';
    if (has('astrology') && coord.moonPhase) {
        const mp = coord.moonPhase;
        moonPhaseSection = `\n\n## ${mp.glyph} THE LUNATION (Moon Phase)\n\nBeyond where the Moon sits, there is the question of *when* in her breath you arrived. At your birth the Moon stood ${mp.angle}° from the Sun — a ${mp.name}, ${mp.illumination}% lit and ${mp.waxing ? 'waxing toward fullness' : 'waning toward the dark'}. This is ${mp.archetype}: ${mp.essence} ${mp.meaning} Your gift here is ${mp.gift.toLowerCase()}; your shadow, the pull of ${mp.shadow.toLowerCase()}. ${mp.image}`;
    }

    // THE LUNAR MANSION — the Vedic (sidereal) reading
    let vedicSection = '';
    if (has('vedic') && coord.vedic) {
        const v = coord.vedic;
        const nak = v.birthNakshatra?.name;
        const nl = NAKSHATRA_LORE[nak] || {};
        const p = v.panchanga;
        vedicSection = `\n\n## 🕉️ THE LUNAR MANSION (Vedic)\n\nWhere the West reads your Moon as ${coord.bodies?.moon?.sign || 'its sign'}, the sidereal sky of Jyotish — turned back ${v.ayanamsa}° by the slow precession of the equinoxes — places it in ${v.moonRashi?.english} (${v.moonRashi?.name}). Your birth nakshatra is ${nak}${v.birthNakshatra?.pada ? `, pada ${v.birthNakshatra.pada}` : ''} — ${nl.deity ? `the mansion of ${nl.deity}, ` : ''}${nl.symbol ? `whose symbol is the ${nl.symbol.toLowerCase()}. ` : ''}${nl.meaning || ''} Its arc moves from the shadow of ${nl.shadow || 'old habit'} toward the gift of ${nl.gift || 'its medicine'}. You were born on a ${p?.vara?.english} ruled by ${p?.vara?.lord}, under the ${p?.tithi?.paksha} ${p?.tithi?.name} tithi — the ${p?.tithi?.paksha === 'Shukla' ? 'waxing' : 'waning'} moon — in the yoga of ${p?.yoga?.name}.`;
    }

    // THE CURRENT FLUX — birth hexagram (I Ching) + today's resonance if provided
    const fluxParts = [];
    if (has('iching') && ichingLore) fluxParts.push(`Your birth vibration is Hexagram ${gateNum} — ${ichingLore.name}. ${ichingLore.meaning} You are moving from the shadow of ${ichingLore.shadow} toward the gift of ${ichingLore.gift}.`);
    if (has('mayan') && dailyResonance) fluxParts.push(`Against today's count, your kin stands in ${dailyResonance.quality}: ${dailyResonance.effect}`);
    const flux = fluxParts.length ? `\n\n## 🌀 THE CURRENT FLUX\n\n${fluxParts.join(' ')}` : '';

    // EPILOGUE — an honest accounting of what the detectors found
    const nSys = selectedSystems(reading).size;
    const nRes = reading.findings.filter(f => f.kind === 'resonance').length;
    const nDis = reading.findings.filter(f => f.kind === 'dissonance').length;
    const epilogue = `\n\n## 📖 EPILOGUE: The Return\n\nThe codex held your coordinate up to ${nSys === 1 ? 'a single light' : `${nSys} lights`} and counted honestly: ${nRes === 0 ? 'no forced agreements' : `${nRes} place${nRes === 1 ? '' : 's'} where independent traditions agree`}, and ${nDis === 0 ? 'no unspoken wars' : `${nDis} living tension${nDis === 1 ? '' : 's'} to hold rather than resolve`}. You are not asked to be consistent; you are asked to be whole. Walk your path with the curiosity of a student and the confidence of a master. The Cosmic Void is your home.`;

    // TO ALL OUR RELATIONS — woven by the relational map, marker-bounded
    const relations = extras.relationsChapter ? `\n\n${extras.relationsChapter}` : '';

    return `${prologue}${actI}${actII}${actIII}${moonPhaseSection}${vedicSection}${relations}${verticalAlignment}${flux}${epilogue}`;
}

const LoreCodex = {
    getZodiac: (sign) => ZODIAC_LORE[sign],
    getNawal: (nawal) => NAWAL_LORE[nawal],
    getHD: (key) => HD_STORIES[key],
};

export {
    NAWAL_LORE, NUMBER_LORE, ELEMENT_POEM, NAWAL_DIRECTION,
    CROSS_POSITION, POSITION_POEM, CENTER_POEM, HD_STORIES,
    THEMES, LoreCodex, renderShort, renderOdyssey, renderRelationsChapter, getAstrologyInsight
};
