/**
 * Mayan Cross logic for the ORIGIN Codex
 * Continuous Cholq'ij day count anchored to the GMT correlation
 * (JDN 584283 = 4 Ajpu, Long Count 0.0.0.0.0), so natal and current
 * kins live on the same 260-day wheel and can be compared directly.
 */

const NAWAL_LIST = [
    "Imox", "Iq'", "Aq'ab'al", "K'at", "Kan", "Kame", "Kej", "Q'anil", "Toj", "Tz'i'", "B'atz'", "E", "Aj", "Ix", "Tz'ikin", "Ajmaq", "No'j", "Tijax", "Kawoq", "Ajpu"
];

const NAWAL_EN = {
    "Imox": "Crocodile", "Iq'": "Wind", "Aq'ab'al": "Dawn", "K'at": "Net",
    "Kan": "Snake", "Kame": "Death", "Kej": "Deer", "Q'anil": "Rabbit",
    "Toj": "Offering", "Tz'i'": "Dog", "B'atz'": "Monkey", "E": "Road",
    "Aj": "Cane", "Ix": "Jaguar", "Tz'ikin": "Bird", "Ajmaq": "Vulture",
    "No'j": "Earthquake", "Tijax": "Knife", "Kawoq": "Storm", "Ajpu": "Sun"
};

const NAWAL_ELEMENTS = {
    "Imox": "Water", "Iq'": "Air", "Aq'ab'al": "Earth", "K'at": "Air", "Kan": "Fire",
    "Kame": "Water", "Kej": "Earth", "Q'anil": "Earth", "Toj": "Water", "Tz'i'": "Earth",
    "B'atz'": "Air", "E": "Air", "Aj": "Fire", "Ix": "Earth", "Tz'ikin": "Air",
    "Ajmaq": "Water", "No'j": "Earth", "Tijax": "Fire", "Kawoq": "Fire", "Ajpu": "Fire"
};

const CORRELATION_JDN = 584283;

function julianDayNumber(year, month, day) {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y
        + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

export function kinToTzolkin(kin) {
    const k0 = ((kin - 1) % 260 + 260) % 260;
    const tone = (k0 % 13) + 1;
    const nawal = NAWAL_LIST[k0 % 20];
    return { kin: k0 + 1, tone, number: tone, nawal, english: NAWAL_EN[nawal], element: NAWAL_ELEMENTS[nawal] };
}

// kin 160 = 4 Ajpu at the correlation epoch; kin 1 = 1 Imox
export function tzolkinFromDate(dateStr) {
    const [y, mo, d] = String(dateStr).split('-').map(Number);
    const days = julianDayNumber(y, mo, d) - CORRELATION_JDN;
    return kinToTzolkin(days + 160);
}

/** Days since the Long Count creation date 0.0.0.0.0 (= JDN 584283, GMT). */
function daysSinceCreation(dateStr) {
    const [y, mo, d] = String(dateStr).split('-').map(Number);
    return julianDayNumber(y, mo, d) - CORRELATION_JDN;
}

/**
 * The Long Count — the linear day-count of the Maya, written
 * baktun.katun.tun.winal.kin. Creation (13 Aug 3114 BCE) is 0.0.0.0.0; the
 * famous 21 Dec 2012 completed 13 baktun (1,872,000 days) → 13.0.0.0.0.
 */
export function calculateLongCount(dateStr) {
    const days = daysSinceCreation(dateStr);
    const kin = ((days % 20) + 20) % 20;
    const winal = ((Math.floor(days / 20) % 18) + 18) % 18;
    const tun = ((Math.floor(days / 360) % 20) + 20) % 20;
    const katun = ((Math.floor(days / 7200) % 20) + 20) % 20;
    const baktun = Math.floor(days / 144000); // 0–13 across the current era
    return {
        baktun, katun, tun, winal, kin,
        notation: `${baktun}.${katun}.${tun}.${winal}.${kin}`,
        daysSinceCreation: days,
        units: { kin: '1 day', winal: '20 days', tun: '360 days', katun: '7,200 days (~19.7 yr)', baktun: '144,000 days (~394 yr)' },
    };
}

const HAAB_MONTHS = ['Pop', 'Wo', 'Sip', "Sotz'", 'Sek', 'Xul', "Yaxk'in", 'Mol', "Ch'en", 'Yax', 'Sak', 'Keh', 'Mak', "K'ank'in", 'Muwan', 'Pax', "K'ayab", "Kumk'u", 'Wayeb'];

/**
 * The Haab' — the 365-day vague solar year: 18 months of 20 days plus the
 * Wayeb', the 5 "nameless days." Creation (0.0.0.0.0) fell on 8 Kumk'u
 * (day-of-year 348), which anchors the count.
 */
export function calculateHaab(dateStr) {
    const days = daysSinceCreation(dateStr);
    const dayOfYear = (((days + 348) % 365) + 365) % 365;
    const monthIndex = Math.floor(dayOfYear / 20);
    const dayInMonth = dayOfYear % 20;
    const month = HAAB_MONTHS[monthIndex];
    const isWayeb = monthIndex === 18;
    return {
        month, monthIndex, dayInMonth, dayOfYear, isWayeb,
        monthLength: isWayeb ? 5 : 20,
        notation: `${dayInMonth} ${month}`,
    };
}

// Cross arms follow the K'iche' counting used by the CLI and logic.py:
// 9th sign back/forward inclusive (±8) for conception/destiny,
// 7th sign back/forward inclusive (±6) for challenge/gift.
const CROSS_OFFSETS = {
    north: { offset: -8, role: "Conception" },
    south: { offset: +8, role: "Destiny" },
    west: { offset: -6, role: "Challenge" },
    east: { offset: +6, role: "Gift" },
};

function buildCross(kin) {
    const cross = { center: { ...kinToTzolkin(kin), role: "Core Energy" } };
    for (const [dir, { offset, role }] of Object.entries(CROSS_OFFSETS)) {
        cross[dir] = { ...kinToTzolkin(kin + offset), role };
    }
    return cross;
}

export function calculateMayan(birthDate, birthTime, city, timezone) {
    const day = tzolkinFromDate(birthDate);
    return {
        ...day,
        cross: buildCross(day.kin)
    };
}

export function getCross(mayan) {
    return mayan.cross;
}

export function getCurrentTzolkinDate() {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return tzolkinFromDate(dateStr);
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
