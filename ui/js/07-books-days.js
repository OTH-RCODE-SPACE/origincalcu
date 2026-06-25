// ══════════════════════════════════════════════════
// BOOKS OF ORIGIN
// ══════════════════════════════════════════════════
async function loadBooks() {
    document.getElementById('bookReader').classList.add('hidden');
    document.getElementById('booksIndex').classList.remove('hidden');
    const container = document.getElementById('booksContainer');
    try {
        const [booksRes, peopleRes] = await Promise.all([fetch('/api/books'), fetch('/api/people')]);
        const books = await booksRes.json();
        const people = await peopleRes.json();
        if (!books.ok || !books.books.length) {
            // In account mode books aren't woven to the DB yet — be honest about
            // it rather than implying a Journey will produce one here.
            const accountMode = window.__AUTH?.session;
            const havePeople = (people.people || []).length > 0;
            const msg = accountMode
                ? (havePeople
                    ? 'Your circle lives in <b>People</b>. Full Books of Origin for accounts are on the way.'
                    : 'Create your profile to begin — your Book of Origin will follow.')
                : 'Begin a Journey to weave the first.';
            container.innerHTML = `<div class="col-span-3 text-center py-16"><div class="text-6xl mb-4">📖</div><h3 class="text-xl text-gray-400 mb-2">No Books of Origin yet</h3><p class="text-gray-600 text-sm">${msg}</p></div>`;
            return;
        }
        const byName = Object.fromEntries((people.people || []).map(p => [p.name, p]));
        container.innerHTML = books.books.map(name => {
            const p = byName[name] || {};
            return `
            <div class="glow-card hover:border-purple-500/40 cursor-pointer group" onclick="openBook('${name.replace(/'/g, "\\'")}')">
                <div class="flex items-start justify-between mb-3">
                    <div>
                        <h3 class="text-lg font-bold text-white group-hover:text-purple-300 transition-colors">${name}${p.relation === 'Self' ? ' <span class="text-amber-300 text-xs">★</span>' : ''}</h3>
                        ${p.title ? `<p class="text-sm text-gray-400 italic">${p.title}</p>` : ''}
                    </div>
                    ${p.nawal ? `<span class="text-xs px-2.5 py-1 rounded-full bg-orange-900/40 text-orange-300 border border-orange-500/30 whitespace-nowrap">${p.tone} ${p.nawal}</span>` : ''}
                </div>
                ${p.hdType ? `<div class="text-sm text-gray-500">${p.hdType}${p.authority ? ` · ${p.authority}` : ''}</div>` : ''}
                <div class="mt-4 text-xs text-purple-400 group-hover:text-purple-300">Read the Book of Origin →</div>
            </div>`;
        }).join('');
    } catch (e) {
        container.innerHTML = `<div class="col-span-3 text-center py-12 text-red-400">Error opening the shelf: ${e.message}</div>`;
    }
}

async function openBook(name) {
    document.getElementById('booksIndex').classList.add('hidden');
    const reader = document.getElementById('bookReader');
    reader.classList.remove('hidden');
    const content = document.getElementById('bookContent');
    content.innerHTML = '<div class="text-gray-600 text-center py-12">Turning the pages…</div>';
    try {
        const res = await fetch('/api/book?name=' + encodeURIComponent(name));
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        // Strip the YAML frontmatter — it's vault metadata, not reading content.
        content.innerHTML = renderMarkdown(data.markdown.replace(/^---\n[\s\S]*?\n---\n?/, ''));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
        content.innerHTML = `<div class="text-red-400 text-center py-12">${e.message}</div>`;
    }
}

function closeBook() {
    document.getElementById('bookReader').classList.add('hidden');
    document.getElementById('booksIndex').classList.remove('hidden');
}

// ── Day Journal — Tata Riri's woven days ──
const NAWAL_GLYPH = { Imox:'🐊', "Iq'":'🌬️', "Aq'ab'al":'🌅', "K'at":'🕸️', Kan:'🐍', Kame:'💀', Kej:'🦌', "Q'anil":'🐇', Toj:'🔥', "Tz'i'":'🐕', "B'atz'":'🐒', E:'🛤️', Aj:'🎋', Ix:'🐆', "Tz'ikin":'🦅', Ajmaq:'🦉', "No'j":'🧠', Tijax:'🔪', Kawoq:'⛈️', Ajpu:'☀️' };

// ── Day Journal — writing-first ─────────────────────────────────────────────
function todayISO() {
    const n = new Date();
    return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}

const _WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const _MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function prettyDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return `${_WD[dt.getUTCDay()]}, ${_MO[m - 1]} ${d}`;
}

let activeDay = { date: null, text: '' };

function loadDaybook() {
    renderDayPage(todayISO());
    renderEarlier();
}

// Open a day's page — today by default, or any past entry.
async function openDay(date) {
    await renderDayPage(date);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function renderDayPage(date) {
    const host = document.getElementById('dayPage');
    host.innerHTML = '<div class="text-gray-600 py-8">Opening…</div>';
    try {
        const res = await fetch('/api/journal?date=' + encodeURIComponent(date));
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const e = data.entry;
        const isToday = date === todayISO();
        activeDay = { date, text: e.text || '' };
        host.innerHTML = `
            <div class="flex items-baseline justify-between mb-1">
                <h3 class="text-2xl font-bold text-white">${isToday ? 'Today' : prettyDate(date)} <span class="text-gray-500 font-normal text-lg">· ${e.tone} ${e.nawal}</span></h3>
                ${isToday ? '' : `<button onclick="openDay('${todayISO()}')" class="text-xs text-amber-300 hover:text-amber-200">← today</button>`}
            </div>
            <p class="text-xs text-gray-600 mb-1">${e.english} · day ${e.trecenaDay}/13 of the trecena of ${e.trecenaNawal}${e.trecenaTheme ? ` — ${e.trecenaTheme}` : ''}</p>
            ${e.trecenaReading ? `<p class="text-xs text-indigo-300/70 italic mb-5 leading-relaxed">${e.trecenaReading}</p>` : '<div class="mb-5"></div>'}
            ${data.prompt ? `<p class="text-cyan-300/90 text-sm italic mb-4 border-l-2 border-cyan-500/40 pl-3">Tata asks: ${data.prompt}</p>` : ''}
            <textarea id="journalText" rows="10" placeholder="${data.prompt ? 'Write toward it…' : `Write into ${isToday ? 'today' : 'this day'}…`}"
                class="w-full bg-gray-900/50 border border-gray-800 rounded-2xl p-5 text-gray-100 leading-relaxed focus:border-purple-500/40 focus:outline-none resize-y"
                style="font-family:var(--font-serif,serif)" oninput="activeDay.text = this.value">${(e.text || '').replace(/</g, '&lt;')}</textarea>
            <div class="flex items-center justify-between mt-3">
                <button onclick="toggleDayCross(this)" data-date="${date}" class="text-xs text-gray-500 hover:text-amber-300 transition-colors">▸ the day's cosmic reading</button>
                <div class="flex items-center gap-3">
                    <span id="journalSaveMsg" class="text-xs text-gray-500"></span>
                    <button id="distillBtn" onclick="distillDay(this)" class="px-4 py-2 border border-amber-500/30 text-amber-200 rounded-xl text-sm font-semibold hover:bg-amber-900/30 transition-all ${e.text ? '' : 'hidden'}" title="Turn this reflection into a permanent note in your Lore Codex">✦ Distill into Lore</button>
                    <button onclick="saveJournalEntry(this)" class="px-6 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:from-purple-500 hover:to-indigo-500 transition-all">Save</button>
                </div>
            </div>
            <div id="dayCross" class="hidden mt-4 bg-gray-900/60 rounded-2xl border border-gray-800 p-6 md:p-8"></div>`;
    } catch (err) {
        host.innerHTML = `<div class="text-red-400 py-8">${err.message}</div>`;
    }
}

async function saveJournalEntry(btn) {
    btn.disabled = true;
    const msg = document.getElementById('journalSaveMsg');
    if (msg) msg.textContent = 'saving…';
    try {
        const res = await fetch('/api/journal', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: activeDay.date, text: activeDay.text }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        if (msg) msg.textContent = data.entry.written ? 'woven into the vault ✓' : 'cleared';
        // Distilling only makes sense once there are words to distill.
        document.getElementById('distillBtn')?.classList.toggle('hidden', !data.entry.written);
        renderEarlier();
        setTimeout(() => { const m = document.getElementById('journalSaveMsg'); if (m) m.textContent = ''; }, 2500);
    } catch (e) {
        if (msg) msg.textContent = 'failed: ' + e.message;
    } finally {
        btn.disabled = false;
    }
}

// Distill a reflection into a permanent lore note. Saves the latest text first
// so the distillation always reflects what's on screen, then weaves it.
async function distillDay(btn) {
    btn.disabled = true;
    const msg = document.getElementById('journalSaveMsg');
    if (msg) msg.textContent = 'distilling…';
    try {
        await fetch('/api/journal', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: activeDay.date, text: activeDay.text }),
        });
        const res = await fetch('/api/journal/distill', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: activeDay.date }),
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        if (msg) msg.textContent = `✦ distilled into the Lore Codex (${data.nawal})`;
        setTimeout(() => { const m = document.getElementById('journalSaveMsg'); if (m) m.textContent = ''; }, 3500);
    } catch (e) {
        if (msg) msg.textContent = 'could not distill: ' + e.message;
    } finally {
        btn.disabled = false;
    }
}

// The cosmic reading: TATA's woven day-note, lazily loaded; offer to weave it.
async function toggleDayCross(btn) {
    const box = document.getElementById('dayCross');
    if (!box.classList.contains('hidden')) { box.classList.add('hidden'); btn.textContent = "▸ the day's cosmic reading"; return; }
    box.classList.remove('hidden');
    btn.textContent = "▾ the day's cosmic reading";
    box.innerHTML = '<div class="text-gray-600 text-sm">Reading the day…</div>';
    try {
        const res = await fetch('/api/day?date=' + encodeURIComponent(btn.dataset.date));
        const data = await res.json();
        if (data.ok) { box.innerHTML = renderMarkdown(data.markdown); return; }
        box.innerHTML = `<p class="text-sm text-gray-500 mb-3">Tata hasn't woven this day yet.</p>
            <button onclick="weaveDayCross('${btn.dataset.date}', this)" class="px-3 py-1.5 text-sm bg-amber-900/40 text-amber-200 border border-amber-500/30 rounded-lg hover:bg-amber-900/60 transition-all">🕯️ Weave it</button>`;
    } catch (e) {
        box.innerHTML = `<div class="text-red-400 text-sm">${e.message}</div>`;
    }
}

async function weaveDayCross(date, btn) {
    btn.textContent = 'weaving…';
    try {
        await fetch('/api/tata/weave', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date, force: true }) });
        const d = await (await fetch('/api/day?date=' + encodeURIComponent(date))).json();
        document.getElementById('dayCross').innerHTML = d.ok && d.markdown
            ? renderMarkdown(d.markdown)
            : '<p class="text-sm text-rose-400">Could not weave this day.</p>';
    } catch (e) {
        document.getElementById('dayCross').innerHTML = `<p class="text-sm text-rose-400">${e.message}</p>`;
    }
}

async function renderEarlier() {
    const host = document.getElementById('journalEarlier');
    try {
        const res = await fetch('/api/journal/history');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const past = data.history.filter(d => d.date !== todayISO());
        if (!past.length) { host.innerHTML = ''; return; }
        host.innerHTML = `<div class="text-xs uppercase tracking-widest text-gray-600 mb-3">— earlier —</div>
            <div class="space-y-1">${past.map(d => `
                <button onclick="openDay('${d.date}')" class="w-full text-left flex items-center justify-between gap-3 px-3 py-2 rounded-lg hover:bg-gray-800/40 transition-colors group">
                    <span class="min-w-0">
                        <span class="block text-sm text-amber-200/90 group-hover:text-amber-100 truncate" style="font-variant:small-caps">${d.originName ? d.originName.title.toLowerCase() : `${d.tone} ${d.nawal}`}</span>
                        <span class="block text-xs text-gray-600">${prettyDate(d.date)} · ${d.tone} ${d.nawal}</span>
                    </span>
                    <span class="text-gray-700 group-hover:text-amber-400/60 shrink-0">→</span>
                </button>`).join('')}</div>`;
    } catch (e) { host.innerHTML = ''; }
}

// Minimal markdown → HTML for the book reader (headings, bold, italic,
// blockquote, lists, wikilinks-as-text, paragraphs). Books are engine-
// generated, so the input shape is known and trusted.
function renderMarkdown(md) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const inline = (s) => esc(s)
        .replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '<span class="text-purple-300">$1</span>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white font-medium">$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em class="text-gray-300">$1</em>');
    const lines = md.replace(/<!--[\s\S]*?-->/g, '').split('\n');
    let html = '', list = false, tbl = [];
    const closeList = () => { if (list) { html += '</ul>'; list = false; } };
    const cells = (row) => row.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(c => c.trim());
    const isSep = (row) => cells(row).every(c => /^:?-+:?$/.test(c));
    const flushTable = () => {
        if (!tbl.length) return;
        const rows = tbl; tbl = [];
        const hasHeader = rows.length > 1 && isSep(rows[1]);
        const head = hasHeader ? cells(rows[0]) : null;
        const body = (hasHeader ? rows.slice(2) : rows).filter(r => !isSep(r)).map(cells);
        html += '<div class="overflow-x-auto my-4"><table class="w-full text-sm border-collapse">';
        if (head) html += `<thead><tr>${head.map(c => `<th class="text-left text-xs uppercase tracking-wider text-gray-500 border-b border-gray-700 px-3 py-1.5">${inline(c)}</th>`).join('')}</tr></thead>`;
        html += `<tbody>${body.map(r => `<tr>${r.map(c => `<td class="text-gray-300 border-b border-gray-800/60 px-3 py-1.5">${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        html += '</table></div>';
    };
    for (const raw of lines) {
        const line = raw.trimEnd();
        if (/^\s*\|.*\|\s*$/.test(line)) { closeList(); tbl.push(line); continue; }   // accumulate table rows
        flushTable();
        if (!line.trim()) { closeList(); continue; }
        let m;
        if ((m = line.match(/^###\s+(.*)/))) { closeList(); html += `<h3 class="text-lg font-medium text-amber-200 mt-8 mb-2">${inline(m[1])}</h3>`; }
        else if ((m = line.match(/^##\s+(.*)/))) { closeList(); html += `<h2 class="text-2xl font-semibold text-white mt-10 mb-4 pb-2 border-b border-gray-800">${inline(m[1])}</h2>`; }
        else if ((m = line.match(/^#\s+(.*)/))) { closeList(); html += `<h1 class="text-3xl font-bold gradient-text mb-2">${inline(m[1])}</h1>`; }
        else if ((m = line.match(/^>\s?(.*)/))) { closeList(); html += `<blockquote class="border-l-2 border-purple-500/50 pl-4 my-4 text-purple-200/80 italic" style="font-family:var(--font-serif,serif)">${inline(m[1])}</blockquote>`; }
        else if ((m = line.match(/^[-*]\s+(.*)/))) { if (!list) { html += '<ul class="space-y-1.5 my-4 list-none">'; list = true; } html += `<li class="text-gray-300 pl-4 border-l border-gray-800">${inline(m[1])}</li>`; }
        else { closeList(); html += `<p class="text-gray-300 leading-relaxed my-4">${inline(line)}</p>`; }
    }
    flushTable();
    closeList();
    return html;
}

async function assignRelation(name, relation) {
    if (!relation) return;
    try {
        const res = await fetch('/api/relation', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, relation: relation === 'none' ? null : relation })
        });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        loadPeople();
    } catch (e) { alert('Could not assign relation: ' + e.message); }
}

