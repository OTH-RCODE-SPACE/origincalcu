/**
 * I Ching logic wrapper for the ORIGIN Codex
 * Maps the 64 Gene Keys to their corresponding I Ching Hexagrams
 */

export const HEXAGRAM_LORE = {
    1: { name: "The Creative", meaning: "Pure Yang. Power, independence, and the seed of all creation." },
    2: { name: "The Receptive", meaning: "Pure Yin. Surrender, openness, and the nurturing void." },
    // ... I will implement a subset of core hexagrams or a generic mapping logic
};

// For the purpose of the prototype, we will map the Gene Key (1-64) directly 
// to the I Ching Hexagram (1-64) as they share the same numbering system.
export function calculateIChing(geneKey) {
    const keyNum = parseInt(geneKey);
    if (isNaN(keyNum)) return { hexagram: "Unknown", meaning: "The void is silent." };
    
    // In a full implementation, this would pull from a complete 64-hexagram database
    // For now, we provide the core logic and a set of sample meanings.
    const genericLore = {
        1: "The Creative - Pure potential and power.",
        2: "The Receptive - Openness and surrender.",
        // Adding a few representative ones
        11: "Peace - Harmony between heaven and earth.",
        29: "The Abysmal - Danger and the need for perseverance.",
        63: "After Completion - The need to maintain the balance after success.",
        64: "Before Completion - The final transition before a new cycle."
    };

    return {
        number: keyNum,
        hexagram: genericLore[keyNum] || `Hexagram ${keyNum} - The state of ${getElementalTheme(keyNum)}`,
        meaning: `A state of transition reflecting the energy of the ${keyNum}th gate of the cosmic weave.`
    };
}

function getElementalTheme(num) {
    const themes = ["Stillness", "Expansion", "Conflict", "Harmony", "Creation", "Dissolution"];
    return themes[num % themes.length];
}
