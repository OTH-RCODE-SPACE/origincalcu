// ══════════════════════════════════════════════════
// ORIGIN CALCULATOR
// ══════════════════════════════════════════════════
async function calculateOrigin() {
    const date = document.getElementById('birthDate').value;
    const time = document.getElementById('birthTime').value;
    const city = document.getElementById('city').value;
    const timezone = selectedTzOffset('timezone', date);

    if (!date || !time || !city) {
        alert('Please fill in all required fields');
        return;
    }

    const btn = document.getElementById('calcBtn');
    btn.disabled = true;
    btn.innerText = 'Consulting the Codex...';

    try {
        const systems = selectedSystems();
        const gender = document.getElementById('calcGender')?.value || undefined;
        const payload = JSON.stringify({ date, time, city, timezone: parseFloat(timezone), systems, gender, evidence: true, narrate: true, interpret: true });
        const opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload };
        const [calcRes, coordRes] = await Promise.all([
            fetch('/api/calculate', opts),
            fetch('/api/coordinate', opts),
        ]);
        const data = await calcRes.json();
        const coord = await coordRes.json();
        if (!data.ok) throw new Error(data.error);
        window._lastSystems = systems;
        displayBlueprint(data, coord.ok ? coord.coordinate : null);
        loadTransits({ date, time, city, timezone: parseFloat(timezone) });
    } catch (error) {
        console.error(error);
        alert('Error consulting codex: ' + error.message);
    } finally {
        btn.disabled = false;
        btn.innerText = 'Consult the Origin Codex';
    }
}

// ── The Weave: findings from the reading engine ──
const FINDING_STYLES = {
    identity:   { border: 'border-indigo-500/40', label: 'text-indigo-300', icon: '🧬', title: 'One string, many hats' },
    resonance:  { border: 'border-emerald-500/40', label: 'text-emerald-300', icon: '🔔', title: 'Resonance — independent agreement' },
    dissonance: { border: 'border-amber-500/40', label: 'text-amber-300', icon: '⚡', title: 'Dissonance — a tension to hold' },
    polyphony:  { border: 'border-pink-500/40', label: 'text-pink-300', icon: '🗣️', title: 'Polyphony — divergent vocabularies' },
};

// Prose comes from the tongue (core/language/tongue.js) — the panel styles it,
// it never composes it. The fallback is bare quoted claims, not a sentence.
const narrationLine = (f) => f.narration?.line || (f.claims || []).join(' · ');

// A collapsed "sources" drawer beneath a finding — the cited corpus quotes the
// reading rests on. Renders nothing when the finding carries no evidence.
function renderEvidence(evidence) {
    if (!evidence || !evidence.length) return '';
    const items = evidence.map(e => `
        <div class="mt-2">
            <span class="text-gray-300 italic">“${e.quote}”</span>
            <span class="text-gray-600"> — ${e.source}${e.locator ? ', ' + e.locator : ''}</span>
        </div>`).join('');
    return `<details class="mt-3 text-xs text-gray-500">
        <summary class="cursor-pointer hover:text-gray-300 select-none">📜 sources</summary>
        <div class="mt-1 space-y-1 pl-3 border-l border-gray-700">${items}</div>
    </details>`;
}

// One finding card — used by the full-weave grid and by each Weaving block's
// proof drawer (the story is the message; these cards are its evidence).
function findingCard(f) {
    const s = FINDING_STYLES[f.kind] || FINDING_STYLES.identity;
    let body = '';
    if (f.kind === 'identity') {
        body = `<div class="text-white font-semibold mb-1">${f.body === 'ascendant' ? 'Rising' : f.body === 'moon-vedic' ? 'The Moon, two zodiacs' : f.body[0].toUpperCase() + f.body.slice(1)}</div>
                <ul class="text-sm text-gray-300 space-y-1">${f.hats.map(h => `<li>· ${h}</li>`).join('')}</ul>`;
    } else if (f.kind === 'resonance') {
        body = `<div class="text-white font-semibold mb-1">${f.value}${f.axis ? ` <span class="text-xs text-gray-500">(${f.axis})</span>` : ''}</div>
                <p class="text-sm text-gray-300">${narrationLine(f)}</p>`;
    } else if (f.kind === 'dissonance') {
        body = `<p class="text-sm text-gray-300">${narrationLine(f)}</p>
                ${f.medicine ? `<p class="text-xs text-amber-200/80 italic mt-2">${f.medicine}</p>` : ''}`;
    } else if (f.kind === 'polyphony') {
        const rows = ['shadow', 'gift', 'siddhi'].map(k =>
            `<tr><td class="pr-3 text-gray-500">${k}</td><td class="pr-3 text-white">${f.voices.codex[k] || '—'}</td><td class="text-pink-200">${f.voices.engine[k] || '—'}</td></tr>`).join('');
        body = `<div class="text-white font-semibold mb-2">Gene Key ${f.archetype}</div>
                <table class="text-xs"><tr class="text-gray-500"><td></td><td class="pr-3">codex voice</td><td>engine voice</td></tr>${rows}</table>
                <p class="text-xs text-gray-500 mt-2 italic">${narrationLine(f)}</p>`;
    }
    return `<div class="p-5 bg-gray-900 rounded-2xl border ${s.border}">
        <div class="text-xs uppercase tracking-widest ${s.label} mb-2">${s.icon} ${s.title}</div>
        ${body}
        ${renderEvidence(f.evidence)}
    </div>`;
}

// ── The Mythographer: the story leads; findings are its proof ──
// The prose is composed server-side (core/language/mythographer.js) from the
// vault's own lore fields; each block carries `proof` — indexes into the
// reading's findings — rendered here as a drawer of the cards it rests on.
function renderInterpretation(blocks, findings = []) {
    if (!blocks || !blocks.length) return '';
    const paras = blocks.map(b => {
        const proofCards = (b.proof || []).map(i => findings[i]).filter(Boolean).map(findingCard).join('');
        const mirror = b.mirror ? `
            <div class="mt-4 pl-4 border-l-2 border-violet-500/40">
                <p class="prose-book text-[13px] leading-relaxed text-violet-100/80 italic">
                    <span class="text-violet-300/70 not-italic text-xs uppercase tracking-widest mr-1">In the old stories</span><br>
                    “${b.mirror.passage}”
                </p>
                <details class="mt-1.5 text-xs text-gray-600">
                    <summary class="cursor-pointer hover:text-violet-300 select-none">— ${b.mirror.myth}${b.mirror.tradition ? `, ${b.mirror.tradition}` : ''}</summary>
                    <div class="mt-1 pl-3 text-gray-500">${b.mirror.why}. <span class="text-gray-600">A mirror, not a measurement — ${b.mirror.note}</span></div>
                </details>
            </div>` : '';
        const inq = b.inquiry ? renderInquiry(b.inquiry) : '';
        return `
        <div class="p-6 bg-gray-900/70 rounded-2xl border border-amber-500/20">
            <div class="text-xs uppercase tracking-[0.25em] text-amber-300/90 mb-2">${b.theme}</div>
            <p class="prose-book text-gray-200 leading-relaxed">${b.prose}</p>
            ${mirror}
            ${inq}
            ${proofCards ? `<details class="mt-3 text-xs">
                <summary class="cursor-pointer text-gray-500 hover:text-gray-300 select-none">🕸️ the proof — detected, not asserted</summary>
                <div class="mt-3 space-y-3">${proofCards}</div>
            </details>` : ''}
            <details class="mt-2 text-xs text-gray-600">
                <summary class="cursor-pointer hover:text-gray-400 select-none">woven from</summary>
                <div class="mt-1 pl-3 border-l border-gray-700 text-gray-500">${(b.sources || []).join(' · ')}</div>
            </details>
        </div>`;
    }).join('');
    return `<div>
        <h3 class="text-2xl font-bold text-white mb-1">📖 The Weaving — what it means</h3>
        <p class="text-gray-500 text-sm mb-4">Composed, not generated — every image below is quoted from the codex's own lore; the Mythographer only arranges. Open a proof drawer to see the detections a paragraph rests on.</p>
        <div class="space-y-4 stagger">${paras}</div>
    </div>`;
}

// The reading asks back (W3). Attest inquiries post the answer to the existing
// /api/attested (Self-scoped); contemplate inquiries carry the question to the
// journal. No new endpoint — the attested pipeline already meets the chart.
function renderInquiry(inq) {
    const q = _escHtml(inq.question);
    if (inq.kind === 'contemplate') {
        return `<div class="mt-4 pt-3 border-t border-gray-800/60">
            <p class="text-sm text-indigo-100/70 italic">❔ ${q}</p>
            <button onclick="switchView('daybook')" class="mt-2 text-xs px-3 py-1.5 rounded-full bg-indigo-900/40 text-indigo-200 border border-indigo-500/30 hover:bg-indigo-900/60">✍ Carry to the journal</button>
        </div>`;
    }
    const opts = inq.options.map(o =>
        `<button onclick="answerInquiry('${inq.axis}','${_escAttr(o.value)}',this)" class="text-xs px-3 py-1.5 rounded-full bg-purple-900/30 text-purple-200 border border-purple-500/30 hover:bg-purple-900/60 transition-all">${_escHtml(o.label)}</button>`).join(' ');
    return `<div class="mt-4 pt-3 border-t border-gray-800/60">
        <p class="text-sm text-indigo-100/70 italic mb-2">❔ ${q}</p>
        <div class="flex flex-wrap gap-1.5">${opts}</div>
        <p class="inquiry-ack text-xs text-emerald-300/80 mt-2 hidden"></p>
    </div>`;
}

async function answerInquiry(axis, value, btn) {
    const wrap = btn.closest('div').parentElement;
    const ack = wrap.querySelector('.inquiry-ack');
    try {
        const res = await fetch('/api/attested', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ axis, value }),
        });
        const data = await res.json();
        wrap.querySelectorAll('button').forEach(b => b.classList.remove('ring-2', 'ring-purple-400'));
        btn.classList.add('ring-2', 'ring-purple-400');
        if (ack) {
            ack.classList.remove('hidden');
            ack.textContent = data.ok
                ? `Kept — your testimony now meets the chart in ${data.findings.length} place${data.findings.length === 1 ? '' : 's'} of your Self weave.`
                : (data.reason === 'no-self' ? 'Weave yourself as Self to keep this answer.' : 'Could not keep that.');
        }
    } catch (e) {
        if (ack) { ack.classList.remove('hidden'); ack.textContent = 'Could not reach the vault.'; }
    }
}

function renderFindings(findings) {
    if (!findings || !findings.length) return '';
    const cards = findings.map(findingCard).join('');
    return `<div>
        <h3 class="text-2xl font-bold text-white mb-4">🕸️ The Weave</h3>
        <p class="text-gray-500 text-sm mb-4">Every card below was detected, not asserted — resonance and dissonance only count when independent systems arrive there separately.</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 stagger">${cards}</div>
    </div>`;
}

// ── The title page — one hero: the ORIGIN Name over the elder's short story ──
function renderTitlePage(data, locationLine = '') {
    const n = data.originName;
    const synthesisParas = String(data.synthesis || '').split('\n\n')
        .map(p => `<p class="text-lg md:text-xl font-medium text-white leading-relaxed">${p}</p>`).join('');
    const nameBlock = n ? `
        <div class="pb-4 border-b border-white/10 mb-2">
            <div class="text-2xl md:text-3xl font-bold text-amber-200 tracking-wide" style="font-variant:small-caps">${String(n.title || '').toLowerCase()}</div>
            ${n.epithet ? `<div class="text-sm italic text-amber-100/70 mt-1">${n.epithet}</div>` : ''}
            ${n.essence ? `<p class="text-sm text-indigo-100/80 mt-3 max-w-2xl mx-auto">${n.essence}</p>` : ''}
            ${n.line ? `<div class="text-[11px] text-indigo-200/50 mt-2 tracking-widest">${n.line}</div>` : ''}
        </div>` : '';
    return `
        <div class="bg-gradient-to-br from-indigo-900 via-purple-900 to-orange-900 p-8 rounded-3xl border border-white/20 shadow-2xl text-center space-y-4">
            <h3 class="text-sm uppercase tracking-[0.3em] text-indigo-300 mb-1">Your Origin Story</h3>
            ${nameBlock}
            <p class="text-xs italic text-indigo-200/60 mb-4">— as the elders would read the sky of your arrival —</p>
            ${synthesisParas}
            ${locationLine}
        </div>`;
}

// ── Spine threads: each luminary read through the 64-codon spine ──
function renderSpine(coordinate) {
    if (!coordinate) return '';
    const rows = ['sun', 'moon', 'ascendant', 'midheaven']
        .filter(b => coordinate.bodies?.[b]?.spine)
        .map(b => {
            const body = coordinate.bodies[b];
            const s = body.spine;
            const label = b === 'ascendant' ? 'Rising' : b === 'midheaven' ? 'Midheaven' : b[0].toUpperCase() + b.slice(1);
            return `<div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
                <div class="flex justify-between items-baseline mb-1">
                    <span class="text-white font-semibold">${label}</span>
                    <span class="text-xs text-gray-500">${body.sign} ${body.degree || ''}</span>
                </div>
                <div class="text-sm text-violet-300">Gate ${s.keyLine} — ${s.name} <span class="text-gray-500">· ${s.center}</span></div>
                <div class="text-sm text-gray-400">☯ ${s.hexagram.name}</div>
                <div class="text-xs text-gray-500 mt-1">${s.geneKey.shadow} → <span class="text-emerald-400">${s.geneKey.gift}</span> → ${s.geneKey.siddhi}</div>
            </div>`;
        }).join('');
    if (!rows) return '';
    return `<div class="bg-gray-900 p-8 rounded-3xl border border-violet-500/30 shadow-xl">
        <h3 class="text-2xl font-bold text-violet-400 flex items-center gap-2 mb-4"><span>🧵</span> The Spine</h3>
        <p class="text-gray-500 text-xs mb-4">One degree, three tongues: gate = hexagram = Gene Key.</p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${rows}</div>
    </div>`;
}

// ── Transits: where today's sky touches this design ──
// ── Transit synthesis ───────────────────────────────────────────────────────
// What each transiting body presses on when it crosses a natal gate.
const TRANSIT_BODY_LENS = {
    sun: 'your core identity and vitality',
    moon: 'your moods, instincts, and what you need to feel safe',
    mercury: 'how you think, learn, and put things into words',
    venus: 'what you value and who you draw close',
    mars: 'your drive and the way you assert yourself',
    jupiter: 'where life wants to expand and find meaning',
    saturn: 'discipline, limits, and the slow work of time',
    uranus: 'sudden insight and the urge to break the old form',
    neptune: 'dream, intuition, and the dissolving of edges',
    pluto: 'deep transformation and what is ready to be released',
    northnode: 'your growth-edge — the direction your soul is leaning',
    southnode: 'old gifts and familiar patterns you already carry',
    earth: 'your grounding and the body that carries you',
    chiron: 'the tender wound that is becoming your medicine',
};
// The six lines, read as archetypes (the digit after the dot in a key-line).
const LINE_KEYNOTE = {
    '1': 'a 1st line — go to the root and build the foundation before you move',
    '2': 'a 2nd line — a natural gift that others have to call out of you',
    '3': 'a 3rd line — wisdom won by trial, error, and bumping into things',
    '4': 'a 4th line — it travels through your friendships and your network',
    '5': 'a 5th line — others project onto you and look to you to solve it',
    '6': 'a 6th line — the role model, stepping back for the long view',
};

// Weave the available threads (body + gate/line + Gene Key sequence + the fact
// that it lands on the natal chart) into a short reading. Pure client-side.
function synthActivation(a) {
    const key = String(a.body || '').toLowerCase().replace(/[^a-z]/g, '');
    const lens = TRANSIT_BODY_LENS[key] || 'this part of your design';
    const line = String(a.keyLine || '').split('.')[1];
    const lineNote = LINE_KEYNOTE[line];
    const gk = a.geneKey || {};
    const parts = [];
    parts.push(`<p>As <b class="text-cyan-300">${a.body}</b> crosses your Gate ${a.keyLine} — <b>${a.name}</b>, the sky is pressing on <b>${lens}</b>${a.theme ? `. The current running here is <i>${a.theme}</i>` : ''}.</p>`);
    if (lineNote) parts.push(`<p>This is ${lineNote}.</p>`);
    if (gk.shadow && gk.gift) {
        parts.push(`<p>Its path runs <b>${gk.shadow}</b> → <b>${gk.gift}</b>${gk.siddhi ? ` → <b>${gk.siddhi}</b>` : ''}. The invitation today is to notice where <b>${gk.shadow}</b> still has its grip, and to lean — even a degree — toward <b>${gk.gift}</b>${gk.siddhi ? `. Held long enough, that same current opens all the way to <b>${gk.siddhi}</b>` : ''}.</p>`);
    }
    parts.push(`<p class="text-gray-500">Because this lands directly on a gate you were born with, it isn't passing weather — it's the sky sounding a note already written into your design.</p>`);
    return parts.join('');
}

// A bridge is a channel that comes online *only* while a transiting body sits on
// its far gate — a temporary circuit between sky and natal. Weave that meaning.
function synthBridge(b) {
    const key = String(b.body || '').toLowerCase().replace(/[^a-z]/g, '');
    const lens = TRANSIT_BODY_LENS[key] || 'this part of your design';
    const parts = [];
    parts.push(`<p>Right now <b class="text-cyan-300">${b.body}</b> is parked on Gate ${b.transitGate}, the missing half of your natal Gate ${b.natalGate}. Together they close the <b>Channel of ${b.channel}</b>${b.theme ? ` — <i>${b.theme}</i>` : ''}.</p>`);
    parts.push(`<p>You carry one end of this circuit but not the other, so it normally stays quiet. While ${b.body} holds that far gate, the whole channel lights up: ${b.body}'s passage lends you <b>${lens}</b>, and for as long as it lasts you can act through a definition you don't usually have.</p>`);
    parts.push(`<p class="text-gray-500">Use it while the window is open — a bridged channel is borrowed wiring, not native. When the body moves on, the channel goes dark again.</p>`);
    return parts.join('');
}

// Expand/collapse a card's synthesized reading. Works for both activation and
// bridge cards (same .actReading / .actHint structure).
function toggleActivation(card) {
    const reading = card.querySelector('.actReading');
    if (!reading) return;
    const closed = reading.classList.toggle('hidden');   // true => now hidden
    const hint = card.querySelector('.actHint');
    if (hint) hint.textContent = closed ? 'tap to read' : 'tap to close';
    card.classList.toggle('ring-1', !closed);
    card.classList.toggle('ring-cyan-400/40', !closed);
}

async function loadTransits(natal, panelId = 'transitPanel') {
    const el = document.getElementById(panelId);
    if (!el) return;
    el.classList.remove('hidden');
    try {
        const res = await fetch('/api/transit', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ natal })
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const t = data.transit;
        const acts = (t.activations || []).map(a =>
            `<div onclick="toggleActivation(this)" class="group p-3 bg-gray-800 rounded-xl border border-gray-700 text-sm cursor-pointer hover:border-cyan-500/40 transition-all">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <span class="text-cyan-300 font-semibold">${a.body}</span> sits on your Gate ${a.keyLine} — ${a.name}
                        <span class="text-xs text-gray-500 block">${a.geneKey?.shadow || ''} → ${a.geneKey?.gift || ''} → ${a.geneKey?.siddhi || ''}</span>
                    </div>
                    <span class="actHint text-[10px] uppercase tracking-widest text-cyan-400/50 group-hover:text-cyan-400/90 whitespace-nowrap shrink-0 mt-0.5">tap to read</span>
                </div>
                <div class="actReading hidden mt-3 pt-3 border-t border-gray-700/70 text-[13px] leading-relaxed space-y-2 text-gray-300">${synthActivation(a)}</div>
            </div>`).join('');
        const bridges = (t.bridges || []).map(b =>
            `<div onclick="toggleActivation(this)" class="group p-3 bg-gray-800 rounded-xl border border-gray-700 text-sm cursor-pointer hover:border-cyan-500/40 transition-all">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <span class="text-cyan-300 font-semibold">${b.body}</span> at Gate ${b.transitGate} completes your Gate ${b.natalGate} → <span class="text-white">Channel of ${b.channel}</span>
                        <span class="text-xs text-gray-500 block">${b.theme}</span>
                    </div>
                    <span class="actHint text-[10px] uppercase tracking-widest text-cyan-400/50 group-hover:text-cyan-400/90 whitespace-nowrap shrink-0 mt-0.5">tap to read</span>
                </div>
                <div class="actReading hidden mt-3 pt-3 border-t border-gray-700/70 text-[13px] leading-relaxed space-y-2 text-gray-300">${synthBridge(b)}</div>
            </div>`).join('');
        // Elemental weather — today's sky speaking the claim language against
        // this design. The sentence comes from the tongue; this styles it.
        const weatherLine = (f) => {
            const dis = f.kind === 'dissonance';
            const icon = dis ? '⇄' : '↔';
            const tone = dis ? 'text-amber-300' : 'text-cyan-300';
            return `<div class="flex items-start gap-2 text-sm">
                <span class="${tone} mt-0.5">${icon}</span>
                <span class="text-gray-300">${narrationLine(f)}${f.narration?.medicine ? ` <span class="text-amber-200/70 italic">— ${f.narration.medicine}</span>` : ''}</span>
            </div>`;
        };
        const weather = (data.weather || []).slice(0, 6).map(weatherLine).join('');
        const weatherHtml = weather ? `
            <div class="mt-4 pt-4 border-t border-gray-800">
                <div class="text-xs uppercase tracking-widest text-cyan-300/80 mb-3">🌤️ Elemental weather</div>
                <div class="space-y-2">${weather}</div>
            </div>` : '';
        const L = t.lunar;
        // Each moon card opens its full enriched reading: the phase cards open the
        // moon-phase note, the lunar-return card opens the natal Moon sign's note.
        const q = (s) => String(s).replace(/'/g, "\\'");   // safe inside a single-quoted JS arg
        const moonCard = (label, room, name, title, headline, sub) => {
            const clickable = !!name;
            const open = clickable ? `onclick="openNote('${q(room)}', '${q(name)}', '${q(title)}')"` : '';
            return `<div ${open} class="group p-3 bg-gray-800 rounded-xl border border-indigo-500/20 ${clickable ? 'cursor-pointer hover:border-indigo-400/50 transition-all' : ''}">
                <div class="flex items-start justify-between gap-2">
                    <div class="text-[10px] uppercase tracking-widest text-gray-500 mb-1">${label}</div>
                    ${clickable ? `<span class="text-[10px] uppercase tracking-widest text-indigo-400/50 group-hover:text-indigo-400/90 whitespace-nowrap shrink-0">tap to read</span>` : ''}
                </div>
                <div class="text-white">${headline}</div>
                ${sub ? `<div class="text-xs text-indigo-300/80 mt-1">${sub}</div>` : ''}
            </div>`;
        };
        const lunarHtml = L ? `
            <div class="mt-4 pt-4 border-t border-gray-800">
                <div class="text-xs uppercase tracking-widest text-indigo-300/80 mb-3">🌙 The Moon now</div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                    ${L.current ? moonCard('Sky tonight', 'moon-phases', L.current.phase.name, L.current.phase.name,
                        `${L.current.phase.glyph} ${L.current.phase.name} <span class="text-gray-500">· ${L.current.phase.illumination}% lit</span>`,
                        L.current.relation ? `${L.current.relation.kind} to your natal ${L.natal?.glyph || ''}` : '') : ''}
                    ${L.progressed ? moonCard(`Progressed soul-phase · age ${L.progressed.ageYears}`, 'moon-phases', L.progressed.phase.name, L.progressed.phase.name,
                        `${L.progressed.phase.glyph} ${L.progressed.phase.name}`,
                        L.progressed.returned ? 'a full progressed return — a new inner cycle' : `${L.progressed.movement?.kind || ''} from your natal ${L.natal?.glyph || ''}`) : ''}
                    ${L.nextReturn ? moonCard('Next lunar return', 'zodiac', L.nextReturn.natalMoonSign, L.nextReturn.natalMoonSign ? `${L.nextReturn.natalMoonSign} — your natal Moon` : '',
                        `${L.nextReturn.date}`,
                        `in ${L.nextReturn.daysAway} day${L.nextReturn.daysAway === 1 ? '' : 's'} · Moon home to ${L.nextReturn.natalMoonSign || 'its natal seat'}`) : ''}
                </div>
            </div>` : '';
        el.innerHTML = `
            <h3 class="text-2xl font-bold text-cyan-400 flex items-center gap-2 mb-2"><span>🌠</span> Today's Sky on This Design</h3>
            <p class="text-xs text-gray-500 mb-4">${t.date} · kin ${t.tzolkin.currentKin} ${t.tzolkin.current.tone} ${t.tzolkin.current.nawal} vs natal kin ${t.tzolkin.natalKin} — <span class="text-cyan-300">${t.tzolkin.resonance.quality}</span>: ${t.tzolkin.resonance.effect}</p>
            ${acts ? `<div class="mb-3"><div class="text-xs uppercase tracking-widest text-gray-500 mb-2">Activations</div><div class="grid grid-cols-1 md:grid-cols-2 gap-3">${acts}</div></div>` : ''}
            ${bridges ? `<div><div class="text-xs uppercase tracking-widest text-gray-500 mb-2">Bridged channels</div><div class="grid grid-cols-1 md:grid-cols-2 gap-3">${bridges}</div></div>` : ''}
            ${!acts && !bridges ? '<p class="text-gray-600 text-sm">No direct activations today — a quiet sky.</p>' : ''}
            ${weatherHtml}
            ${lunarHtml}`;
    } catch (e) {
        el.innerHTML = `<p class="text-gray-600 text-sm">Transits unavailable: ${e.message}</p>`;
    }
}

const CHINESE_GLYPH = { Rat: '🐀', Ox: '🐂', Tiger: '🐅', Rabbit: '🐇', Dragon: '🐉', Snake: '🐍', Horse: '🐎', Goat: '🐐', Monkey: '🐒', Rooster: '🐓', Dog: '🐕', Pig: '🐖' };
const BAZI_ELEMENT_COLOR = { Wood: 'emerald', Fire: 'red', Earth: 'amber', Metal: 'slate', Water: 'sky' };

// The Four Pillars (八字) chart: Year·Month·Day·Hour stem/branch columns, the
// Day Master, and the five-element distribution across the eight characters.
function renderBazi(b) {
    const c = (el) => BAZI_ELEMENT_COLOR[el] || 'gray';
    const pill = (el) => `<span class="px-2 py-0.5 rounded-full bg-${c(el)}-900/40 text-${c(el)}-300 text-xs border border-${c(el)}-500/30">${el}</span>`;
    const col = (p, label, isDay) => `
        <div class="flex-1 text-center p-2 ${isDay ? 'rounded-xl ring-1 ring-red-400/50 bg-red-900/10' : ''}">
            <div class="text-[10px] uppercase tracking-widest text-gray-500 mb-1">${label}${isDay ? ' · 日主' : ''}</div>
            <div class="text-[10px] text-amber-300/70 h-3 leading-none">${isDay ? 'self' : (p.stemGod ? p.stemGod.cn : '')}</div>
            <div class="text-3xl text-${c(p.stemElement)}-300 font-bold leading-none">${p.stemCn}</div>
            <div class="text-[10px] text-gray-500 mb-1">${p.stem} · ${p.stemElement}</div>
            <div class="text-3xl text-${c(p.branchElement)}-300/90 font-bold leading-none">${p.branchCn}</div>
            <div class="text-[10px] text-gray-500">${p.branch} · ${p.animal}</div>
            <div class="text-[10px] text-gray-600 h-3 leading-none">${p.branchGod ? p.branchGod.cn : ''}</div>
        </div>`;
    const counts = b.elementCounts;
    const max = Math.max(...Object.values(counts), 1);
    const bars = Object.entries(counts).map(([el, n]) => `
        <div class="flex items-center gap-2">
            <span class="w-12 text-xs text-${c(el)}-300">${el}</span>
            <div class="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden"><div class="h-full bg-${c(el)}-500" style="width:${(n / max) * 100}%"></div></div>
            <span class="w-4 text-xs text-gray-500 text-right">${n}</span>
        </div>`).join('');
    const dm = b.dayMaster;
    const strColor = { Strong: 'text-orange-300', Balanced: 'text-emerald-300', Weak: 'text-sky-300' }[dm.strength] || 'text-gray-300';
    // The named Ten Gods present across the chart's stems (the day stem is self).
    const gods = [b.year.stemGod, b.month.stemGod, b.hasTime ? b.hour.stemGod : null]
        .filter(Boolean).map(g => `<span class="text-xs text-gray-400">${g.en} <span class="text-gray-600">${g.cn}</span></span>`).join('<span class="text-gray-700 mx-1">·</span>');
    return `
        <div class="mt-6 pt-6 border-t border-gray-800">
            <div class="flex items-baseline justify-between mb-3 flex-wrap gap-1">
                <h4 class="text-sm uppercase tracking-widest text-red-300/80">Four Pillars · 八字</h4>
                <span class="text-xs text-gray-500">Day Master: <span class="text-white font-medium">${dm.label}</span> ${dm.stemCn} · <span class="${strColor} font-medium">${dm.strength}</span> <span class="text-gray-600">(${dm.ratio}% support)</span></span>
            </div>
            <div class="flex gap-1 bg-gray-800/40 rounded-2xl p-2 mb-4">
                ${col(b.year, 'Year')}${col(b.month, 'Month')}${col(b.day, 'Day', true)}${b.hasTime ? col(b.hour, 'Hour') : '<div class="flex-1 self-center text-center p-2 text-[10px] text-gray-600">Hour<br>(needs birth time)</div>'}
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                    <div class="text-[10px] uppercase tracking-widest text-gray-500 mb-2">Five elements</div>
                    <div class="space-y-1.5">${bars}</div>
                </div>
                <div>
                    <div class="text-[10px] uppercase tracking-widest text-gray-500 mb-2">Balance · 用神</div>
                    <p class="text-sm ${strColor} mb-2">${dm.label} is <span class="font-semibold">${dm.strength.toLowerCase()}</span>${dm.strength === 'Strong' ? ' — it can spend itself; lean into what drains it.' : dm.strength === 'Weak' ? ' — it needs feeding; lean into what supports it.' : ' — fairly even; nudge toward what it lacks.'}</p>
                    <div class="flex flex-wrap items-center gap-1.5 mb-1.5"><span class="text-xs text-emerald-400/80 w-14">favor</span>${dm.favorable.map(pill).join(' ')}</div>
                    <div class="flex flex-wrap items-center gap-1.5"><span class="text-xs text-rose-400/80 w-14">temper</span>${dm.unfavorable.map(pill).join(' ')}</div>
                    ${gods ? `<div class="text-[10px] uppercase tracking-widest text-gray-500 mt-3 mb-1">Ten Gods · 十神</div><div class="flex flex-wrap gap-x-1 gap-y-0.5">${gods}</div>` : ''}
                </div>
            </div>
            <p class="text-xs text-gray-500 mt-3">Strongest <span class="text-${c(b.dominant)}-300">${b.dominant}</span>${b.missing.length ? ` · missing <span class="text-gray-400">${b.missing.join(', ')}</span>` : ' · all five present'}. <span class="text-gray-600">扶抑 support-or-restrain method; month uses fixed solar-term dates (±1–2 days).</span></p>
            ${renderLuck(b.luck, c)}
        </div>`;
}

// The Luck Pillars (大運) timeline — decade cycles, each tinted by whether it
// feeds (favor) or drains (temper) the Day Master.
function renderLuck(L, c) {
    if (!L) return '';
    const tint = { favor: 'border-emerald-500/40 bg-emerald-900/15', temper: 'border-rose-500/40 bg-rose-900/15', neutral: 'border-gray-700 bg-gray-800/40' };
    const dot = { favor: '<span class="text-emerald-400">▲ favor</span>', temper: '<span class="text-rose-400">▼ temper</span>', neutral: '<span class="text-gray-600">○</span>' };
    const cells = L.pillars.map(p => `
        <div class="shrink-0 w-[4.5rem] text-center p-2 rounded-xl border ${tint[p.favor]}">
            <div class="text-[10px] text-gray-500">${p.fromAge}–${p.toAge}</div>
            <div class="text-2xl text-${c(p.stemElement)}-300 font-bold leading-tight">${p.stemCn}</div>
            <div class="text-2xl text-${c(p.branchElement)}-300/90 font-bold leading-tight">${p.branchCn}</div>
            <div class="text-[9px] text-gray-500 mt-0.5">${p.animal}</div>
            <div class="text-[9px] text-amber-300/70">${p.stemGod.cn}</div>
        </div>`).join('');
    return `
        <div class="mt-5 pt-5 border-t border-gray-800">
            <div class="flex items-baseline justify-between mb-3 flex-wrap gap-1">
                <h4 class="text-sm uppercase tracking-widest text-red-300/80">Luck Pillars · 大運</h4>
                <span class="text-xs text-gray-500">${L.direction} · starts age ${L.startAge}${L.assumedGender ? ' · <span class="text-amber-400/80">set gender for accuracy</span>' : ` · ${L.gender}`}</span>
            </div>
            <div class="flex gap-2 overflow-x-auto pb-2">${cells}</div>
            <p class="text-xs text-gray-600 mt-2">Each ${'≈'}10-year cycle, stepping from the Month pillar. Green decades feed your Day Master; red ones tax it.</p>
        </div>`;
}

// ── The natal chart wheel (SVG) ─────────────────────────────────────────────
// A zodiac-fixed wheel: 0° Aries at the left, signs counterclockwise. Planets
// are placed by ecliptic longitude; the engine's pre-computed aspects are drawn
// as lines across the centre, coloured by harmony/tension.
const PLANET_GLYPH = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', ascendant: 'Asc', midheaven: 'MC', northnode: '☊', southnode: '☋', chiron: '⚷' };
const SIGN_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const ELEMENT_HUE = ['#f87171', '#a3a3a3', '#fbbf24', '#a3a3a3', '#f87171', '#a3a3a3', '#fbbf24', '#38bdf8', '#f87171', '#a3a3a3', '#fbbf24', '#38bdf8']; // by sign, fire/air/earth/water-ish
const ASPECT_COLOR = { trine: '#34d399', sextile: '#34d399', square: '#f43f5e', opposition: '#f43f5e', conjunction: '#fbbf24', quincunx: '#9ca3af', semisextile: '#9ca3af' };

function renderNatalWheel(astro) {
    if (!astro) return '';
    const C = 180, Router = 172, Rsign = 142, Rplanet = 118, Rhub = 104;
    const pos = (lon, r) => { const a = (180 - lon) * Math.PI / 180; return [C + r * Math.cos(a), C - r * Math.sin(a)]; };
    const num = (b) => (b && typeof b.longitude === 'number') ? b.longitude : null;

    // Gather every body with a longitude.
    const points = {};
    if (num(astro.sun) != null) points.sun = astro.sun.longitude;
    if (num(astro.moon) != null) points.moon = astro.moon.longitude;
    if (num(astro.rising) != null) points.ascendant = astro.rising.longitude;
    if (num(astro.midheaven) != null) points.midheaven = astro.midheaven.longitude;
    for (const [k, v] of Object.entries(astro.planets || {})) if (num(v) != null) points[k] = v.longitude;

    // Outer ring + 12 sign sectors.
    let svg = `<circle cx="${C}" cy="${C}" r="${Router}" fill="none" stroke="#374151" stroke-width="1"/>`;
    svg += `<circle cx="${C}" cy="${C}" r="${Rsign}" fill="none" stroke="#374151" stroke-width="1"/>`;
    svg += `<circle cx="${C}" cy="${C}" r="${Rhub}" fill="none" stroke="#1f2937" stroke-width="1"/>`;
    for (let i = 0; i < 12; i++) {
        const [x1, y1] = pos(i * 30, Rsign), [x2, y2] = pos(i * 30, Router);
        svg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#374151" stroke-width="1"/>`;
        const [gx, gy] = pos(i * 30 + 15, (Rsign + Router) / 2);
        svg += `<text x="${gx.toFixed(1)}" y="${(gy + 5).toFixed(1)}" text-anchor="middle" font-size="15" fill="${ELEMENT_HUE[i]}">${SIGN_GLYPHS[i]}</text>`;
    }

    // Aspect lines across the hub.
    for (const a of (astro.aspects || [])) {
        const l1 = points[a.planet1], l2 = points[a.planet2];
        if (l1 == null || l2 == null) continue;
        const [x1, y1] = pos(l1, Rhub), [x2, y2] = pos(l2, Rhub);
        const col = ASPECT_COLOR[a.aspect] || '#6b7280';
        svg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="1" opacity="0.5"/>`;
    }

    // Planet markers.
    for (const [name, lon] of Object.entries(points)) {
        const [dx, dy] = pos(lon, Rsign - 8);                 // tick on the ring
        const [px, py] = pos(lon, Rplanet);                   // glyph
        svg += `<line x1="${dx.toFixed(1)}" y1="${dy.toFixed(1)}" x2="${pos(lon, Rhub)[0].toFixed(1)}" y2="${pos(lon, Rhub)[1].toFixed(1)}" stroke="#4b5563" stroke-width="0.5" opacity="0.4"/>`;
        svg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="11" fill="#0b1120" stroke="#475569" stroke-width="1"/>`;
        const isAngle = name === 'ascendant' || name === 'midheaven';
        svg += `<text x="${px.toFixed(1)}" y="${(py + (isAngle ? 3 : 5)).toFixed(1)}" text-anchor="middle" font-size="${isAngle ? 8 : 13}" fill="${isAngle ? '#fbbf24' : '#e0e7ff'}">${PLANET_GLYPH[name] || name[0].toUpperCase()}</text>`;
    }
    return `<svg viewBox="0 0 360 360" class="w-full max-w-md mx-auto" xmlns="http://www.w3.org/2000/svg">${svg}</svg>`;
}

// ── I Ching hexagram — the Unicode hexagram is the King Wen 6-line figure.
function renderHexagram(iching) {
    if (!iching || !iching.number) return '';
    const glyph = String.fromCodePoint(0x4DC0 + (iching.number - 1));
    return `<div class="flex flex-col items-center mt-2">
        <div class="leading-none text-emerald-200" style="font-size:96px">${glyph}</div>
        <div class="text-xs text-gray-500 mt-1">Hexagram ${iching.number} · read bottom to top</div>
    </div>`;
}

// ── Mayan Cross — the five directions rendered with the carved glyph images.
const NAWAL_IMG = { Imox: 'D01-Imix', "Iq'": 'D02-Ik', "Aq'ab'al": 'D03-Akbal', "K'at": 'D04-Kan', Kan: 'D05-Chikchan', Kame: 'D06-Kimi', Kej: 'D07-Manik', "Q'anil": 'D08-Lamat', Toj: 'D09-Muluk', "Tz'i'": 'D10-Ok', "B'atz'": 'D11-Chuwen', E: 'D12-Eb', Aj: 'D13-Ben', Ix: 'D14-Ix', "Tz'ikin": 'D15-Men', Ajmaq: 'D16-Kib', "No'j": 'D17-Kaban', Tijax: 'D18-Etznab', Kawoq: 'D19-Kawak', Ajpu: 'D20-Ajaw' };
function crossCell(p, label, color) {
    if (!p) return '<div></div>';
    const img = NAWAL_IMG[p.nawal];
    const face = img
        ? `<img src="/assets/glyphs/${img}.png" alt="${p.nawal}" class="w-12 h-12 object-contain rounded-lg bg-amber-50/90 p-1" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'text-3xl',textContent:'${(NAWAL_GLYPH[p.nawal] || '✦')}'}))">`
        : `<span class="text-3xl">${NAWAL_GLYPH[p.nawal] || '✦'}</span>`;
    return `<div class="flex flex-col items-center gap-1 p-2">
        ${face}
        <div class="text-[10px] uppercase tracking-widest ${color}">${label}</div>
        <div class="text-xs text-white font-medium">${p.number} ${p.nawal}</div>
    </div>`;
}
function renderMayanCross(cross) {
    if (!cross) return '';
    return `<div class="grid grid-cols-3 gap-1 max-w-xs mx-auto items-center mt-2">
        <div></div>${crossCell(cross.north, 'North · Conception', 'text-gray-400')}<div></div>
        ${crossCell(cross.west, 'West · Challenge', 'text-rose-400')}
        ${crossCell(cross.center, 'Center', 'text-amber-300')}
        ${crossCell(cross.east, 'East · Gift', 'text-emerald-400')}
        <div></div>${crossCell(cross.south, 'South · Destiny', 'text-gray-400')}<div></div>
    </div>`;
}

// ── Vedic — a South-Indian rashi chart (fixed signs; planets dropped in cells).
const RASHI_CELL = { Pisces: [0, 0], Aries: [0, 1], Taurus: [0, 2], Gemini: [0, 3], Aquarius: [1, 0], Cancer: [1, 3], Capricorn: [2, 0], Leo: [2, 3], Sagittarius: [3, 0], Scorpio: [3, 1], Libra: [3, 2], Virgo: [3, 3] };
function renderKundali(vedic) {
    if (!vedic) return '';
    const moonSign = vedic.moonRashi?.english;
    const sunSign = vedic.sun?.rashi?.english;
    const placed = {};
    if (moonSign) (placed[moonSign] = placed[moonSign] || []).push('☽');
    if (sunSign) (placed[sunSign] = placed[sunSign] || []).push('☉');
    const cells = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const sign = Object.keys(RASHI_CELL).find(s => RASHI_CELL[s][0] === r && RASHI_CELL[s][1] === c);
        if (!sign) { cells.push('<div></div>'); continue; }
        const here = placed[sign] || [];
        const isJanma = sign === moonSign;
        cells.push(`<div class="aspect-square border border-rose-500/20 ${isJanma ? 'bg-rose-900/20' : 'bg-black/20'} rounded p-1 flex flex-col">
            <span class="text-[8px] text-rose-300/60">${sign.slice(0, 3)}</span>
            <span class="flex-1 flex items-center justify-center text-lg text-rose-100">${here.join(' ')}</span>
        </div>`);
    }
    // Fill the central 2×2 (indices 5,6,9,10) with the chart label.
    cells[5] = '<div class="aspect-square flex items-center justify-center text-[9px] uppercase tracking-widest text-rose-300/70">Rāśi</div>';
    cells[6] = '<div class="aspect-square flex items-center justify-center text-[9px] text-gray-500">D-1</div>';
    cells[9] = '<div class="aspect-square flex items-center justify-center text-[9px] text-gray-500">Janma</div>';
    cells[10] = `<div class="aspect-square flex items-center justify-center text-[10px] text-rose-200">${moonSign || '—'}</div>`;
    return `<div class="grid grid-cols-4 gap-1 max-w-xs mx-auto mt-2">${cells.join('')}</div>
        <p class="text-[10px] text-gray-600 text-center mt-2">South-Indian rāśi chart · ☽ Moon (Janma Rāśi) &amp; ☉ Sun placed; full graha chart needs more ephemeris.</p>`;
}

// A compact Four-Pillars tile for the Origin Circle (stem/branch columns only).
function renderBaziTile(b) {
    if (!b) return '';
    const c = (el) => BAZI_ELEMENT_COLOR[el] || 'gray';
    const col = (p, label) => p ? `<div class="flex-1 text-center">
        <div class="text-[8px] uppercase tracking-widest text-gray-500">${label}</div>
        <div class="text-2xl text-${c(p.stemElement)}-300 leading-none">${p.stemCn}</div>
        <div class="text-2xl text-${c(p.branchElement)}-300/90 leading-none">${p.branchCn}</div>
        <div class="text-[8px] text-gray-500">${p.animal}</div>
    </div>` : '';
    return `<div class="flex gap-1 justify-center mt-2">${col(b.year, 'Yr')}${col(b.month, 'Mo')}${col(b.day, 'Dy·日')}${b.hasTime ? col(b.hour, 'Hr') : ''}</div>
        <div class="text-[10px] text-center text-gray-500 mt-1">Day Master: ${b.dayMaster.label}</div>`;
}

// ✺ The Origin Circle — the whole self gathered into one mandala of charts,
// with the cross-system coordinate at its heart.
function renderOriginCircle(data) {
    const { astro, mayan, iching, bazi, chinese, vedic, bodygraphSvg } = data;
    const sign = (b) => b?.sign?.name || '—';
    const tile = (title, glyph, body) => body ? `
        <div class="bg-gray-900/60 rounded-2xl border border-gray-800 p-4 flex flex-col">
            <div class="text-[10px] uppercase tracking-widest text-gray-500 mb-1 text-center">${glyph} ${title}</div>
            <div class="flex-1 flex items-center justify-center">${body}</div>
        </div>` : '';

    // The heart — the cross-system coordinate.
    const heart = `
        <div class="relative rounded-full mx-auto mb-6 w-44 h-44 flex flex-col items-center justify-center text-center bg-gradient-to-br from-indigo-900/60 via-purple-900/50 to-orange-900/50 border border-white/15 shadow-2xl">
            <div class="text-[9px] uppercase tracking-[0.25em] text-purple-300/70">Origin</div>
            <div class="text-2xl font-bold text-white leading-tight">${mayan ? mayan.tone + ' ' + mayan.nawal : ''}</div>
            <div class="text-[11px] text-gray-300 mt-1">${astro ? '☉ ' + sign(astro.sun) : ''}</div>
            <div class="text-[11px] text-gray-400">${astro ? '☽ ' + sign(astro.moon) + ' · ' + sign(astro.rising) + ' ↑' : ''}</div>
            <div class="text-[10px] text-amber-300/80 mt-1">${bazi ? bazi.dayMaster.label : ''}${chinese ? ' · ' + (CHINESE_GLYPH[chinese.animal] || '') : ''}</div>
        </div>`;

    return `
        <div class="bg-gradient-to-br from-gray-900 to-gray-950 p-6 md:p-8 rounded-3xl border border-purple-500/20 shadow-2xl">
            <h3 class="text-sm uppercase tracking-[0.3em] text-purple-300 mb-6 text-center">✺ The Origin Circle</h3>
            ${heart}
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                ${tile('Natal Wheel', '🌟', astro && astro.planets ? renderNatalWheel(astro) : '')}
                ${tile('BodyGraph', '✨', bodygraphSvg ? `<div class="max-w-[200px]">${bodygraphSvg}</div>` : '')}
                ${tile('Mayan Cross', '☀️', mayan && mayan.cross ? renderMayanCross(mayan.cross) : '')}
                ${tile('I Ching', '☯️', iching ? renderHexagram(iching) : '')}
                ${tile('Vedic Kundali', '🕉️', vedic ? renderKundali(vedic) : '')}
                ${tile('Four Pillars', '☷', bazi ? renderBaziTile(bazi) : '')}
            </div>
            <p class="text-xs text-gray-600 text-center mt-5">Six traditions, one circle. Full readings of each follow below.</p>
        </div>`;
}

function buildBlueprintHTML(data, coordinate, transitPanelId = 'transitPanel') {
    const { hd, mayan, astro, synthesis, bodygraphSvg, iching, findings, interpretation, location, chinese, bazi, longCount, haab, moonPhase } = data;
    const cross = mayan.cross;
    const signOf = (b) => b?.sign?.name || (typeof b?.sign === 'string' ? b.sign : '—');

    let varsHtml = '';
    if (hd.variables) {
        const v = hd.variables;
        varsHtml = `
            <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
                <span class="text-gray-500 block text-xs uppercase mb-2">Variables (4 Arrows)</span>
                <div class="grid grid-cols-2 gap-2 text-xs">
                    <div><span class="text-purple-400">Determination:</span> ${v.determination}</div>
                    <div><span class="text-purple-400">Environment:</span> ${v.environment}</div>
                    <div><span class="text-purple-400">Awareness:</span> ${v.awareness}</div>
                    <div><span class="text-purple-400">Perspective:</span> ${v.perspective}</div>
                </div>
            </div>`;
    }

    let cognitionHtml = '';
    if (hd.cognition) {
        cognitionHtml = `<div class="p-4 bg-gray-800 rounded-2xl border border-gray-700"><span class="text-gray-500 block text-xs uppercase mb-1">Cognition</span><span class="text-xl font-semibold text-white">${hd.cognition}</span></div>`;
    }

    let circuitsHtml = '';
    if (hd.circuitries && hd.circuitries.length > 0) {
        const labels = { individual: 'Individual (Knowing)', tribal: 'Tribal (Defense/Ego)', collective: 'Collective (Logic/Abstract)' };
        circuitsHtml = hd.circuitries.map(c => `<span class="px-3 py-1 rounded-full bg-purple-900/40 text-purple-300 text-xs border border-purple-500/30">${labels[c] || c}</span>`).join(' ');
    }

    const locationLine = location && location.resolved
        ? `<p class="text-xs text-indigo-200/70 mt-4">📍 ${location.city}, ${location.country} · UTC${location.offsetHours >= 0 ? '+' : ''}${location.offsetHours} · ${location.source}</p>`
        : (location ? `<p class="text-xs text-amber-300/80 mt-4">📍 City not resolved — using manual offset; rising sign is approximate.</p>` : '');

    // The book order (PLAN-THE-CLEAR-POOL W2): title page, the Weaving with
    // its proof drawers, the one visual, then everything else demoted to a
    // closed appendix — removed by demotion, never by deletion.
    return `
        ${renderTitlePage(data, locationLine)}

        ${renderInterpretation(interpretation, findings)}

        ${renderOriginCircle(data)}

        <details class="bg-gray-950/60 rounded-3xl border border-gray-800 p-6">
            <summary class="cursor-pointer text-gray-400 hover:text-gray-200 select-none text-sm">🕸️ The full weave — every detected finding</summary>
            <div class="mt-6 space-y-8">
                ${renderFindings(findings)}
                ${renderSpine(coordinate)}
            </div>
        </details>

        <div id="${transitPanelId}" class="bg-gray-900 p-8 rounded-3xl border border-cyan-500/30 shadow-xl">
            <div class="text-gray-600 text-sm">Reading today's sky against this design…</div>
        </div>

        <details class="bg-gray-950/60 rounded-3xl border border-gray-800 p-6">
        <summary class="cursor-pointer text-gray-400 hover:text-gray-200 select-none text-sm">🎻 The Instruments — open the full machinery</summary>
        <div class="mt-6 space-y-8">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div class="bg-gray-900 p-8 rounded-3xl border border-purple-500/30 shadow-xl space-y-6">
                <h3 class="text-2xl font-bold text-purple-400 flex items-center gap-2"><span>✨</span> Human Design</h3>
                <div class="grid grid-cols-2 gap-4">
                    <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
                        <span class="text-gray-500 block text-xs uppercase mb-1">Type</span>
                        <span class="text-xl font-semibold text-white">${hd.type}</span>
                    </div>
                    <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
                        <span class="text-gray-500 block text-xs uppercase mb-1">Strategy</span>
                        <span class="text-xl font-semibold text-white">${hd.strategy}</span>
                    </div>
                    <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
                        <span class="text-gray-500 block text-xs uppercase mb-1">Authority</span>
                        <span class="text-xl font-semibold text-white">${hd.authority}</span>
                    </div>
                    <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
                        <span class="text-gray-500 block text-xs uppercase mb-1">Profile</span>
                        <span class="text-xl font-semibold text-white">${hd.profile.numbers} ${hd.profile.name || ''}</span>
                    </div>
                </div>
                ${varsHtml ? `<div class="grid grid-cols-1 gap-4">${varsHtml}</div>` : ''}
                <div class="grid grid-cols-2 gap-4">
                    ${cognitionHtml}
                    <div class="p-4 bg-gray-800 rounded-2xl border border-gray-700">
                        <span class="text-gray-500 block text-xs uppercase mb-1">Definition</span>
                        <span class="text-xl font-semibold text-white">${hd.definition || '—'}</span>
                    </div>
                </div>
                ${circuitsHtml ? `<div class="flex flex-wrap gap-2">${circuitsHtml}</div>` : ''}
            </div>

            <div class="space-y-6">
                <div class="bg-gray-900 p-8 rounded-3xl border border-orange-500/30 shadow-xl space-y-6">
                    <h3 class="text-2xl font-bold text-orange-400 flex items-center gap-2"><span>☀️</span> Mayan Cross</h3>
                    <div class="text-center mb-6">
                        <span class="text-gray-500 text-xs uppercase">Birth Kin</span>
                        <div class="text-3xl font-bold text-white">${mayan.kin} ${mayan.nawal}</div>
                        <div class="text-orange-300">${cross.center.english}</div>
                    </div>
                    ${longCount ? `
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                        <div class="p-4 bg-gray-800 rounded-2xl border border-amber-500/20">
                            <div class="text-[10px] uppercase tracking-widest text-amber-400/80 mb-1">Long Count · the day-count</div>
                            <div class="text-2xl font-bold text-white tracking-wider">${longCount.notation}</div>
                            <div class="text-[11px] text-gray-500 mt-1">b'ak'tun · k'atun · tun · winal · k'in — ${longCount.daysSinceCreation.toLocaleString()} days since creation</div>
                        </div>
                        <div class="p-4 bg-gray-800 rounded-2xl border ${haab && haab.isWayeb ? 'border-rose-500/40' : 'border-gray-700'}">
                            <div class="text-[10px] uppercase tracking-widest text-amber-400/80 mb-1">Haab' · the solar year</div>
                            <div class="text-2xl font-bold text-white">${haab ? haab.notation : ''}${haab && haab.isWayeb ? ' <span class="text-rose-400 text-sm">⚠ Wayeb\'</span>' : ''}</div>
                            <div class="text-[11px] text-gray-500 mt-1">${haab && haab.isWayeb ? 'one of the 5 nameless days' : (haab ? haab.monthLore : '')}</div>
                        </div>
                    </div>
                    ${haab && haab.isWayeb ? `<div class="p-3 mb-2 rounded-xl bg-rose-900/20 border border-rose-500/30 text-xs text-rose-200/80"><strong>⚠ Born in the Wayeb'.</strong> ${haab.wayeb.character}</div>` : ''}` : ''}
                    <div class="text-[10px] uppercase tracking-widest text-orange-300/70 text-center">The Daily Cross</div>
                    ${renderMayanCross(cross)}
                    <p class="text-[10px] text-gray-600 text-center mt-2">Kin uses the GMT correlation (584283, 13.0.0.0.0 = Dec 21 2012). Sites using 584285 read two kin ahead.</p>
                </div>

                ${iching ? `
                <div class="bg-gray-900 p-8 rounded-3xl border border-emerald-500/30 shadow-xl">
                    <h3 class="text-2xl font-bold text-emerald-400 flex items-center gap-2 mb-4"><span>☯️</span> I Ching</h3>
                    ${renderHexagram(iching)}
                    <div class="text-center mt-3">
                        <div class="text-lg text-emerald-300">${iching.number} — ${iching.name || '—'}</div>
                        ${iching.meaning ? `<p class="text-gray-400 text-sm mt-2">${iching.meaning}</p>` : ''}
                    </div>
                </div>` : ''}

                ${astro ? `
                <div class="bg-gray-900 p-8 rounded-3xl border border-blue-500/30 shadow-xl">
                    <h3 class="text-2xl font-bold text-blue-400 flex items-center gap-2 mb-4"><span>🌟</span> Astrology</h3>
                    <div class="space-y-3">
                        <div class="flex justify-between"><span class="text-gray-400">☀️ Sun</span><span class="text-white font-medium">${signOf(astro.sun)} ${astro.sun?.degree || ''}</span></div>
                        <div class="flex justify-between"><span class="text-gray-400">🌙 Moon</span><span class="text-white font-medium">${signOf(astro.moon)}</span></div>
                        <div class="flex justify-between"><span class="text-gray-400">🌅 Rising</span><span class="text-white font-medium">${signOf(astro.rising)}${astro.rising?.accurate === false ? ' <span class="text-xs text-amber-400">(approx.)</span>' : ''}</span></div>
                        <div class="flex justify-between"><span class="text-gray-400">Balance</span><span class="text-white font-medium">${astro.balance?.dominantElement?.name || '—'} · ${astro.balance?.dominantModality?.name || '—'}</span></div>
                    </div>
                    ${astro.bigThree ? `<p class="text-xs text-gray-500 mt-4">${astro.bigThree}</p>` : ''}
                    ${astro.planets ? `
                    <div class="mt-5 pt-5 border-t border-gray-800">
                        <div class="text-[10px] uppercase tracking-widest text-blue-300/70 mb-2 text-center">Natal Wheel</div>
                        ${renderNatalWheel(astro)}
                        <div class="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-2 text-[10px] text-gray-500">
                            <span><span class="text-emerald-400">—</span> harmonious (△ ⚹)</span>
                            <span><span class="text-rose-400">—</span> tension (□ ☍)</span>
                            <span><span class="text-amber-400">—</span> conjunction (☌)</span>
                        </div>
                    </div>` : ''}
                </div>` : ''}

                ${moonPhase ? `
                <div class="bg-gray-900 p-8 rounded-3xl border border-indigo-500/30 shadow-xl">
                    <h3 class="text-2xl font-bold text-indigo-300 flex items-center gap-2 mb-4"><span>${moonPhase.glyph}</span> Moon Phase</h3>
                    <div class="text-center p-5 bg-gradient-to-br from-indigo-900/40 to-slate-900/30 rounded-2xl border border-indigo-500/20 mb-4">
                        <div class="text-5xl mb-1">${moonPhase.glyph}</div>
                        <div class="text-2xl font-bold text-white">${moonPhase.name}</div>
                        <div class="text-sm text-indigo-200/80">${moonPhase.archetype} · ${moonPhase.hemisphere} · ${moonPhase.illumination}% lit</div>
                    </div>
                    <p class="text-gray-300 text-sm mb-3">${moonPhase.meaning}</p>
                    <div class="flex flex-wrap gap-2 text-xs">
                        <span class="px-3 py-1 rounded-full bg-emerald-900/30 border border-emerald-500/20 text-emerald-200">Gift — ${moonPhase.gift}</span>
                        <span class="px-3 py-1 rounded-full bg-amber-900/30 border border-amber-500/20 text-amber-200">Shadow — ${moonPhase.shadow}</span>
                    </div>
                </div>` : ''}
            </div>
        </div>

        ${chinese ? `
        <div class="bg-gray-900 p-8 rounded-3xl border border-red-500/30 shadow-xl">
            <h3 class="text-2xl font-bold text-red-400 flex items-center gap-2 mb-4"><span>🐉</span> Chinese Zodiac</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="md:col-span-1 text-center p-5 bg-gradient-to-br from-red-900/40 to-amber-900/30 rounded-2xl border border-red-500/20">
                    <div class="text-5xl mb-1">${CHINESE_GLYPH[chinese.animal] || '🐾'}</div>
                    <div class="text-2xl font-bold text-white">${chinese.sexagenary}</div>
                    <div class="text-sm text-red-200/80">${chinese.animalCn} · ${chinese.elementCn} · year ${chinese.year}</div>
                </div>
                <div class="md:col-span-2 space-y-2 text-sm">
                    <p class="text-gray-300">${chinese.traits}.</p>
                    <p class="text-xs text-gray-500">Element — ${chinese.elementQuality}</p>
                    <div class="flex flex-wrap gap-2 pt-1">
                        <span class="px-2.5 py-1 rounded-full bg-emerald-900/40 text-emerald-300 text-xs border border-emerald-500/30">gift: ${chinese.strength}</span>
                        <span class="px-2.5 py-1 rounded-full bg-rose-900/40 text-rose-300 text-xs border border-rose-500/30">shadow: ${chinese.shadow}</span>
                    </div>
                    <p class="text-xs text-gray-500 pt-1">${chinese.trine} trine (with ${chinese.trineMates.join(' & ')}) · secret friend ${CHINESE_GLYPH[chinese.secretFriend] || ''} ${chinese.secretFriend} · clashes with ${CHINESE_GLYPH[chinese.clash] || ''} ${chinese.clash}</p>
                </div>
            </div>
            ${bazi ? renderBazi(bazi) : ''}
        </div>` : ''}

        ${bodygraphSvg ? `
        <div class="bg-gray-900 p-8 rounded-3xl border border-purple-500/30 shadow-xl">
            <h3 class="text-2xl font-bold text-purple-400 flex items-center gap-2 mb-6"><span>🔮</span> BodyGraph</h3>
            ${bodygraphSvg}
        </div>` : ''}
        </div>
        </details>
    `;
}

function displayBlueprint(data, coordinate) {
    document.getElementById('calcEmpty').classList.add('hidden');
    const resultsDiv = document.getElementById('results');
    resultsDiv.classList.remove('hidden');
    // Per-system paged view (Origin Circle overview + a page per tradition).
    resultsDiv.innerHTML = renderSystemsPaged(data, coordinate, { prefix: 'sys', transitId: 'transitPanel' }) + `
        <div class="text-center">
            <button id="saveBtn" class="py-4 px-10 bg-gradient-to-r from-purple-600 via-orange-600 to-indigo-600 text-white rounded-2xl font-bold text-xl transition-all transform hover:scale-105 shadow-2xl">
                Weave into ORIGIN-LORE 🕸️
            </button>
            <p class="text-xs text-gray-600 mt-2">Creates an ORIGIN PROFILE + Book of Origin in the vault, and bonds them to everyone already woven.</p>
        </div>
    `;

    document.getElementById('saveBtn').onclick = async () => {
        const name = document.getElementById('calcName').value.trim() || prompt('Name for this ORIGIN PROFILE:', '');
        if (!name) return;
        const saveBtn = document.getElementById('saveBtn');
        saveBtn.disabled = true;
        saveBtn.innerText = 'Weaving…';
        try {
            const response = await fetch('/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, relation: document.getElementById('calcRelation').value || undefined, date: document.getElementById('birthDate').value, time: document.getElementById('birthTime').value, city: document.getElementById('city').value, timezone: selectedTzOffset('timezone', document.getElementById('birthDate').value), systems: window._lastSystems })
            });
            const result = await response.json();
            if (result.ok) alert(`🕸️ ${name} is woven into ORIGIN-LORE — profile + Book of Origin created, ${result.bondsUpdated} bond${result.bondsUpdated === 1 ? '' : 's'} rewoven.`);
            else alert('Failed to weave: ' + (result.error || 'unknown error'));
        } catch (e) { alert('Error: ' + e.message); }
        finally { saveBtn.disabled = false; saveBtn.innerText = 'Weave into ORIGIN-LORE 🕸️'; }
    };
}

