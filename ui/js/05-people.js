// ══════════════════════════════════════════════════
// PEOPLE (THE RELATIONAL MAP)
// ══════════════════════════════════════════════════
let _people = [];          // last loaded roster
let _peopleRelations = []; // relation vocabulary from the API
let _groupFilter = null;   // active custom-group filter, or null for "all"

const _esc = (s) => String(s).replace(/'/g, "\\'");
const _escHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const _escAttr = (s) => _escHtml(s).replace(/"/g, '&quot;');
const _attr = (s) => String(s).replace(/"/g, '&quot;');

async function loadPeople() {
    const container = document.getElementById('peopleContainer');
    try {
        const res = await fetch('/api/people');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        if (!data.people.length) {
            document.getElementById('graphHost').innerHTML = '';
            document.getElementById('peopleGroupBar').classList.add('hidden');
            container.innerHTML = `<div class="col-span-2 text-center py-16"><div class="text-6xl mb-4">🫂</div>
                <p class="text-gray-400 mb-4">The circle is empty — weave the first profile to begin it.</p>
                <button onclick="startJourney()" class="px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-500 transition-all">✦ Begin a Journey</button></div>`;
            return;
        }
        renderConstellation(data.people);
        _people = data.people;
        _peopleRelations = data.relations || [];
        // Drop a stale filter if its group no longer exists.
        const allGroups = peopleGroups();
        if (_groupFilter && !allGroups.includes(_groupFilter)) _groupFilter = null;
        renderGroupBar(allGroups);
        renderPeopleCards();
        // Re-apply the active group filter to the freshly-rendered constellation.
        if (typeof constelFilterGroup === 'function') constelFilterGroup(_groupFilter);
    } catch (e) {
        container.innerHTML = `<div class="col-span-2 text-center py-12 text-red-400">Error loading people: ${e.message}</div>`;
    }
}

// Every distinct custom group across the roster, alphabetical.
function peopleGroups() {
    const set = new Set();
    for (const p of _people) for (const g of (p.groups || [])) set.add(g);
    return [...set].sort((a, b) => a.localeCompare(b));
}

function renderGroupBar(groups) {
    const bar = document.getElementById('peopleGroupBar');
    if (!bar) return;
    if (!groups.length) { bar.classList.add('hidden'); bar.innerHTML = ''; return; }
    bar.classList.remove('hidden');
    const chip = (label, val, active) =>
        `<button onclick="filterByGroup(${val === null ? 'null' : `'${_esc(val)}'`})"
            class="px-3 py-1.5 rounded-full text-xs border transition-all ${active
                ? 'bg-purple-600 text-white border-purple-400'
                : 'bg-gray-900 text-gray-300 border-gray-700 hover:bg-gray-800'}">${label}</button>`;
    bar.innerHTML = `<span class="text-xs uppercase tracking-widest text-gray-500 mr-1">Groups</span>`
        + chip(`All · ${_people.length}`, null, _groupFilter === null)
        + groups.map(g => {
            const n = _people.filter(p => (p.groups || []).includes(g)).length;
            return chip(`${g} · ${n}`, g, _groupFilter === g);
        }).join('');
}

function filterByGroup(g) {
    _groupFilter = g;
    renderGroupBar(peopleGroups());
    renderPeopleCards();
    if (typeof constelFilterGroup === 'function') constelFilterGroup(g);  // dim the constellation to match
}

function renderPeopleCards() {
    const container = document.getElementById('peopleContainer');
    const shown = _groupFilter
        ? _people.filter(p => (p.groups || []).includes(_groupFilter))
        : _people;
    if (!shown.length) {
        container.innerHTML = `<div class="col-span-2 text-center py-12 text-gray-500">No one in <b>${_groupFilter}</b> yet — add the group to a person below.</div>`;
        return;
    }
    container.innerHTML = shown.map(p => {
        const groupChips = (p.groups || []).map(g =>
            `<span class="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-indigo-900/40 text-indigo-200 border border-indigo-500/30">
                ${g}<button onclick="removeGroup('${_esc(p.name)}','${_esc(g)}')" title="remove" class="text-indigo-400/70 hover:text-rose-300 leading-none">×</button>
            </span>`).join(' ');
        return `
        <div class="glow-card">
            <div class="flex items-start justify-between mb-3">
                <div>
                    <h3 class="text-xl font-bold text-white">${p.name}${p.relation === 'Self' ? ' <span class="text-amber-300 text-sm">★ Self</span>' : ''}</h3>
                    ${p.originName ? `<p class="text-xs text-amber-200/80" style="font-variant:small-caps" title="${_escAttr(p.originEpithet || '')}">${_escHtml(String(p.originName).toLowerCase())} <button onclick="renamePerson('${_esc(p.name)}', this)" title="hold the naming ceremony again" class="text-amber-400/50 hover:text-amber-200">🔮</button></p>` : ''}
                    ${p.title ? `<p class="text-sm text-gray-400 italic">${p.title}</p>` : ''}
                </div>
                <div class="flex flex-col items-end gap-1.5">
                    <span class="text-xs px-2.5 py-1 rounded-full bg-orange-900/40 text-orange-300 border border-orange-500/30 whitespace-nowrap">${p.tone} ${p.nawal} · kin ${p.kin}</span>
                    <select onchange="assignRelation('${_esc(p.name)}', this.value)" class="text-xs px-2 py-1 rounded-full bg-purple-900/40 text-purple-300 border border-purple-500/30 outline-none cursor-pointer">
                        <option value="">${p.relation ? p.relation : 'relation…'}</option>
                        ${_peopleRelations.map(r => `<option value="${r}" ${r === p.relation ? 'selected' : ''}>${r}</option>`).join('')}
                        <option value="none">clear</option>
                    </select>
                </div>
            </div>
            <div class="space-y-1.5 text-sm mb-3">
                <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Born</span><span class="text-gray-300 text-right">${p.date}${p.time ? ' at ' + p.time : ''}</span></div>
                <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Place</span><span class="text-gray-300 text-right">${p.birthplace}${p.anchored ? ' <span class="text-amber-400 text-xs">(anchored)</span>' : ''}</span></div>
                <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Design</span><span class="text-gray-300 text-right">${p.hdType} · ${p.authority}</span></div>
                <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Sun gate</span><span class="text-gray-300 text-right">Gate ${p.sunGate}</span></div>
                <div class="flex justify-between gap-3"><span class="text-gray-500 shrink-0">Weave</span><span class="text-gray-300 text-right">${p.resonances} resonance${p.resonances === 1 ? '' : 's'} · ${p.dissonances} tension${p.dissonances === 1 ? '' : 's'}</span></div>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 mb-3">
                ${groupChips}
                <button onclick="addGroupTo('${_esc(p.name)}')" class="text-xs px-2 py-0.5 rounded-full border border-dashed border-gray-600 text-gray-400 hover:border-indigo-400 hover:text-indigo-300">＋ group</button>
            </div>
            ${p.bonds.length ? `<div class="pt-3 border-t border-gray-800">
                <div class="text-xs uppercase tracking-widest text-gray-500 mb-2">Bonds</div>
                ${p.bonds.map(b => `<div class="text-sm text-gray-300 mb-1">⛓️ <span class="text-purple-300 font-medium">${b.with}</span> — ${b.summary}</div>`).join('')}
            </div>` : ''}
            <button onclick="bondWith('${_esc(p.name)}')" class="mt-3 w-full py-2 text-sm bg-purple-900/30 text-purple-200 border border-purple-500/30 rounded-xl hover:bg-purple-900/50 transition-all">⛓️ Weave a Void Bond</button>
        </div>`;
    }).join('');
}

// Hold the naming ceremony again for one person — the only re-mint path.
async function renamePerson(name, btn) {
    if (!confirm(`Hold the naming ceremony again for ${name}? The old name is released; the new one is kept.`)) return;
    if (btn) btn.textContent = '…';
    try {
        const d = await (await fetch('/api/rename', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name }),
        })).json();
        if (!d.ok) throw new Error(d.error);
        await loadPeople();
    } catch (e) {
        alert('The ceremony failed: ' + e.message);
        if (btn) btn.textContent = '🔮';
    }
}

// Add a group to a person (prompt for the name), then persist + reload.
function addGroupTo(name) {
    const person = _people.find(p => p.name === name);
    const g = (prompt(`Add ${name} to which group?`, '') || '').trim();
    if (!g) return;
    const next = [...(person?.groups || []), g];
    saveGroups(name, next);
}

function removeGroup(name, group) {
    const person = _people.find(p => p.name === name);
    const next = (person?.groups || []).filter(g => g.toLowerCase() !== group.toLowerCase());
    saveGroups(name, next);
}

async function saveGroups(name, groups) {
    try {
        const res = await fetch('/api/groups', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, groups }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        await loadPeople();   // refresh roster, bar, and cards
    } catch (e) {
        alert('Could not update groups: ' + e.message);
    }
}
