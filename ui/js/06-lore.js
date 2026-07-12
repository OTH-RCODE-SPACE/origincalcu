// ══════════════════════════════════════════════════
// LORE CODEX
// ══════════════════════════════════════════════════
let loreData = null;
let loreGlyphSources = null;
let loreNotes = null;
let currentLoreTab = 'spine';

// Tabs that list a vault room directly and open each note's full enriched
// reading. Keyed by UI tab id; `room` is the /api/note + /api/room sandbox key.
const GENERIC_ROOMS = {
    numerology: { room: 'numerology', icon: '🔯', title: 'The Numerology Roots', label: 'roots', blurb: 'The root numbers 1–9 and the master numbers 11, 22, 33 — the archetypal lesson each carries. Tap one for its full reading.', heading: 'text-indigo-400', accent: 'text-indigo-400', hover: 'border-indigo-500/50' },
    kabbalah: { room: 'kabbalah', icon: '🌳', title: 'The Tree of Life', label: 'sephirot', blurb: 'The ten sephirot — the vessels the lightning-flash of creation passes through. Tap one for its full reading.', heading: 'text-lime-400', accent: 'text-lime-400', hover: 'border-lime-500/50' },
    elements: { room: 'elements', icon: '🔥', title: 'The Four Elements', label: 'elements', blurb: 'Fire, Earth, Air, Water — the temperaments beneath every system. Tap one for its full reading.', heading: 'text-orange-400', accent: 'text-orange-400', hover: 'border-orange-500/50' },
    medicineWheel: { room: 'medicine-wheel', icon: '🧭', title: 'The Medicine Wheel', label: 'wheel', blurb: 'The four directions and the vertical axis of sky, earth, and human heart. Tap one for its full reading.', heading: 'text-emerald-400', accent: 'text-emerald-400', hover: 'border-emerald-500/50' },
    hdCenters: { room: 'hd-centers', icon: '🔻', title: 'The Nine Centers', label: 'centers', blurb: 'The nine energy centers of the Human Design bodygraph — defined or open, each a different consistency of self. Tap one for its full reading.', heading: 'text-purple-400', accent: 'text-purple-400', hover: 'border-purple-500/50' },
    hdAuthorities: { room: 'hd-authorities', icon: '🧭', title: 'The Inner Authorities', label: 'authorities', blurb: 'The body’s own decision-making mechanism — where the truth of a choice actually registers. Tap one for its full reading.', heading: 'text-purple-400', accent: 'text-purple-400', hover: 'border-purple-500/50' },
    hdProfiles: { room: 'hd-profiles', icon: '🎭', title: 'The Twelve Profiles', label: 'profiles', blurb: 'The costume the personality wears — two of the six lines woven into one life-role. Tap one for its full reading.', heading: 'text-purple-400', accent: 'text-purple-400', hover: 'border-purple-500/50' },
};

function switchLoreTab(tab) {
    const tabs = ['systems', 'spine', 'channels', 'nawals', 'trecenas', 'tones', 'numerology', 'hdTypes', 'hdCenters', 'hdAuthorities', 'hdProfiles', 'zodiac', 'planets', 'houses', 'aspects', 'vedic', 'kabbalah', 'elements', 'medicineWheel', 'chinese'];
    tabs.forEach(t => {
        const el = document.getElementById(`lore-tab-${t}`);
        if (el) {
            el.classList.toggle('nav-active', t === tab);
            el.classList.toggle('nav-inactive', t !== tab);
        }
    });
}

const esc = (s) => String(s).replace(/'/g, "\\'");

async function loadLoreTab(tab) {
    switchLoreTab(tab);
    currentLoreTab = tab;
    const container = document.getElementById('loreContainer');

    // The seven traditions — a general reference page (no calculation needed).
    if (tab === 'systems') {
        container.innerHTML = renderSystemsReference();
        return;
    }

    // The spine reads the vault directly (with both voices + commentary flags).
    if (tab === 'spine') {
        container.innerHTML = '<div class="text-center py-12 text-gray-600">Reading the spine…</div>';
        try {
            const res = await fetch('/api/spine');
            const data = await res.json();
            if (!data.ok) throw new Error(data.error);
            container.innerHTML = `<section>
                <h3 class="text-2xl font-bold text-violet-400 mb-2">🧵 The 64-Codon Spine</h3>
                <p class="text-gray-500 text-sm mb-6">One number, three tongues: gate = hexagram = Gene Key. Tap any gate for its full reading; the 📜 link opens woven cited sources.</p>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                ${data.spine.map(e => `
                    <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-violet-500/50 cursor-pointer transition-all" onclick="openNote('spine', '${e.number} ${esc(e.hexagram)}', '${e.number} — ${esc(e.gate)}')">
                        <div class="flex justify-between items-baseline mb-1">
                            <span class="text-lg font-bold text-white">${e.number} <span class="text-violet-300">${e.gate}</span></span>
                            <span class="text-xs text-gray-500">${e.center}</span>
                        </div>
                        <div class="text-sm text-gray-400">☯ ${e.hexagram}</div>
                        <div class="text-xs text-gray-500 mt-2">${e.codex.shadow} → <span class="text-emerald-400">${e.codex.gift}</span> → ${e.codex.siddhi}</div>
                        ${e.rudd ? `<div class="text-xs text-gray-600 mt-0.5">Rudd: ${e.rudd.shadow} → ${e.rudd.gift} → ${e.rudd.siddhi}</div>` : ''}
                        <div class="text-xs mt-2 flex gap-3">
                            <span class="text-violet-400">open reading →</span>
                            ${e.hasCommentary ? `<span class="text-violet-400/70 hover:text-violet-300" onclick="event.stopPropagation(); openCommentary('${e.number} ${esc(e.hexagram)}')">📜 sources</span>` : ''}
                        </div>
                    </div>`).join('')}
                </div></section>`;
        } catch (e) {
            container.innerHTML = `<div class="text-center py-12 text-red-400">Error: ${e.message}</div>`;
        }
        return;
    }

    // The 36 channels read from the engine; each card opens its full vault note.
    if (tab === 'channels') {
        container.innerHTML = '<div class="text-center py-12 text-gray-600">Wiring the channels…</div>';
        try {
            const res = await fetch('/api/channels');
            const data = await res.json();
            if (!data.ok) throw new Error(data.error);
            container.innerHTML = `<section>
                <h3 class="text-2xl font-bold text-cyan-400 mb-2">⚡ The 36 Channels</h3>
                <p class="text-gray-500 text-sm mb-6">Each channel joins two gates across two centers into a defined circuit. Tap one for its full reading — circuit, gift, shadow, and lived experience.</p>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                ${data.channels.map(c => `
                    <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-cyan-500/50 cursor-pointer transition-all" onclick="openNote('channels', '${esc(c.note)}', 'Channel ${c.gates.join('-')} — ${esc(c.name)}')">
                        <div class="flex justify-between items-baseline mb-1">
                            <span class="text-lg font-bold text-white">${c.gates.join('–')} <span class="text-cyan-300">${c.name}</span></span>
                        </div>
                        <div class="text-sm text-gray-400 italic">${c.theme}</div>
                        <div class="text-xs text-gray-500 mt-2">${c.centers.join(' ↔ ')}</div>
                        <div class="text-xs text-cyan-400 mt-2">open reading →</div>
                    </div>`).join('')}
                </div></section>`;
        } catch (e) {
            container.innerHTML = `<div class="text-center py-12 text-red-400">Error: ${e.message}</div>`;
        }
        return;
    }

    // Generic rooms: each card opens its full enriched vault note via /api/room
    // + openNote. These rooms have no bespoke /api/lore data — the note itself
    // is the source of truth, so we list straight from the vault.
    if (GENERIC_ROOMS[tab]) {
        const cfg = GENERIC_ROOMS[tab];
        container.innerHTML = `<div class="text-center py-12 text-gray-600">Reading the ${cfg.label}…</div>`;
        try {
            const res = await fetch(`/api/room?room=${encodeURIComponent(cfg.room)}`);
            const data = await res.json();
            if (!data.ok) throw new Error(data.error);
            container.innerHTML = `<section>
                <h3 class="text-2xl font-bold ${cfg.heading} mb-2">${cfg.icon} ${cfg.title}</h3>
                <p class="text-gray-500 text-sm mb-6">${cfg.blurb}</p>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                ${data.notes.map(n => `
                    <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 hover:${cfg.hover} cursor-pointer transition-all" onclick="openNote('${cfg.room}', '${esc(n.name)}', '${esc(n.title)}')">
                        <div class="flex justify-between items-baseline mb-1 gap-2">
                            <span class="text-lg font-bold text-white">${esc(n.title)}</span>
                            ${n.essence ? `<span class="text-xs ${cfg.accent} uppercase tracking-widest shrink-0">${esc(n.essence)}</span>` : ''}
                        </div>
                        ${n.epigraph ? `<p class="text-sm text-gray-400 leading-relaxed italic">${esc(n.epigraph)}</p>` : ''}
                        ${(n.shadow || n.gift) ? `<div class="flex flex-wrap gap-1.5 mt-3">
                            ${n.gift ? `<span class="px-2 py-0.5 rounded-full bg-emerald-900/40 text-emerald-300 text-xs border border-emerald-500/30">gift: ${esc(n.gift)}</span>` : ''}
                            ${n.shadow ? `<span class="px-2 py-0.5 rounded-full bg-rose-900/40 text-rose-300 text-xs border border-rose-500/30">shadow: ${esc(n.shadow)}</span>` : ''}
                        </div>` : ''}
                        <div class="text-xs ${cfg.accent} mt-2">open reading →</div>
                    </div>`).join('')}
                </div></section>`;
        } catch (e) {
            container.innerHTML = `<div class="text-center py-12 text-red-400">Error: ${e.message}</div>`;
        }
        return;
    }

    if (!loreData) {
        container.innerHTML = '<div class="text-center py-12 text-gray-600">Loading lore...</div>';
        try {
            const res = await fetch('/api/lore');
            const data = await res.json();
            if (data.ok) { loreData = data.lore; loreGlyphSources = data.glyphSources || null; loreNotes = data.notes || null; }
            else throw new Error(data.error);
        } catch (e) {
            container.innerHTML = `<div class="text-center py-12 text-red-400">Error: ${e.message}</div>`;
            return;
        }
    }

    let html = '';
    switch (tab) {
        case 'nawals':
            html = `<section><h3 class="text-2xl font-bold text-orange-400 mb-2">☀️ The Nawal Archive</h3><p class="text-gray-500 text-sm mb-6">The 20 day-signs — each with its Maya hieroglyph reading. Click a nawal for its woven commentary.</p><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">`;
            html += Object.entries(loreData.nawals).map(([k, v]) => `
                <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-orange-500/50 cursor-pointer transition-all group" onclick="openNote('nawals', '${esc(k)}', '${esc(k)}')">
                    <div class="flex items-center gap-3 mb-2">
                        ${v.img ? `<img src="${v.img}" alt="${k} glyph" loading="lazy" class="w-12 h-12 object-contain shrink-0 rounded-lg bg-amber-50/90 p-1" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'text-3xl',textContent:'${v.glyph || '✦'}'}))">` : `<span class="text-3xl">${v.glyph || '✦'}</span>`}
                        <div class="flex-1 min-w-0">
                            <div class="flex justify-between items-baseline">
                                <span class="text-lg font-bold text-white">${k}</span>
                                <span class="text-xs text-orange-300 uppercase tracking-widest">${v.medicine}</span>
                            </div>
                            ${v.yucatec ? `<div class="text-xs text-gray-500">${v.glyph || ''} ${v.yucatec}</div>` : ''}
                        </div>
                    </div>
                    <p class="text-gray-400 text-sm leading-relaxed">${v.meaning}</p>
                    ${v.glyphReading ? `<div class="mt-3 pt-3 border-t border-gray-700/60"><div class="text-[10px] uppercase tracking-widest text-amber-400/70 mb-1">𓂀 Glyph reading</div><p class="text-xs text-gray-400 leading-relaxed italic">${v.glyphReading}</p></div>` : ''}
                    <div class="text-xs mt-2 flex gap-3">
                        <span class="text-orange-400">open reading →</span>
                        <span class="text-orange-400/70 hover:text-orange-300" onclick="event.stopPropagation(); openCommentary('${esc(k)}')">📜 sources</span>
                    </div>
                </div>
            `).join('');
            html += `</div>`;
            if (loreGlyphSources && loreGlyphSources.length) {
                html += `<div class="mt-6 pt-4 border-t border-gray-800"><div class="text-[10px] uppercase tracking-widest text-gray-500 mb-2">Glyph-reading sources</div><div class="flex flex-wrap gap-x-4 gap-y-1 text-xs">${loreGlyphSources.map(s => `<span class="text-gray-500">${s.url ? `<a href="${s.url}" target="_blank" class="text-amber-400/70 hover:text-amber-300 underline decoration-dotted">${s.title}</a>` : `<span class="text-gray-400">${s.title}</span>`} — ${s.author}</span>`).join('')}</div></div>`;
            }
            html += `</section>`;
            break;

        case 'trecenas':
            html = `<section><h3 class="text-2xl font-bold text-indigo-400 mb-2">🌀 The Twenty Trecenas</h3><p class="text-gray-500 text-sm mb-6">The 13-day waves of the Chol Q'ij, each led by the day-sign that opens it. The energy is planted on day 1, crests near day 7–9, and completes by day 13.</p><div class="grid grid-cols-1 md:grid-cols-2 gap-4">`;
            html += Object.entries(loreData.trecenas || {}).map(([k, v]) => `
                <div class="p-5 bg-gray-800 rounded-2xl border border-gray-700 hover:border-indigo-500/40 cursor-pointer transition-all" onclick="openNote('trecenas', 'Trecena of ${esc(k)}', 'Trecena of ${esc(k)}')">
                    <div class="flex justify-between items-baseline mb-1">
                        <span class="text-lg font-bold text-white">${NAWAL_GLYPH[k] || '✦'} ${k} <span class="text-gray-500 text-sm">${v.english}</span></span>
                        <span class="text-xs text-indigo-300 uppercase tracking-widest">${v.theme}</span>
                    </div>
                    <p class="text-gray-300 text-sm leading-relaxed mt-2">${v.reading}</p>
                    <div class="flex flex-wrap gap-1.5 mt-3">
                        <span class="px-2 py-0.5 rounded-full bg-emerald-900/40 text-emerald-300 text-xs border border-emerald-500/30">gift: ${v.gift}</span>
                        <span class="px-2 py-0.5 rounded-full bg-rose-900/40 text-rose-300 text-xs border border-rose-500/30">shadow: ${v.shadow}</span>
                    </div>
                    <div class="text-xs mt-2 flex gap-3">
                        <span class="text-indigo-400">open reading →</span>
                        <span class="text-indigo-400/70 hover:text-indigo-300" onclick="event.stopPropagation(); openCommentary('Trecena of ${esc(k)}')">📜 sources</span>
                    </div>
                </div>
            `).join('');
            html += `</div></section>`;
            break;

        // The 13 day-numbers of the Tzolk'in — the Mayan galactic tones (tonales).
        // NUMBER_LORE is the engine's canonical tone set (tata-riri reads it as
        // `toneMeaning`); each card opens the full enriched Tone note.
        case 'tones':
            html = `<section><h3 class="text-2xl font-bold text-amber-400 mb-2">🔢 The Thirteen Tones</h3><p class="text-gray-500 text-sm mb-6">The galactic tones — the day-numbers of the Tzolk'in (Mayan <em>tonales</em>) that pulse through the twenty nawals. The energy seeds at Tone 1 and completes at Tone 13. Tap one for its full reading.</p><div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">`;
            html += Object.entries(loreData.numbers).map(([n, v]) => `
                <div class="p-3 bg-gray-800 rounded-xl border border-gray-700 text-center hover:border-amber-500/50 cursor-pointer transition-all" onclick="openNote('tones', 'Tone ${esc(n)}', 'Tone ${esc(n)}')">
                    <div class="text-2xl font-bold text-white mb-1">${n}</div>
                    <p class="text-gray-400 text-xs leading-tight">${v.meaning}</p>
                    <div class="text-[11px] text-amber-400 mt-2">open reading →</div>
                </div>
            `).join('');
            html += `</div></section>`;
            break;

        case 'hdTypes':
            html = `<section><h3 class="text-2xl font-bold text-purple-400 mb-6">✨ The Design Archetypes</h3><div class="grid grid-cols-1 md:grid-cols-2 gap-4">`;
            html += Object.entries(loreData.hdTypes).map(([t, v]) => `
                <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-purple-500/50 transition-all cursor-pointer" onclick="openNote('hd-types', '${esc(t)}', '${esc(t)}')">
                    <div class="text-xl font-bold text-white mb-2">${t}</div>
                    <p class="text-gray-400 text-sm leading-relaxed">${v}</p>
                    <div class="text-xs mt-2 flex gap-3">
                        <span class="text-purple-400">open reading →</span>
                        <span class="text-purple-400/70 hover:text-purple-300" onclick="event.stopPropagation(); openCommentary('${esc(t)}')">📜 sources</span>
                    </div>
                </div>
            `).join('');
            html += `</div></section>`;
            break;

        case 'zodiac':
            html = `<section><h3 class="text-2xl font-bold text-yellow-400 mb-2">🌟 The Zodiac</h3><p class="text-gray-500 text-sm mb-6">The twelve signs — element, modality, ruling planet, and the gift within each. Click one for its woven commentary.</p><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">`;
            html += Object.entries(loreData.zodiac || {}).map(([k, v]) => `
                <div class="p-5 bg-gray-800 rounded-2xl border border-gray-700 hover:border-yellow-500/50 cursor-pointer transition-all" onclick="openNote('zodiac', '${esc(k)}', '${esc(k)}')">
                    <div class="flex justify-between items-baseline mb-1">
                        <span class="text-2xl font-bold text-white">${v.symbol || ''} ${k}</span>
                        <span class="text-xs text-yellow-300 uppercase tracking-widest">${v.element} · ${v.modality}</span>
                    </div>
                    <div class="text-xs text-gray-500 mb-2">${v.dates || ''} · ruled by ${v.rulerGlyph || ''} ${v.ruler} · ${v.polarity || ''}</div>
                    ${v.essence ? `<p class="text-sm text-yellow-200/80 italic mb-1">${v.essence}</p>` : ''}
                    <p class="text-gray-400 text-sm leading-relaxed">${v.meaning || v.traits}</p>
                    <div class="flex flex-wrap gap-1.5 mt-3">
                        ${v.gift ? `<span class="px-2 py-0.5 rounded-full bg-emerald-900/40 text-emerald-300 text-xs border border-emerald-500/30">gift: ${v.gift}</span>` : ''}
                        ${v.shadow ? `<span class="px-2 py-0.5 rounded-full bg-rose-900/40 text-rose-300 text-xs border border-rose-500/30">shadow: ${v.shadow}</span>` : ''}
                    </div>
                    <div class="text-xs mt-2 flex gap-3">
                        <span class="text-yellow-400">open reading →</span>
                        <span class="text-yellow-400/70 hover:text-yellow-300" onclick="event.stopPropagation(); openCommentary('${esc(k)}')">📜 sources</span>
                    </div>
                </div>
            `).join('');
            html += `</div></section>`;
            break;

        case 'planets':
            html = `<section><h3 class="text-2xl font-bold text-sky-400 mb-2">🪐 The Planets</h3><p class="text-gray-500 text-sm mb-6">The ten archetypal forces — each a function of the psyche, the signs it rules, and the gift &amp; shadow it works through you.</p><div class="grid grid-cols-1 md:grid-cols-2 gap-4">`;
            html += Object.entries(loreData.planets || {}).map(([k, v]) => `
                <div class="p-5 bg-gray-800 rounded-2xl border border-gray-700 hover:border-sky-500/40 cursor-pointer transition-all" onclick="openNote('planets', 'Planet ${esc(k)}', '${esc(k)}')">
                    <div class="flex items-center gap-3 mb-1">
                        <span class="text-4xl text-sky-200 w-10 text-center">${v.glyph}</span>
                        <div class="flex-1">
                            <div class="flex justify-between items-baseline">
                                <span class="text-xl font-bold text-white">${k}</span>
                                <span class="text-xs text-sky-300 uppercase tracking-widest">${v.archetype}</span>
                            </div>
                            <div class="text-xs text-gray-500">${v.title} · ${v.cycle}</div>
                        </div>
                    </div>
                    <p class="text-gray-300 text-sm leading-relaxed mt-2">${v.meaning}</p>
                    <p class="text-xs text-gray-500 mt-2">Rules <span class="text-sky-200">${(v.rules || []).join(', ')}</span> · exalted in ${v.exaltation}</p>
                    <div class="flex flex-wrap gap-1.5 mt-2">
                        <span class="px-2 py-0.5 rounded-full bg-emerald-900/40 text-emerald-300 text-xs border border-emerald-500/30">gift: ${v.gift}</span>
                        <span class="px-2 py-0.5 rounded-full bg-rose-900/40 text-rose-300 text-xs border border-rose-500/30">shadow: ${v.shadow}</span>
                    </div>
                    <p class="text-[11px] text-gray-600 italic mt-2">${v.myth}</p>
                    <div class="text-xs mt-2 flex gap-3">
                        <span class="text-sky-400">open reading →</span>
                        <span class="text-sky-400/70 hover:text-sky-300" onclick="event.stopPropagation(); openCommentary('Planet ${esc(k)}')">📜 sources</span>
                    </div>
                </div>
            `).join('');
            html += `</div></section>`;
            break;

        case 'houses':
            html = `<section><h3 class="text-2xl font-bold text-teal-400 mb-2">🏛️ The Twelve Houses</h3><p class="text-gray-500 text-sm mb-2">The life-arenas — the stage on which the planets play. ${loreNotes && loreNotes.houses ? `<span class="text-gray-600">${loreNotes.houses}</span>` : ''}</p><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">`;
            html += Object.entries(loreData.houses || {}).map(([k, v]) => `
                <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-teal-500/40 transition-all">
                    <div class="flex justify-between items-baseline mb-1">
                        <span class="text-lg font-bold text-white">${k}. ${v.name}</span>
                        <span class="text-xs text-teal-300">${v.sign}</span>
                    </div>
                    <div class="text-[10px] uppercase tracking-widest text-teal-400/70 mb-2">${v.angularity} · ruled by ${v.ruler}</div>
                    <p class="text-gray-300 text-sm leading-relaxed">${v.meaning}</p>
                    <p class="text-xs text-gray-500 mt-2">${v.domain}</p>
                </div>
            `).join('');
            html += `</div></section>`;
            break;

        case 'aspects':
            html = `<section><h3 class="text-2xl font-bold text-fuchsia-400 mb-2">📐 The Aspects</h3><p class="text-gray-500 text-sm mb-2">The geometry between planets — how two archetypes speak. ${loreNotes && loreNotes.aspects ? `<span class="text-gray-600">${loreNotes.aspects}</span>` : ''}</p><div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">`;
            const aspectTone = { harmonious: 'text-emerald-300 border-emerald-500/30', challenging: 'text-rose-300 border-rose-500/30', neutral: 'text-amber-300 border-amber-500/30', minor: 'text-gray-400 border-gray-600' };
            html += Object.entries(loreData.aspects || {}).map(([k, v]) => `
                <div class="p-5 bg-gray-800 rounded-2xl border border-gray-700 hover:border-fuchsia-500/40 transition-all">
                    <div class="flex items-center gap-3 mb-1">
                        <span class="text-3xl text-fuchsia-200 w-9 text-center">${v.symbol}</span>
                        <div class="flex-1">
                            <div class="flex justify-between items-baseline">
                                <span class="text-lg font-bold text-white">${v.name} <span class="text-gray-500 text-sm font-normal">${v.angle}°</span></span>
                                <span class="text-xs px-2 py-0.5 rounded-full border ${aspectTone[v.tone] || 'text-gray-400 border-gray-600'}">${v.nature}</span>
                            </div>
                            <div class="text-[10px] text-gray-500">orb ±${v.orb}°</div>
                        </div>
                    </div>
                    <p class="text-gray-300 text-sm leading-relaxed mt-2">${v.meaning}</p>
                </div>
            `).join('');
            html += `</div></section>`;
            break;

        case 'vedic':
            html = `<section><h3 class="text-2xl font-bold text-rose-400 mb-2">🕉️ The Nakshatras</h3><p class="text-gray-500 text-sm mb-6">The 27 lunar mansions of Jyotish — click one for its woven commentary.</p><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">`;
            html += Object.entries(loreData.nakshatras || {}).map(([k, v]) => `
                <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-rose-500/50 cursor-pointer transition-all" onclick="openNote('vedic', '${esc(k)}', '${esc(k)}')">
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-xl font-bold text-white">${k}</span>
                        <span class="text-xs text-rose-300 uppercase tracking-widest">${v.lord}</span>
                    </div>
                    <p class="text-gray-400 text-sm leading-relaxed">${v.meaning}</p>
                    <div class="text-xs text-gray-500 mt-1">${v.deity} · ${v.symbol} · ${v.shadow} → <span class="text-emerald-400">${v.gift}</span></div>
                    <div class="text-xs mt-2 flex gap-3">
                        <span class="text-rose-400">open reading →</span>
                        <span class="text-rose-400/70 hover:text-rose-300" onclick="event.stopPropagation(); openCommentary('${esc(k)}')">📜 sources</span>
                    </div>
                </div>
            `).join('');
            html += `</div></section>`;
            break;

        case 'chinese':
            html = `<section><h3 class="text-2xl font-bold text-red-400 mb-2">🐉 The Chinese Zodiac</h3><p class="text-gray-500 text-sm mb-6">The twelve animals of the Earthly Branches, each with its fixed element and polarity.</p><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">`;
            html += Object.entries(loreData.chinese || {}).map(([k, v]) => `
                <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700 hover:border-red-500/50 transition-all">
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-xl font-bold text-white">${CHINESE_GLYPH[k] || '🐾'} ${k} <span class="text-gray-500 text-base">${v.cn}</span></span>
                        <span class="text-xs text-red-300 uppercase tracking-widest">${v.element} · ${v.polarity}</span>
                    </div>
                    <p class="text-gray-400 text-sm leading-relaxed">${v.traits}</p>
                    <div class="text-xs text-gray-500 mt-2">${v.strength} · shadow: ${v.shadow}</div>
                    <div class="text-xs text-gray-600 mt-1">secret friend ${v.secretFriend} · clashes with ${v.clash}</div>
                </div>
            `).join('');
            html += `</div></section>`;
            break;
    }
    container.innerHTML = html;
}

async function openCommentary(about) {
    const overlay = document.getElementById('commentaryOverlay');
    const content = document.getElementById('commentaryContent');
    // The overlay markup lives inside the lore view; lift it to <body> so it
    // shows over any view (e.g. a nakshatra opened from the dashboard).
    if (overlay.parentElement !== document.body) document.body.appendChild(overlay);
    overlay.classList.remove('hidden');
    content.innerHTML = '<div class="text-gray-600 text-center py-12">Gathering the sources…</div>';
    try {
        const res = await fetch('/api/commentary?about=' + encodeURIComponent(about));
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        content.innerHTML = renderMarkdown(data.markdown);
    } catch (e) {
        content.innerHTML = `<div class="text-gray-400 text-center py-12">${e.message}</div>`;
    }
}

// Open a full vault note (a gate or channel) in the same overlay, rendered
// from its markdown. `title` is a friendly heading shown while it loads.
async function openNote(room, name, title) {
    const overlay = document.getElementById('commentaryOverlay');
    const content = document.getElementById('commentaryContent');
    if (overlay.parentElement !== document.body) document.body.appendChild(overlay);
    overlay.classList.remove('hidden');
    content.innerHTML = `<div class="text-gray-600 text-center py-12">Reading ${title || name}…</div>`;
    try {
        const res = await fetch(`/api/note?room=${encodeURIComponent(room)}&name=${encodeURIComponent(name)}`);
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        content.innerHTML = renderMarkdown(data.markdown);
    } catch (e) {
        content.innerHTML = `<div class="text-gray-400 text-center py-12">${e.message}</div>`;
    }
}

function closeCommentary() {
    document.getElementById('commentaryOverlay').classList.add('hidden');
}

// ══════════════════════════════════════════════════
// LORE FORGE — see coverage, expand sources, weave
// ══════════════════════════════════════════════════
let currentForgeTab = 'coverage';
let forgePollTimer = null;

function switchForgeTab(tab) {
    currentForgeTab = tab;
    ['coverage', 'bookshelf', 'sources'].forEach(t => {
        const el = document.getElementById(`forge-tab-${t}`);
        if (el) { el.classList.toggle('nav-active', t === tab); el.classList.toggle('nav-inactive', t !== tab); }
    });
    renderForgeTab();
}

function renderForgeTab() {
    if (currentForgeTab === 'bookshelf') renderBookshelf();
    else if (currentForgeTab === 'sources') renderSources();
    else renderCoverage();
}

async function loadForge() {
    switchForgeTab(currentForgeTab || 'coverage');
    loadLoreHealth();
    // If a weave is already running (e.g. navigated away and back), resume polling.
    try {
        const res = await fetch('/api/lore/enrich/status');
        const data = await res.json();
        if (data.ok && data.status && data.status.running) pollWeave(data.status.id);
    } catch (e) {}
}

const ROOM_LABEL = { spine: '🧵 Spine (I Ching · Gene Keys)', nawals: '☀️ Nawals (Mayan)', trecenas: '🌀 Trecenas (Mayan)', zodiac: '🌟 Zodiac (Astrology)', planets: '🪐 Planets (Astrology)', vedic: '🕉️ Nakshatras (Vedic)', 'human-design': '✨ Human Design', humanDesign: '✨ Human Design' };

async function renderCoverage() {
    const host = document.getElementById('forgeContainer');
    host.innerHTML = '<div class="text-gray-600 py-8">Reading coverage…</div>';
    try {
        const res = await fetch('/api/lore/coverage');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const c = data.corpus;
        const rooms = Object.entries(data.coverage).map(([room, v]) => {
            const pct = v.total ? Math.round((v.covered / v.total) * 100) : 0;
            const thin = pct < 100;
            return `<div class="glow-card">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-medium text-white">${ROOM_LABEL[room] || room}</span>
                    <span class="text-xs ${thin ? 'text-amber-300' : 'text-emerald-300'}">${v.covered}/${v.total}</span>
                </div>
                <div class="h-2 rounded-full bg-gray-800 overflow-hidden">
                    <div class="h-full ${thin ? 'bg-amber-500' : 'bg-emerald-500'}" style="width:${pct}%"></div>
                </div>
                <p class="text-xs text-gray-500 mt-2">${thin ? `${v.total - v.covered} archetype${v.total - v.covered === 1 ? '' : 's'} unwoven — weave to fill` : 'fully woven'}</p>
            </div>`;
        }).join('');
        host.innerHTML = `
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div class="glow-card text-center"><div class="stat-value text-amber-400">${c.chunks}</div><div class="text-xs text-gray-500 mt-1">corpus chunks</div></div>
                <div class="glow-card text-center"><div class="stat-value text-purple-400">${c.sources}</div><div class="text-xs text-gray-500 mt-1">sources</div></div>
                <div class="glow-card text-center"><div class="stat-value text-indigo-400">${c.books}</div><div class="text-xs text-gray-500 mt-1">books</div></div>
                <div class="glow-card text-center"><div class="stat-value text-emerald-400">${c.web}</div><div class="text-xs text-gray-500 mt-1">web sources</div></div>
            </div>
            <h3 class="text-sm uppercase tracking-widest text-gray-500 mt-8 mb-3">Commentary coverage by system</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${rooms}</div>

            <h3 class="text-sm uppercase tracking-widest text-gray-500 mt-8 mb-3">Expand the sources</h3>
            <div class="glow-card">
                <p class="text-xs text-gray-500 mb-3">Add a Wikipedia source to the harvest set, then <strong class="text-amber-300">Weave the lore</strong> to gather and weave it. (Books: drop files into <code class="text-gray-600">ORIGIN-LORE/_sources/books/</code>.)</p>
                <div class="flex flex-wrap items-center gap-2">
                    <input id="forgeTopicInput" placeholder="e.g. Decan, Yoni (Hindu astrology)…" class="flex-1 min-w-[12rem] p-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:ring-2 focus:ring-amber-500" onkeydown="if(event.key==='Enter')addLoreSource(this)">
                    <select id="forgeTopicType" class="p-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm outline-none">
                        <option value="topic">summary (short)</option>
                        <option value="page">full page</option>
                    </select>
                    <button onclick="addLoreSource()" class="px-4 py-2.5 bg-gray-700 text-gray-100 rounded-lg text-sm hover:bg-gray-600 transition-all">+ Add</button>
                </div>
                <div id="forgeUserTopics" class="mt-3 flex flex-wrap gap-1.5"></div>
                <div id="forgeAddMsg" class="text-xs text-gray-500 mt-2 h-4"></div>
            </div>

            <h3 class="text-sm uppercase tracking-widest text-gray-500 mt-8 mb-3">Source folders</h3>
            <div class="glow-card">
                <p class="text-xs text-gray-500 mb-3">Point the engine at your own folders of books/documents (.md · .txt · .epub · .pdf) to ingest beyond <code class="text-gray-600">_sources/books/</code>. Paste an absolute path, then <strong class="text-amber-300">Weave the lore</strong>.</p>
                <div class="flex flex-wrap items-center gap-2">
                    <input id="forgeFolderInput" placeholder="/Users/you/Documents/My Lore Books" class="flex-1 min-w-[14rem] p-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm font-mono outline-none focus:ring-2 focus:ring-amber-500" onkeydown="if(event.key==='Enter')addLoreFolder()">
                    <button onclick="addLoreFolder()" class="px-4 py-2.5 bg-gray-700 text-gray-100 rounded-lg text-sm hover:bg-gray-600 transition-all">+ Add folder</button>
                </div>
                <div id="forgeFolders" class="mt-3 space-y-1.5"></div>
                <div id="forgeFolderMsg" class="text-xs text-gray-500 mt-2 h-4"></div>
            </div>

            <h3 class="text-sm uppercase tracking-widest text-gray-500 mt-8 mb-3">Upload sources</h3>
            <div class="glow-card">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label class="text-xs font-medium text-gray-300">🌐 From the web</label>
                        <p class="text-xs text-gray-500 mb-2">Pull any page's text into the corpus.</p>
                        <div class="flex items-center gap-2">
                            <input id="forgeUrlInput" placeholder="https://…" class="flex-1 min-w-0 p-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:ring-2 focus:ring-amber-500" onkeydown="if(event.key==='Enter')fetchLoreUrl()">
                            <button onclick="fetchLoreUrl()" class="px-4 py-2.5 bg-gray-700 text-gray-100 rounded-lg text-sm hover:bg-gray-600 transition-all shrink-0">Fetch</button>
                        </div>
                    </div>
                    <div>
                        <label class="text-xs font-medium text-gray-300">💾 From your system</label>
                        <p class="text-xs text-gray-500 mb-2">Upload a book/document (.md · .txt · .epub · .pdf).</p>
                        <div class="flex items-center gap-2">
                            <input type="file" id="forgeFileInput" accept=".md,.txt,.epub,.pdf" class="flex-1 min-w-0 text-xs text-gray-400 file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-gray-700 file:text-gray-100 file:text-sm file:cursor-pointer">
                            <button onclick="uploadLoreFile()" class="px-4 py-2.5 bg-gray-700 text-gray-100 rounded-lg text-sm hover:bg-gray-600 transition-all shrink-0">Upload</button>
                        </div>
                    </div>
                </div>
                <div id="forgeUploadMsg" class="text-xs text-gray-500 mt-3 h-4"></div>
            </div>
            <p class="text-xs text-gray-600 mt-4">Weaving is incremental — existing commentary is kept unless you check <em>re-weave</em>.</p>`;
        renderUserTopics();
        renderLoreFolders();
    } catch (e) {
        host.innerHTML = `<div class="text-red-400 py-8">Could not read coverage: ${e.message}</div>`;
    }
}

async function renderUserTopics() {
    const host = document.getElementById('forgeUserTopics');
    if (!host) return;
    try {
        const res = await fetch('/api/lore/topics');
        const data = await res.json();
        if (!data.ok) return;
        const chip = (v, kind) => `<span class="px-2 py-0.5 rounded-full bg-amber-900/30 text-amber-200 text-xs border border-amber-500/20">${v}${kind === 'page' ? ' <span class="text-gray-500">·page</span>' : ''}</span>`;
        const added = [...data.user.topics.map(v => chip(v, 'topic')), ...data.user.pages.map(v => chip(v, 'page'))].join(' ');
        host.innerHTML = added
            ? `<span class="text-xs text-gray-500 mr-1">added:</span>${added}`
            : `<span class="text-xs text-gray-600">${data.defaults.topics.length + data.defaults.pages.length} default sources · none added yet</span>`;
    } catch (e) {}
}

async function renderLoreFolders() {
    const host = document.getElementById('forgeFolders');
    if (!host) return;
    try {
        const res = await fetch('/api/lore/folders');
        const data = await res.json();
        if (!data.ok) return;
        if (!data.folders.length) { host.innerHTML = '<p class="text-xs text-gray-600">No extra folders — the default <code class="text-gray-600">_sources/books/</code> is always ingested.</p>'; return; }
        host.innerHTML = data.folders.map(f => `
            <div class="flex items-center justify-between gap-2 text-xs bg-gray-800/60 rounded-lg px-3 py-2">
                <span class="font-mono truncate ${f.exists ? 'text-gray-300' : 'text-rose-400'}">${f.path}</span>
                <span class="shrink-0 flex items-center gap-2">
                    <span class="${f.exists ? 'text-gray-500' : 'text-rose-400'}">${f.exists ? `${f.files} file${f.files === 1 ? '' : 's'}` : 'missing'}</span>
                    <button onclick="removeLoreFolder('${f.path.replace(/'/g, "\\'")}')" class="text-gray-500 hover:text-rose-400">✕</button>
                </span>
            </div>`).join('');
    } catch (e) {}
}

async function addLoreFolder() {
    const input = document.getElementById('forgeFolderInput');
    const msg = document.getElementById('forgeFolderMsg');
    const value = input.value.trim();
    if (!value) return;
    msg.textContent = 'adding…';
    try {
        const res = await fetch('/api/lore/folders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: value }) });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        input.value = '';
        msg.innerHTML = '✓ added — <strong class="text-amber-300">Weave the lore</strong> to ingest it';
        renderLoreFolders();
        setTimeout(() => { const m = document.getElementById('forgeFolderMsg'); if (m) m.textContent = ''; }, 4000);
    } catch (e) {
        msg.textContent = 'failed: ' + e.message;
    }
}

async function removeLoreFolder(path) {
    try {
        await fetch('/api/lore/folders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path, remove: true }) });
        renderLoreFolders();
    } catch (e) {}
}

async function fetchLoreUrl() {
    const input = document.getElementById('forgeUrlInput');
    const msg = document.getElementById('forgeUploadMsg');
    const url = input.value.trim();
    if (!url) return;
    msg.textContent = 'fetching…';
    try {
        const res = await fetch('/api/lore/fetch-url', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        input.value = '';
        const what = data.status === 'cached' ? 'already cached' : `“${data.title}” (${(data.chars / 1000).toFixed(0)}k)`;
        msg.innerHTML = `✓ ${what} — <strong class="text-amber-300">Weave the lore</strong> to ingest it`;
    } catch (e) {
        msg.textContent = 'failed: ' + e.message;
    }
}

async function uploadLoreFile() {
    const input = document.getElementById('forgeFileInput');
    const msg = document.getElementById('forgeUploadMsg');
    const file = input.files && input.files[0];
    if (!file) { msg.textContent = 'choose a file first'; return; }
    msg.textContent = 'uploading…';
    try {
        const form = new FormData();
        form.append('file', file);
        const res = await fetch('/api/lore/upload', { method: 'POST', body: form });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        input.value = '';
        msg.innerHTML = `✓ uploaded ${data.name} — <strong class="text-amber-300">Weave the lore</strong> to ingest it`;
    } catch (e) {
        msg.textContent = 'failed: ' + e.message;
    }
}

async function addLoreSource() {
    const input = document.getElementById('forgeTopicInput');
    const type = document.getElementById('forgeTopicType').value;
    const msg = document.getElementById('forgeAddMsg');
    const value = input.value.trim();
    if (!value) return;
    msg.textContent = 'adding…';
    try {
        const res = await fetch('/api/lore/topics', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, value }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        input.value = '';
        msg.innerHTML = '✓ added — <strong class="text-amber-300">Weave the lore</strong> to harvest it';
        renderUserTopics();
        setTimeout(() => { const m = document.getElementById('forgeAddMsg'); if (m) m.textContent = ''; }, 4000);
    } catch (e) {
        msg.textContent = 'failed: ' + e.message;
    }
}

async function renderSources() {
    const host = document.getElementById('forgeContainer');
    host.innerHTML = '<div class="text-gray-600 py-8">Loading sources…</div>';
    try {
        const res = await fetch('/api/lore/sources');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const rows = data.sources.map(s => `
            <tr class="border-b border-gray-800/60 hover:bg-gray-800/30">
                <td class="py-2 pr-3 text-sm text-gray-200">${s.source}</td>
                <td class="py-2 px-3 text-xs"><span class="px-2 py-0.5 rounded-full ${s.kind === 'book' ? 'bg-indigo-900/40 text-indigo-300' : 'bg-emerald-900/40 text-emerald-300'}">${s.kind}</span></td>
                <td class="py-2 px-3 text-sm text-right text-gray-300">${s.chunks}</td>
                <td class="py-2 px-3 text-sm text-right text-gray-500">${(s.chars / 1000).toFixed(0)}k</td>
                <td class="py-2 px-3 text-xs text-gray-500">${s.via}</td>
                <td class="py-2 pl-3 text-xs text-gray-600">${s.license}</td>
            </tr>`).join('');
        host.innerHTML = `
            <div class="text-sm text-gray-500 mb-3">${data.totals.sources} sources · ${data.totals.chunks} chunks${data.totals.converted ? ` · ${data.totals.converted} via converted Markdown` : ''}</div>
            <div class="glow-card overflow-x-auto">
                <table class="w-full text-left">
                    <thead><tr class="border-b border-gray-700 text-xs uppercase tracking-wider text-gray-500">
                        <th class="py-2 pr-3">Source</th><th class="py-2 px-3">Kind</th><th class="py-2 px-3 text-right">Chunks</th><th class="py-2 px-3 text-right">Size</th><th class="py-2 px-3">Via</th><th class="py-2 pl-3">License</th>
                    </tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>`;
    } catch (e) {
        host.innerHTML = `<div class="text-red-400 py-8">Could not load sources: ${e.message}</div>`;
    }
}

// A deterministic spine colour per title, so each book keeps its hue.
function bookSpineColor(title) {
    let h = 0;
    for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) >>> 0;
    const palettes = [
        'from-amber-700 to-amber-950', 'from-rose-800 to-rose-950', 'from-indigo-700 to-indigo-950',
        'from-emerald-800 to-emerald-950', 'from-purple-800 to-purple-950', 'from-teal-800 to-teal-950',
        'from-orange-800 to-red-950', 'from-sky-800 to-blue-950',
    ];
    return palettes[h % palettes.length];
}

// The Bookshelf — your library and the corpus as one shelf. "Ingested" is a
// state, not a category: woven (live in the corpus), ready (file dropped, not
// yet woven), shelved (a book you love, no file yet — the on-ramp).
const VIA_LABEL = { native: 'native text', mineru: 'MinerU', pymupdf4llm: 'PyMuPDF' };
const STATE_BADGE = {
    woven: '<span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200">woven in</span>',
    ready: '<span class="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-200">ready to weave</span>',
    shelved: '<span class="text-[10px] px-2 py-0.5 rounded-full bg-white/15 text-white/70">on the shelf</span>',
};
const esc1 = (s) => String(s).replace(/'/g, "\\'");

function shelfCard(b) {
    const dim = b.state === 'shelved' ? 'opacity-80' : '';
    const statusOpts = ['', 'want', 'reading', 'read'].map(s =>
        `<option value="${s}" ${b.status === s || (!b.status && s === '') ? 'selected' : ''}>${s || 'status…'}</option>`).join('');
    const footer = b.state === 'woven'
        ? `<div class="flex items-center justify-between text-[11px] text-white/55 border-t border-white/10 pt-2">
               <span>${b.chunks} passage${b.chunks === 1 ? '' : 's'}</span><span>${(b.chars / 1000).toFixed(0)}k</span>
           </div>`
        : b.state === 'ready'
            ? `<button onclick="weaveItIn()" class="w-full mt-1 py-1.5 text-xs bg-amber-500/30 text-amber-100 rounded-lg hover:bg-amber-500/45 transition-all border border-amber-400/30">Weave it in →</button>`
            : `<button onclick="removeFromShelf('${esc1(b.title)}')" class="w-full mt-1 py-1.5 text-xs bg-white/10 text-white/60 rounded-lg hover:bg-white/20 transition-all">✕ remove</button>`;
    return `<div class="group relative overflow-hidden rounded-r-lg rounded-l-sm bg-gradient-to-br ${bookSpineColor(b.source)} ${dim} border border-white/10 shadow-xl shadow-black/50 p-5 min-h-[230px] flex flex-col justify-between hover:-translate-y-1.5 transition-transform duration-200" style="border-left:7px solid rgba(0,0,0,.4)">
        <div class="absolute inset-y-0 left-0 w-px bg-white/10"></div>
        <div>
            <div class="flex items-center justify-between mb-2">
                <span class="text-[10px] uppercase tracking-widest text-white/45">📖 ${b.via ? (VIA_LABEL[b.via] || b.via) : (b.state === 'ready' ? b.file?.split('.').pop() : 'wishlist')}</span>
                ${STATE_BADGE[b.state] || ''}
            </div>
            <h3 class="text-lg font-bold text-white leading-tight" style="font-family:var(--font-serif,serif)">${b.title}</h3>
            ${b.subtitle ? `<p class="text-xs text-white/65 mt-1.5 italic leading-snug">${b.subtitle}</p>` : ''}
            ${b.note ? `<p class="text-xs text-white/70 mt-2 border-l-2 border-white/25 pl-2">${b.note}</p>` : ''}
        </div>
        <div>
            ${b.author ? `<p class="text-sm text-white/85 mb-2">${b.author}</p>` : ''}
            <select onchange="setBookStatus('${esc1(b.title)}', this.value)" class="w-full mb-2 text-[11px] bg-black/30 border border-white/15 rounded-lg px-2 py-1 text-white/80 outline-none cursor-pointer">${statusOpts}</select>
            ${footer}
        </div>
    </div>`;
}

// Drop → confirm → ingest. A drop stages the file(s), uploads them, and shows
// an "Ingest now" button; the ingest runs locally (no network) and reports what
// the codex learned. shelfLastReport survives a re-render so the payoff stays
// visible after the shelf refreshes to show the newly-woven books.
let shelfStaged = [];
let shelfLastReport = null;
const SHELF_EXT = ['.md', '.txt', '.epub', '.pdf'];

function shelfDropZoneHTML() {
    const staged = shelfStaged.length
        ? `<div class="mt-3 flex flex-wrap items-center gap-3">
               <span class="text-sm text-amber-100">${shelfStaged.length} book${shelfStaged.length === 1 ? '' : 's'} staged: <span class="text-amber-300">${shelfStaged.join(', ')}</span></span>
               <button onclick="ingestStaged()" class="px-4 py-2 bg-amber-500/30 text-amber-100 rounded-lg text-sm hover:bg-amber-500/45 transition-all border border-amber-400/30">Ingest now (${shelfStaged.length} book${shelfStaged.length === 1 ? '' : 's'}) →</button>
               <button onclick="clearStaged()" class="text-xs text-gray-500 hover:text-gray-300">clear</button>
           </div>`
        : '';
    return `<div id="shelfDrop" ondragover="shelfDragOver(event)" ondragleave="shelfDragLeave(event)" ondrop="shelfDropFiles(event)"
             class="glow-card mb-5 border-2 border-dashed border-gray-700 transition-all cursor-default text-center py-6">
            <div class="text-3xl mb-1">📥</div>
            <p class="text-sm text-gray-300">Drop books here to add them to the corpus</p>
            <p class="text-xs text-gray-600 mt-1">.md · .txt · .epub · .pdf — local ingest, no network</p>
            <div id="shelfStaged">${staged}</div>
            <div id="shelfIngestResult" class="mt-2"></div>
        </div>`;
}

function ingestReportHTML(data) {
    if (!data) return '';
    const changed = data.changed || [];
    const skipped = data.skipped || [];
    let body = changed.length
        ? changed.map(c => {
            const gates = c.gates.map(g => `${g.number} ${g.name}`).join(', ');
            return `<p class="text-sm text-emerald-100 mt-1"><span class="font-semibold text-emerald-300">${c.source}</span> now speaks loudest on ${c.gates.length} gate${c.gates.length === 1 ? '' : 's'}: <span class="text-emerald-200">${gates}</span></p>`;
        }).join('')
        : `<p class="text-sm text-gray-300 mt-1">The corpus grew, but no gate changed its loudest voice — the new pages deepen what's already there.</p>`;
    if (skipped.length) {
        const hasPdf = skipped.some(s => s.ext === '.pdf');
        body += `<p class="text-xs text-amber-300 mt-2">⚠ ${skipped.map(s => s.title).join(', ')} produced no text. ${hasPdf ? 'A PDF needs the <code class="text-amber-200">pdftotext</code> converter (<code class="text-gray-400">brew install poppler</code>) — or drop a .md / .txt instead.' : 'Check the file has readable text.'}</p>`;
    }
    return `<div class="glow-card mb-5 border border-emerald-500/25">
        <div class="flex items-center justify-between">
            <h3 class="text-sm font-semibold text-emerald-200">📖 What the codex just learned</h3>
            <span class="text-xs text-gray-500">${data.totals?.chunks ?? ''} passages · ${data.totals?.books ?? 0} books</span>
        </div>${body}</div>`;
}

function shelfDragOver(e) { e.preventDefault(); document.getElementById('shelfDrop')?.classList.add('border-amber-400', 'bg-amber-500/5'); }
function shelfDragLeave(e) { document.getElementById('shelfDrop')?.classList.remove('border-amber-400', 'bg-amber-500/5'); }

async function shelfDropFiles(e) {
    e.preventDefault();
    shelfDragLeave(e);
    const files = [...(e.dataTransfer?.files || [])];
    if (!files.length) return;
    const result = document.getElementById('shelfIngestResult');
    for (const file of files) {
        const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();
        if (!SHELF_EXT.includes(ext)) { if (result) result.innerHTML = `<span class="text-rose-400 text-sm">${file.name}: use a .md, .txt, .epub, or .pdf file.</span>`; continue; }
        if (result) result.innerHTML = `<span class="text-gray-400 text-sm">Uploading ${file.name}…</span>`;
        try {
            const form = new FormData();
            form.append('file', file);
            const res = await fetch('/api/lore/upload', { method: 'POST', body: form });
            const data = await res.json();
            if (!data.ok) throw new Error(data.error);
            if (!shelfStaged.includes(data.name)) shelfStaged.push(data.name);
        } catch (err) {
            if (result) result.innerHTML = `<span class="text-rose-400 text-sm">Upload failed: ${err.message}</span>`;
        }
    }
    renderBookshelf();
}

function clearStaged() { shelfStaged = []; renderBookshelf(); }

async function ingestStaged() {
    const result = document.getElementById('shelfIngestResult');
    if (result) result.innerHTML = '<span class="text-gray-400 text-sm">Ingesting locally — reading the new pages…</span>';
    try {
        const res = await fetch('/api/lore/ingest', { method: 'POST' });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        shelfStaged = [];
        shelfLastReport = data;
        renderBookshelf();
    } catch (e) {
        if (result) result.innerHTML = `<span class="text-rose-400 text-sm">Ingest failed: ${e.message}</span>`;
    }
}

async function renderBookshelf() {
    const host = document.getElementById('forgeContainer');
    host.innerHTML = '<div class="text-gray-600 py-8">Opening the shelf…</div>';
    try {
        const res = await fetch('/api/lore/shelf');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const shelf = data.shelf;
        const counts = shelf.reduce((m, b) => (m[b.state] = (m[b.state] || 0) + 1, m), {});
        const head = ingestReportHTML(shelfLastReport) + shelfDropZoneHTML();
        const addForm = `
            <div class="glow-card mb-5">
                <h3 class="text-sm font-semibold text-white mb-1">Add a book to the shelf</h3>
                <p class="text-xs text-gray-500 mb-3">Track a book you love. Drop its file into <code class="text-gray-600">ORIGIN-LORE/_sources/books/</code> and weave to make it a live source.</p>
                <div class="flex flex-wrap items-center gap-2">
                    <input id="shelfTitle" placeholder="Title" class="flex-1 min-w-[10rem] p-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:ring-2 focus:ring-amber-500">
                    <input id="shelfAuthor" placeholder="Author" class="w-40 p-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:ring-2 focus:ring-amber-500">
                    <select id="shelfStatus" class="p-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm outline-none"><option value="want">want to read</option><option value="reading">reading</option><option value="read">read</option></select>
                    <button onclick="addToShelf()" class="px-4 py-2.5 bg-gray-700 text-gray-100 rounded-lg text-sm hover:bg-gray-600 transition-all">+ Shelve</button>
                </div>
                <div id="shelfAddMsg" class="text-xs text-gray-500 mt-2 h-4"></div>
            </div>`;
        if (!shelf.length) {
            host.innerHTML = head + addForm + `<div class="text-center py-12"><div class="text-6xl mb-4">📚</div>
                <h3 class="text-xl text-gray-400 mb-2">The shelf is empty</h3>
                <p class="text-gray-600 text-sm">Add a book above, or drop files into <code class="text-gray-500">ORIGIN-LORE/_sources/books/</code> and <strong class="text-amber-300">Weave the lore</strong>.</p></div>`;
            return;
        }
        host.innerHTML = head + addForm + `
            <div class="flex items-baseline justify-between mb-4 flex-wrap gap-2">
                <h3 class="text-sm uppercase tracking-widest text-gray-500">📚 ${shelf.length} on the shelf</h3>
                <span class="text-xs text-gray-600">${counts.woven || 0} woven · ${counts.ready || 0} ready · ${counts.shelved || 0} wishlist</span>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">${shelf.map(shelfCard).join('')}</div>
            <div class="mt-5 h-3 rounded bg-gradient-to-b from-amber-900/70 to-amber-950/90 shadow-inner shadow-black/60"></div>
            <p class="text-xs text-gray-600 mt-4">Woven books feed your readings. A <span class="text-amber-300">ready</span> book has its file in place — weave to ingest it. A <span class="text-white/70">shelved</span> book is a wish: drop its file in <code class="text-gray-500">_sources/books/</code> to weave it in.</p>`;
    } catch (e) {
        host.innerHTML = `<div class="text-red-400 py-8">Could not open the shelf: ${e.message}</div>`;
    }
}

async function shelfPost(body) {
    const res = await fetch('/api/lore/shelf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error);
    return data;
}

async function addToShelf() {
    const title = document.getElementById('shelfTitle').value.trim();
    const author = document.getElementById('shelfAuthor').value.trim();
    const status = document.getElementById('shelfStatus').value;
    const msg = document.getElementById('shelfAddMsg');
    if (!title) { msg.textContent = 'a title is required'; return; }
    try { await shelfPost({ title, author, status }); renderBookshelf(); }
    catch (e) { msg.textContent = 'failed: ' + e.message; }
}

async function setBookStatus(title, status) {
    try { await shelfPost({ title, status: status || 'want', remove: false }); renderBookshelf(); }
    catch (e) { alert('Could not set status: ' + e.message); }
}

async function removeFromShelf(title) {
    try { await shelfPost({ title, remove: true }); renderBookshelf(); }
    catch (e) { alert('Could not remove: ' + e.message); }
}

// A ready book is ingested by the standard weave (it ingests every file in
// the books folder), so "weave it in" just runs the pipeline.
function weaveItIn() {
    switchForgeTab('coverage');
    startWeave();
}

async function startWeave() {
    const btn = document.getElementById('forgeWeaveBtn');
    const force = document.getElementById('forgeForce').checked;
    btn.disabled = true;
    try {
        const res = await fetch('/api/lore/enrich', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ room: 'all', force }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        document.getElementById('forgeJob').classList.remove('hidden');
        pollWeave(data.id);
    } catch (e) {
        btn.disabled = false;
        alert('Could not start weave: ' + e.message);
    }
}

function pollWeave(id) {
    const panel = document.getElementById('forgeJob');
    const label = document.getElementById('forgeJobLabel');
    const logEl = document.getElementById('forgeJobLog');
    const btn = document.getElementById('forgeWeaveBtn');
    panel.classList.remove('hidden');
    btn.disabled = true;
    clearTimeout(forgePollTimer);
    const tick = async () => {
        try {
            const res = await fetch('/api/lore/enrich/status?id=' + encodeURIComponent(id));
            const data = await res.json();
            const s = data.status;
            if (!s) { label.textContent = 'Done.'; btn.disabled = false; return; }
            logEl.textContent = s.log || '';
            logEl.scrollTop = logEl.scrollHeight;
            if (s.running) {
                label.textContent = `Weaving… (${s.cmd})`;
                forgePollTimer = setTimeout(tick, 1500);
            } else {
                label.innerHTML = s.exitCode === 0 ? '✓ Woven into the vault' : `⚠ Finished with code ${s.exitCode}`;
                btn.disabled = false;
                renderForgeTab();
            }
        } catch (e) {
            label.textContent = 'Status unavailable: ' + e.message;
            btn.disabled = false;
        }
    };
    tick();
}

