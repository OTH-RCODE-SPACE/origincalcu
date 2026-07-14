// ══════════════════════════════════════════════════
// NAVIGATION
// ══════════════════════════════════════════════════
const views = ['dashboard', 'portal', 'systems', 'journey', 'people', 'connect', 'daybook', 'lore', 'forge', 'profiles', 'settings'];

function switchView(view) {
    views.forEach(v => {
        document.getElementById(`view-${v}`).classList.toggle('hidden', v !== view);
        const nav = document.getElementById(`nav-${v}`);
        if (nav) {
            nav.classList.toggle('nav-active', v === view);
            nav.classList.toggle('nav-inactive', v !== view);
        }
    });
    if (view === 'dashboard') loadDashboard();
    if (view === 'profiles') loadBooks();
    if (view === 'people') loadPeople();
    if (view === 'connect') loadConnect();
    if (view === 'settings') loadSettings();
    if (view === 'portal') portalTab('single');              // default to the single-chart tab
    if (view === 'systems') loadSystems();
    if (view === 'daybook') loadDaybook();
    if (view === 'lore') loadLoreTab(currentLoreTab || 'spine');
    if (view === 'forge') loadForge();
    if (view === 'dashboard') populateTimezoneDropdown();
    toggleSidebar(false);   // close the mobile drawer after navigating
}

// ── NATAL PORTAL — Single Chart ⇄ Bond Two ──────────────────────────────────
// The calculator and Void Bond now live in one view as two modes.
function portalTab(tab) {
    const single = tab !== 'bond';
    document.getElementById('portalSingle')?.classList.toggle('hidden', !single);
    document.getElementById('portalBond')?.classList.toggle('hidden', single);
    const setStyle = (id, active) => {
        const b = document.getElementById(id);
        if (!b) return;
        b.classList.toggle('nav-active', active);
        b.classList.toggle('nav-inactive', !active);
    };
    setStyle('portalTabSingle', single);
    setStyle('portalTabBond', !single);
    if (single) {
        renderBirthFieldsOnce('portalSingleFields', {
            name: 'calcName', relation: 'calcRelation', date: 'birthDate', time: 'birthTime',
            gender: 'calcGender', city: 'city', tz: 'timezone', tzDisplay: 'tzOffsetDisplay',
        }, { relation: true, gender: true });
        loadSystemSelector();
        populateTimezoneDropdown();
    } else {
        renderBirthFieldsOnce('synAFields', { name: 'synAName', date: 'synADate', time: 'synATime', city: 'synACity', cityOninput: 'synTz.a=null' }, { timezone: false, namePlaceholder: 'Name (optional)' });
        renderBirthFieldsOnce('synBFields', { name: 'synBName', date: 'synBDate', time: 'synBTime', city: 'synBCity', cityOninput: 'synTz.b=null' }, { timezone: false, namePlaceholder: 'Name (optional)' });
        loadSynastryPeople();
    }
}

// Mobile sidebar drawer. open=true slides it in; false slides it out.
function toggleSidebar(open) {
    const bar = document.getElementById('appSidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    if (!bar) return;
    if (open === undefined) open = bar.classList.contains('-translate-x-full');
    bar.classList.toggle('-translate-x-full', !open);
    backdrop?.classList.toggle('hidden', !open);
}

// ══════════════════════════════════════════════════
// SHARED BIRTH-COORDINATE FIELDS
// ══════════════════════════════════════════════════
// One field-set behind Portal Single, Journey step 1, and each side of Bond
// Two — they differ only in which blocks they need and which ids their own
// read/submit functions already expect (calculateOrigin, journeyNext/Weave,
// runSynastry), so this renders markup only; every existing id is unchanged.
const RELATION_OPTS_PERSON = ['Self', 'Father', 'Mother', 'Sister', 'Brother', 'Lover', 'Friend', 'Colleague'];
const RELATION_OPTS_BOND = ['Lover', 'Friend', 'Colleague', 'Mother', 'Father', 'Sister', 'Brother', 'Self'];

function birthCoordinateFieldsHTML(ids, opts = {}) {
    const { relation = false, relationOptions = RELATION_OPTS_PERSON, gender = false, city = true, timezone = true, namePlaceholder = 'Enter name' } = opts;
    const inputCls = 'w-full p-3 rounded-xl bg-gray-800 border border-gray-700 text-white focus:ring-2 focus:ring-purple-500 outline-none transition-all';
    const label = (text, extra = '') => `<label class="block text-sm font-medium text-gray-400 mb-2">${text}${extra}</label>`;

    let html = `<div class="grid grid-cols-3 gap-3">
        <div class="${relation ? 'col-span-2' : 'col-span-3'}">
            ${label('Name')}
            <input type="text" id="${ids.name}" placeholder="${namePlaceholder}" class="${inputCls}">
        </div>`;
    if (relation) {
        html += `<div>
            ${label('Relation')}
            <select id="${ids.relation}" class="${inputCls}">
                <option value="">—</option>
                ${relationOptions.map(r => `<option>${r}</option>`).join('')}
            </select>
        </div>`;
    }
    html += `</div>
        <div class="grid grid-cols-2 gap-3">
            <div>${label('Birth Date')}<input type="date" id="${ids.date}" class="${inputCls}"></div>
            <div>${label('Birth Time')}<input type="time" id="${ids.time}" class="${inputCls}"></div>
        </div>`;

    if (gender) {
        html += `<div>
            ${label('Gender', ' <span class="text-xs text-red-400/60 font-normal">· for 大運</span>')}
            <select id="${ids.gender}" class="${inputCls}">
                <option value="">—</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
            </select>
        </div>`;
    }
    if (city) {
        const cityOninput = ids.cityOninput ? ` oninput="${ids.cityOninput}"` : '';
        html += `<div>${label('City of Birth')}<input type="text" id="${ids.city}" placeholder="e.g. New York" class="${inputCls}"${cityOninput}></div>`;
    }
    if (timezone) {
        html += `<div>
            ${label('Timezone', ' <span class="text-xs text-emerald-400/70 font-normal">· auto from city</span>')}
            <div class="w-full p-3 rounded-xl bg-gray-800/60 border border-gray-700 flex items-center justify-between gap-2">
                <span id="${ids.tzDisplay}" class="text-sm text-gray-300 truncate">Type a city above…</span>
                <button type="button" onclick="toggleManualTz('${ids.tz}')" class="text-xs text-purple-400 hover:text-purple-300 shrink-0 whitespace-nowrap">set manually</button>
            </div>
            <div id="${ids.tz}ManualWrap" class="hidden mt-2">
                <div id="${ids.tz}Combo"></div>
            </div>
        </div>`;
    }
    return `<div class="space-y-5">${html}</div>`;
}

// Renders once per host — a guard so re-entering a view (portalTab, startJourney)
// never wipes what the person already typed.
function renderBirthFieldsOnce(hostId, ids, opts) {
    const host = document.getElementById(hostId);
    if (!host || host.dataset.rendered) return;
    host.innerHTML = birthCoordinateFieldsHTML(ids, opts);
    host.dataset.rendered = '1';
}

// ══════════════════════════════════════════════════
// SYSTEM SELECTOR
// ══════════════════════════════════════════════════
let systemsCatalog = null;
async function loadSystemSelector() {
    const host = document.getElementById('systemSelector');
    if (!host || host.dataset.loaded) return;
    try {
        const res = await fetch('/api/systems');
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        systemsCatalog = data.systems;
        host.innerHTML = data.systems.map(s => `
            <label class="flex items-start gap-3 p-3 rounded-xl bg-gray-800 border border-gray-700 hover:border-purple-500/40 cursor-pointer transition-all">
                <input type="checkbox" class="system-toggle mt-1 accent-purple-500" value="${s.key}" checked>
                <span class="flex-1">
                    <span class="text-white text-sm font-medium">${s.glyph} ${s.name}</span>
                    <span class="block text-xs text-gray-500">${s.blurb}</span>
                </span>
            </label>`).join('');
        host.dataset.loaded = '1';
        applySystemPrefsToSelector();   // honour the Settings default-systems choice
    } catch (e) {
        host.innerHTML = `<p class="text-xs text-red-400">Could not load systems: ${e.message}</p>`;
    }
}
function selectedSystems() {
    const boxes = [...document.querySelectorAll('.system-toggle:checked')].map(b => b.value);
    return boxes.length ? boxes : undefined; // undefined = all (engine default)
}

// ══════════════════════════════════════════════════
// TIMEZONE DROPDOWN
// ══════════════════════════════════════════════════
// ── Timezone helpers ───────────────────────────────────────────────────────
// The full IANA zone list (every zone the engine knows), with a curated
// fallback for older browsers that lack Intl.supportedValuesOf.
const TZ_FALLBACK = ["Pacific/Pago_Pago","Pacific/Midway","Pacific/Honolulu","America/Anchorage","America/Los_Angeles","America/Phoenix","America/Denver","America/Chicago","America/New_York","America/Halifax","America/St_Johns","America/Sao_Paulo","Atlantic/Azores","Europe/London","Europe/Berlin","Europe/Paris","Europe/Stockholm","Europe/Helsinki","Europe/Moscow","Asia/Dubai","Asia/Kolkata","Asia/Bangkok","Asia/Shanghai","Asia/Tokyo","Australia/Sydney","Pacific/Auckland"];
function allTimeZones() {
    try {
        if (typeof Intl.supportedValuesOf === 'function') {
            const z = Intl.supportedValuesOf('timeZone');
            if (z && z.length) return z;
        }
    } catch (e) {}
    return TZ_FALLBACK;
}

// A noon-UTC instant on the given date, so the zone's *birth-date* DST state
// is read (transitions happen near local dawn, never near noon UTC).
function instantFor(dateStr) {
    return /^\d{4}-\d{2}-\d{2}$/.test(dateStr || '') ? new Date(dateStr + 'T12:00:00Z') : new Date();
}

// UTC offset in hours (may be fractional) for a zone AS OF a date — this is
// the correctness fix: July in New York resolves to -4, January to -5.
function tzOffsetFor(zone, dateStr) {
    try {
        const parts = new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'longOffset' }).formatToParts(instantFor(dateStr));
        const m = (parts.find(p => p.type === 'timeZoneName')?.value || '').match(/([+-])(\d{1,2})(?::(\d{2}))?/);
        if (m) return (m[1] === '-' ? -1 : 1) * (parseInt(m[2]) + (m[3] ? parseInt(m[3]) / 60 : 0));
    } catch (e) {}
    return 0;
}

// Short abbreviation (EDT, GMT+1…) at a date, for the resolved-offset readout.
function tzAbbrev(zone, dateStr) {
    try {
        const parts = new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'short' }).formatToParts(instantFor(dateStr));
        return parts.find(p => p.type === 'timeZoneName')?.value || '';
    } catch (e) { return ''; }
}

const fmtOffset = (off) => `UTC${off >= 0 ? '+' : '−'}${Number.isInteger(off) ? Math.abs(off) : Math.abs(off).toFixed(2).replace(/0+$/, '')}`;

// The selected zone's numeric offset, resolved at the form's birth date.
// All submit sites call this instead of reading a fixed number off the option.
function selectedTzOffset(selectId, dateStr) {
    const sel = document.getElementById(selectId);
    if (!sel || !sel.value) return 0;
    return tzOffsetFor(sel.value, dateStr);
}

// Reveal/hide the manual zone picker (the escape hatch for unknown cities).
function toggleManualTz(selectId) {
    const wrap = document.getElementById(selectId + 'ManualWrap');
    if (wrap) wrap.classList.toggle('hidden');
}

function populateTimezoneDropdown(selectId = 'timezone', displayId = 'tzOffsetDisplay', dateInputId = 'birthDate', cityInputId = 'city') {
    const combo = document.getElementById(selectId + 'Combo');
    if (!combo || combo.dataset.populated) return;
    combo.dataset.populated = '1';
    combo.classList.add('relative');
    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const nowDate = (document.getElementById(dateInputId)?.value) || '';

    // Friendly entry per IANA zone: city + region + offset + abbreviation.
    const entries = allTimeZones().map(z => {
        const city = z.split('/').slice(1).join(' / ').replace(/_/g, ' ') || z;
        const region = z.includes('/') ? z.split('/')[0].replace(/_/g, ' ') : 'Other';
        const off = tzOffsetFor(z, nowDate);
        const abbr = tzAbbrev(z, nowDate);
        return { zone: z, city, region, off, abbr,
            search: `${z} ${city} ${region} ${abbr} ${fmtOffset(off)}`.toLowerCase().replace(/_/g, ' ') };
    }).sort((a, b) => a.city.localeCompare(b.city));
    const labelOf = (zone) => { const e = entries.find(x => x.zone === zone); return e ? `${e.city} · ${e.region}` : zone; };

    // Hidden value input keeps the IANA zone — selectedTzOffset() reads it.
    const hidden = document.createElement('input');
    hidden.type = 'hidden'; hidden.id = selectId;

    // The visible search field + a custom results dropdown (mobile-friendly,
    // unlike a native <select> with hidden options).
    const search = document.createElement('input');
    search.type = 'text'; search.id = selectId + 'Search'; search.autocomplete = 'off';
    search.placeholder = '🔍 Search a city or region…';
    search.className = 'w-full p-3 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm outline-none focus:ring-2 focus:ring-purple-500';
    const list = document.createElement('div');
    list.className = 'hidden absolute z-30 left-0 right-0 mt-1 max-h-64 overflow-y-auto rounded-xl bg-gray-900 border border-gray-700 shadow-xl';
    combo.append(search, list, hidden);

    let display = displayId && document.getElementById(displayId);

    const refresh = (note) => {
        if (!display) return;
        const zone = hidden.value;
        if (!zone) { display.innerHTML = '<span class="text-gray-600">Type a city above…</span>'; return; }
        const dateStr = document.getElementById(dateInputId)?.value || '';
        const off = tzOffsetFor(zone, dateStr);
        const abbr = tzAbbrev(zone, dateStr);
        const when = note || (dateStr ? '— at birth date' : '— today');
        display.innerHTML = `${labelOf(zone)} · ${fmtOffset(off)}${abbr ? ` (${abbr})` : ''} <span class="text-gray-600">${when}</span>`;
    };

    const setZone = (zone, { fromCity = false } = {}) => {
        hidden.value = zone;
        search.value = labelOf(zone);
        list.classList.add('hidden');
        hidden.dataset.manual = fromCity ? '' : '1';
        refresh(fromCity ? '— auto from city' : '— manual');
    };

    const render = (q) => {
        const query = (q || '').trim().toLowerCase();
        const matches = (query ? entries.filter(e => e.search.includes(query)) : entries).slice(0, 60);
        list.innerHTML = matches.length ? matches.map(e => `
            <button type="button" data-zone="${e.zone}" class="w-full text-left px-3 py-2 hover:bg-gray-800 flex items-center justify-between gap-3 ${e.zone === hidden.value ? 'bg-gray-800' : ''}">
                <span class="text-gray-200 text-sm truncate">${e.city} <span class="text-gray-500">· ${e.region}</span></span>
                <span class="text-xs text-gray-400 whitespace-nowrap">${fmtOffset(e.off)}${e.abbr ? ` ${e.abbr}` : ''}</span>
            </button>`).join('') : '<div class="px-3 py-3 text-sm text-gray-600">No matching zone.</div>';
        list.classList.remove('hidden');
    };

    search.addEventListener('focus', () => render(search.value === labelOf(hidden.value) ? '' : search.value));
    search.addEventListener('input', () => render(search.value));
    list.addEventListener('click', (ev) => {
        const btn = ev.target.closest('button[data-zone]');
        if (btn) setZone(btn.dataset.zone);
    });
    document.addEventListener('click', (ev) => { if (!combo.contains(ev.target)) list.classList.add('hidden'); });

    // ── Auto-resolve the zone from the typed city (the engine geocodes it) ──
    const cityInput = document.getElementById(cityInputId);
    const manualWrap = document.getElementById(selectId + 'ManualWrap');
    let resolveTimer = null;
    async function resolveFromCity() {
        const city = cityInput?.value.trim();
        if (!city) return;
        const dateStr = document.getElementById(dateInputId)?.value || '';
        try {
            if (display) display.innerHTML = `<span class="text-gray-600">📍 locating ${city}…</span>`;
            const res = await fetch(`/api/geocode?city=${encodeURIComponent(city)}${dateStr ? `&date=${dateStr}` : ''}`);
            const data = await res.json();
            if (data.ok && data.resolved && !hidden.dataset.manual) {
                hidden.value = data.timezone;
                search.value = labelOf(data.timezone);
                const off = data.offsetHours != null ? data.offsetHours : tzOffsetFor(data.timezone, dateStr);
                const abbr = tzAbbrev(data.timezone, dateStr);
                if (display) display.innerHTML = `📍 <span class="text-emerald-300">${data.city}, ${data.country}</span> → ${labelOf(data.timezone)} · ${fmtOffset(off)}${abbr ? ` (${abbr})` : ''} <span class="text-gray-600">— auto from city</span>`;
                if (manualWrap) manualWrap.classList.add('hidden');  // resolved → no need for the picker
            } else if (data.ok && !data.resolved) {
                refresh('— city not found, set manually');
                if (manualWrap) manualWrap.classList.remove('hidden');  // reveal the escape hatch
            }
        } catch (e) {
            refresh('');
        }
    }
    if (cityInput) {
        cityInput.addEventListener('input', () => {
            hidden.dataset.manual = '';
            clearTimeout(resolveTimer);
            resolveTimer = setTimeout(resolveFromCity, 450);
        });
        cityInput.addEventListener('change', resolveFromCity);
    }

    // DST is birth-date dependent — recompute (or re-resolve) when it changes.
    document.getElementById(dateInputId)?.addEventListener('change', () => {
        if (!hidden.dataset.manual && cityInput?.value.trim()) resolveFromCity();
        else refresh();
    });

    // Seed with the browser's detected zone, then refresh the readout.
    if (detected && entries.some(e => e.zone === detected)) { hidden.value = detected; search.value = labelOf(detected); }
    refresh();
    if (cityInput?.value.trim()) resolveFromCity();
}

