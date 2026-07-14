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

const JOURNEY_STEPS = ['East — arrive', 'South — choose', 'West — read', 'Center — the codex asks', 'North — return'];

function showJourneyStep(n) {
    for (let i = 1; i <= 5; i++) {
        document.getElementById(`journey-${i}`).classList.toggle('active', i === n);
        const dot = document.getElementById(`rail-${i}`);
        dot.classList.toggle('active', i === n);
        dot.classList.toggle('done', i < n);
        if (i < 5) document.getElementById(`railline-${i}`).classList.toggle('done', i < n);
    }
    const prog = document.getElementById('journeyProgress');
    if (prog) prog.textContent = `Step ${n} of 5 · ${JOURNEY_STEPS[n - 1]}`;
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
        // Your own journey turns inward at the Center before returning North;
        // a third party's is woven straight to the constellation.
        const weaveBtn = document.getElementById('jWeaveBtn');
        if (weaveBtn) {
            const mine = jState.relation === 'Self';
            weaveBtn.textContent = mine ? '◉ Turn inward → the Center' : 'Weave & return North 🕸️';
            weaveBtn.onclick = mine ? journeyToCenter : journeyWeave;
        }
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

// Your own journey (Self): weave first, then turn inward at the Center for the
// interview, then return North to the name reveal. The Self exists the moment
// this succeeds, so the one-time threshold is retired here even if you stop.
async function journeyToCenter() {
    const btn = document.getElementById('jWeaveBtn');
    const prev = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Weaving…'; }
    try {
        const res = await fetch('/api/profile', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: jState.name, relation: jState.relation, date: jState.date, time: jState.time, city: jState.city, timezone: jState.timezone, systems: jState.systems })
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        jState.originName = data.originName || jState.readName;
        jState.bondsUpdated = data.bondsUpdated || 0;
        localStorage.setItem('origin-threshold', 'done');   // Self woven — onboarding complete
        showJourneyStep(4);
        await loadInterview();
    } catch (e) {
        alert('Weaving failed: ' + e.message);
        if (btn) { btn.disabled = false; btn.textContent = prev; }
    }
}

// The interview lives on the Self weave via /api/attested (Self-scoped). It
// needs the Self to already exist, which journeyToCenter guarantees.
async function loadInterview() {
    const host = document.getElementById('jInterview');
    host.innerHTML = '<div class="text-center py-8 text-gray-500">The codex turns inward…</div>';
    try {
        const data = await (await fetch('/api/attested')).json();
        if (!data.ok || !data.questions?.length) { return journeyNorth(true, jState.bondsUpdated, jState.originName); }
        jState.interview = { questions: data.questions, answers: { ...(data.answered || {}) }, idx: 0 };
        renderInterviewQuestion();
    } catch (e) { journeyNorth(true, jState.bondsUpdated, jState.originName); }
}

function renderInterviewQuestion(meeting = '') {
    const host = document.getElementById('jInterview');
    const iv = jState.interview;
    const q = iv.questions[iv.idx];
    if (!q) return journeyNorth(true, jState.bondsUpdated, jState.originName);
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const total = iv.questions.length;
    const current = iv.answers[q.key];
    const last = iv.idx === total - 1;
    host.innerHTML = `
        <div class="fade-in">
            <div class="flex items-center justify-between mb-3">
                <span class="text-[10px] uppercase tracking-[0.3em] text-amber-300/60">Question ${iv.idx + 1} of ${total}</span>
                <button onclick="skipInterviewToNorth()" class="text-[11px] text-gray-600 hover:text-gray-400 underline">leave the Center →</button>
            </div>
            <p class="text-lg text-white leading-snug mb-4">${esc(q.question)}</p>
            <div class="flex flex-wrap gap-2">
                ${q.options.map(o => {
                    const active = current === o.value;
                    return `<button onclick="answerInterview('${esc(q.key)}','${esc(o.value)}')" class="px-4 py-2 rounded-full text-sm border transition-all ${active ? 'bg-amber-600/80 text-white border-amber-400' : 'bg-gray-800 text-gray-300 border-gray-700 hover:border-amber-500/40'}">${esc(o.label)}</button>`;
                }).join('')}
            </div>
            <p class="text-sm text-emerald-200/80 mt-3 min-h-[1.25rem]">${esc(meeting)}</p>
            <div class="flex gap-3 mt-5">
                <button onclick="interviewPrev()" ${iv.idx === 0 ? 'disabled' : ''} class="px-4 py-2 bg-gray-800 border border-gray-700 text-gray-400 rounded-xl text-sm ${iv.idx === 0 ? 'opacity-40' : 'hover:bg-gray-700'}">← Back</button>
                <button onclick="interviewNext()" class="flex-1 btn-primary py-2 rounded-xl font-medium">${last ? 'Finish — walk North →' : (current ? 'Next →' : 'Skip →')}</button>
            </div>
        </div>`;
}

async function answerInterview(key, value) {
    const iv = jState.interview;
    iv.answers[key] = value;
    const q = iv.questions.find(x => x.key === key);
    let meeting = 'Kept.';
    try {
        const res = await fetch('/api/attested', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key, value }),
        });
        const data = await res.json();
        if (data.ok) {
            const f = (data.findings || []).find(x => x.axis === q.axis);
            if (f && f.narration?.line) meeting = (f.kind === 'dissonance' ? '⇄ ' : '↔ ') + f.narration.line;
        }
    } catch (e) { /* keep the local answer; the meeting line just stays generic */ }
    renderInterviewQuestion(meeting);
}

function interviewNext() {
    const iv = jState.interview;
    if (iv.idx >= iv.questions.length - 1) return journeyNorth(true, jState.bondsUpdated, jState.originName);
    iv.idx++; renderInterviewQuestion();
}
function interviewPrev() {
    const iv = jState.interview;
    if (iv.idx > 0) { iv.idx--; renderInterviewQuestion(); }
}
function skipInterviewToNorth() { journeyNorth(true, jState.bondsUpdated, jState.originName); }

async function journeyNorth(wove, bondsUpdated, originName = null) {
    showJourneyStep(5);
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

