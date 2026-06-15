/**
 * Moon Phase Lore Codex for the ORIGIN Calculator.
 *
 * The eight natal lunation phases — the breath between two New Moons read as
 * a soul-type, in the lineage of Dane Rudhyar's "The Lunation Cycle". Where the
 * Moon's sign says how you feel, the phase says where in the cycle of becoming
 * your life entered: at the dark seeding, the waxing struggle, the full
 * illumination, or the balsamic release. Keyed to the phases in
 * systems/lunar-phase/logic.js.
 */

export const MOON_PHASE_LORE = {
    "new": {
        archetype: "The Seed",
        trait: "Emergence",
        energy: "Instinctive",
        essence: "The spark struck in the dark.",
        shadow: "Subjectivity",
        gift: "Pure Beginnings",
        image: "A seed sealed in unlit earth, certain of the spring it cannot yet see.",
        meaning: "Born when Sun and Moon embraced in the dark sky, you carry the impulse of the brand-new cycle. You begin things others only imagine, acting on instinct before reason can catch up. Your work is to trust the unseen and let projects find their own shape — for you are planted, not yet bloomed."
    },
    "crescent": {
        archetype: "The Struggle",
        trait: "Assertion",
        energy: "Forward-pressing",
        essence: "The first light breaking from the dark.",
        shadow: "Inertia of the past",
        gift: "Breaking Free",
        image: "A thin blade of light, pushing against the weight of everything that came before.",
        meaning: "Born as the Moon first slipped free of the Sun, you arrive mid-effort, summoning the will to break from the familiar and build the new. Old patterns pull at you; momentum is your medicine. When you keep moving forward despite the drag, you become the proof that the seed has chosen to grow."
    },
    "first-quarter": {
        archetype: "The Builder",
        trait: "Action",
        energy: "Decisive",
        essence: "The crisis that forges structure.",
        shadow: "Force over patience",
        gift: "Constructive Crisis",
        image: "A half-lit Moon at right angles to the Sun — tension made into architecture.",
        meaning: "Born in the square of light and dark, you thrive in the productive crisis, building lasting structures through decisive action. You meet resistance head-on and reshape the world with effort and will. Learn to act without trampling, and your tension becomes the load-bearing wall others lean on."
    },
    "gibbous": {
        archetype: "The Perfecter",
        trait: "Refinement",
        energy: "Analytical",
        essence: "The light nearly full, reaching for meaning.",
        shadow: "Self-criticism",
        gift: "Devotion to Mastery",
        image: "A swelling Moon, almost whole, dissatisfied with anything unfinished.",
        meaning: "Born as the Moon swelled toward fullness, you are driven to perfect, refine, and understand. You seek the meaning beneath the surface and offer your gifts in service of something larger. Quiet the inner critic, and your relentless devotion to getting it right becomes a true offering."
    },
    "full": {
        archetype: "The Illumination",
        trait: "Fulfilment",
        energy: "Relational",
        essence: "The Moon ablaze, facing the Sun across the sky.",
        shadow: "Polarisation",
        gift: "Radiant Clarity",
        image: "A whole disc of light, holding the whole sky in conscious view.",
        meaning: "Born under the Sun and Moon in full opposition, you arrive into illumination — awareness, relationship, and the meeting of opposites. You see clearly and live through the mirror of others. Your task is to hold both poles without splitting; when you do, you light the way for everyone around you."
    },
    "disseminating": {
        archetype: "The Teacher",
        trait: "Transmission",
        energy: "Generous",
        essence: "The light beginning its return, full of harvest.",
        shadow: "Dogma",
        gift: "Sharing the Fruit",
        image: "A waning gibbous Moon, scattering its harvest of light across the fields.",
        meaning: "Born as the light began to wane, you carry the impulse to share what fullness revealed — to teach, broadcast, and pass on the harvest. You give your understanding away freely. Stay curious rather than certain, and your transmission feeds the next cycle instead of fossilising the last one."
    },
    "last-quarter": {
        archetype: "The Reorienter",
        trait: "Revision",
        energy: "Reflective",
        essence: "The crisis turned inward.",
        shadow: "Rigidity",
        gift: "Inner Realignment",
        image: "A half-lit Moon at the closing square — the world questioned from within.",
        meaning: "Born in the waning square, you live a crisis of consciousness rather than action, dismantling what no longer holds true and reorienting toward an inner future. You may seem out of step with your time — a walker between worlds. Trust the revision; you clear the ground so the new can be seeded."
    },
    "balsamic": {
        archetype: "The Visionary",
        trait: "Release",
        energy: "Surrendering",
        essence: "The last light dissolving into the dark.",
        shadow: "Detachment",
        gift: "Seeding the Future",
        image: "The final crescent, dissolving — a seed-thought left for a cycle yet unborn.",
        meaning: "Born under the dying Moon, just before the next New, you are a closer of cycles and a keeper of seeds for the future. You carry a sense of destiny and an old soul's distance from the present. Let go without bitterness, and the wisdom you release becomes the dream the next generation is born to."
    },
};
