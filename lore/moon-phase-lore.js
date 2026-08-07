/**
 * Moon Phase Lore Codex for the ORIGIN Calculator.
 *
 * The eight natal lunation phases — the breath between two New Moons read as
 * a soul-type, in the lineage of Dane Rudhyar's "The Lunation Cycle". Where the
 * Moon's sign says how you feel, the phase says where in the cycle of becoming
 * your life entered: at the dark seeding, the waxing struggle, the full
 * illumination, or the balsamic release. Keyed to the phases in
 * systems/lunar-phase/logic.js.
 *
 * Each phase carries its canonical labels — archetype, trait, energy, shadow,
 * gift — plus its hemisphere of the cycle and the polarity partner that
 * completes it. No interpretive prose; that lives outside the engine.
 */

export const MOON_PHASE_LORE = {
    "new": {
        archetype: "The Seed",
        trait: "Emergence",
        energy: "Instinctive",
        shadow: "Subjectivity",
        gift: "Pure Beginnings",
        hemisphere: "waxing",
        polarity: "full",
    },
    "crescent": {
        archetype: "The Struggle",
        trait: "Assertion",
        energy: "Forward-pressing",
        shadow: "Inertia of the past",
        gift: "Breaking Free",
        hemisphere: "waxing",
        polarity: "disseminating",
    },
    "first-quarter": {
        archetype: "The Builder",
        trait: "Action",
        energy: "Decisive",
        shadow: "Force over patience",
        gift: "Constructive Crisis",
        hemisphere: "waxing",
        polarity: "last-quarter",
    },
    "gibbous": {
        archetype: "The Perfecter",
        trait: "Refinement",
        energy: "Analytical",
        shadow: "Self-criticism",
        gift: "Devotion to Mastery",
        hemisphere: "waxing",
        polarity: "balsamic",
    },
    "full": {
        archetype: "The Illumination",
        trait: "Fulfilment",
        energy: "Relational",
        shadow: "Polarisation",
        gift: "Radiant Clarity",
        hemisphere: "waning",
        polarity: "new",
    },
    "disseminating": {
        archetype: "The Teacher",
        trait: "Transmission",
        energy: "Generous",
        shadow: "Dogma",
        gift: "Sharing the Fruit",
        hemisphere: "waning",
        polarity: "crescent",
    },
    "last-quarter": {
        archetype: "The Reorienter",
        trait: "Revision",
        energy: "Reflective",
        shadow: "Rigidity",
        gift: "Inner Realignment",
        hemisphere: "waning",
        polarity: "first-quarter",
    },
    "balsamic": {
        archetype: "The Visionary",
        trait: "Release",
        energy: "Surrendering",
        shadow: "Detachment",
        gift: "Seeding the Future",
        hemisphere: "waning",
        polarity: "gibbous",
    },
};
