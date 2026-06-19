// ══════════════════════════════════════════════════
// PEOPLE (THE RELATIONAL MAP)
// ══════════════════════════════════════════════════
async function loadPeople() {
    const container = document.getElementById('peopleContainer');
    try {
        const res = await fetch('/api/people');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        if (!data.people.length) {
            document.getElementById('graphHost').innerHTML = '';
            container.innerHTML = '<div class="col-span-2 text-center py-16"><div class="text-6xl mb-4">🫂</div><p class="text-gray-400">No ORIGIN PROFILES woven yet — use the calculator and "Weave into ORIGIN-LORE".</p></div>';
            return;
        }
        renderConstellation(data.people);
        const relations = data.relations || [];
        container.innerHTML = data.people.map(p => `
            <div class="glow-card">
                <div class="flex items-start justify-between mb-3">
                    <div>
                        <h3 class="text-xl font-bold text-white">${p.name}${p.relation === 'Self' ? ' <span class="text-amber-300 text-sm">★ Self</span>' : ''}</h3>
                        ${p.title ? `<p class="text-sm text-gray-400 italic">${p.title}</p>` : ''}
                    </div>
                    <div class="flex flex-col items-end gap-1.5">
                        <span class="text-xs px-2.5 py-1 rounded-full bg-orange-900/40 text-orange-300 border border-orange-500/30 whitespace-nowrap">${p.tone} ${p.nawal} · kin ${p.kin}</span>
                        <select onchange="assignRelation('${p.name.replace(/'/g, "\\'")}', this.value)" class="text-xs px-2 py-1 rounded-full bg-purple-900/40 text-purple-300 border border-purple-500/30 outline-none cursor-pointer">
                            <option value="">${p.relation ? p.relation : 'relation…'}</option>
                            ${relations.map(r => `<option value="${r}" ${r === p.relation ? 'selected' : ''}>${r}</option>`).join('')}
                            <option value="none">clear</option>
                        </select>
                    </div>
                </div>
                <div class="space-y-1.5 text-sm mb-4">
                    <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Born</span><span class="text-gray-300 text-right">${p.date}${p.time ? ' at ' + p.time : ''}</span></div>
                    <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Place</span><span class="text-gray-300 text-right">${p.birthplace}${p.anchored ? ' <span class="text-amber-400 text-xs">(anchored)</span>' : ''}</span></div>
                    <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Design</span><span class="text-gray-300 text-right">${p.hdType} · ${p.authority}</span></div>
                    <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Sun gate</span><span class="text-gray-300 text-right">Gate ${p.sunGate}</span></div>
                    <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Weave</span><span class="text-gray-300 text-right">${p.resonances} resonance${p.resonances === 1 ? '' : 's'} · ${p.dissonances} tension${p.dissonances === 1 ? '' : 's'}</span></div>
                </div>
                ${p.bonds.length ? `<div class="pt-3 border-t border-gray-800">
                    <div class="text-xs uppercase tracking-widest text-gray-500 mb-2">Bonds</div>
                    ${p.bonds.map(b => `<div class="text-sm text-gray-300 mb-1">⛓️ <span class="text-purple-300 font-medium">${b.with}</span> — ${b.summary}</div>`).join('')}
                </div>` : ''}
                <button onclick="bondWith('${p.name.replace(/'/g, "\\'")}')" class="mt-3 w-full py-2 text-sm bg-purple-900/30 text-purple-200 border border-purple-500/30 rounded-xl hover:bg-purple-900/50 transition-all">⛓️ Weave a Void Bond</button>
            </div>
        `).join('');
    } catch (e) {
        container.innerHTML = `<div class="col-span-2 text-center py-12 text-red-400">Error loading people: ${e.message}</div>`;
    }
}

