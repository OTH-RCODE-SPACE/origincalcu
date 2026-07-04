// ══════════════════════════════════════════════════
// SYSTEM PAGES — a dedicated, detailed page per tradition
// ══════════════════════════════════════════════════
// One reusable component, mounted three ways: on a fresh Natal Portal
// calculation, on the saved Self (the Systems nav), and — in a general
// variant — in the Lore Codex. Each page shows that system's graph, a
// detailed reading, and the shared Origin Circle for context.
//
// Graph helpers (renderNatalWheel, renderMayanCross, renderHexagram,
// renderKundali, renderBazi, renderOriginCircle, renderFindings, renderSpine)
// live in 03-calculator.js — classic scripts share one global scope, so they
// are callable here at run time regardless of file order.

// ── Reference lore: what each tradition IS (general, not personal) ──────────
// Used by the Lore Codex "Systems" tab.
const SYSTEM_LORE = [
    { key: 'hd', glyph: '✨', name: 'Human Design', accent: 'purple', origin: 'Synthesised 1987 by Ra Uru Hu',
      desc: 'A modern synthesis of the I Ching, astrology, the Kabbalah, the chakra system and quantum physics. It maps the moment of your birth — and the moment ~88 days before — onto a body of nine energy centres.',
      reveals: 'Energetic Type, Strategy & Authority — how you are designed to make decisions and use your energy.', chart: 'The BodyGraph — 9 centres, 64 gates, 36 channels.' },
    { key: 'astro', glyph: '🌟', name: 'Western Astrology', accent: 'blue', origin: 'Hellenistic & Babylonian, ~2000+ years',
      desc: 'The tropical zodiac read from the sky at your birth. Planets are the actors, signs the costumes, houses the stages, and aspects the dialogue between them.',
      reveals: 'The architecture of the psyche — Sun (self), Moon (feeling), Rising (mask), and the planets through twelve houses.', chart: 'The natal wheel.' },
    { key: 'mayan', glyph: '☀️', name: "Mayan Cholq'ij", accent: 'orange', origin: 'Mesoamerican sacred count, pre-Columbian',
      desc: 'The 260-day sacred calendar — 20 day-signs (nawals) turning against 13 galactic tones. Each person carries a nawal and a cross of five directions.',
      reveals: 'Your day-sign destiny and the five-fold cross — conception, challenge, gift, and destiny around a centre.', chart: 'The five-direction cross.' },
    { key: 'iching', glyph: '☯️', name: 'I Ching', accent: 'emerald', origin: 'Ancient China, the Book of Changes',
      desc: 'The oldest of the Chinese classics — 64 hexagrams, each six lines of yin or yang, describing every archetypal situation of change.',
      reveals: 'The birth hexagram — the shape of the moment you arrived, and the gift hidden inside its shadow.', chart: 'The six-line hexagram.' },
    { key: 'vedic', glyph: '🕉️', name: 'Vedic · Jyotish', accent: 'rose', origin: 'Vedic India, the science of light',
      desc: 'Sidereal astrology measured against the fixed stars, corrected by the ayanāṁśa. Built on 27 nakshatras (lunar mansions), 12 rāśis, and the pañcāṅga.',
      reveals: 'Your Moon sign and Janma Nakshatra — the deep instinctual nature the Western chart often misses.', chart: 'The rāśi kundali.' },
    { key: 'chinese', glyph: '🐉', name: 'Chinese · 八字', accent: 'red', origin: 'Chinese sexagenary cycle, Four Pillars',
      desc: 'The 60-year cycle of ten stems and twelve branches. Bāzì — the Four Pillars of Destiny — reads the stems and branches of your year, month, day and hour.',
      reveals: 'Your animal, fixed element and Day Master — the balance of the five elements across your chart.', chart: 'The Four Pillars (八字).' },
    { key: 'moon', glyph: '🌙', name: 'Moon Phase', accent: 'indigo', origin: 'The lunar archetypes',
      desc: 'The eight phases of the Moon, from New to Balsamic. The phase you were born under colours the rhythm of how you grow, act and rest.',
      reveals: 'Your soul-phase archetype — the emotional and creative cadence you move through.', chart: 'The lit disc of the Moon.' },
];

function renderSystemsReference() {
    return `<section>
        <h3 class="text-2xl font-bold text-purple-300 mb-2">✺ The Seven Traditions</h3>
        <p class="text-gray-500 text-sm mb-6">The systems woven into every ORIGIN reading — what each one is, what it reveals, and the chart it draws. For <em>your</em> reading of each, visit <button onclick="switchView('systems')" class="text-purple-400 hover:text-purple-300 underline decoration-dotted">Systems</button>.</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${SYSTEM_LORE.map(s => `
            <div class="p-5 bg-gray-800 rounded-2xl border border-gray-700 hover:border-${s.accent}-500/40 transition-all">
                <div class="flex items-baseline justify-between mb-1">
                    <span class="text-xl font-bold text-white">${s.glyph} ${s.name}</span>
                    <span class="text-[10px] uppercase tracking-widest text-${s.accent}-300/70">${s.origin}</span>
                </div>
                <p class="text-gray-300 text-sm leading-relaxed mt-2">${s.desc}</p>
                <div class="mt-3 pt-3 border-t border-gray-700/60 space-y-1.5 text-xs">
                    <div><span class="text-${s.accent}-300/80 uppercase tracking-widest text-[10px]">Reveals</span><span class="text-gray-400"> — ${s.reveals}</span></div>
                    <div><span class="text-${s.accent}-300/80 uppercase tracking-widest text-[10px]">Chart</span><span class="text-gray-400"> — ${s.chart}</span></div>
                </div>
            </div>`).join('')}
        </div>
    </section>`;
}

const _sign = (b) => b?.sign?.name || (typeof b?.sign === 'string' ? b.sign : '—');
const _q = (s) => String(s).replace(/'/g, "\\'");
// An inline term that opens its full lore note in the overlay.
const loreLink = (room, name, label, title) =>
    `<span onclick="openNote('${room}','${_q(name)}','${_q(title || (typeof label === 'string' ? label : name))}')" class="cursor-pointer border-b border-dotted border-gray-600 hover:text-white hover:border-white transition-colors">${label}</span>`;
const _fact = (label, value) => value ? `
    <div class="p-3 bg-gray-800 rounded-2xl border border-gray-700">
        <span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-1">${label}</span>
        <span class="text-lg font-semibold text-white">${value}</span>
    </div>` : '';
// A fact card that is itself a doorway into the lore.
const _factLink = (label, value, room, name, title) => value ? `
    <button onclick="openNote('${room}','${_q(name)}','${_q(title || value)}')" class="text-left p-3 bg-gray-800 rounded-2xl border border-gray-700 hover:border-white/30 hover:bg-gray-800/70 transition-all w-full group">
        <span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-1">${label}</span>
        <span class="text-lg font-semibold text-white">${value} <span class="text-[10px] text-gray-600 group-hover:text-gray-300">↗</span></span>
    </button>` : '';
const _hint = '<p class="text-[11px] text-gray-600">✦ tap any underlined term or ↗ card to open its full lore.</p>';
const _spectrum = (gift, shadow) => `
    <div class="flex flex-wrap gap-2">
        ${gift ? `<span class="px-3 py-1 rounded-full bg-emerald-900/30 border border-emerald-500/20 text-emerald-200 text-xs">gift — ${gift}</span>` : ''}
        ${shadow ? `<span class="px-3 py-1 rounded-full bg-rose-900/30 border border-rose-500/20 text-rose-200 text-xs">shadow — ${shadow}</span>` : ''}
    </div>`;
const _prose = (s) => s ? `<p class="text-gray-300 leading-relaxed">${s}</p>` : '';

// A compact restatement of the Origin coordinate, shown atop each system page.
function originHeartMini(data) {
    const { mayan, astro, bazi, chinese } = data;
    return `
        <div class="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-br from-indigo-900/40 via-purple-900/30 to-orange-900/30 border border-white/10">
            <div class="shrink-0 w-16 h-16 rounded-full bg-black/30 border border-white/15 flex flex-col items-center justify-center text-center">
                <div class="text-[8px] uppercase tracking-widest text-purple-300/70">Origin</div>
                <div class="text-sm font-bold text-white leading-none">${mayan ? mayan.tone + ' ' + mayan.nawal : ''}</div>
            </div>
            <div class="text-xs text-gray-400 leading-relaxed">
                ${astro ? `☉ ${_sign(astro.sun)} · ☽ ${_sign(astro.moon)} · ${_sign(astro.rising)} ↑<br>` : ''}
                ${bazi ? `${bazi.dayMaster.label}` : ''}${chinese ? ` · ${CHINESE_GLYPH[chinese.animal] || ''} ${chinese.animal}` : ''}
            </div>
        </div>`;
}

// Wrap a system page: heading, the compact heart, graph, and reading body.
function systemPageShell(glyph, title, accent, graphHtml, bodyHtml, data) {
    return `
        <div class="space-y-6 fade-in">
            <div class="flex items-baseline gap-3">
                <h3 class="text-3xl font-bold text-${accent}-400 flex items-center gap-2"><span>${glyph}</span> ${title}</h3>
            </div>
            ${originHeartMini(data)}
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <div class="bg-gray-900/60 rounded-3xl border border-${accent}-500/20 p-6 flex items-center justify-center min-h-[260px]">${graphHtml || '<span class="text-gray-600 text-sm">No chart for this system.</span>'}</div>
                <div class="space-y-5">${bodyHtml}</div>
            </div>
        </div>`;
}

// ── Interactive BodyGraph ───────────────────────────────────────────────────
// A fully client-rendered, clickable bodygraph: all 64 gates as dots coloured
// by Design (red) / Personality (light) activation, 36 channels split-coloured
// per gate, 9 clickable centres, and a planetary activation table. Every gate
// opens its hexagram note, every active channel its channel note, every centre
// its centre note. The classic global scope gives us openNote() for free.

const HD_GATE_NAME = {1:'The Creative',2:'The Receptive',3:'Difficulty at the Beginning',4:'Youthful Folly',5:'Waiting',6:'Conflict',7:'The Army',8:'Holding Together',9:'The Taming Power of the Small',10:'Treading',11:'Peace',12:'Standstill',13:'Fellowship',14:'Great Possession',15:'Modesty',16:'Enthusiasm',17:'Following',18:'Work on the Decay',19:'Approach',20:'Contemplation',21:'Biting Through',22:'Grace',23:'Splitting Apart',24:'Return',25:'Innocence',26:'Great Taming',27:'The Corners of the Mouth',28:'Great Preponderance',29:'The Abysmal',30:'The Clinging',31:'Influence',32:'Duration',33:'Retreat',34:'Great Power',35:'Progress',36:'Darkening of the Light',37:'The Family',38:'Opposition',39:'Obstruction',40:'Deliverance',41:'Decrease',42:'Increase',43:'Breakthrough',44:'Coming to Meet',45:'Gathering Together',46:'Pushing Upward',47:'Oppression',48:'The Well',49:'Revolution',50:'The Cauldron',51:'The Arousing',52:'Keeping Still',53:'Gradual Progress',54:'The Marrying Maiden',55:'Abundance',56:'The Wanderer',57:'The Gentle',58:'The Joyous',59:'Dispersion',60:'Limitation',61:'Inner Truth',62:'Small Excess',63:'After Completion',64:'Before Completion'};

// gate → [x, y] within a 360×600 viewBox
const HD_GATE_XY = {
    64:[162,70],61:[180,72],63:[198,70],
    47:[160,92],24:[180,86],4:[200,92],17:[160,142],43:[180,148],11:[200,142],
    62:[160,174],23:[180,172],56:[200,174],16:[150,194],20:[150,214],12:[210,194],45:[210,214],31:[160,232],8:[176,234],33:[192,232],35:[208,230],
    7:[168,268],1:[192,268],13:[150,288],10:[140,300],15:[150,312],25:[212,300],2:[168,332],46:[192,332],
    26:[240,310],51:[238,326],21:[264,308],40:[262,334],
    48:[70,366],44:[86,364],57:[88,386],50:[94,400],32:[72,416],28:[60,424],18:[84,420],
    34:[150,392],5:[166,390],14:[182,390],29:[198,392],59:[206,400],27:[150,446],3:[166,448],42:[182,448],9:[198,446],
    36:[262,396],22:[258,410],37:[258,426],6:[268,444],49:[292,394],55:[296,420],30:[296,446],
    58:[152,494],38:[160,494],54:[168,494],53:[176,492],60:[184,492],52:[192,494],19:[200,494],39:[208,502],41:[206,516],
};

// 36 channels: [gateA, gateB, name] — order matches the channel note filenames.
const HD_CHANNELS = [
    [1,8,'Inspiration'],[2,14,'The Beat'],[3,60,'Mutation'],[4,63,'Logic'],[5,15,'Rhythm'],[6,59,'Intimacy'],[7,31,'Alpha'],[9,52,'Concentration'],[10,20,'Awakening'],[10,34,'Exploration'],[10,57,'Perfected Form'],[11,56,'Curiosity'],[12,22,'Openness'],[13,33,'The Prodigal'],[16,48,'The Wavelength'],[17,62,'Acceptance'],[18,58,'Judgement'],[19,49,'Synthesis'],[20,34,'Charisma'],[20,57,'The Brainwave'],[21,45,'Money'],[23,43,'Structuring'],[24,61,'Awareness'],[25,51,'Initiation'],[26,44,'Surrender'],[27,50,'Preservation'],[28,38,'Struggle'],[29,46,'Discovery'],[30,41,'Recognition'],[32,54,'Transformation'],[34,57,'Power'],[35,36,'Transitoriness'],[37,40,'Community'],[39,55,'Emoting'],[42,53,'Maturation'],[47,64,'Abstraction'],
];

// 9 centres: id → { name, file, points (polygon), label position }
const HD_CENTERS_GEO = {
    head:   { name:'Head',         file:'Head Center',        pts:'180,18 150,72 210,72',              lx:180, ly:56 },
    ajna:   { name:'Ajna',         file:'Ajna Center',        pts:'180,80 216,116 180,152 144,116',    lx:180, ly:120 },
    throat: { name:'Throat',       file:'Throat Center',      pts:'148,172 212,172 212,234 148,234',   lx:180, ly:206 },
    g:      { name:'G Center',     file:'G Center',           pts:'180,258 222,300 180,342 138,300',   lx:180, ly:303 },
    heart:  { name:'Heart / Ego',  file:'Heart-Ego Center',   pts:'232,322 270,304 270,340',           lx:256, ly:326 },
    spleen: { name:'Spleen',       file:'Spleen Center',      pts:'98,396 44,362 44,430',              lx:62,  ly:399 },
    sacral: { name:'Sacral',       file:'Sacral Center',      pts:'148,388 212,388 212,448 148,448',   lx:180, ly:420 },
    solar:  { name:'Solar Plexus', file:'Solar Plexus Center',pts:'252,418 300,386 300,450',           lx:285, ly:420 },
    root:   { name:'Root',         file:'Root Center',        pts:'148,490 212,490 212,548 148,548',   lx:180, ly:521 },
};

// which centre each gate belongs to (for the channel-note lookups & glow)
const HD_GATE_CENTER = {
    64:'head',61:'head',63:'head',
    47:'ajna',24:'ajna',4:'ajna',17:'ajna',43:'ajna',11:'ajna',
    62:'throat',23:'throat',56:'throat',16:'throat',20:'throat',12:'throat',45:'throat',31:'throat',8:'throat',33:'throat',35:'throat',
    7:'g',1:'g',13:'g',10:'g',15:'g',25:'g',2:'g',46:'g',
    26:'heart',51:'heart',21:'heart',40:'heart',
    48:'spleen',44:'spleen',57:'spleen',50:'spleen',32:'spleen',28:'spleen',18:'spleen',
    34:'sacral',5:'sacral',14:'sacral',29:'sacral',59:'sacral',27:'sacral',3:'sacral',42:'sacral',9:'sacral',
    36:'solar',22:'solar',37:'solar',6:'solar',49:'solar',55:'solar',30:'solar',
    58:'root',38:'root',54:'root',53:'root',60:'root',52:'root',19:'root',39:'root',41:'root',
};

const HD_PLANETS = [['sun','☉','Sun'],['earth','⊕','Earth'],['moon','☽','Moon'],['northNode','☊','N. Node'],['southNode','☋','S. Node'],['mercury','☿','Mercury'],['venus','♀','Venus'],['mars','♂','Mars'],['jupiter','♃','Jupiter'],['saturn','♄','Saturn'],['uranus','♅','Uranus'],['neptune','♆','Neptune'],['pluto','♇','Pluto']];

// state of a gate: 'both' | 'design' | 'personality' | 'none'
function _hdGateState(g, pSet, dSet) {
    const p = pSet.has(g), d = dSet.has(g);
    return d && p ? 'both' : d ? 'design' : p ? 'personality' : 'none';
}
// the colour a gate / its channel-half is drawn in
function _hdStateColor(state) {
    return state === 'design' || state === 'both' ? '#ef4444'
         : state === 'personality' ? '#e5e7eb' : '#2a1f4d';
}

function renderBodygraphInteractive(hd) {
    const f = hd.fullData || {};
    const pers = f.gates?.personality || {};
    const des = f.gates?.design || {};
    const pSet = new Set(Object.values(pers).filter(Boolean).map(g => g.gate));
    const dSet = new Set(Object.values(des).filter(Boolean).map(g => g.gate));
    const definedSet = new Set((f.centers?.definedNames) || (f.centers?.defined || []).map(c => c.id || c.name));
    const activeChannelKeys = new Set((f.channels || []).map(c => c.gates.slice().sort((a, b) => a - b).join('-')));

    let svg = `<svg viewBox="0 0 360 600" width="100%" style="max-width:340px;display:block;margin:0 auto;font-family:Inter,sans-serif;">`;

    // — Channels (drawn first, beneath everything) —
    for (const [a, b, name] of HD_CHANNELS) {
        const A = HD_GATE_XY[a], B = HD_GATE_XY[b];
        if (!A || !B) continue;
        const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
        const sa = _hdGateState(a, pSet, dSet), sb = _hdGateState(b, pSet, dSet);
        const active = sa !== 'none' && sb !== 'none';
        const w = active ? 5 : (sa !== 'none' || sb !== 'none') ? 4 : 2.5;
        const op = active ? 1 : (sa !== 'none' || sb !== 'none') ? 0.9 : 0.45;
        const halves =
            `<line x1="${A[0]}" y1="${A[1]}" x2="${mx}" y2="${my}" stroke="${_hdStateColor(sa)}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>` +
            `<line x1="${mx}" y1="${my}" x2="${B[0]}" y2="${B[1]}" stroke="${_hdStateColor(sb)}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
        if (active) {
            const fileName = `Channel ${a}-${b} ${name}`;
            svg += `<g style="cursor:pointer" onclick="openNote('channels','${_q(fileName)}','Channel ${a}-${b} — ${_q(name)}')"><title>Channel ${a}–${b} · ${name} (defined)</title>${halves}</g>`;
        } else {
            svg += halves;
        }
    }

    // — Centres —
    for (const [id, c] of Object.entries(HD_CENTERS_GEO)) {
        const isDef = definedSet.has(id);
        const fill = isDef ? 'rgba(124,58,237,0.55)' : 'rgba(30,27,75,0.55)';
        const stroke = isDef ? '#a78bfa' : '#4c1d95';
        const dash = isDef ? '' : 'stroke-dasharray="4,3"';
        svg += `<g style="cursor:pointer" onclick="openNote('hd-centers','${_q(c.file)}','${_q(c.file)}')"><title>${c.name} Center — ${isDef ? 'defined' : 'open'}</title>`;
        svg += `<polygon points="${c.pts}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash}/>`;
        svg += `<text x="${c.lx}" y="${c.ly}" text-anchor="middle" font-size="8.5" fill="${isDef ? '#ede9fe' : '#8b7bc7'}" style="pointer-events:none">${c.name}</text></g>`;
    }

    // — Gates (dots on top) —
    for (const [gStr, xy] of Object.entries(HD_GATE_XY)) {
        const g = +gStr;
        const state = _hdGateState(g, pSet, dSet);
        let fill, stroke, sw, txt;
        if (state === 'none')        { fill = '#1b1438'; stroke = '#3a2a63'; sw = 1; txt = '#6b5ca8'; }
        else if (state === 'design') { fill = '#ef4444'; stroke = '#fca5a5'; sw = 1.5; txt = '#fff'; }
        else if (state === 'personality') { fill = '#e5e7eb'; stroke = '#cbd5e1'; sw = 1.5; txt = '#1e1b3a'; }
        else /* both */              { fill = '#e5e7eb'; stroke = '#ef4444'; sw = 2.5; txt = '#1e1b3a'; }
        const label = state === 'none' ? 'undefined' : state === 'both' ? 'Design + Personality' : state.charAt(0).toUpperCase() + state.slice(1);
        svg += `<g style="cursor:pointer" onclick="openNote('spine','${g}','${g} — ${_q(HD_GATE_NAME[g])}')"><title>Gate ${g} · ${HD_GATE_NAME[g]} — ${label}</title>`;
        svg += `<circle cx="${xy[0]}" cy="${xy[1]}" r="9" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
        svg += `<text x="${xy[0]}" y="${xy[1] + 3}" text-anchor="middle" font-size="8.5" font-weight="600" fill="${txt}" style="pointer-events:none">${g}</text></g>`;
    }

    svg += `</svg>`;

    const legend = `
        <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 mt-3 text-[10px] text-gray-400">
            <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded-full" style="background:#ef4444"></span>Design</span>
            <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded-full" style="background:#e5e7eb"></span>Personality</span>
            <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded-full" style="background:#e5e7eb;border:2px solid #ef4444"></span>Both</span>
            <span class="flex items-center gap-1"><span class="inline-block w-3 h-3 rounded-full" style="background:#7c3aed"></span>Defined centre</span>
        </div>
        <p class="text-[10px] text-gray-600 text-center mt-1.5">✦ tap any gate, channel or centre to open its full lore.</p>`;
    return `<div class="w-full">${svg}${legend}</div>`;
}

// The Design/Personality planetary activation table — the two halves of the chart.
function renderHDActivations(hd) {
    const f = hd.fullData || {};
    const pers = f.gates?.personality || {};
    const des = f.gates?.design || {};
    const cell = (act, color) => {
        if (!act) return '<span class="text-gray-700">—</span>';
        return `<button onclick="openNote('spine','${act.gate}','${act.gate} — ${_q(HD_GATE_NAME[act.gate] || '')}')" class="font-mono ${color} hover:text-white hover:underline decoration-dotted">${act.gate}.${act.line}</button>`;
    };
    const rows = HD_PLANETS.map(([key, glyph, label]) => `
        <tr class="border-b border-gray-800/40 last:border-0">
            <td class="py-1 pr-2 text-right">${cell(des[key], 'text-red-400')}</td>
            <td class="py-1 text-center text-gray-500 text-sm w-8" title="${label}">${glyph}</td>
            <td class="py-1 pl-2 text-left">${cell(pers[key], 'text-gray-100')}</td>
        </tr>`).join('');
    return `
        <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
            <div class="grid grid-cols-3 text-[10px] uppercase tracking-widest mb-1.5">
                <span class="text-red-400 text-right">▲ Design</span>
                <span class="text-gray-500 text-center">Planet</span>
                <span class="text-gray-300 text-left">Personality ▼</span>
            </div>
            <table class="w-full text-xs"><tbody>${rows}</tbody></table>
            <p class="text-[10px] text-gray-600 mt-2">Design (red, the body ~88 days before birth) and Personality (the conscious mind at birth). Each cell is gate.line — tap to read the gate.</p>
        </div>`;
}

// ── Per-system page bodies ──────────────────────────────────────────────────
function sysHumanDesign(data) {
    const { hd, bodygraphSvg } = data;
    if (!hd) return '';
    const f = hd.fullData || {};
    const vars = hd.variables ? `
        <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
            <span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-2">Variables · the 4 Arrows</span>
            <div class="grid grid-cols-2 gap-2 text-xs text-gray-300">
                <div><span class="text-purple-400">Determination:</span> ${hd.variables.determination}</div>
                <div><span class="text-purple-400">Environment:</span> ${hd.variables.environment}</div>
                <div><span class="text-purple-400">Awareness:</span> ${hd.variables.awareness}</div>
                <div><span class="text-purple-400">Perspective:</span> ${hd.variables.perspective}</div>
            </div>
        </div>` : '';
    const circuitLabels = { individual: 'Individual (Knowing)', tribal: 'Tribal (Defense/Ego)', collective: 'Collective (Logic/Abstract)' };
    const circuits = (hd.circuitries || []).map(c => `<span class="px-3 py-1 rounded-full bg-purple-900/40 text-purple-300 text-xs border border-purple-500/30">${circuitLabels[c] || c}</span>`).join(' ');
    const authNote = String(hd.authority || '').replace('Splenic', 'Spleen');   // file is "Spleen Authority"
    const profileNote = `Profile ${String(hd.profile.numbers || '').replace('/', '-')}`;
    // Defined channels — each opens its full channel note.
    const channels = (f.channels || []).map(c =>
        `<button onclick="openNote('channels','Channel ${c.gates.join('-')} ${_q(c.name)}','Channel ${c.gates.join('-')} — ${_q(c.name)}')" class="text-left px-3 py-1.5 rounded-xl bg-purple-900/20 border border-purple-500/20 text-xs text-purple-200 hover:border-purple-400/50 transition-all">
            <b>${c.gates.join('–')}</b> ${c.name} <span class="text-purple-300/60">· ${c.theme}</span></button>`).join('');
    const centers = (f.centers?.defined || []).map(c => loreLink('hd-centers', c.name, c.name)).join(' · ');
    const crossGates = hd.incarnationCross?.gates
        ? hd.incarnationCross.gates.map(g => loreLink('spine', String(g), `Gate ${g}`)).join(' · ') : '';
    const body = `
        <div class="grid grid-cols-2 gap-3">
            ${_factLink('Type', hd.type, 'hd-types', hd.type)}
            ${_fact('Strategy', hd.strategy)}
            ${_factLink('Authority', hd.authority, 'hd-authorities', authNote, hd.authority)}
            ${_factLink('Profile', `${hd.profile.numbers} ${hd.profile.name || ''}`, 'hd-profiles', profileNote, profileNote)}
            ${_fact('Definition', hd.definition || '—')}${_fact('Cognition', hd.cognition)}
        </div>
        ${hd.incarnationCross ? `<div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
            <span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-1">Incarnation Cross</span>
            <span class="text-white font-medium">${hd.incarnationCross.fullName || hd.incarnationCross.name}</span>
            ${crossGates ? `<div class="text-xs text-gray-400 mt-1.5">gates ${crossGates}</div>` : ''}
        </div>` : ''}
        ${channels ? `<div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
            <span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-2">Defined Channels · ${(f.channels || []).length}</span>
            <div class="flex flex-wrap gap-1.5">${channels}</div>
        </div>` : ''}
        ${centers ? `<p class="text-xs text-gray-500">Defined centers: <span class="text-gray-300">${centers}</span></p>` : ''}
        ${vars}
        ${circuits ? `<div class="flex flex-wrap gap-2">${circuits}</div>` : ''}
        ${_prose(`Your strategy is <b class="text-white">${hd.strategy}</b>; your inner authority — <b class="text-white">${hd.authority}</b> — is the body's truer yes/no than the mind. The ${hd.profile.numbers} profile${hd.profile.theme ? ` (${hd.profile.theme})` : ''} describes how you meet the world.`)}
        ${f.type?.notSelf ? `<p class="text-xs text-gray-500">Not-self theme: <span class="text-rose-300/80">${f.type.notSelf}</span> · signature: <span class="text-emerald-300/80">${f.type.signature || ''}</span></p>` : ''}
        ${(f.gates?.personality || f.gates?.design) ? renderHDActivations(hd) : ''}
        ${_hint}`;
    const graph = (f.gates || f.centers) ? renderBodygraphInteractive(hd)
        : (bodygraphSvg ? `<div class="max-w-[260px] w-full">${bodygraphSvg}</div>` : '');
    return systemPageShell('✨', 'Human Design', 'purple', graph, body, data);
}

function sysAstrology(data) {
    const { astro } = data;
    if (!astro) return '';
    const planetRows = Object.entries(astro.planets || {}).map(([k, v]) =>
        `<div class="flex justify-between text-sm">
            <span class="text-gray-400 capitalize">${loreLink('planets', `Planet ${k[0].toUpperCase() + k.slice(1)}`, `${PLANET_GLYPH[k] || ''} ${k}`, k)}</span>
            <span class="text-gray-200">${loreLink('zodiac', _sign(v), _sign(v))} ${v.degree || ''}</span>
        </div>`).join('');
    const dom = astro.balance?.dominantElement?.name;
    const aspects = (astro.aspects || []).slice(0, 8).map(a => `
        <div class="flex items-center justify-between text-xs py-1 border-b border-gray-800/50 last:border-0">
            <span class="text-gray-300">${a.planet1Symbol || ''} <span class="text-${a.nature === 'major' ? 'gray-200' : 'gray-500'}">${a.symbol}</span> ${a.planet2Symbol || ''} <span class="text-gray-500 capitalize">${a.planet1} ${a.aspect} ${a.planet2}</span></span>
            <span class="text-gray-500">${a.meaning || ''}</span>
        </div>`).join('');
    const body = `
        <div class="grid grid-cols-3 gap-3">
            ${_factLink('☉ Sun', _sign(astro.sun), 'zodiac', _sign(astro.sun))}
            ${_factLink('☽ Moon', _sign(astro.moon), 'zodiac', _sign(astro.moon))}
            ${_factLink('↑ Rising', _sign(astro.rising) + (astro.rising?.accurate === false ? ' *' : ''), 'zodiac', _sign(astro.rising), _sign(astro.rising))}
        </div>
        ${astro.bigThree ? _prose(astro.bigThree) : ''}
        ${astro.sun?.meaning ? `<p class="text-xs text-gray-500">☉ ${astro.sun.meaning}</p>` : ''}
        <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
            <span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-1">Balance</span>
            <span class="text-white">${dom ? loreLink('elements', dom, dom) : '—'} · ${astro.balance?.dominantModality?.name || '—'}</span>
        </div>
        ${planetRows ? `<div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 space-y-1.5"><span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-2">The Planets</span>${planetRows}</div>` : ''}
        ${aspects ? `<div class="p-4 bg-gray-800 rounded-2xl border border-gray-700"><span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-2">Major Aspects</span>${aspects}</div>` : ''}
        ${astro.rising?.accurate === false ? '<p class="text-[10px] text-amber-400/70">* rising approximate — needs an exact birth time + place</p>' : ''}
        ${_hint}`;
    return systemPageShell('🌟', 'Western Astrology', 'blue', astro.planets ? renderNatalWheel(astro) : '', body, data);
}

function sysMayan(data) {
    const { mayan, longCount, haab } = data;
    if (!mayan) return '';
    const cross = mayan.cross;
    const dir = (label, p, color) => p ? `
        <button onclick="openNote('nawals','${_q(p.nawal)}','${_q(p.nawal)}')" class="text-left p-2.5 rounded-xl bg-gray-800 border border-gray-700 hover:border-${color}-400/50 transition-all">
            <div class="text-[9px] uppercase tracking-widest text-${color}-400/80">${label}</div>
            <div class="text-sm text-white">${NAWAL_GLYPH[p.nawal] || '✦'} ${p.number} ${p.nawal} <span class="text-[10px] text-gray-600">↗</span></div>
        </button>` : '';
    const body = `
        <div class="text-center p-4 bg-gray-800 rounded-2xl border border-orange-500/20">
            <span class="text-gray-500 text-[10px] uppercase tracking-widest">Birth Kin</span>
            <div class="text-3xl font-bold text-white">${mayan.kin} · ${loreLink('tones', `Tone ${mayan.tone}`, mayan.tone, `Tone ${mayan.tone}`)} ${loreLink('nawals', mayan.nawal, mayan.nawal)}</div>
            <div class="text-orange-300 text-sm">${cross?.center?.english || mayan.english} · ${mayan.element}</div>
        </div>
        ${cross ? `<div class="grid grid-cols-2 gap-2">
            ${dir('North · Conception', cross.north, 'gray')}${dir('East · Gift', cross.east, 'emerald')}
            ${dir('West · Challenge', cross.west, 'rose')}${dir('South · Destiny', cross.south, 'gray')}
        </div>` : ''}
        ${_prose(`The center of your cross is <b class="text-white">${mayan.nawal}</b> (${cross?.center?.english || mayan.english}), carried on galactic tone <b class="text-white">${mayan.tone}</b>. The four directions hold your conception, challenge, gift, and destiny.`)}
        ${longCount ? `<div class="grid grid-cols-2 gap-3">
            <div class="p-3 bg-gray-800 rounded-2xl border border-amber-500/20"><span class="text-[10px] uppercase tracking-widest text-amber-400/80 block mb-1">Long Count</span><span class="text-white font-bold tracking-wider">${longCount.notation}</span></div>
            <div class="p-3 bg-gray-800 rounded-2xl border ${haab && haab.isWayeb ? 'border-rose-500/40' : 'border-gray-700'}"><span class="text-[10px] uppercase tracking-widest text-amber-400/80 block mb-1">Haab'</span><span class="text-white font-bold">${haab ? haab.notation : '—'}</span></div>
        </div>` : ''}
        ${_hint}`;
    return systemPageShell('☀️', "Mayan Cholq'ij", 'orange', cross ? renderMayanCross(cross) : '', body, data);
}

function sysIChing(data) {
    const { iching } = data;
    if (!iching || !iching.number) return '';
    const name = String(iching.name || iching.hexagram || '').replace(/^\d+\s*[—-]\s*/, '');
    const body = `
        <div class="text-center">
            <div class="text-xl text-emerald-300 font-semibold">${loreLink('spine', String(iching.number), `${iching.number} — ${name}`, `${iching.number} — ${name}`)}</div>
        </div>
        ${_prose(iching.meaning)}
        ${_spectrum(iching.gift, iching.shadow)}
        <button onclick="openNote('spine','${iching.number}','${iching.number} — ${_q(name)}')" class="w-full py-2.5 text-sm bg-emerald-900/30 text-emerald-200 border border-emerald-500/30 rounded-xl hover:bg-emerald-900/50 transition-all">Read the full gate ${iching.number} →</button>
        <p class="text-xs text-gray-500">The birth hexagram is the I Ching face of your Sun gate — read bottom line to top.</p>`;
    return systemPageShell('☯️', 'I Ching', 'emerald', renderHexagram(iching), body, data);
}

function sysVedic(data) {
    const { vedic } = data;
    if (!vedic) return '';
    const nak = vedic.moon?.nakshatra;
    const pan = vedic.panchanga || {};
    const body = `
        <div class="grid grid-cols-2 gap-3">
            ${_factLink('☉ Sun rāśi', vedic.sun?.rashi?.english, 'zodiac', vedic.sun?.rashi?.english)}
            ${_factLink('☽ Moon rāśi', vedic.moon?.rashi?.english, 'zodiac', vedic.moon?.rashi?.english)}
            ${nak ? _factLink('Nakshatra', `${nak.name}${nak.pada ? ' · pada ' + nak.pada : ''}`, 'vedic', nak.name, nak.name) : ''}
            ${_fact('Ayanāṁśa', vedic.ayanamsa ? vedic.ayanamsa.toFixed(2) + '°' : '')}
        </div>
        ${_prose(`In the sidereal sky your Moon sits in <b class="text-white">${vedic.moon?.rashi?.english || '—'}</b>, in the lunar mansion <b class="text-white">${nak ? loreLink('vedic', nak.name, nak.name) : '—'}</b> — the Janma Nakshatra that colours your instinct and emotional nature.`)}
        ${pan.tithi || pan.nakshatra ? `<div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 text-sm text-gray-300 space-y-1">
            <span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-1">Pañcāṅga · the 5 limbs</span>
            ${pan.tithi ? `<div>Tithi — ${pan.tithi.name || pan.tithi}</div>` : ''}
            ${pan.vara ? `<div>Vāra — ${pan.vara}</div>` : ''}
            ${pan.yoga ? `<div>Yoga — ${pan.yoga.name || pan.yoga}</div>` : ''}
            ${pan.karana ? `<div>Karaṇa — ${pan.karana.name || pan.karana}</div>` : ''}
        </div>` : ''}
        ${_hint}`;
    return systemPageShell('🕉️', 'Vedic · Jyotish', 'rose', renderKundali(vedic), body, data);
}

function sysChinese(data) {
    const { chinese, bazi } = data;
    if (!chinese) return '';
    const body = `
        <div class="text-center p-4 bg-gradient-to-br from-red-900/40 to-amber-900/30 rounded-2xl border border-red-500/20">
            <div class="text-4xl">${CHINESE_GLYPH[chinese.animal] || '🐾'}</div>
            <div class="text-2xl font-bold text-white">${chinese.sexagenary}</div>
            <div class="text-sm text-red-200/80">${chinese.animalCn} · ${chinese.elementCn} · year ${chinese.year}</div>
        </div>
        ${_prose(`${chinese.traits}.`)}
        ${_spectrum(chinese.strength, chinese.shadow)}
        ${bazi ? `<p class="text-xs text-gray-500">Day Master: <b class="text-white">${bazi.dayMaster.label}</b> · strongest element ${loreLink('elements', bazi.dominant, bazi.dominant)}${bazi.missing && bazi.missing.length ? ` · missing ${bazi.missing.map(m => loreLink('elements', m, m)).join(', ')}` : ''}</p>` : ''}
        <p class="text-xs text-gray-500">${chinese.trine} trine · secret friend ${CHINESE_GLYPH[chinese.secretFriend] || ''} ${chinese.secretFriend} · clashes with ${CHINESE_GLYPH[chinese.clash] || ''} ${chinese.clash}</p>
        ${bazi ? renderBazi(bazi) : ''}
        ${_hint}`;
    return systemPageShell('🐉', 'Chinese · 八字', 'red', bazi ? renderBaziTile(bazi) : `<div class="text-6xl">${CHINESE_GLYPH[chinese.animal] || '🐉'}</div>`, body, data);
}

function sysMoon(data) {
    const { moonPhase } = data;
    if (!moonPhase) return '';
    const graph = `<div class="text-center"><div class="text-7xl mb-2">${moonPhase.glyph}</div><div class="text-2xl font-bold text-white">${moonPhase.name}</div><div class="text-sm text-indigo-200/80">${moonPhase.illumination}% lit · ${moonPhase.hemisphere}</div></div>`;
    const body = `
        ${_factLink('Phase', `${moonPhase.glyph} ${moonPhase.name}`, 'moon-phases', moonPhase.name, moonPhase.name)}
        <div class="p-4 bg-gray-800 rounded-2xl border border-indigo-500/20"><span class="text-gray-500 block text-[10px] uppercase tracking-widest mb-1">Archetype</span><span class="text-white font-medium">${moonPhase.archetype}</span></div>
        ${_prose(moonPhase.meaning)}
        ${_spectrum(moonPhase.gift, moonPhase.shadow)}
        ${_hint}`;
    return systemPageShell(moonPhase.glyph, 'Moon Phase', 'indigo', graph, body, data);
}

function sysGeneKeys(data) {
    const gk = data.geneKeys;
    if (!gk) return '';
    const spheres = [
        ['lifeWork', "Life's Work", 'how you are here to shine'],
        ['evolution', 'Evolution', 'the challenge that grows you'],
        ['radiance', 'Radiance', 'the wellbeing you broadcast'],
        ['purpose', 'Purpose', 'the core you quietly serve'],
    ];
    const card = ([field, label, gloss]) => {
        const s = gk[field];
        if (!s) return '';
        return `
        <button onclick="openNote('spine','${s.key}','${s.key} — ${_q(s.name)}')" class="text-left p-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-amber-400/40 hover:bg-gray-800/70 transition-all w-full group">
            <div class="flex items-baseline justify-between">
                <span class="text-gray-500 text-[10px] uppercase tracking-widest">${label}</span>
                <span class="text-amber-300/90 text-sm font-mono">${s.keyLine} <span class="text-[10px] text-gray-600 group-hover:text-gray-300">↗</span></span>
            </div>
            <div class="text-white font-semibold mt-1">Gene Key ${s.key} — ${s.name}</div>
            <div class="text-xs text-gray-500 mb-2">${gloss}</div>
            <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span class="px-2 py-0.5 rounded-full bg-rose-900/30 border border-rose-500/20 text-rose-200">${s.shadow}</span>
                <span class="text-gray-600">→</span>
                <span class="px-2 py-0.5 rounded-full bg-amber-900/30 border border-amber-500/20 text-amber-200">${s.gift}</span>
                <span class="text-gray-600">→</span>
                <span class="px-2 py-0.5 rounded-full bg-emerald-900/30 border border-emerald-500/20 text-emerald-200">${s.siddhi}</span>
            </div>
        </button>`;
    };
    const graph = `<div class="text-center">
        <div class="text-6xl mb-3">🗝️</div>
        <div class="text-[10px] uppercase tracking-widest text-amber-300/70 mb-1">Prime Gifts</div>
        <div class="text-sm text-amber-100/90">${(gk.primeGifts || []).join(' · ')}</div>
    </div>`;
    const body = `
        <p class="text-gray-400 text-sm">Your Activation Sequence — the four spheres of your genius. Each is a Gene Key read as <span class="text-rose-300">shadow</span> → <span class="text-amber-300">gift</span> → <span class="text-emerald-300">siddhi</span>, and each is a face of your spine gate.</p>
        <div class="grid gap-3">${spheres.map(card).join('')}</div>
        ${_hint}`;
    return systemPageShell('🗝️', 'Gene Keys', 'amber', graph, body, data);
}

function sysNumerology(data) {
    const num = data.numerology;
    if (!num || num.lifePath == null) return '';
    const n = num.lifePath;
    const master = [11, 22, 33].includes(n);
    const graph = `<div class="text-center">
        <div class="text-7xl font-bold text-white leading-none mb-2">${n}</div>
        <div class="text-sm text-cyan-200/80">Life Path${master ? ' · master number' : ''}</div>
    </div>`;
    const body = `
        ${_factLink('Life Path', String(n), 'numerology', 'Root ' + n, 'Root ' + n)}
        <p class="text-gray-400 text-sm">Your birth date reduced digit by digit to a single keynote${master ? ', held whole as a master number' : ''} — one frequency for a whole incarnation. Open the root to read its medicine.</p>
        ${_hint}`;
    return systemPageShell('🔢', 'Numerology', 'cyan', graph, body, data);
}

// The ordered set of system pages, with presence tests.
const SYSTEM_PAGES = [
    { key: 'hd', label: 'Human Design', glyph: '✨', has: (d) => !!d.hd, render: sysHumanDesign },
    { key: 'astro', label: 'Astrology', glyph: '🌟', has: (d) => !!d.astro, render: sysAstrology },
    { key: 'mayan', label: 'Mayan', glyph: '☀️', has: (d) => !!d.mayan, render: sysMayan },
    { key: 'iching', label: 'I Ching', glyph: '☯️', has: (d) => !!(d.iching && d.iching.number), render: sysIChing },
    { key: 'gk', label: 'Gene Keys', glyph: '🗝️', has: (d) => !!d.geneKeys, render: sysGeneKeys },
    { key: 'vedic', label: 'Vedic', glyph: '🕉️', has: (d) => !!d.vedic, render: sysVedic },
    { key: 'chinese', label: 'Chinese', glyph: '🐉', has: (d) => !!d.chinese, render: sysChinese },
    { key: 'moon', label: 'Moon', glyph: '🌙', has: (d) => !!d.moonPhase, render: sysMoon },
    { key: 'numerology', label: 'Numerology', glyph: '🔢', has: (d) => !!(d.numerology && d.numerology.lifePath != null), render: sysNumerology },
];

// Life-path root of a birth date — digit reduction, master numbers 11/22/33
// kept whole. Mirrors the numerology lens in core/language/lenses/.
function _lifePath(dateStr) {
    const digits = String(dateStr || '').replace(/\D/g, '');
    if (!digits) return null;
    let sum = [...digits].reduce((a, d) => a + Number(d), 0);
    while (sum > 9 && ![11, 22, 33].includes(sum)) sum = [...String(sum)].reduce((a, d) => a + Number(d), 0);
    return sum;
}

// Fold the coordinate's Gene Keys and life-path number into the page data, so
// every caller (Natal Portal, Systems nav) lights the same tabs from one source.
function augmentSystemsData(data, coordinate) {
    const geneKeys = data.geneKeys || coordinate?.geneKeys || null;
    const n = data.numerology?.lifePath ?? _lifePath(coordinate?.moment?.date || data.date);
    return { ...data, geneKeys, numerology: n != null ? { lifePath: n } : (data.numerology || null) };
}

// Stash the current reading so tab switches don't refetch.
let _systemsData = null, _systemsCoord = null, _systemsPrefix = 'sys';

// Build the whole paged view: a tab bar + the Origin Circle overview + one page
// per present system. `transitId` lets the overview host a transit panel.
function renderSystemsPaged(data, coordinate, { prefix = 'sys', transitId = 'transitPanel' } = {}) {
    data = augmentSystemsData(data, coordinate);
    _systemsData = data; _systemsCoord = coordinate; _systemsPrefix = prefix;
    const pages = SYSTEM_PAGES.filter(p => p.has(data));
    const tab = (key, glyph, label, active) =>
        `<button id="${prefix}-tab-${key}" onclick="systemTab('${prefix}','${key}')" class="px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${active ? 'nav-active' : 'nav-inactive'}">${glyph} ${label}</button>`;
    const tabs = `<div class="flex flex-wrap gap-2 mb-6">
        ${tab('origin', '✺', 'Origin Circle', true)}
        ${pages.map(p => tab(p.key, p.glyph, p.label, false)).join('')}
    </div>`;

    // The overview page — synthesis, the full Origin Circle, findings, spine, transit.
    const synthesisParas = String(data.synthesis || '').split('\n\n')
        .map(p => `<p class="text-lg font-medium text-white leading-relaxed">${p}</p>`).join('');
    const overview = `
        <div id="${prefix}-page-origin" class="space-y-8 fade-in">
            <div class="bg-gradient-to-br from-indigo-900 via-purple-900 to-orange-900 p-8 rounded-3xl border border-white/20 shadow-2xl text-center space-y-4">
                <h3 class="text-sm uppercase tracking-[0.3em] text-indigo-300 mb-1">Your Origin Story</h3>
                <p class="text-xs italic text-indigo-200/60 mb-4">— as the elders would read the sky of your arrival —</p>
                ${synthesisParas}
            </div>
            ${renderOriginCircle(data)}
            ${typeof renderInterpretation === 'function' ? renderInterpretation(data.interpretation) : ''}
            ${typeof renderFindings === 'function' ? renderFindings(data.findings) : ''}
            ${coordinate && typeof renderSpine === 'function' ? renderSpine(coordinate) : ''}
            <div id="${transitId}" class="bg-gray-900 p-8 rounded-3xl border border-cyan-500/30 shadow-xl">
                <div class="text-gray-600 text-sm">Reading today's sky against this design…</div>
            </div>
        </div>`;
    const systemPages = pages.map(p =>
        `<div id="${prefix}-page-${p.key}" class="hidden">${p.render(data)}</div>`).join('');

    return `<div>${tabs}<div id="${prefix}-pages">${overview}${systemPages}</div></div>`;
}

// ── Systems nav — mount the same paged view on the saved Self ────────────────
let _systemsLoaded = false;
async function loadSystems() {
    const host = document.getElementById('systemsContainer');
    if (!host) return;
    host.innerHTML = '<div class="text-center py-12 text-gray-600">Reading your traditions…</div>';
    try {
        const selfRes = await fetch('/api/self');
        const selfData = await selfRes.json();
        const self = selfData.ok ? selfData.self : null;
        if (!self || !self.date) {
            host.innerHTML = `<div class="text-center py-16">
                <div class="text-6xl mb-4">✺</div>
                <h3 class="text-xl text-gray-300 mb-2">No Self woven yet</h3>
                <p class="text-gray-500 text-sm mb-5">Set your own ORIGIN PROFILE as Self, and your seven traditions appear here.</p>
                <button onclick="switchView('portal')" class="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-sm font-semibold">Go to the Natal Portal →</button>
            </div>`;
            return;
        }
        const res = await fetch('/api/calculate', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: self.date, time: self.time || '12:00', city: self.anchorCity || self.birthplace || '', timezone: self.anchorTz ?? 0, evidence: true, narrate: true, interpret: true }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error || 'calculation failed');
        const coordRes = await fetch('/api/coordinate', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: self.date, time: self.time || '12:00', city: self.anchorCity || self.birthplace || '', timezone: self.anchorTz ?? 0 }),
        }).then(r => r.json()).catch(() => ({ ok: false }));
        host.innerHTML = `<p class="text-xs text-gray-600 mb-4">${self.name} · born ${self.date}${self.time ? ' at ' + self.time : ''}${self.birthplace ? ' · ' + self.birthplace : ''}</p>`
            + renderSystemsPaged(data, coordRes.ok ? coordRes.coordinate : null, { prefix: 'sysnav', transitId: 'systemsTransit' });
        loadTransits({ date: self.date, time: self.time, city: self.anchorCity || self.birthplace, timezone: self.anchorTz }, 'systemsTransit');
        _systemsLoaded = true;
    } catch (e) {
        host.innerHTML = `<div class="text-center py-12 text-red-400">Could not read your traditions: ${e.message}</div>`;
    }
}

// Switch the active system page. `prefix` scopes the lookup so multiple paged
// views (Natal Portal + Systems nav) can coexist without colliding.
function systemTab(prefix, key) {
    const all = ['origin', ...SYSTEM_PAGES.map(p => p.key)];
    all.forEach(k => {
        const page = document.getElementById(`${prefix}-page-${k}`);
        const btn = document.getElementById(`${prefix}-tab-${k}`);
        if (page) page.classList.toggle('hidden', k !== key);
        if (btn) { btn.classList.toggle('nav-active', k === key); btn.classList.toggle('nav-inactive', k !== key); }
    });
    const pages = document.getElementById(`${prefix}-pages`);
    if (pages) window.scrollTo({ top: pages.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
}
