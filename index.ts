/**
 * Origin Calculator — CLI
 * Usage: bun index.ts <birth-date> [birth-hour] [utc-offset]
 *   birth-date  : YYYY-MM-DD
 *   birth-hour  : decimal hour in local time (default 12)
 *   utc-offset  : UTC offset in hours (default 0)
 *
 * Outputs:
 *   - Human Design chart (type, authority, profile, centers, channels, variables)
 *   - Mayan Cholq'ij natal cross (5 directions)
 *   - SVG bodygraph saved to ./output-bodygraph.svg
 */

import { calculateHumanDesign } from "natalengine";
import { renderBodygraphSVG } from "./systems/human-design/bodygraph.js";
import {
  computeVariables,
  CIRCUIT_LABELS,
  COGNITION_LABELS,
} from "./systems/human-design/enhance.js";
import { writeFileSync } from "fs";

// ─── ANSI colours ────────────────────────────────────────────────────────────
const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  purple: "\x1b[35m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  white: "\x1b[37m",
  magenta: "\x1b[95m",
};

const h1 = (s: string) =>
  `\n${c.bold}${c.purple}══ ${s} ══${c.reset}`;
const h2 = (s: string) => `${c.bold}${c.cyan}▸ ${s}${c.reset}`;
const kv = (k: string, v: string) =>
  `  ${c.dim}${k}:${c.reset} ${c.white}${v}${c.reset}`;
const note = (s: string) => `  ${c.dim}${s}${c.reset}`;
const hr = () => `${c.dim}${"─".repeat(60)}${c.reset}`;

// ─── CLI args ────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log(`${c.bold}Origin Calculator${c.reset}

Usage:
  bun index.ts <birth-date> [birth-hour] [utc-offset]

Examples:
  bun index.ts 2000-01-01
  bun index.ts 2000-01-01 14.5 -5
  bun index.ts 1985-11-03 8 2
`);
  process.exit(0);
}

const [dateArg, hourArg = "12", tzArg = "0"] = args;
const birthHour = parseFloat(hourArg);
const timezone = parseFloat(tzArg);

if (!/^\d{4}-\d{2}-\d{2}$/.test(dateArg)) {
  console.error(`${c.red}Error: date must be YYYY-MM-DD (got: ${dateArg})${c.reset}`);
  process.exit(1);
}

// ─── Mayan Cholq'ij ──────────────────────────────────────────────────────────
const NAWAL_SEQ = [
  "Imox", "Iq'", "Aq'ab'al", "K'at", "Kan", "Kame",
  "Kej", "Q'anil", "Toj", "Tz'i'", "B'atz'", "E",
  "Aj", "Ix", "Tz'ikin", "Ajmaq", "No'j", "Tijax", "Kawoq", "Ajpu",
];

const NAWAL_EN: Record<string, string> = {
  "Imox": "Crocodile", "Iq'": "Wind", "Aq'ab'al": "Dawn", "K'at": "Net",
  "Kan": "Snake", "Kame": "Death", "Kej": "Deer", "Q'anil": "Rabbit",
  "Toj": "Offering", "Tz'i'": "Dog", "B'atz'": "Monkey", "E": "Road",
  "Aj": "Cane", "Ix": "Jaguar", "Tz'ikin": "Bird", "Ajmaq": "Vulture",
  "No'j": "Earthquake", "Tijax": "Knife", "Kawoq": "Storm", "Ajpu": "Sun",
};

const NAWAL_MEANING: Record<string, string> = {
  "Imox": "The deep waters of the unconscious. Dreams, intuition, chaos before creation.",
  "Iq'": "Spirit, breath, the wind that carries prayers. Communication is charged.",
  "Aq'ab'al": "The first light of dawn. New beginnings, home, hearth.",
  "K'at": "The net that traps or releases. Abundance woven here, but so is entanglement.",
  "Kan": "Snake — shedding, wisdom, transformation. Old skin must be shed.",
  "Kame": "Death — not of the body, but of what no longer serves. Transition, ancestors.",
  "Kej": "The deer — strength, the four directions, the Maya cross. Stand firm.",
  "Q'anil": "Rabbit — fertility, abundance, gratitude. The earth is giving.",
  "Toj": "Offering, payment, justice. What you put out returns.",
  "Tz'i'": "Dog — loyalty, the guide. You are being led. Trust your protector.",
  "B'atz'": "Monkey — the weaver of time, art, destiny. Weave your story into form.",
  "E": "The Road — journey, destiny, travel. The path opens before you.",
  "Aj": "Cane — authority, leadership, harvest. Stand tall. Lead with heart.",
  "Ix": "Jaguar — the shaman, guardian of the hearth, sees in the dark.",
  "Tz'ikin": "Bird — freedom, wealth, messenger between worlds. Let your spirit fly.",
  "Ajmaq": "Vulture — forgiveness, release, karma. Old debts are being cleared.",
  "No'j": "Earthquake — wisdom that shakes the ground. An aha moment is brewing.",
  "Tijax": "Knife — healing that cuts. Something needs to be severed for you to heal.",
  "Kawoq": "Storm — celebration, fire, passion. Full expression is the way.",
  "Ajpu": "Sun — enlightenment, victory, the hero. You are whole.",
};

const NUMBER_MEANING: Record<number, string> = {
  1: "Unity — the seed, beginning, pure potential.",
  2: "Duality — relationship, balance, the space between.",
  3: "Action — creation, growth, the spark of life.",
  4: "Stability — order, foundation, the four corners.",
  5: "Challenge — crisis, change, the push you didn't ask for but need.",
  6: "Flow — rhythm, harmony, the easy path. Trust the current.",
  7: "Reflection — the inner world, pause, the mirror. Turn inward.",
  8: "Justice — alignment, balance, things clicking into place.",
  9: "Completion — endings, wisdom, the last chapter before a new one.",
  10: "Manifestation — what was planted is now visible. Harvest time.",
  11: "Catalyst — breakdown before breakthrough. Structure crumbles to rebuild.",
  12: "Transformation — deep, fundamental change. You are not who you were.",
  13: "Ascension — cosmic alignment, the peak, the dance with the divine.",
};

// Reference calibration (from logic.py): 2026-06-03 = 2 Aj (idx 12 in NAWAL_SEQ)
const REF_DATE_UTC = Date.UTC(2026, 5, 3);
const REF_NUM = 2;
const REF_NAWAL_IDX = 12; // 0-based, "Aj"

function idxToNawal1Based(idx: number): string {
  return NAWAL_SEQ[((idx - 1) % 20 + 20) % 20]!;
}

function cholqijForDate(dateStr: string): { number: number; nawal: string } {
  const [y, mo, d] = dateStr.split("-").map(Number);
  const target = Date.UTC(y!, (mo! - 1), d!);
  const delta = Math.round((target - REF_DATE_UTC) / 86400000);
  const num = ((REF_NUM - 1 + delta) % 13 + 13) % 13 + 1;
  const rawIdx = ((REF_NAWAL_IDX - 1 + delta) % 20 + 20) % 20;
  return { number: num, nawal: idxToNawal1Based(rawIdx + 1) };
}

interface CrossPoint {
  number: number;
  nawal: string;
  english: string;
  meaning: string;
  numMeaning: string;
}

function makePoint(num: number, idx0: number): CrossPoint {
  const nawal = NAWAL_SEQ[((idx0 % 20) + 20) % 20]!;
  return {
    number: num,
    nawal,
    english: NAWAL_EN[nawal]!,
    meaning: NAWAL_MEANING[nawal]!,
    numMeaning: NUMBER_MEANING[num]!,
  };
}

function calculateCross(number: number, nawal: string) {
  const ci = NAWAL_SEQ.indexOf(nawal); // 0-based
  return {
    center: makePoint(number, ci),
    north: makePoint(((number - 8 - 1) % 13 + 13) % 13 + 1, ci - 8),
    south: makePoint(((number + 8 - 1) % 13 + 13) % 13 + 1, ci + 8),
    west: makePoint(((number - 6 - 1) % 13 + 13) % 13 + 1, ci - 6),
    east: makePoint(((number + 6 - 1) % 13 + 13) % 13 + 1, ci + 6),
  };
}

function printCrossPoint(dir: string, p: CrossPoint) {
  console.log(`  ${c.bold}${c.yellow}${dir}${c.reset}  ${c.magenta}${p.number} ${p.nawal}${c.reset} (${p.english})`);
  console.log(`      ${c.dim}${p.meaning}${c.reset}`);
  console.log(`      ${c.dim}Number energy: ${p.numMeaning}${c.reset}`);
}

// ─── Main ────────────────────────────────────────────────────────────────────
console.log(`\n${c.bold}${c.purple}✦ ORIGIN CODEX${c.reset}  ${c.dim}${dateArg}  ${birthHour}h  UTC${timezone >= 0 ? "+" : ""}${timezone}${c.reset}`);
console.log(hr());

// 1. Human Design
console.log(h1("HUMAN DESIGN"));

const hd = calculateHumanDesign(dateArg, birthHour, timezone);

console.log(h2("Core"));
console.log(kv("Type", `${hd.type.name}`));
console.log(kv("Strategy", hd.type.strategy));
console.log(kv("Authority", hd.authority.name));
console.log(note(hd.authority.description));
console.log(kv("Profile", `${hd.profile.numbers} — ${hd.profile.name}`));
console.log(note(hd.profile.theme));
console.log(kv("Definition", hd.definition));
console.log(kv("Signature", hd.type.signature));
console.log(kv("Not-Self", hd.type.notSelf));

console.log(`\n${h2("Incarnation Cross")}`);
console.log(kv("Name", hd.incarnationCross.name || hd.incarnationCross.type || "Unknown"));
if (hd.incarnationCross.gates?.length) {
  console.log(kv("Gates", hd.incarnationCross.gates.join(" / ")));
}
if (hd.incarnationCross.theme) {
  console.log(note(hd.incarnationCross.theme));
}

console.log(`\n${h2("Centers")}`);
const definedNames = hd.centers.defined.map((c: { name: string }) => c.name);
const undefinedNames = hd.centers.undefined.map((c: { name: string }) => c.name);
console.log(kv("Defined", definedNames.length ? definedNames.join(", ") : "None"));
console.log(kv("Undefined", undefinedNames.length ? undefinedNames.join(", ") : "None (Reflector)"));

console.log(`\n${h2(`Active Channels (${hd.channels.length})`)}`);
if (hd.channels.length === 0) {
  console.log(note("No active channels"));
} else {
  for (const ch of hd.channels as Array<{ gates: number[]; name: string; theme: string }>) {
    console.log(`  ${c.cyan}${ch.gates[0]}-${ch.gates[1]}${c.reset} ${c.white}${ch.name}${c.reset} — ${c.dim}${ch.theme}${c.reset}`);
  }
}

console.log(`\n${h2("Active Gates")}`);
const sortedGates = [...hd.gates.all].sort((a: number, b: number) => a - b);
console.log(`  ${c.white}${sortedGates.join("  ")}${c.reset}`);

// 2. Variables & Cognition (from enhance.js)
console.log(`\n${h2("Variables")}`);

const hdForEnhance = {
  fullData: {
    gates: hd.gates,
    channels: hd.channels,
  },
};

const vars = computeVariables(hdForEnhance);

if (vars) {
  const { variables, cognition, circuitries } = vars as {
    variables: { determination: string; environment: string; awareness: string; perspective: string; code: string };
    cognition: string;
    circuitries: string[];
  };
  console.log(kv("Code", variables.code));
  console.log(kv("Determination (Design ☀)", variables.determination));
  console.log(kv("Environment (Design ☊)", variables.environment));
  console.log(kv("Awareness (Personality ☊)", variables.awareness));
  console.log(kv("Perspective (Personality ☀)", variables.perspective));

  console.log(`\n${h2("Cognition")}`);
  console.log(kv("Type", cognition));
  const cogLabel = (COGNITION_LABELS as Record<string, string>)[cognition];
  if (cogLabel) console.log(note(cogLabel));

  if (circuitries.length > 0) {
    console.log(`\n${h2("Circuitries")}`);
    for (const circuit of circuitries) {
      const label = (CIRCUIT_LABELS as Record<string, string>)[circuit];
      if (label) console.log(`  ${c.cyan}${circuit}${c.reset}  ${c.dim}${label.split("—")[1]?.trim()}${c.reset}`);
    }
  }
} else {
  console.log(note("(Insufficient gate data for Variables — add birth time for precision)"));
}

// 3. Bodygraph SVG
console.log(`\n${h2("Bodygraph")}`);

const hdForBodygraph = {
  centers: hd.centers,
  channels: hd.channels,
  fullData: {
    gates: hd.gates,
    channels: hd.channels,
  },
};

const svgOutput = renderBodygraphSVG(hdForBodygraph);
const svgPath = "./output-bodygraph.svg";
writeFileSync(svgPath, svgOutput);
console.log(note(`SVG saved → ${svgPath}`));

// ─── Mayan Cholq'ij ──────────────────────────────────────────────────────────
console.log(h1("MAYAN CHOLQ'IJ  (Natal Cross)"));

const { number: birthNum, nawal: birthNawal } = cholqijForDate(dateArg);
const cross = calculateCross(birthNum, birthNawal);

console.log(`\n  ${c.bold}${c.magenta}Birth day-sign:  ${birthNum} ${birthNawal}  (${NAWAL_EN[birthNawal]})${c.reset}`);
console.log(note(NAWAL_MEANING[birthNawal]!));
console.log(note(`Number energy: ${NUMBER_MEANING[birthNum]}`));

console.log(`\n${h2("The Five Directions")}`);
printCrossPoint("NORTH ↑", cross.north);
console.log();
printCrossPoint("WEST  ←", cross.west);
printCrossPoint("CENTER", cross.center);
printCrossPoint("EAST  →", cross.east);
console.log();
printCrossPoint("SOUTH ↓", cross.south);

console.log(`\n${hr()}\n`);
