/**
 * Birthday Language logic for the ORIGIN Codex
 * Synthesizes a "Secret Language" description based on birth date
 */

export function getBirthdayLanguage(month, day) {
    const monthThemes = {
        1: "the Quiet Strength of the Winter solstice",
        2: "the Intuitive Flow of the early thaw",
        3: "the Awakening Energy of the first bloom",
        4: "the Grounding Stability of the spring rain",
        5: "the Radiant Curiosity of the sun's ascent",
        6: "the Harmonic Balance of the summer solstice",
        7: "the Intense Depth of the mid-summer heat",
        8: "the Structured Ambition of the harvest moon",
        9: "the Philosophic Expansion of the autumn wind",
        10: "the Strategic Focus of the falling leaf",
        11: "the Mystical Insight of the darkening sky",
        12: "the Reflective Peace of the winter solstice"
    };

    const dayNumerology = {
        1: "a natural leader with a spark of original creation",
        2: "a diplomatic soul who finds power in partnership",
        3: "a creative spirit with a gift for expression",
        4: "a builder who finds security in structure",
        5: "a wanderer who craves freedom and variety",
        6: "a nurturer who finds joy in harmony",
        7: "a seeker of truth and hidden mysteries",
        8: "an achiever who understands the laws of power",
        9: "a humanitarian with a global vision"
    };

    const reducedDay = (day % 9 === 0) ? 9 : (day % 9);
    const theme = monthThemes[month] || "the Cosmic Void";
    const trait = dayNumerology[reducedDay] || "a unique frequency of existence";

    return {
        description: `Born under ${theme}, you are ${trait}. This specific, daily alignment creates a nuance in your personality that transcends your general zodiac sign.`,
        essence: `${monthThemes[month]?.split(' of ')[1] || 'Cosmic'} ${dayNumerology[reducedDay]?.split(' a ')[1] || 'Frequency'}`
    };
}
