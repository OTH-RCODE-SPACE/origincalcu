// ══════════════════════════════════════════════════
// THE JOURNEY — guided four-direction flow
// ══════════════════════════════════════════════════
let jState = {};

function startJourney(asSelf = false) {
    jState = {};
    switchView('journey');
    renderBirthFieldsOnce('journeyFields', {
        name: 'jName', relation: 'jRelation', date: 'jDate', time: 'jTime',
        city: 'jCity', tz: 'jTimezone', tzDisplay: 'jTzOffsetDisplay',
    }, { relation: true, namePlaceholder: "The seeker's name" });
    populateTimezoneDropdown('jTimezone', 'jTzOffsetDisplay', 'jDate', 'jCity');
    loadJourneySystems();
    // The threshold: a first-run auto-launch is the weaver's own journey —
    // preset Self and their account name so the door already knows them.
    if (asSelf) {
        const rel = document.getElementById('jRelation');
        if (rel) rel.value = 'Self';
        const u = window.__AUTH?.session?.user;
        const known = u?.user_metadata?.full_name || u?.user_metadata?.name || (u?.email ? u.email.split('@')[0] : '');
        const nameEl = document.getElementById('jName');
        if (nameEl && known && !nameEl.value) nameEl.value = known;
    }
    showJourneyStep(1);
}

const JOURNEY_STEPS = ['East — arrive', 'South — choose', 'West — read', 'North — return'];

function showJourneyStep(n) {
    for (let i = 1; i <= 4; i++) {
        document.getElementById(`journey-${i}`).classList.toggle('active', i === n);
        const dot = document.getElementById(`rail-${i}`);
        dot.classList.toggle('active', i === n);
        dot.classList.toggle('done', i < n);
        if (i < 4) document.getElementById(`railline-${i}`).classList.toggle('done', i < n);
    }
    const prog = document.getElementById('journeyProgress');
    if (prog) prog.textContent = `Step ${n} of 4 · ${JOURNEY_STEPS[n - 1]}`;
}

function journeyBack(n) { showJourneyStep(n); }

function journeyNext(n) {
    if (n === 2) {
        const name = document.getElementById('jName').value.trim();
        const date = document.getElementById('jDate').value;
        if (!name || !date) { alert('The seeker needs at least a name and a birth date.'); return; }
        jState.name = name;
        jState.relation = document.getElementById('jRelation').value || undefined;
        jState.date = date;
        jState.time = document.getElementById('jTime').value || '12:00';
        jState.city = document.getElementById('jCity').value.trim();
        jState.timezone = selectedTzOffset('jTimezone', jState.date);
    }
    showJourneyStep(n);
}

async function loadJourneySystems() {
    const host = document.getElementById('jSystems');
    if (host.dataset.loaded) return;
    const res = await fetch('/api/systems');
    const data = await res.json();
    if (!data.ok) return;
    host.innerHTML = data.systems.map(s => `
        <label class="flex items-start gap-3 p-4 rounded-2xl bg-gray-800 border border-gray-700 hover:border-orange-500/40 cursor-pointer transition-all">
            <input type="checkbox" class="j-system mt-1 accent-orange-500" value="${s.key}" checked>
            <span class="flex-1">
                <span class="text-white font-medium">${s.glyph} ${s.name}</span>
                <span class="block text-xs text-gray-500 mt-0.5">${s.blurb}</span>
            </span>
        </label>`).join('');
    host.dataset.loaded = '1';
}

async function journeyReading() {
    const systems = [...document.querySelectorAll('.j-system:checked')].map(b => b.value);
    jState.systems = systems.length ? systems : undefined;
    showJourneyStep(3);
    const results = document.getElementById('jResults');
    results.innerHTML = '<div class="glow-card text-center py-12 text-gray-500">The codex is reading the sky…</div>';
    try {
        const payload = JSON.stringify({ date: jState.date, time: jState.time, city: jState.city, timezone: jState.timezone, systems: jState.systems, evidence: true, narrate: true, interpret: true });
        const opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload };
        const [calcRes, coordRes] = await Promise.all([fetch('/api/calculate', opts), fetch('/api/coordinate', opts)]);
        const data = await calcRes.json();
        const coord = await coordRes.json();
        if (!data.ok) throw new Error(data.error);
        // Keep the read-path (grammar) name as the reveal's fallback — the
        // multi-user store doesn't persist ceremony names yet.
        jState.readName = data.originName || null;
        results.innerHTML = buildBlueprintHTML(data, coord.ok ? coord.coordinate : null, 'jTransitPanel');
        loadTransits({ date: jState.date, time: jState.time, city: jState.city, timezone: jState.timezone }, 'jTransitPanel');
    } catch (e) {
        results.innerHTML = `<div class="glow-card text-center py-12 text-red-400">The reading failed: ${e.message}</div>`;
    }
}

async function journeyWeave() {
    const btn = document.getElementById('jWeaveBtn');
    btn.disabled = true; btn.innerText = 'Weaving…';
    try {
        const res = await fetch('/api/profile', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: jState.name, relation: jState.relation, date: jState.date, time: jState.time, city: jState.city, timezone: jState.timezone, systems: jState.systems })
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        journeyNorth(true, data.bondsUpdated, data.originName || jState.readName);
    } catch (e) { alert('Weaving failed: ' + e.message); }
    finally { btn.disabled = false; btn.innerText = 'Weave into ORIGIN-LORE & walk North 🕸️'; }
}

async function journeyNorth(wove, bondsUpdated, originName = null) {
    showJourneyStep(4);
    // The reveal — the bestowed name is the journey's payoff, spoken once,
    // ceremonially, before any counts or graphs.
    const reveal = document.getElementById('jNameReveal');
    if (reveal) {
        const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
        const n = wove ? originName : null;
        reveal.innerHTML = (n && n.title) ? `
            <div class="text-center py-8 fade-in" style="animation-duration:1.6s">
                <div class="text-[10px] uppercase tracking-[0.35em] text-amber-300/60 mb-4">the codex bestows a name</div>
                <div class="text-3xl md:text-4xl font-bold text-amber-200 leading-tight" style="font-variant:small-caps">${esc(String(n.title).toLowerCase())}</div>
                ${n.epithet ? `<div class="text-sm italic text-amber-100/70 mt-2">${esc(n.epithet)}</div>` : ''}
                ${n.essence ? `<p class="text-sm text-gray-400 mt-4 max-w-xl mx-auto leading-relaxed">${esc(n.essence)}</p>` : ''}
                <div class="text-[11px] text-gray-600 mt-4 tracking-widest">given once, at the weaving — yours to keep</div>
            </div>` : '';
    }
    // Weaving your Self completes the threshold — the journey never auto-launches again.
    if (wove && jState.relation === 'Self') localStorage.setItem('origin-threshold', 'done');
    const note = document.getElementById('jNorthNote');
    note.textContent = wove
        ? `${jState.name} is woven into the vault — ${bondsUpdated} bond${bondsUpdated === 1 ? '' : 's'} rewoven. Their thread now glows in the constellation.`
        : 'Walking North without weaving — the constellation shows the circle as it stands.';
    // The Weaver's Account only makes sense for your own reading — offer it
    // only when this journey just wove Self, not a third party's profile.
    document.getElementById('jSelfAttestedLink')?.classList.toggle('hidden', !(wove && jState.relation === 'Self'));
    try {
        const res = await fetch('/api/people');
        const data = await res.json();
        if (data.ok && data.people.length) {
            renderConstellation(data.people, 'jGraphHost', wove ? jState.name : null);
        } else {
            document.getElementById('jGraphHost').innerHTML = '<p class="text-gray-600 text-sm py-12 text-center">The constellation is empty — weave the first profile to begin it.</p>';
        }
    } catch (e) {
        document.getElementById('jGraphHost').innerHTML = `<p class="text-red-400 text-sm py-12 text-center">${e.message}</p>`;
    }
}

