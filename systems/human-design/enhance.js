// enhance.js — Derived HD data: Variables, Color/Tone/Base, Circuitries
// Computed from natalengine's gate longitude data

// Gate offset (ecliptic longitude where gate 1 begins)
const WHEEL_OFFSET = 58.0;

// Each gate spans 5.625°
const GATE_SPAN = 360 / 64;

// 6 lines per gate, each spanning 0.9375°
const LINE_SPAN = GATE_SPAN / 6;

// Color, Tone, Base subdivisions
function subdivide(fraction, levels) {
  const results = [];
  let remaining = fraction;
  for (const n of levels) {
    const val = Math.floor(remaining * n);
    results.push(val + 1);
    remaining = remaining * n - val;
  }
  return results;
}

// Given ecliptic longitude, compute gate/line/color/tone/base
export function decomposeLongitude(longitude) {
  const normalized = ((longitude - WHEEL_OFFSET) % 360 + 360) % 360;
  const rawGate = normalized / GATE_SPAN;
  const gate = Math.floor(rawGate) + 1;

  const inGate = rawGate - Math.floor(rawGate);
  const line = Math.floor(inGate * 6) + 1;

  const inLine = inGate * 6 - Math.floor(inGate * 6);
  const [color, tone, base] = subdivide(inLine, [6, 6, 5]);

  return { gate, line, color, tone, base };
}

// Variables: 4 arrows derived from specific planetary pairs
// Arrow direction is determined by Tone, not Color (per Jovian Archive)
// Tone 1-3 = Left, Tone 4-6 = Right
function arrowDirection(tone) {
  return tone <= 3 ? "Left" : "Right";
}

export function computeVariables(hdData) {
  const fd = hdData.fullData;
  if (!fd?.gates) return null;

  const pers = fd.gates.personality;
  const des = fd.gates.design;

  // Attempt to compute from available gate data
  // Mapping per Genetic Matrix / Jovian Archive:
  // Top Left (Determination)   ← Design Sun     → Tone → arrow, Color → cognition
  // Bottom Left (Environment)   ← Design NNode   → Tone → arrow, Color → env type
  // Top Right (Mind)           ← Personality NNode → Tone → arrow, Color → motivation
  // Bottom Right (Perspective) ← Personality Sun → Tone → arrow, Color → view

  const resolveVar = (planetKey, source) => {
    const planets = source === "design" ? des : pers;
    const planet = planets?.[planetKey];
    if (!planet) return "Unknown";
    const { tone } = decomposeLongitude(planet.longitude);
    return arrowDirection(tone);
  };

  // Correct source bodies per the Variable system
  const determination = resolveVar("sun", "design");           // Design Sun
  const environment = resolveVar("northNode", "design");       // Design North Node
  const awareness = resolveVar("northNode", "personality");    // Personality North Node (Mind)
  const perspective = resolveVar("sun", "personality");        // Personality Sun

  // Cognition is the Color of the Determination source (Design Sun)
  // Per HD system: Color 1=Smell, 2=Taste, 3=Outer Vision, 4=Inner Vision, 5=Touch, 6=Feeling
  const COGNITION_MAP = { 1: "Smell", 2: "Taste", 3: "Outer Vision", 4: "Inner Vision", 5: "Touch", 6: "Feeling" };
  let cognition = "Unknown";
  const desSun = des?.sun;
  if (desSun) {
    const { color } = decomposeLongitude(desSun.longitude);
    cognition = COGNITION_MAP[color] || "Unknown";
  }

  // Circuitries - analyze active channels by gate pairs (more reliable than names)
  const circuitryByGates = {
    // Individual (Knowing) Circuit
    "61-24": "individual", "24-61": "individual",
    "17-62": "individual", "62-17": "individual",
    "11-56": "individual", "56-11": "individual",
    "43-23": "individual", "23-43": "individual",
    "1-2": "individual", "2-1": "individual",
    "7-31": "individual", "31-7": "individual",
    "13-30": "individual", "30-13": "individual",
    "10-20": "individual", "20-10": "individual",
    "10-34": "individual", "34-10": "individual",
    "10-57": "individual", "57-10": "individual",
    "25-51": "individual", "51-25": "individual",
    "46-29": "individual", "29-46": "individual",
    "15-5": "individual", "5-15": "individual",
    // Tribal (Defense/Ego) Circuit
    "21-45": "tribal", "45-21": "tribal",
    "40-37": "tribal", "37-40": "tribal",
    "26-44": "tribal", "44-26": "tribal",
    "19-49": "tribal", "49-19": "tribal",
    "39-55": "tribal", "55-39": "tribal",
    "41-30": "tribal", "30-41": "tribal",
    "6-59": "tribal", "59-6": "tribal",
    "27-50": "tribal", "50-27": "tribal",
    // Collective (Logic/Abstract) Circuit
    "20-34": "collective", "34-20": "collective",
    "20-57": "collective", "57-20": "collective",
    "34-57": "collective", "57-34": "collective",
    "18-58": "collective", "58-18": "collective",
    "48-16": "collective", "16-48": "collective",
    "42-53": "collective", "53-42": "collective",
    "3-60": "collective", "60-3": "collective",
    "9-52": "collective", "52-9": "collective",
    "12-22": "collective", "22-12": "collective",
    "35-36": "collective", "36-35": "collective",
    "28-38": "collective", "38-28": "collective",
    "32-54": "collective", "54-32": "collective",
  };

  const circuits = new Set();
  if (fd.channels) {
    for (const ch of fd.channels) {
      if (ch.gates && ch.gates.length >= 2) {
        const key = ch.gates.slice(0, 2).join("-");
        const mapped = circuitryByGates[key];
        if (mapped) circuits.add(mapped);
      }
    }
  }

  return {
    variables: {
      determination,
      environment,
      awareness,
      perspective,
      code: `${determination[0]}${environment[0]} ${awareness[0]}${perspective[0]}`
    },
    cognition,
    determinationType: determination === "Left" ? "Consecutive" : "Alternating",
    environment: perspective === "Left" ? "Caves" : "Markets",
    circuitries: [...circuits],
  };
}

// Human-readable circuit labels
export const CIRCUIT_LABELS = {
  individual: "Individual (Knowing) — You are here to be yourself and discover your own truth.",
  tribal: "Tribal (Defense/Ego) — You are here to build community, provide for others, and create security.",
  collective: "Collective (Logic/Abstract) — You are here to share your experience and knowledge with the wider world.",
};

// Human-readable Variable labels
export const VAR_DIRECTIONS = {
  "Left": "Fixed / Structured",
  "Right": "Fluid / Receptive",
};

export const COGNITION_LABELS = {
  "Smell": "You discern truth by the scent of a situation — you can 'smell' what's off before you see it.",
  "Taste": "You need to sample life directly. Reading the menu is not enough — you must taste it yourself.",
  "Outer Vision": "You see clearly what is outside of you — patterns, systems, the larger picture.",
  "Inner Vision": "You see clearly what is inside — your own truth, revealed in images and symbols.",
  "Feeling": "You know through touch and sensation. The texture of life teaches you.",
  "Intuition": "You just know. No explanation needed.",
};

export const DETERMINATION_LABELS = {
  "Consecutive": "You need to eat one thing at a time. Simple, sequential, monotrophic digestion — physically and mentally.",
  "Alternating": "You thrive on variety. Mix it up — different foods, different environments, different inputs.",
};
