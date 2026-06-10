/**
 * Kabbalah Lore Codex for the ORIGIN Calculator
 * Maps the 10 Sephirot and the 22 Paths of the Tree of Life.
 */

export const KABBALAH_LORE = {
    "Kether": {
        attribute: "The Crown / Divine Will",
        shadow: "Spiritual Pride",
        gift: "Pure Unity",
        meaning: "The singular point of origin. The moment where the void becomes a thought, and the thought becomes a spark of existence."
    },
    "Chokmah": {
        attribute: "Wisdom / The Father",
        shadow: "Unfocused Impulse",
        gift: "Pure Illumination",
        meaning: "The first flash of insight. The raw, unformed energy of creation that strikes like lightning in the darkness."
    },
    "Binah": {
        attribute: "Understanding / The Mother",
        shadow: "Cold Rigidity",
        gift: "Divine Compassion",
        meaning: "The womb of form. The process of giving structure and boundaries to the spark, allowing the soul to take shape."
    },
    "Chesed": {
        attribute: "Mercy / Lovingkindness",
        shadow: "Over-indulgence",
        gift: "Infinite Benevolence",
        meaning: "The expansion of the heart. The force of unconditional love that seeks to lift all beings toward the light."
    },
    "Geburah": {
        attribute: "Severity / Strength",
        shadow: "Cruelty/Judgment",
        gift: "Sacred Justice",
        meaning: "The sword of discernment. The necessary force of restriction and pruning that clears the path for true growth."
    },
    "Tipheret": {
        attribute: "Beauty / Harmony",
        shadow: "Narcissism",
        gift: "Integration",
        meaning: "The solar center. The point of equilibrium where the opposites of mercy and severity are synthesized into balance."
    },
    "Netzach": {
        attribute: "Victory / Endurance",
        shadow: "Emotional Obsession",
        gift: "Eternal Passion",
        meaning: "The rhythm of desire. The emotional drive that persists through all obstacles to reach the divine goal."
    },
    "Hod": {
        attribute: "Splendor / Intellect",
        shadow: "Mental Anxiety",
        gift: "Divine Communication",
        meaning: "The architecture of the mind. The ability to translate cosmic truths into structured, understandable language."
    },
    "Yesod": {
        attribute: "Foundation / Astral Light",
        shadow: "Illusion/Fantasy",
        gift: "Psychic Clarity",
        meaning: "The mirror of the soul. The bridge between the spiritual realms and the physical manifestation."
    },
    "Malkuth": {
        attribute: "Kingdom / Physicality",
        shadow: "Materialism",
        gift: "Divine Grounding",
        meaning: "The final descent. The realization that the physical world is not a prison, but the ultimate expression of the divine."
    }
};

export const KABBALAH_PATHS = {
    "11": { 
        path: "The Fool", 
        connection: "Kether $\rightarrow$ Chokmah", 
        shadow: "Recklessness", 
        gift: "Pure Faith", 
        meaning: "The leap of faith into the unknown void." 
    },
    "12": { 
        path: "The Magician", 
        connection: "Kether $\rightarrow$ Binah", 
        shadow: "Manipulation", 
        gift: "Manifestation", 
        meaning: "The will to shape the void into form." 
    },
    "13": { 
        path: "The Empress", 
        connection: "Chokmah $\rightarrow$ Binah", 
        shadow: "Smothering", 
        gift: "Creative Abundance", 
        meaning: "The birth of the soul through the union of wisdom and understanding." 
    },
    "14": { 
        path: "The Emperor", 
        connection: "Chokmah $\rightarrow$ Chesed", 
        shadow: "Tyranny", 
        gift: "Protective Sovereignty", 
        meaning: "The organization of the void into a stable kingdom." 
    },
    "15": { 
        path: "The Hierophant", 
        connection: "Binah $\rightarrow$ Chesed", 
        shadow: "Dogma", 
        gift: "Sacred Tradition", 
        meaning: "The bridge between the divine law and the human experience." 
    },
    "16": { 
        path: "The Lovers", 
        connection: "Chokmah $\rightarrow$ Geburah", 
        shadow: "Obsession", 
        gift: "Divine Union", 
        meaning: "The attraction of opposites to create a higher equilibrium." 
    },
    "17": { 
        path: "The Chariot", 
        connection: "Binah $\rightarrow$ Geburah", 
        shadow: "Aggression", 
        gift: "Disciplined Will", 
        meaning: "The mastery of the emotional and mental horses of the soul." 
    },
    "18": { 
        path: "Strength", 
        connection: "Chesed $\rightarrow$ Geburah", 
        shadow: "Brutality", 
        gift: "Gentle Power", 
        meaning: "The integration of mercy and severity into a singular force." 
    },
    "19": { 
        path: "The Hermit", 
        connection: "Chesed $\rightarrow$ Tipheret", 
        shadow: "Isolation", 
        gift: "Inner Illumination", 
        meaning: "The journey into the void to find the light that never goes out." 
    },
    "20": { 
        path: "Wheel of Fortune", 
        connection: "Geburah $\rightarrow$ Tipheret", 
        shadow: "Fatalism", 
        gift: "Cosmic Timing", 
        meaning: "The realization that the void is a circle, not a line." 
    },
    "21": { 
        path: "Justice", 
        connection: "Binah $\rightarrow$ Tipheret", 
        shadow: "Rigid Judgment", 
        gift: "Karmic Balance", 
        meaning: "The alignment of the individual will with the universal law." 
    },
    "22": { 
        path: "The Hanged Man", 
        connection: "Tipheret $\rightarrow$ Netzach", 
        shadow: "Stagnation", 
        gift: "Sacred Perspective", 
        meaning: "The willingness to see the void from a different angle." 
    },
};
