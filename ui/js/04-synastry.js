// ══════════════════════════════════════════════════
// VOID BOND (SYNASTRY)
// ══════════════════════════════════════════════════
const BOND_STYLES = {
    electromagnetic: { cls: 'border-emerald-500/40 text-emerald-300', label: 'Electromagnetic — attraction', desc: 'each supplies one half' },
    companionship:   { cls: 'border-indigo-500/40 text-indigo-300', label: 'Companionship — ease', desc: 'both carry the same definition' },
    compromise:      { cls: 'border-amber-500/40 text-amber-300', label: 'Compromise', desc: 'one whole, one half' },
    dominance:       { cls: 'border-rose-500/40 text-rose-300', label: 'Dominance', desc: 'one transmits, the other receives' },
};

// Per-side timezone carried from a picked person (null → backend geocodes city).
let synTz = { a: null, b: null };
let synPeopleCache = [];

// Populate both Void Bond pickers from the woven People in the vault.
async function loadSynastryPeople() {
    try {
        const res = await fetch('/api/people');
        const data = await res.json();
        if (!data.ok) return;
        synPeopleCache = data.people || [];
        const opts = '<option value="">— Choose from People, or enter below —</option>' +
            synPeopleCache.map(p => `<option value="${p.name.replace(/"/g, '&quot;')}">${p.name}${p.relation ? ` · ${p.relation}` : ''} — ${p.tone} ${p.nawal}</option>`).join('');
        for (const id of ['synAPerson', 'synBPerson']) {
            const sel = document.getElementById(id);
            if (sel) { const keep = sel.value; sel.innerHTML = opts; sel.value = keep; }
        }
        // Centre the bond on the weaver — default Person A to Self if unset.
        const self = synPeopleCache.find(p => p.relation === 'Self');
        const aSel = document.getElementById('synAPerson');
        if (self && aSel && !aSel.value) { aSel.value = self.name; pickSynastryPerson('a', self.name); }
    } catch (e) { /* people are optional — manual entry still works */ }
}

// A picked person fills that side's fields and carries their birth-date offset.
function pickSynastryPerson(side, name) {
    const S = side.toUpperCase();
    if (!name) { synTz[side] = null; return; }
    const p = synPeopleCache.find(x => x.name === name);
    if (!p) return;
    document.getElementById(`syn${S}Name`).value = p.name;
    document.getElementById(`syn${S}Date`).value = p.date || '';
    document.getElementById(`syn${S}Time`).value = p.time || '';
    document.getElementById(`syn${S}City`).value = p.anchorCity || p.birthplace || '';
    synTz[side] = Number.isFinite(p.anchorTz) ? p.anchorTz : null;
    // If a non-Self person carries a relation and the bond's is unset, suggest it.
    const rel = document.getElementById('synRelation');
    if (rel && !rel.value && p.relation && p.relation !== 'Self') rel.value = p.relation;
}

// Jump from a person card straight into a Void Bond with them as side A.
async function bondWith(name) {
    switchView('portal');
    portalTab('bond');
    await loadSynastryPeople();
    const a = document.getElementById('synAPerson');
    if (a) { a.value = name; pickSynastryPerson('a', name); }
    const b = document.getElementById('synBPerson');
    if (b) b.value = '';
    document.getElementById('synResults')?.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function runSynastry() {
    const a = { date: document.getElementById('synADate').value, time: document.getElementById('synATime').value, city: document.getElementById('synACity').value, timezone: synTz.a ?? 0 };
    const b = { date: document.getElementById('synBDate').value, time: document.getElementById('synBTime').value, city: document.getElementById('synBCity').value, timezone: synTz.b ?? 0 };
    if (!a.date || !b.date) { alert('Both birth dates are required.'); return; }
    const rawNameA = document.getElementById('synAName').value.trim();
    const rawNameB = document.getElementById('synBName').value.trim();
    const nameA = rawNameA || 'A';
    const nameB = rawNameB || 'B';
    const btn = document.getElementById('synBtn');
    btn.disabled = true; btn.innerText = 'Weaving the bond…';
    try {
        const relation = document.getElementById('synRelation').value || null;
        const res = await fetch('/api/synastry', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ a, b, relation, evidence: true, names: [rawNameA, rawNameB].filter(Boolean) })
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const s = data.synastry;
        const lens = data.lens || {};
        const relLabel = lens.relation ? `A ${lens.relation} bond` : 'This bond';
        // Each channel card cites the library through its matching finding.
        const findingFor = (channel) => (data.findings || []).find(f => f.axis === 'channel' && f.value === channel);
        const channels = (s.channels || []).map(c => {
            const st = BOND_STYLES[c.kind] || BOND_STYLES.companionship;
            const voice = lens.channelVoice && lens.channelVoice[c.kind];
            const ev = typeof renderEvidence === 'function' ? renderEvidence(findingFor(c.channel)?.evidence) : '';
            return `<div class="p-4 bg-gray-900 rounded-2xl border ${st.cls.split(' ')[0]}">
                <div class="text-xs uppercase tracking-widest ${st.cls.split(' ')[1]} mb-1">${st.label}</div>
                <div class="text-white font-semibold">Channel of ${c.channel} <span class="text-gray-500 text-sm">(${c.gates.join('–')})</span></div>
                <div class="text-xs text-gray-500">${c.theme} · ${st.desc}</div>
                ${voice ? `<div class="text-xs text-purple-300/80 mt-1.5 italic">${relLabel} reads this as ${voice}.</div>` : ''}
                ${ev}
            </div>`;
        }).join('');
        const shared = (s.sharedGates || []).map(g =>
            `<span class="px-3 py-1 rounded-full bg-purple-900/40 text-purple-300 text-xs border border-purple-500/30">Gate ${g.gate} ${g.name} · ${g.gift}</span>`).join(' ');

        // Ashtakuta — the Vedic 36-point compatibility
        const v = data.vedic;
        const KUTA_LABEL = { varna: 'Varna · spirit', vashya: 'Vashya · control', tara: 'Tara · wellbeing', yoni: 'Yoni · instinct', grahaMaitri: 'Maitri · mind', gana: 'Gana · temperament', bhakoot: 'Bhakoot · emotion', nadi: 'Nadi · health' };
        const VERDICT_COLOR = { excellent: 'text-emerald-300', good: 'text-emerald-300', acceptable: 'text-amber-300', challenging: 'text-rose-300' };
        // Ashtakuta is a marriage-matching score — gate it by the relationship.
        // Lover → full 36; Friend → full score but doshas de-emphasized;
        // family/work/self → only the kutas that transfer (mind, temperament).
        const relevance = lens.vedicRelevance || 'full';
        const kutaCard = (k, kv) => `
                <div class="p-2 rounded-lg bg-gray-900 border border-gray-800">
                    <div class="flex justify-between text-xs"><span class="text-gray-400">${KUTA_LABEL[k]}</span><span class="${kv.points === 0 ? 'text-rose-400' : 'text-rose-200'}">${kv.points}/${kv.max}</span></div>
                </div>`;
        let vedicBlock = '';
        if (v && relevance === 'minimal') {
            const transfer = ['grahaMaitri', 'gana'].filter(k => v.kutas[k]);
            vedicBlock = `<div>
                <h4 class="text-lg font-bold text-white mb-1">🕉️ Vedic resonance</h4>
                <p class="text-xs text-gray-500 mb-3">${v.nakshatras.join(' & ')} · ${v.rashis.join(' & ')}</p>
                <div class="grid grid-cols-2 gap-2">${transfer.map(k => kutaCard(k, v.kutas[k])).join('')}</div>
                <p class="text-[11px] text-gray-600 mt-2 italic">The full Ashtakuta is marriage-matching — for ${relLabel.toLowerCase()}, only mind (Maitri) and temperament (Gana) carry over. The 36-point score and its marriage doshas are set aside.</p>
            </div>`;
        } else if (v) {
            const bars = Object.entries(v.kutas).map(([k, kv]) => kutaCard(k, kv)).join('');
            const partial = relevance === 'partial';
            vedicBlock = `<div>
                <h4 class="text-lg font-bold text-white mb-1">🕉️ Ashtakuta — Vedic compatibility</h4>
                <p class="text-xs text-gray-500 mb-3">${v.nakshatras.join(' & ')} · ${v.rashis.join(' & ')}</p>
                <div class="bg-gradient-to-br from-rose-900/40 to-indigo-900/40 p-5 rounded-2xl border border-rose-500/20 text-center mb-3">
                    <div class="text-3xl font-bold ${VERDICT_COLOR[v.verdict]}">${v.total} <span class="text-gray-500 text-xl">/ 36</span></div>
                    <div class="text-sm ${VERDICT_COLOR[v.verdict]} capitalize">${v.verdict}</div>
                </div>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-2">${bars}</div>
                ${partial
                    ? '<p class="text-xs text-amber-300/70 mt-3 italic">Shown in full, but the marriage-specific doshas (Nadi · health, Bhakoot · emotion) weigh lightly on a peer bond.</p>'
                    : (v.doshas.length ? `<div class="mt-3 space-y-1">${v.doshas.map(d => `<p class="text-xs text-rose-300/80">⚠ ${d}</p>`).join('')}</div>` : '<p class="text-xs text-emerald-300/70 mt-3">No major doshas — the pulses and the rashi distance are clear.</p>')}
                <p class="text-[11px] text-gray-600 mt-2 italic">North-Indian Ashtakuta; schools weight the Nadi and Bhakoot doshas differently — the codex names them rather than choose for you.</p>
            </div>`;
        }

        const frameLine = lens.frame
            ? `<p class="text-purple-200/80 text-sm italic mt-4 max-w-xl mx-auto">${lens.relation ? `<span class="text-purple-300 font-semibold not-italic">${lens.relation}.</span> ` : ''}${lens.frame}${lens.directional ? ' <span class="text-amber-300/70 not-italic">(directional — read it from elder to younger)</span>' : ''}</p>`
            : '';
        // What the same mechanics mean THROUGH this relationship.
        const relationBlock = (lens.reads || lens.thriving) ? `<div class="bg-gray-900/60 rounded-2xl border border-purple-500/20 p-5">
                <div class="flex items-center justify-between mb-3">
                    <h4 class="text-lg font-bold text-white flex items-center gap-2"><span>🫂</span> ${lens.archetype || 'This bond'}${lens.relation ? ` <span class="text-gray-500 text-sm font-normal">· ${lens.relation}${lens.group ? ` · ${lens.group}` : ''}</span>` : ''}</h4>
                </div>
                ${(lens.reads && lens.reads.length) ? `<div class="mb-3"><span class="text-xs uppercase tracking-widest text-gray-500 mr-2">read for</span>${lens.reads.map(x => `<span class="inline-block px-2.5 py-1 m-0.5 rounded-full bg-purple-900/40 text-purple-200 text-xs border border-purple-500/20">${x}</span>`).join('')}</div>` : ''}
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    ${lens.thriving ? `<div class="p-3 rounded-xl bg-emerald-900/20 border border-emerald-500/20"><div class="text-[10px] uppercase tracking-widest text-emerald-300/80 mb-1">Thriving</div><p class="text-gray-300">${lens.thriving}</p></div>` : ''}
                    ${lens.strained ? `<div class="p-3 rounded-xl bg-amber-900/20 border border-amber-500/20"><div class="text-[10px] uppercase tracking-widest text-amber-300/80 mb-1">Strained</div><p class="text-gray-300">${lens.strained}</p></div>` : ''}
                </div>
            </div>` : '';
        const g = lens.governor;
        const governorBlock = g ? `<div class="bg-gray-900/60 rounded-2xl border border-amber-500/20 p-5 text-center">
                <div class="text-xs uppercase tracking-widest text-amber-300/80 mb-2">The bond itself is governed by</div>
                <div class="text-2xl font-bold text-white">${g.tone} ${g.nawal} <span class="text-gray-500 text-base">(${g.english}) · kin ${g.kin}</span></div>
                ${g.meaning ? `<p class="text-sm text-gray-400 mt-1">${g.meaning}</p>` : ''}
                ${g.gift ? `<p class="text-xs text-emerald-300/70 mt-1">its medicine: ${g.gift}</p>` : ''}
            </div>` : '';

        const ch = data.chinese;
        const chQ = { Harmonious: 'text-emerald-300', Workable: 'text-amber-300', Tensile: 'text-amber-300', Challenging: 'text-rose-300' };
        const chineseBlock = ch ? `<div class="bg-gray-900/60 rounded-2xl border border-red-500/20 p-5">
                <div class="flex items-center justify-between mb-3">
                    <h4 class="text-lg font-bold text-white flex items-center gap-2"><span>🐉</span> Chinese Zodiac</h4>
                    <span class="text-sm font-semibold ${chQ[ch.quality] || 'text-gray-300'}">${ch.quality}</span>
                </div>
                <div class="flex items-center justify-center gap-5 mb-4">
                    <span class="text-center"><span class="text-3xl block">${CHINESE_GLYPH[ch.a.animal] || '🐾'}</span><span class="text-xs text-gray-400">${ch.a.sexagenary}</span></span>
                    <span class="text-gray-600">⛓️</span>
                    <span class="text-center"><span class="text-3xl block">${CHINESE_GLYPH[ch.b.animal] || '🐾'}</span><span class="text-xs text-gray-400">${ch.b.sexagenary}</span></span>
                </div>
                <div class="space-y-1.5 text-sm">
                    <p class="text-gray-300"><span class="text-red-300 font-medium">${ch.animal.kind}</span> — ${ch.animal.note}</p>
                    <p class="text-gray-300"><span class="text-red-300 font-medium">${ch.element.kind}</span> — ${ch.element.note}</p>
                </div>
            </div>` : '';

        const bz = data.bazi;
        const bzColor = { Harmonious: 'text-emerald-300', Workable: 'text-amber-300', Tensile: 'text-amber-300', Challenging: 'text-rose-300' };
        const helpLine = (h, who) => h > 0
            ? `<span class="text-emerald-300">+${h}</span> ${who} brings ${h === 1 ? 'an element' : 'elements'} they need`
            : (h < 0 ? `<span class="text-rose-300">${h}</span> ${who} brings what taxes them` : `<span class="text-gray-500">0</span> ${who} is element-neutral for them`);
        const baziBlock = bz ? `<div class="bg-gray-900/60 rounded-2xl border border-red-500/20 p-5">
                <div class="flex items-center justify-between mb-3">
                    <h4 class="text-lg font-bold text-white flex items-center gap-2"><span>☯️</span> BaZi · Day Masters</h4>
                    <span class="text-sm font-semibold ${bzColor[bz.quality] || 'text-gray-300'}">${bz.quality}${bz.mutual ? ' · mutual' : ''}</span>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div class="p-3 rounded-xl bg-black/20">
                        <div class="text-white font-medium mb-1">${nameA} — ${bz.a.dayMaster}</div>
                        <p class="text-xs text-gray-400">Their Day Master is your <span class="text-red-300">${bz.a.theirGod.en} ${bz.a.theirGod.cn}</span> — ${bz.a.theirGod.gloss}.</p>
                        <p class="text-xs text-gray-500 mt-1">${helpLine(bz.a.helpFromOther, nameB)}.</p>
                    </div>
                    <div class="p-3 rounded-xl bg-black/20">
                        <div class="text-white font-medium mb-1">${nameB} — ${bz.b.dayMaster}</div>
                        <p class="text-xs text-gray-400">Their Day Master is your <span class="text-red-300">${bz.b.theirGod.en} ${bz.b.theirGod.cn}</span> — ${bz.b.theirGod.gloss}.</p>
                        <p class="text-xs text-gray-500 mt-1">${helpLine(bz.b.helpFromOther, nameA)}.</p>
                    </div>
                </div>
                <p class="text-sm text-gray-300 mt-3"><span class="text-red-300 font-medium">${bz.branch.kind}</span> — ${bz.branch.note}</p>
            </div>` : '';

        // The bond's lived history and today's sky — narration comes from the
        // tongue; these blocks only style it. Memory reads only the keeper's
        // own journal, and says so.
        const bond = data.bond || null;
        const escB = (x) => String(x || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
        const bondLine = (f, resTone) => {
            const dis = f.kind === 'dissonance';
            return `<div class="flex items-start gap-2 text-sm">
                <span class="${dis ? 'text-amber-300' : resTone} mt-0.5">${dis ? '⇄' : '↔'}</span>
                <span class="text-gray-300">${escB(f.narration?.line || (f.claims || []).join(' · '))}${f.narration?.medicine ? ` <span class="text-amber-200/70 italic">— ${escB(f.narration.medicine)}</span>` : ''}</span>
            </div>`;
        };
        const memoryBlock = (bond && bond.memory) ? `<div class="bg-gray-900/60 rounded-2xl border border-emerald-500/20 p-5">
                <div class="flex items-center justify-between mb-2">
                    <h4 class="text-lg font-bold text-white flex items-center gap-2"><span>📖</span> In your days</h4>
                    <span class="text-xs text-gray-600">from your journal, visible only to you</span>
                </div>
                <p class="text-sm text-gray-400">${escB(bond.memory.name)} appears in <span class="text-emerald-300">${bond.memory.count} day${bond.memory.count === 1 ? '' : 's'}</span> of your last ${bond.memory.sinceDays}.${bond.memory.count ? ` <span class="text-gray-600">Most recent: ${escB(bond.memory.dates[0])}.</span>` : ''}</p>
                ${(bond.echoes || []).length ? `<div class="mt-3 pt-3 border-t border-gray-800 space-y-2">${bond.echoes.map(f => bondLine(f, 'text-emerald-300')).join('')}</div>` : ''}
            </div>` : '';
        const weatherFindings = bond?.weather?.findings || [];
        const pairWeatherBlock = bond ? `<div class="bg-gray-900/60 rounded-2xl border border-cyan-500/20 p-5">
                <div class="flex items-center justify-between mb-2">
                    <h4 class="text-lg font-bold text-white flex items-center gap-2"><span>🌤️</span> Today between you</h4>
                    ${bond.weather?.date ? `<span class="text-xs text-gray-600">${escB(bond.weather.date)}</span>` : ''}
                </div>
                ${weatherFindings.length
                    ? `<div class="space-y-2">${weatherFindings.map(f => bondLine(f, 'text-cyan-300')).join('')}</div>`
                    : '<p class="text-sm text-gray-600">The day makes no particular claim on this bond.</p>'}
            </div>` : '';

        const lp = s.lunarPhase;
        const lpQ = { Harmonious: 'text-emerald-300', Complementary: 'text-indigo-300', Tensile: 'text-amber-300' };
        const lunarBlock = lp ? `<div class="bg-gray-900/60 rounded-2xl border border-indigo-500/20 p-5">
                <div class="flex items-center justify-between mb-3">
                    <h4 class="text-lg font-bold text-white flex items-center gap-2"><span>🌙</span> Lunation — the moon phases</h4>
                    <span class="text-sm font-semibold ${lpQ[lp.quality] || 'text-gray-300'}">${lp.quality}</span>
                </div>
                <div class="flex items-center justify-center gap-5 mb-4">
                    <span class="text-center"><span class="text-3xl block">${lp.a.glyph}</span><span class="text-xs text-gray-400">${lp.a.name}</span></span>
                    <span class="text-gray-600">⛓️</span>
                    <span class="text-center"><span class="text-3xl block">${lp.b.glyph}</span><span class="text-xs text-gray-400">${lp.b.name}</span></span>
                </div>
                <p class="text-sm text-gray-300 text-center"><span class="text-indigo-300 font-medium">${lp.kind}</span> — ${lp.note}</p>
            </div>` : '';

        document.getElementById('synResults').classList.remove('hidden');
        document.getElementById('synResults').innerHTML = `
            <div class="bg-gradient-to-br from-purple-900 via-gray-900 to-orange-900 p-8 rounded-3xl border border-white/20 text-center">
                <h3 class="text-sm uppercase tracking-[0.3em] text-purple-300 mb-3">The Void Bond — ${nameA} ⛓️ ${nameB}</h3>
                <div class="text-3xl font-bold text-white mb-1">${s.tzolkin.resonance.quality}</div>
                <p class="text-gray-300 text-sm">${s.tzolkin.resonance.effect}</p>
                <p class="text-xs text-gray-500 mt-3">Kins ${s.tzolkin.kins.join(' · ')} — ${s.tzolkin.nawals.join(' · ')}${s.tzolkin.sameNawal ? ' · same nawal' : ''}${s.tzolkin.sameTone ? ' · same tone' : ''}</p>
                <p class="text-xs text-gray-500 mt-1">${s.humanDesign.types.join(' ⛓️ ')}</p>
                ${frameLine}
            </div>
            ${relationBlock}
            ${governorBlock}
            ${memoryBlock}
            ${pairWeatherBlock}
            ${lunarBlock}
            ${chineseBlock}
            ${baziBlock}
            ${vedicBlock}
            ${channels ? `<div><h4 class="text-lg font-bold text-white mb-3">Channel mechanics</h4><div class="grid grid-cols-1 md:grid-cols-2 gap-4">${channels}</div></div>` : '<p class="text-gray-600">No composite channels — the bond lives elsewhere.</p>'}
            ${shared ? `<div><h4 class="text-lg font-bold text-white mb-3">Shared gates</h4><div class="flex flex-wrap gap-2">${shared}</div></div>` : ''}`;
    } catch (e) { alert('Bond failed: ' + e.message); }
    finally { btn.disabled = false; btn.innerText = 'Weave the Bond'; }
}

