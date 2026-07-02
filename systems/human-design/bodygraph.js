// bodygraph.js — SVG bodygraph renderer (pure, no external deps)
// Standard 9-center geometry, fixed coordinates

export const CENTERS = [
  { id: "head",        label: "Head",          x: 300, y: 40,  w: 80, h: 50 },
  { id: "ajna",        label: "Ajna",          x: 300, y: 120, w: 80, h: 50 },
  { id: "throat",      label: "Throat",        x: 300, y: 210, w: 80, h: 50 },
  { id: "g",           label: "G Center",      x: 220, y: 310, w: 80, h: 60 },
  { id: "heart",       label: "Heart/Ego",     x: 340, y: 310, w: 80, h: 50 },
  { id: "spleen",      label: "Spleen",        x: 120, y: 420, w: 80, h: 50 },
  { id: "sacral",      label: "Sacral",        x: 260, y: 410, w: 80, h: 60 },
  { id: "solarPlexus", label: "Solar Plexus",  x: 380, y: 420, w: 80, h: 50 },
  { id: "root",        label: "Root",          x: 260, y: 520, w: 80, h: 50 },
];

// Each channel connects two centers via their gate positions
export const CHANNEL_DEFS = [
  { gates: [61, 24], centers: ["head", "ajna"] },
  { gates: [17, 62], centers: ["ajna", "throat"] },
  { gates: [11, 56], centers: ["ajna", "throat"] },
  { gates: [43, 23], centers: ["ajna", "throat"] },
  { gates: [1, 2],   centers: ["g", "throat"] },
  { gates: [7, 31],  centers: ["g", "throat"] },
  { gates: [13, 30], centers: ["g", "solarPlexus"] },
  { gates: [10, 20], centers: ["g", "throat"] },
  { gates: [10, 34], centers: ["g", "sacral"] },
  { gates: [10, 57], centers: ["g", "spleen"] },
  { gates: [15, 5],  centers: ["g", "sacral"] },
  { gates: [46, 29], centers: ["g", "sacral"] },
  { gates: [25, 51], centers: ["g", "heart"] },
  { gates: [40, 37], centers: ["heart", "solarPlexus"] },
  { gates: [21, 45], centers: ["heart", "throat"] },
  { gates: [26, 44], centers: ["heart", "spleen"] },
  { gates: [3, 60],  centers: ["root", "sacral"] },
  { gates: [42, 53], centers: ["root", "sacral"] },
  { gates: [9, 52],  centers: ["root", "sacral"] },
  { gates: [27, 50], centers: ["root", "sacral"] },
  { gates: [41, 30], centers: ["root", "solarPlexus"] },
  { gates: [19, 49], centers: ["root", "solarPlexus"] },
  { gates: [39, 55], centers: ["root", "solarPlexus"] },
  { gates: [54, 32], centers: ["root", "spleen"] },
  { gates: [28, 38], centers: ["root", "spleen"] },
  { gates: [57, 34], centers: ["spleen", "sacral"] },
  { gates: [48, 16], centers: ["spleen", "throat"] },
  { gates: [44, 24], centers: ["spleen", "ajna"] },
  { gates: [18, 58], centers: ["spleen", "root"] },
  { gates: [20, 34], centers: ["throat", "sacral"] },
  { gates: [20, 57], centers: ["throat", "spleen"] },
  { gates: [12, 22], centers: ["throat", "solarPlexus"] },
  { gates: [35, 36], centers: ["throat", "solarPlexus"] },
  { gates: [45, 30], centers: ["throat", "solarPlexus"] },
  { gates: [55, 59], centers: ["solarPlexus", "sacral"] },
  { gates: [6, 59],  centers: ["solarPlexus", "sacral"] },
];

// Draw a shape for each center (triangle/hexagon based on standard bodygraph)
function centerShape(id) {
  const shapes = {
    head:        "polygon", // triangle (pointing down)
    ajna:        "polygon", // diamond
    throat:      "polygon", // triangle (pointing up)
    g:           "polygon", // diamond (G center is a diamond)
    heart:       "polygon", // triangle
    spleen:      "polygon", // triangle
    sacral:      "polygon", // square (sacral is a square)
    solarPlexus: "polygon", // triangle
    root:        "polygon", // triangle
  };
  return shapes[id] || "rect";
}

function centerPoints(id, cx, cy, w, h) {
  const hw = w / 2, hh = h / 2;
  const pts = {
    head:        `${cx},${cy+hh} ${cx-hw},${cy-hh} ${cx+hw},${cy-hh}`,
    ajna:        `${cx},${cy-hh} ${cx+hw},${cy} ${cx},${cy+hh} ${cx-hw},${cy}`,
    throat:      `${cx},${cy-hh} ${cx-hw},${cy+hh} ${cx+hw},${cy+hh}`,
    g:           `${cx},${cy-hh} ${cx+hw},${cy} ${cx},${cy+hh} ${cx-hw},${cy}`,
    heart:       `${cx},${cy-hh} ${cx-hw},${cy+hh} ${cx+hw},${cy+hh}`,
    spleen:      `${cx},${cy-hh} ${cx-hw},${cy+hh} ${cx+hw},${cy+hh}`,
    sacral:      `${cx-hw},${cy-hh} ${cx+hw},${cy-hh} ${cx+hw},${cy+hh} ${cx-hw},${cy+hh}`,
    solarPlexus: `${cx},${cy-hh} ${cx-hw},${cy+hh} ${cx+hw},${cy+hh}`,
    root:        `${cx},${cy-hh} ${cx-hw},${cy+hh} ${cx+hw},${cy+hh}`,
  };
  return pts[id] || `${cx-hw},${cy-hh} ${cx+hw},${cy-hh} ${cx+hw},${cy+hh} ${cx-hw},${cy+hh}`;
}

export function renderBodygraphSVG(hdData, options = {}) {
  const { defined = [], channels = [] } = hdData.centers || hdData.fullData?.centers || { defined: [], undefined: [] };
  const activeChannels = hdData.channels || hdData.fullData?.channels || [];
  const activeGateNums = hdData.fullData?.gates?.all || [];

  const definedCenterNames = new Set((defined || []).map(c => c.name?.toLowerCase().replace(/[\s/]/g, '')));
  const activeChannelNames = new Set((activeChannels || []).map(ch => ch.gates?.join('-') || ''));

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 620" width="100%" height="100%" style="max-width:500px;display:block;margin:0 auto;">`;
  svg += `<style>
    .center-defined { fill: #7c3aed; stroke: #a78bfa; stroke-width: 2; }
    .center-undefined { fill: #1e1b4b; stroke: #4c1d95; stroke-width: 1.5; stroke-dasharray: 4,3; }
    .center-label { fill: white; font-size: 10px; font-family: Inter, sans-serif; text-anchor: middle; }
    .center-gate { fill: #c4b5fd; font-size: 8px; font-family: Inter, sans-serif; text-anchor: middle; }
    .channel-active { stroke: #a78bfa; stroke-width: 4; stroke-linecap: round; opacity: 0.85; }
    .channel-inactive { stroke: #312e81; stroke-width: 2; stroke-linecap: round; opacity: 0.2; }
    .bg-gradient-stop { stop-color: #0f0a2a; }
  </style>`;

  // Background
  svg += `<rect width="600" height="620" fill="#0a0718" rx="16"/>`;

  // Draw channels
  for (const ch of CHANNEL_DEFS) {
    const c1 = CENTERS.find(c => c.id === ch.centers[0]);
    const c2 = CENTERS.find(c => c.id === ch.centers[1]);
    if (!c1 || !c2) continue;

    const isActive = activeChannels.some(ac => {
      if (!ac.gates || ac.gates.length < 2) return false;
      return (ac.gates[0] === ch.gates[0] && ac.gates[1] === ch.gates[1]) ||
             (ac.gates[0] === ch.gates[1] && ac.gates[1] === ch.gates[0]);
    });

    const hasGate = activeGateNums.includes(ch.gates[0]) || activeGateNums.includes(ch.gates[1]);

    svg += `<line x1="${c1.x}" y1="${c1.y + (c1.h/2 - 5)}" x2="${c2.x}" y2="${c2.y - (c2.h/2 - 5)}"
      class="${isActive ? 'channel-active' : 'channel-inactive'}" />`;
  }

  // Draw centers
  for (const c of CENTERS) {
    const isDefined = definedCenterNames.has(c.id.replace(/([A-Z])/g, ' $1').trim().toLowerCase().replace(/[\s/]/g, ''));
    const defClass = isDefined ? 'center-defined' : 'center-undefined';
    const pts = centerPoints(c.id, c.x, c.y, c.w, c.h);
    svg += `<polygon points="${pts}" class="${defClass}" />`;

    // Label
    const label = c.label;
    svg += `<text x="${c.x}" y="${c.y - 2}" class="center-label">${label}</text>`;

    // Gate numbers (show activated gates near the center)
    const centerGates = CHANNEL_DEFS.filter(ch => ch.centers.includes(c.id)).map(ch =>
      ch.centers[0] === c.id ? ch.gates[0] : ch.gates[1]
    );
    const activeHere = centerGates.filter(g => activeGateNums.includes(g));
    if (activeHere.length > 0) {
      svg += `<text x="${c.x}" y="${c.y + 12}" class="center-gate">${activeHere.slice(0, 4).join(', ')}</text>`;
    }
  }

  svg += `</svg>`;
  return svg;
}
