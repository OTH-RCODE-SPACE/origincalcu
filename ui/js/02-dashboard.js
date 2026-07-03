// ══════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════
// ── The main weaver — the owner profile the whole experience centres on ──
let weaverSelf = null;
function greetingFor() {
    const h = new Date().getHours();
    return h < 5 ? 'Still awake' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
const RESO_STYLE = { Mirror: ['🪞', 'text-amber-300'], Gift: ['🎁', 'text-emerald-300'], 'Tonal Harmony': ['🎵', 'text-emerald-300'], 'Nawal Resonance': ['🌀', 'text-emerald-300'], Challenge: ['⚡', 'text-rose-300'] };

async function loadWeaver() {
    const host = document.getElementById('weaverBanner');
    if (!host) return;
    try {
        const res = await fetch('/api/self');
        const data = await res.json();
        if (!data.ok) return;
        weaverSelf = data.self;
        const title = document.getElementById('dashboardTitle');
        const transitEl = document.getElementById('weaverTransit');
        if (!data.self) {
            if (transitEl) transitEl.classList.add('hidden');
            const candidates = data.candidates || [];
            if (!candidates.length) {
                // Brand-new, empty vault — invite them to create their first profile.
                host.innerHTML = `<div class="glow-card flex items-center justify-between gap-3 flex-wrap" style="background:linear-gradient(135deg,rgba(76,29,149,.3),rgba(30,27,75,.4))">
                    <div><div class="text-sm font-semibold text-white">✺ Welcome — begin your codex</div><p class="text-xs text-gray-400 mt-0.5">Create your <span class="text-purple-300">ORIGIN Profile</span> from your birth data to centre the circle on you.</p></div>
                    <button onclick="startJourney()" class="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-500 transition-all whitespace-nowrap">✦ Create your profile</button>
                </div>`;
                return;
            }
            // Profiles exist but none is Self yet — let them name themselves.
            host.innerHTML = `<div class="glow-card flex items-center justify-between gap-3 flex-wrap" style="background:linear-gradient(135deg,rgba(76,29,149,.3),rgba(30,27,75,.4))">
                <div><div class="text-sm font-semibold text-white">✺ Make this yours</div><p class="text-xs text-gray-400 mt-0.5">Mark your own ORIGIN Profile as <span class="text-purple-300">Self</span> to centre the circle on you.</p></div>
                <div class="flex items-center gap-2">
                    <select id="weaverPick" class="p-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm outline-none">
                        <option value="">— choose your profile —</option>
                        ${candidates.map(n => `<option value="${n.replace(/"/g, '&quot;')}">${n}</option>`).join('')}
                    </select>
                    <button onclick="setWeaver()" class="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-500 transition-all">This is me</button>
                </div>
            </div>`;
            return;
        }
        const s = data.self, r = data.resonance, [glyph, color] = RESO_STYLE[r?.quality] || ['✦', 'text-gray-300'];
        if (title) title.textContent = `${greetingFor()}, ${s.name.split(' ')[0]}`;
        host.innerHTML = `<div class="glow-card" style="background:linear-gradient(135deg,rgba(76,29,149,.28),rgba(120,53,15,.2))">
            <div class="flex items-center justify-between gap-4 flex-wrap">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 rounded-full bg-gradient-to-br from-purple-700/60 to-orange-700/50 border border-white/15 flex flex-col items-center justify-center shrink-0">
                        <span class="text-lg font-bold text-white leading-none">${s.tone}</span>
                        <span class="text-[9px] text-purple-200/80">${s.nawal}</span>
                    </div>
                    <div>
                        <div class="text-lg font-bold text-white">${s.name} <span class="text-xs font-normal text-purple-300">✺ the weaver</span></div>
                        <div class="text-xs text-gray-400">${s.tone} ${s.nawal} · ${s.hdType} · born ${s.date}</div>
                    </div>
                </div>
                <div class="text-right">
                    <div class="text-[10px] uppercase tracking-widest text-gray-500">Today holds you in</div>
                    <div class="text-lg font-bold ${color}">${glyph} ${r ? r.quality : '—'}</div>
                    ${r ? `<div class="text-[11px] text-gray-400 max-w-[16rem]">${r.effect}</div>` : ''}
                </div>
            </div>
        </div>`;
        // Today's sky against the weaver's own natal design.
        if (s.date) loadTransits({ date: s.date, time: s.time, city: s.anchorCity || s.birthplace, timezone: s.anchorTz }, 'weaverTransit');
    } catch (e) { /* personalization is optional */ }
}

async function setWeaver() {
    const name = document.getElementById('weaverPick')?.value;
    if (!name) return;
    try {
        const res = await fetch('/api/self', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        loadWeaver();
        loadPeople && loadPeople();
    } catch (e) { alert('Could not set the weaver: ' + e.message); }
}

async function loadDashboard() {
    document.getElementById('dashboardDate').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    try {
        const [dashRes, statusRes, peopleRes] = await Promise.all([
            fetch('/api/dashboard'),
            fetch('/api/status'),
            fetch('/api/people')   // the account's own circle, not the global seed list
        ]);
        const dash = await dashRes.json();
        const status = await statusRes.json();
        const people = await peopleRes.json();

        if (dash.ok) renderTodayEnergy(dash);
        if (status.ok) renderStats(status);
        if (people.ok) renderProfilePreview(people.people);
    } catch (e) {
        console.error('Dashboard error:', e);
    }
    loadOriginDayName();
    loadSynthesis();
    loadAttested();
    loadWeaver();
    loadNextStep();
    loadLoreHealth();
    loadTataRiri();
    loadTodayPractice();
    loadPanchanga();
}

// ── ORIGIN DAY NAME ──────────────────────────────────────────────────────────
// The synthesized name of today — title, epithet, woven essence, and the raw
// day-sign line — drawn from /api/today's `originName`.
async function loadOriginDayName() {
    const host = document.getElementById('originDayName');
    if (!host) return;
    try {
        const data = await (await fetch('/api/today')).json();
        const n = data.ok && data.originName;
        if (!n) { host.innerHTML = ''; return; }
        const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
        host.innerHTML = `<div class="glow-card mb-6" style="background:linear-gradient(135deg,rgba(120,53,15,.22),rgba(76,29,149,.18))">
            <div class="text-[10px] uppercase tracking-[0.2em] text-amber-300/70 mb-1">✦ The ORIGIN Day Name</div>
            <div class="text-2xl md:text-3xl font-bold text-white" style="font-variant:small-caps">${esc(n.title.toLowerCase())}</div>
            ${n.epithet ? `<div class="text-sm text-amber-200/80 italic mt-0.5">${esc(n.epithet)}</div>` : ''}
            ${n.essence ? `<p class="text-sm text-gray-300 leading-relaxed mt-3 max-w-3xl">${esc(n.essence)}</p>` : ''}
            ${n.line ? `<div class="text-xs text-gray-500 mt-3">${esc(n.line)}</div>` : ''}
        </div>`;
    } catch (e) { host.innerHTML = ''; }
}

// ── The Synthesis ────────────────────────────────────────────────────────────
// The saved Self's blueprint held against the distilled journal: lived days
// whose sky echoed a natal archetype or tone. Silent until there is something
// to show (no Self, or no distilled days yet).
async function loadSynthesis() {
    const host = document.getElementById('synthesisPanel');
    if (!host) return;
    try {
        const data = await (await fetch('/api/synthesis')).json();
        if (!data.ok) {
            // A Self who hasn't written yet gets a one-line coach; everything
            // else (no Self at all — that's the first-run arc's job) stays quiet.
            if (data.reason === 'no-lived-days') {
                host.innerHTML = `<div class="glow-card mb-6 border border-emerald-500/10">
                    <div class="text-[10px] uppercase tracking-[0.2em] text-emerald-300/70 mb-2">🕸️ The Synthesis</div>
                    <p class="text-sm text-gray-400 mb-3">Write today in the Daybook and the codex starts listening.</p>
                    <button onclick="switchView('daybook')" class="px-4 py-2 bg-emerald-900/30 text-emerald-200 border border-emerald-500/30 rounded-xl text-sm hover:bg-emerald-900/50 transition-all">Open the Daybook →</button>
                </div>`;
            } else {
                host.innerHTML = '';
            }
            return;
        }
        // The loop has run; zero findings is an honest, quiet result — no coach.
        if (!data.synthesis?.findings?.length) { host.innerHTML = ''; return; }
        const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
        // The sentence comes from the tongue (echoes / strains against);
        // this panel only styles it.
        const rows = data.synthesis.findings.slice(0, 5).map(f => {
            const tone = f.kind === 'dissonance' ? 'text-amber-200/80' : 'text-emerald-200/80';
            const icon = f.kind === 'dissonance' ? '⇄' : '↔';
            const line = f.narration?.line || (f.claims || []).join(' · ');
            return `<div class="flex items-start gap-2 text-sm">
                <span class="${tone} mt-0.5">${icon}</span>
                <span class="text-gray-300">${esc(line)}${f.narration?.medicine ? ` <span class="text-amber-200/60 italic">— ${esc(f.narration.medicine)}</span>` : ''}</span>
            </div>`;
        }).join('');
        host.innerHTML = `<div class="glow-card mb-6" style="background:linear-gradient(135deg,rgba(6,78,59,.18),rgba(76,29,149,.16))">
            <div class="text-[10px] uppercase tracking-[0.2em] text-emerald-300/70 mb-1">🕸️ The Synthesis</div>
            <p class="text-xs text-gray-500 mb-3">Across ${data.synthesis.livedDays} distilled day${data.synthesis.livedDays === 1 ? '' : 's'}, where your living has echoed your design.</p>
            <div class="space-y-2">${rows}</div>
        </div>`;
    } catch (e) { host.innerHTML = ''; }
}

// ── The Weaver's Account ─────────────────────────────────────────────────────
// Five plain questions, answered right here, that become testimony claims —
// the fourth pillar of the claim language. Silent with no Self (that's the
// first-run arc's job); otherwise always interactive, since this widget IS
// the way to answer. A "Your word and the sky" line appears only once an
// answer actually confirms or clashes with something the chart measured.
async function loadAttested() {
    const host = document.getElementById('attestedPanel');
    if (!host) return;
    try {
        const data = await (await fetch('/api/attested')).json();
        if (!data.ok) { host.innerHTML = ''; return; }
        renderAttested(data);
    } catch (e) { host.innerHTML = ''; }
}

function renderAttested(data) {
    const host = document.getElementById('attestedPanel');
    if (!host) return;
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const answered = data.answered || {};
    const questions = (data.questions || []).map(q => `
        <div>
            <div class="text-sm text-gray-300 mb-1.5">${esc(q.question)}</div>
            <div class="flex flex-wrap gap-1.5">
                ${q.options.map(o => {
                    const active = answered[q.axis] === o.value;
                    return `<button onclick="answerAttested('${q.axis}','${o.value}')" class="px-3 py-1.5 rounded-full text-xs border transition-all ${active ? 'bg-purple-600 text-white border-purple-500' : 'bg-gray-800 text-gray-400 border-gray-700 hover:border-purple-500/40'}">${esc(o.label)}</button>`;
                }).join('')}
            </div>
        </div>`).join('');
    // The sentence comes from the tongue (in tune with / beats against);
    // this panel only styles it.
    const findings = (data.findings || []).slice(0, 3).map(f => {
        const tone = f.kind === 'dissonance' ? 'text-amber-200/80' : 'text-emerald-200/80';
        const icon = f.kind === 'dissonance' ? '⇄' : '↔';
        const line = f.narration?.line || (f.claims || []).join(' · ');
        return `<div class="flex items-start gap-2 text-sm">
            <span class="${tone} mt-0.5">${icon}</span>
            <span class="text-gray-300">${esc(line)}${f.narration?.medicine ? ` <span class="text-amber-200/60 italic">— ${esc(f.narration.medicine)}</span>` : ''}</span>
        </div>`;
    }).join('');
    const findingsBlock = findings ? `
        <div class="mt-4 pt-4 border-t border-gray-800">
            <div class="text-xs uppercase tracking-widest text-purple-300/70 mb-2">Your word and the sky</div>
            <div class="space-y-2">${findings}</div>
        </div>` : '';
    host.innerHTML = `<div class="glow-card mb-6" style="background:linear-gradient(135deg,rgba(88,28,135,.18),rgba(30,64,175,.14))">
        <div class="text-[10px] uppercase tracking-[0.2em] text-purple-300/70 mb-1">🪞 The Weaver's Account</div>
        <p class="text-xs text-gray-500 mb-3">Five quick questions — the codex compares what you say with what the sky says, honestly. Skip any of them; nothing here changes anything else.</p>
        <div class="space-y-3">${questions}</div>
        ${findingsBlock}
    </div>`;
}

async function answerAttested(axis, value) {
    try {
        const res = await fetch('/api/attested', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ axis, value }),
        });
        const data = await res.json();
        if (data.ok) renderAttested(data);
    } catch (e) { /* leave the panel as it was */ }
}

// ── Journey-aware nudge ──────────────────────────────────────────────────────
// The Observatory's "today vs your story" line: read where the weaver is in the
// daily loop and surface the single next best action — write today's thread,
// distill it, or pick the thread back up. Keeps the home screen a journey, not
// a static dashboard.
async function loadNextStep() {
    const host = document.getElementById('nextStep');
    if (!host) return;
    try {
        const [todayRes, histRes] = await Promise.all([
            fetch('/api/journal?date=' + encodeURIComponent(todayISO())),
            fetch('/api/journal/history'),
        ]);
        const today = await todayRes.json();
        const hist = await histRes.json();
        if (!today.ok) { host.classList.add('hidden'); return; }

        const writtenToday = !!today.entry?.text?.trim();
        const history = (hist.ok && hist.history) ? hist.history : [];
        const last = history.find(h => h.date !== todayISO()) || null;

        let icon, line, cta, action;
        if (!writtenToday) {
            icon = '🕯️';
            line = last
                ? `Your last thread was <b>${last.date}</b> under <b>${last.nawal}</b>. Today waits unwritten.`
                : `Today waits unwritten — begin your first thread.`;
            cta = 'Write today’s thread';
            action = "switchView('daybook')";
        } else {
            icon = '✦';
            line = `Today’s thread is woven. Distill it into the Codex, or read it back.`;
            cta = 'Open the Daily Thread';
            action = "switchView('daybook')";
        }

        host.innerHTML = `<div class="glow-card flex items-center justify-between gap-3 flex-wrap" style="background:linear-gradient(135deg,rgba(8,47,73,.35),rgba(30,27,75,.35))">
            <div class="flex items-center gap-3">
                <span class="text-xl">${icon}</span>
                <p class="text-sm text-gray-300">${line}</p>
            </div>
            <button onclick="${action}" class="px-4 py-2 bg-cyan-700/60 text-cyan-100 rounded-lg text-sm hover:bg-cyan-600/60 transition-all whitespace-nowrap">${cta} →</button>
        </div>`;
        host.classList.remove('hidden');
    } catch (e) {
        host.classList.add('hidden'); // the nudge is optional — never block the view
    }
}

// A one-line reflection for today, inline on the dashboard. The full writing
// page lives in the Day Journal view.
let dashPractice = { date: null, text: '' };

async function loadTodayPractice() {
    const host = document.getElementById('todayPractice');
    if (!host) return;
    try {
        const date = todayISO();
        const res = await fetch('/api/journal?date=' + encodeURIComponent(date));
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        dashPractice = { date, text: data.entry.text || '' };
        const prompt = data.prompt || '';
        host.innerHTML = `
            ${prompt ? `<p class="text-cyan-300/80 text-sm italic mb-3 max-w-xl mx-auto">Tata asks: ${prompt}</p>` : ''}
            <div class="flex items-center gap-2 max-w-xl mx-auto">
                <input id="dashReflect" value="${dashPractice.text.replace(/"/g, '&quot;')}" placeholder="A line for today…"
                    onkeydown="if(event.key==='Enter')dashSaveReflection(this.nextElementSibling)"
                    class="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-sm text-gray-200 focus:border-emerald-500/50 focus:outline-none" />
                <button onclick="dashSaveReflection(this)" class="px-4 py-2 bg-emerald-700/60 text-emerald-100 rounded-xl text-sm hover:bg-emerald-600/60 transition-all">Save</button>
            </div>
            <div id="dashPracticeMsg" class="text-xs text-gray-500 mt-2 h-4"></div>`;
    } catch (e) {
        host.innerHTML = `<div class="text-sm text-gray-600">The day rests — ${e.message}</div>`;
    }
}

async function dashSaveReflection(btn) {
    const input = document.getElementById('dashReflect');
    if (input) dashPractice.text = input.value;
    const msg = document.getElementById('dashPracticeMsg');
    if (msg) msg.textContent = 'saving…';
    try {
        const res = await fetch('/api/journal', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: dashPractice.date, text: dashPractice.text }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        dashPractice.text = data.entry.text;
        if (msg) msg.textContent = data.entry.written ? 'woven into the vault ✓' : 'cleared';
        loadNextStep(); // reflect the new state in the journey nudge
        setTimeout(() => { const m = document.getElementById('dashPracticeMsg'); if (m) m.textContent = ''; }, 2500);
    } catch (e) {
        if (msg) msg.textContent = 'save failed: ' + e.message;
    }
}

async function loadPanchanga() {
    const host = document.getElementById('panchangaPanel');
    if (!host) return;
    try {
        const res = await fetch('/api/vedic');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const p = data.vedic.panchanga;
        const limb = (label, value, sub) => `
            <div class="p-2 rounded-lg bg-black/20">
                <div class="text-[10px] uppercase text-rose-400/80">${label}</div>
                <div class="text-sm text-white">${value}</div>
                ${sub ? `<div class="text-[10px] text-gray-500">${sub}</div>` : ''}
            </div>`;
        host.innerHTML = `
            <div class="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4 max-w-2xl mx-auto">
                ${limb('Tithi', p.tithi.name, p.tithi.paksha + ' paksha')}
                ${limb('Vara', p.vara.english, p.vara.lord)}
                ${limb('Nakshatra', p.nakshatra.name, 'pada ' + p.nakshatra.pada)}
                ${limb('Yoga', p.yoga.name, '')}
                ${limb('Karana', p.karana.name, '')}
            </div>
            ${data.nakshatraLore ? `<p class="text-gray-300 text-sm max-w-2xl mx-auto">The Moon rides <button onclick="openCommentary('${p.nakshatra.name.replace(/'/g, "\\'")}')" class="text-rose-200 underline decoration-dotted decoration-rose-400/40 hover:text-rose-100 transition-colors">${p.nakshatra.name}</button> — ${data.nakshatraLore.deity}'s mansion (${data.nakshatraLore.symbol}). ${data.nakshatraLore.meaning} <span class="text-rose-300/60 text-xs">— tap the nakshatra for its woven sources</span></p>` : ''}
            ${data.tithiLore ? `<p class="text-rose-200/70 text-xs italic mt-2">${p.tithi.name}: ${data.tithiLore}</p>` : ''}
            ${renderKundali(data.vedic)}`;
    } catch (e) {
        host.innerHTML = `<div class="text-sm text-gray-600">Panchanga unavailable — ${e.message}</div>`;
    }
}

async function loadTataRiri() {
    const host = document.getElementById('tataPanel');
    if (!host) return;
    try {
        const res = await fetch('/api/tata');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const d = data.day, circle = data.circle || [];
        const arm = (label, p, color) => `<div class="p-2 rounded-lg bg-black/20"><div class="text-[10px] uppercase ${color}">${label}</div><div class="text-sm text-white">${p.tone} ${p.nawal}</div></div>`;
        const qColor = { Mirror: 'text-amber-300', 'Tonal Harmony': 'text-emerald-300', 'Nawal Resonance': 'text-emerald-300', Challenge: 'text-rose-300', Gift: 'text-purple-300' };
        const circleChips = circle.map(p =>
            `<span class="text-xs px-2 py-0.5 rounded-full bg-black/30 border border-white/10 ${qColor[p.quality] || 'text-gray-400'}">${p.name}${p.relation ? ` · ${p.relation}` : ''} · ${p.quality}</span>`).join(' ');
        host.innerHTML = `
            <p class="text-amber-200/90 italic mb-4">"${d.opener}"</p>
            <div class="grid grid-cols-2 md:grid-cols-5 gap-2 mb-4 max-w-2xl mx-auto">
                <div class="p-2 rounded-lg bg-amber-900/30 border border-amber-500/30"><div class="text-[10px] uppercase text-amber-400">Center</div><div class="text-sm text-white font-semibold">${d.center.tone} ${d.center.nawal}</div></div>
                ${arm('North', d.cross.north, 'text-gray-400')}
                ${arm('East · gift', d.cross.east, 'text-emerald-400')}
                ${arm('West · edge', d.cross.west, 'text-rose-400')}
                ${arm('South', d.cross.south, 'text-gray-400')}
            </div>
            <p class="text-gray-300 text-sm leading-relaxed max-w-2xl mx-auto mb-3">${d.affirmation}</p>
            <p class="text-cyan-300 text-sm italic mb-4">↳ ${d.question}</p>
            ${circle.length ? `<div class="border-t border-white/10 pt-3"><div class="text-[10px] uppercase tracking-widest text-gray-500 mb-2">the circle under today's sky</div><div class="flex flex-wrap gap-2 justify-center">${circleChips}</div></div>` : ''}
        `;
    } catch (e) {
        host.innerHTML = `<div class="text-sm text-gray-600">Tata rests — ${e.message}</div>`;
    }
}

async function weaveToday(btn) {
    btn.textContent = 'weaving…';
    try {
        const res = await fetch('/api/tata/weave', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ force: true }) });
        const data = await res.json();
        btn.textContent = data.ok ? 'woven ✓' : 'failed';
    } catch (e) { btn.textContent = 'failed'; }
    setTimeout(() => { btn.textContent = 'weave today →'; }, 2500);
}

async function loadLoreHealth() {
    const host = document.getElementById('loreHealth');
    if (!host) return;
    try {
        const res = await fetch('/api/keeper');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const s = data.report.summary;
        const stat = (value, label, color) => `
            <div>
                <div class="stat-value ${color}" style="font-size:2rem">${value}</div>
                <div class="text-xs text-gray-500 mt-1">${label}</div>
            </div>`;
        host.innerHTML =
            stat(`${s.arcCompletePct}%`, 'complete arcs', s.arcCompletePct >= 95 ? 'text-emerald-400' : 'text-amber-400') +
            stat(s.orphanLinks, 'orphan links', s.orphanLinks === 0 ? 'text-emerald-400' : 'text-amber-400') +
            stat(s.voiceFlags, 'voice flags', s.voiceFlags === 0 ? 'text-emerald-400' : 'text-amber-400') +
            stat(s.polyphonicNotes, 'polyphonic notes', 'text-pink-400');
    } catch (e) {
        host.innerHTML = `<div class="col-span-4 text-sm text-gray-600 py-2">Keeper unavailable: ${e.message}</div>`;
    }
}

function renderTodayEnergy(data) {
    const t = data.today;
    const tr = data.trecena;
    
    document.getElementById('todayDate').textContent = t.date;

    // Today's energy card
    document.getElementById('todayContent').innerHTML = `
        <div class="flex items-center gap-6">
            <div class="text-center">
                <div class="text-5xl font-extrabold text-orange-400">${t.mayan.kin}</div>
                <div class="text-lg font-semibold text-white mt-1">${t.mayan.nawal}</div>
                <div class="text-xs text-gray-500 uppercase mt-0.5">Kin</div>
            </div>
            <div class="flex-1 space-y-2">
                <div class="flex justify-between items-center">
                    <span class="text-gray-400 text-sm">Human Design</span>
                    <span class="text-white font-medium">${t.hd.type}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-400 text-sm">Strategy</span>
                    <span class="text-white font-medium">${t.hd.strategy}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-400 text-sm">Authority</span>
                    <span class="text-white font-medium">${t.hd.authority}</span>
                </div>
            </div>
        </div>
        <div class="text-sm text-gray-500 italic border-t border-gray-800 pt-3 mt-3">
            ${t.cross.center.nawal} — ${t.cross.center.english}
        </div>
        ${t.longCount ? `<div class="flex flex-wrap items-center justify-between gap-2 border-t border-gray-800 pt-3 mt-3 text-xs">
            <span class="text-gray-400">Long Count <span class="text-amber-300 font-mono tracking-wider">${t.longCount.notation}</span></span>
            <span class="text-gray-400">Haab' <span class="${t.haab && t.haab.isWayeb ? 'text-rose-300' : 'text-amber-300'}">${t.haab ? t.haab.notation : ''}${t.haab && t.haab.isWayeb ? ' ⚠ Wayeb\'' : ''}</span></span>
        </div>` : ''}
    `;

    // Trecena
    document.getElementById('trecenaDay').textContent = `Day ${tr.day} of ${tr.totalDays}`;
    document.getElementById('trecenaContent').innerHTML = `
        <div class="text-3xl font-bold text-indigo-400">${tr.nawal}</div>
        ${tr.theme ? `<div class="text-sm text-indigo-200/80 mb-1">${tr.theme}</div>` : ''}
        <div class="text-xs text-gray-500 mb-1">Day ${tr.day} of 13${tr.english ? ` · ${tr.english}` : ''}</div>
        <div class="w-full bg-gray-800 rounded-full h-2 mt-2 mb-3">
            <div class="bg-indigo-500 h-2 rounded-full transition-all" style="width: ${(tr.day / tr.totalDays) * 100}%"></div>
        </div>
        <p class="text-xs text-gray-300 leading-relaxed text-left">${tr.reading || tr.nawalMeaning}</p>
        ${tr.gift ? `<div class="flex flex-wrap gap-1.5 justify-center mt-3"><span class="px-2 py-0.5 rounded-full bg-emerald-900/40 text-emerald-300 text-[11px] border border-emerald-500/30">gift: ${tr.gift}</span><span class="px-2 py-0.5 rounded-full bg-rose-900/40 text-rose-300 text-[11px] border border-rose-500/30">shadow: ${tr.shadow}</span></div>` : ''}
    `;

    // Mayan Cross
    const c = t.cross;
    document.getElementById('crossDisplay').innerHTML = `
        <div class="inline-block">
            <div class="grid grid-cols-3 gap-4 items-center">
                <div></div>
                <div class="text-center p-4 bg-gray-800 rounded-2xl border border-orange-500/30">
                    <div class="text-xs text-orange-400 uppercase mb-1">North</div>
                    <div class="text-lg font-bold text-white">${c.north.number} ${c.north.nawal}</div>
                    <div class="text-xs text-gray-500">Conception</div>
                </div>
                <div></div>
                <div class="text-center p-4 bg-gray-800 rounded-2xl border border-purple-500/30">
                    <div class="text-xs text-purple-400 uppercase mb-1">West</div>
                    <div class="text-lg font-bold text-white">${c.west.number} ${c.west.nawal}</div>
                    <div class="text-xs text-gray-500">Challenge</div>
                </div>
                <div class="text-center p-4 bg-gray-950 rounded-2xl border border-white/20 ring-2 ring-purple-500/40">
                    <div class="text-xs text-gray-400 uppercase mb-1">Center</div>
                    <div class="text-lg font-bold text-white">${c.center.number} ${c.center.nawal}</div>
                    <div class="text-xs text-gray-500">${c.center.english}</div>
                </div>
                <div class="text-center p-4 bg-gray-800 rounded-2xl border border-emerald-500/30">
                    <div class="text-xs text-emerald-400 uppercase mb-1">East</div>
                    <div class="text-lg font-bold text-white">${c.east.number} ${c.east.nawal}</div>
                    <div class="text-xs text-gray-500">Gift</div>
                </div>
                <div></div>
                <div class="text-center p-4 bg-gray-800 rounded-2xl border border-blue-500/30">
                    <div class="text-xs text-blue-400 uppercase mb-1">South</div>
                    <div class="text-lg font-bold text-white">${c.south.number} ${c.south.nawal}</div>
                    <div class="text-xs text-gray-500">Destiny</div>
                </div>
                <div></div>
            </div>
        </div>
    `;
}

function renderStats(status) {
    if (!status.ok) return;
    document.getElementById('statNawals').textContent = status.loreEntries.nawals || 0;
    document.getElementById('statNumbers').textContent = status.loreEntries.numbers || 0;
    document.getElementById('statHDTypes').textContent = status.loreEntries.hdTypes || 0;
    document.getElementById('statSystems').textContent = (status.systems || []).length;
    document.getElementById('statProfiles').textContent = status.loreEntries.hdProfiles || 0;
}

function renderProfilePreview(profiles) {
    if (!profiles || profiles.length === 0) {
        document.getElementById('profilesPreview').innerHTML = '<div class="text-gray-600 text-sm py-4">No saved profiles yet. Use the ORIGIN Calculator to create one.</div>';
        return;
    }
    document.getElementById('profilesPreview').innerHTML = profiles.map(p => `
        <div class="p-4 bg-gray-800 rounded-xl border border-gray-700 hover:border-purple-500/40 transition-all">
            <div class="flex items-center justify-between mb-2">
                <h4 class="font-semibold text-white">${p.name}${p.relation === 'Self' ? ' <span class="text-amber-300 text-xs">★</span>' : ''}</h4>
                <span class="text-xs px-2 py-0.5 rounded-full bg-purple-900/40 text-purple-300 border border-purple-500/30">${p.tone ? p.tone + ' ' : ''}${p.nawal}</span>
            </div>
            ${p.title ? `<p class="text-sm text-gray-400">${p.title}</p>` : ''}
            <div class="flex gap-2 mt-2 text-xs text-gray-500">
                ${p.hdType ? `<span>${p.hdType}</span>` : ''}
                ${p.relation && p.relation !== 'Self' ? `<span>· ${p.relation}</span>` : ''}
            </div>
        </div>
    `).join('');
}

