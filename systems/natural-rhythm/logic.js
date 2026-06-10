/**
 * Natural Rhythm logic for the ORIGIN Codex
 * Integrates Pagan Wheel of the Year, Lunar Phases, and Animistic Totems
 */

export function getSabbat(month, day) {
    const sabbats = [
        { date: '12-21', name: 'Yule (Winter Solstice)', energy: 'The return of the light' },
        { date: '02-01', name: 'Imbolc', energy: 'The first stirrings of spring' },
        { date: '03-21', name: 'Ostara (Spring Equinox)', energy: 'Balance and renewal' },
        { date: '05-01', name: 'Beltane', energy: 'Passion and peak fertility' },
        { date: '06-21', name: 'Litha (Summer Solstice)', energy: 'Maximum solar power' },
        { date: '08-01', name: 'Lughnasadh', energy: 'The first harvest' },
        { date: '09-21', name: 'Mabon (Autumn Equinox)', energy: 'Gratitude and balance' },
        { date: '10-31', name: 'Samhain', energy: 'The thinning of the veil' },
    ];

    const dateStr = `${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    
    // Find the closest sabbat (simplified logic)
    return sabbats.reduce((prev, curr) => {
        const prevDiff = Math.abs(new Date(`2000-${prev.date}`) - new Date(`2000-${dateStr}`));
        const currDiff = Math.abs(new Date(`2000-${curr.date}`) - new Date(`2000-${dateStr}`));
        return currDiff < prevDiff ? curr : prev;
    });
}

export function calculateLunarPhase(date) {
    const knownNewMoon = new Date('2000-01-06T18:14:00Z');
    const synodicMonth = 29.530588853;
    const diff = (// Calculate days since known new moon
        new Date(date).getTime() - knownNewMoon.getTime()
    ) / (1000 * 60 * 60 * 24);

    const phase = (diff % synodicMonth) / synodicMonth;
    
    if (phase < 0.06) return "New Moon (The Seed)";
    if (phase < 0.25) return "Waxing Crescent (The Growth)";
    if (phase < 0.31) return "First Quarter (The Tension)";
    if (phase < 0.44) return "Waxing Gibbous (The Filling)";
    if (phase < 0.56) return "Full Moon (The Illumination)";
    if (phase < 0.69) return "Waning Gibbous (The Release)";
    if (phase < 0.75) return "Last Quarter (The Reflection)";
    if (phase < 0.94) return "Waning Crescent (The Void)";
    return "New Moon (The Seed)";
}

export function getAnimisticTotem(element, nawal) {
    // Synthesis Matrix: Element (Fire, Earth, Air, Water) + Nawal (e.g., Bird, Snake, Jaguar)
    // This is a simplified mapping for the Cosmic Void prototype
    const totemMatrix = {
        "Fire": {
            "Bird": "The Phoenix",
            "Snake": "The Salamander",
            "Jaguar": "The Lion",
            "Default": "The Solar Eagle"
        },
        "Water": {
            "Bird": "The Heron",
            "Snake": "The Sea Serpent",
            "Jaguar": "The Dolphin",
            "Default": "The Lunar Whale"
        },
        "Air": {
            "Bird": "The Falcon",
            "Snake": "The Feathered Serpent",
            "Jaguar": "The Wind-Walker",
            "Default": "The Cloud-Spirit"
        },
        "Earth": {
            "Bird": "The Owl",
            "Snake": "The Earth-Drake",
            "Jaguar": "The Great Bear",
            "Default": "The Mountain-Guardian"
        }
    };

    // Map Nawal to Category
    const nawalCategory = {
        "Tz'ikin": "Bird",
        "Kan": "Snake",
        "Ix": "Jaguar",
        "Default": "Bird"
    };

    const cat = nawalCategory[nawal] || "Default";
    const elem = element || "Earth";
    
    return totemMatrix[elem]?.[cat] || totemMatrix[elem]?.Default || "The Nameless Spirit";
}
