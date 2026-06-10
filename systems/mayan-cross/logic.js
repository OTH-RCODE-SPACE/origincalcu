/**
 * Mayan Cross logic for the ORIGIN Codex
 * Expanded to include Tzolkin tracking and Nawal-Symmetry
 */

const NAWAL_LIST = [
    "Imox", "Iq'", "Aq'ab'al", "K'at", "Kan", "Kame", "Kej", "Q'anil", "Toj", "Tz'i'", "B'atz'", "E", "Aj", "Ix", "Tz'ikin", "Ajmaq", "No'j", "Tijax", "Kawoq", "Ajpu"
];

const NAWAL_ELEMENTS = {
    "Imox": "Water", "Iq'": "Air", "Aq'ab'al": "Earth", "K'at": "Air", "Kan": "Fire",
    "Kame": "Water", "Kej": "Earth", "Q'anil": "Earth", "Toj": "Water", "Tz'i'": "Earth",
    "B'atz'": "Air", "E": "Air", "Aj": "Fire", "Ix": "Earth", "Tz'ikin": "Air",
    "Ajmaq": "Water", "No'j": "Earth", "Tijax": "Fire", "Kawoq": "Fire", "Ajpu": "Fire"
};

export function calculateMayan(birthDate, birthTime, city, timezone) {
    const tz = typeof timezone === 'number' ? timezone : 0;
    // ... logic ...
    // In a full version, this would use a precise astronomical epoch
    const d = new Date(date);
    const dayOfYear = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
    const kinNumber = (dayOfYear + 1) % 260 || 260;
    const nawalIndex = (kinNumber - 1) % 20;
    
    return {
        kin: kinNumber,
        nawal: NAWAL_LIST[nawalIndex],
        cross: {
            center: {
                nawal: NAWAL_LIST[nawalIndex],
                english: "The Spirit of " + NAWAL_LIST[nawalIndex]
            },
            north: "Conception",
            south: "Destiny",
            east: "Gift",
            west: "Challenge"
        }
    };
}

export function getCross(mayan) {
    return mayan.cross;
}

export function getCurrentTzolkinDate() {
    // Epoch: Aug 13, 2023 was Kin 1 (simplified)
    const epoch = new Date('2023-08-13');
    const now = new Date();
    const diff = Math.floor((now - epoch) / (1000 * 60 * 60 * 24));
    const kin = (diff % 260) + 1;
    const nawalIndex = (kin - 1) % 20;
    return {
        kin: kin,
        nawal: NAWAL_LIST[nawalIndex]
    };
}

export function calculateDailyResonance(birthKin, currentKin) {
    const diff = Math.abs(birthKin - currentKin);
    if (diff === 0) return { quality: "Mirror", effect: "Extreme alignment and amplification." };
    if (diff % 13 === 0) return { quality: "Tonal Harmony", effect: "Emotional and spiritual resonance." };
    if (diff % 20 === 0) return { quality: "Nawal Resonance", effect: "Shared perspective and understanding." };
    if (diff % 7 === 0) return { quality: "Challenge", effect: "A push toward growth and adaptation." };
    return { quality: "Gift", effect: "A supportive flow of energy and opportunity." };
}

export function getNawalSymmetry(nawal, element, type) {
    const symmetry = {
        "Tz'ikin": { element: "Air", type: "Projector", synergy: "The Visionary Flight" },
        "Kan": { element: "Fire", type: "Manifestor", synergy: "The Transformative Spark" },
        "Ix": { element: "Earth", type: "Generator", synergy: "The Grounded Power" },
        "Imox": { element: "Water", type: "Reflector", synergy: "The Deep Mirror" },
        "Default": { element: "Mixed", type: "Any", synergy: "The Balanced Pulse" }
    };

    const match = symmetry[nawal] || symmetry["Default"];
    const isElementMatch = match.element === element;
    const isTypeMatch = match.type === type;

    return {
        synergy: match.synergy,
        isHighlySymmetric: isElementMatch && isTypeMatch,
        resonance: isElementMatch ? "Elemental Alignment" : (isTypeMatch ? "Structural Alignment" : "Learning Curve")
    };
}
