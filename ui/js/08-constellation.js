// ══════════════════════════════════════════════════
// THE CONSTELLATION — force-directed relational graph
// ══════════════════════════════════════════════════
const SVGNS = 'http://www.w3.org/2000/svg';
function renderConstellation(people, hostId = 'graphHost', focusName = null) {
    const host = document.getElementById(hostId);
    if (!host) return;
    host.innerHTML = '';
    const W = host.clientWidth || 760, H = 420;
    const CX = W/2, CY = H/2;
    // Node labels are centred on the node, so keep nodes far enough from the
    // edges that a name (~half its width each side) never clips. Narrow screens
    // need a wider inset than roomy desktop ones.
    const PADX = W < 520 ? 64 : 44;

    // The relation codex, mirrored UI-side: how each bond was formed, and its colour.
    const RELATION_GROUP = { Father: 'Blood', Mother: 'Blood', Sister: 'Blood', Brother: 'Blood', Lover: 'Heart', Friend: 'Road', Colleague: 'Road' };
    const GROUP_FILL = { Blood: '#b23a48', Heart: '#c76b8a', Road: '#4f8f8b' };
    const groupOf = (rel) => RELATION_GROUP[rel] || null;
    const fillFor = (n) => n.isSelf ? '#d8b25a' : (GROUP_FILL[groupOf(n.relation)] || '#82b2ce');

    // Nodes — the weaver (Self) is pinned at the exact center; everyone else
    // orbits it organically. No jitter on Self, so the center never wanders.
    const nodes = people.map((p, i) => {
        const isSelf = p.relation === 'Self';
        const a = i / people.length * 2*Math.PI;
        return {
            id: p.name, nawal: p.nawal, hd: p.hdType, isSelf, relation: p.relation,
            kin: p.kin, person: p,
            x: isSelf ? CX : CX + Math.cos(a) * 120 + (Math.random()-0.5)*20,
            y: isSelf ? CY : CY + Math.sin(a) * 120 + (Math.random()-0.5)*20,
            vx: 0, vy: 0,
        };
    });
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    const selfNode = nodes.find(n => n.isSelf);
    if (selfNode) { selfNode.x = CX; selfNode.y = CY; }

    // Edges (dedup undirected) from bond summaries
    const seen = new Set(), edges = [];
    for (const p of people) {
        for (const b of p.bonds || []) {
            const key = [p.name, b.with].sort().join('|');
            if (seen.has(key) || !byId[b.with]) continue;
            seen.add(key);
            const challenge = /challenge/i.test(b.summary);
            const shared = parseInt((b.summary.match(/(\d+) shared/) || [])[1] || '1', 10);
            const lunarSeg = b.summary.split('·').map(s => s.trim()).find(s => /lunation$/.test(s));
            const lunar = lunarSeg ? lunarSeg.split(' ')[0] : null; // the moon-pair glyph
            edges.push({ a: p.name, b: b.with, challenge, shared, lunar });
        }
    }

    // Force simulation
    for (let it = 0; it < 320; it++) {
        for (let i = 0; i < nodes.length; i++) for (let j = i+1; j < nodes.length; j++) {
            const a = nodes[i], b = nodes[j];
            let dx = a.x-b.x, dy = a.y-b.y, d = Math.hypot(dx,dy) || 1;
            const rep = 9000 / (d*d);
            a.vx += dx/d*rep; a.vy += dy/d*rep; b.vx -= dx/d*rep; b.vy -= dy/d*rep;
        }
        for (const e of edges) {
            const a = byId[e.a], b = byId[e.b];
            let dx = b.x-a.x, dy = b.y-a.y, d = Math.hypot(dx,dy) || 1;
            const f = (d - 150) * 0.01;
            a.vx += dx/d*f; a.vy += dy/d*f; b.vx -= dx/d*f; b.vy -= dy/d*f;
        }
        for (const n of nodes) {
            if (n.isSelf) { n.x = CX; n.y = CY; n.vx = n.vy = 0; continue; } // the weaver holds the center
            n.vx += (CX - n.x) * 0.003; n.vy += (CY - n.y) * 0.003;
            n.x += Math.max(-12, Math.min(12, n.vx)); n.y += Math.max(-12, Math.min(12, n.vy));
            n.vx *= 0.82; n.vy *= 0.82;
            n.x = Math.max(PADX, Math.min(W-PADX, n.x)); n.y = Math.max(28, Math.min(H-28, n.y));
        }
    }

    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width','100%'); svg.setAttribute('height', H);
    const adj = {}; edges.forEach(e => { (adj[e.a] ||= new Set()).add(e.b); (adj[e.b] ||= new Set()).add(e.a); });

    const placeEdge = (e) => {
        const a = byId[e.a], b = byId[e.b];
        e.line.setAttribute('x1', a.x); e.line.setAttribute('y1', a.y);
        e.line.setAttribute('x2', b.x); e.line.setAttribute('y2', b.y);
        if (e.lbl) { e.lbl.setAttribute('x', (a.x+b.x)/2); e.lbl.setAttribute('y', (a.y+b.y)/2 - 4); }
    };
    for (const e of edges) {
        const a = byId[e.a], b = byId[e.b];
        const line = document.createElementNS(SVGNS, 'line');
        line.setAttribute('stroke', e.challenge ? '#d8b25a' : '#8fbf9f');
        line.setAttribute('stroke-width', Math.max(1, Math.min(5, e.shared)));
        line.setAttribute('stroke-opacity', '0.45');
        line.dataset.a = e.a; line.dataset.b = e.b;
        svg.appendChild(line);
        e.line = line; e.lbl = null;
        // Relation label (+ lunation) on edges that touch Self
        if (selfNode && (e.a === selfNode.id || e.b === selfNode.id)) {
            const other = byId[e.a === selfNode.id ? e.b : e.a];
            if (other.relation && other.relation !== 'Self') {
                const t = document.createElementNS(SVGNS, 'text');
                t.setAttribute('text-anchor', 'middle'); t.setAttribute('fill', '#e6c576');
                t.setAttribute('font-size', '10'); t.setAttribute('font-style', 'italic');
                t.textContent = e.lunar ? `${other.relation.toLowerCase()} ${e.lunar}` : other.relation.toLowerCase();
                svg.appendChild(t);
                e.lbl = t;
            }
        }
        placeEdge(e);
    }
    for (const n of nodes) {
        const g = document.createElementNS(SVGNS, 'g');
        g.style.cursor = n.isSelf ? 'default' : 'grab';
        const halo = document.createElementNS(SVGNS, 'circle');     // today's-sky ring
        halo.setAttribute('r', n.isSelf ? 20 : 17);
        halo.setAttribute('fill', 'none'); halo.setAttribute('stroke-width', '3'); halo.setAttribute('opacity', '0');
        const c = document.createElementNS(SVGNS, 'circle');
        c.setAttribute('r', n.isSelf ? 14 : 11);
        c.setAttribute('fill', fillFor(n));
        c.setAttribute('stroke', n.isSelf ? '#e6c576' : 'rgba(236,230,215,.5)');
        c.setAttribute('stroke-width','2');
        const label = document.createElementNS(SVGNS, 'text');
        label.setAttribute('text-anchor','middle'); label.setAttribute('fill','#ece6d7');
        label.setAttribute('font-size','13'); label.setAttribute('font-weight','600');
        label.textContent = n.id;
        const sub = document.createElementNS(SVGNS, 'text');
        sub.setAttribute('text-anchor','middle'); sub.setAttribute('fill','#a29d8f'); sub.setAttribute('font-size','10');
        sub.textContent = n.nawal;
        const tip = document.createElementNS(SVGNS, 'title');
        tip.textContent = `${n.id}${n.relation ? ` (${n.relation})` : ''} · ${n.nawal} · ${n.hd}`;
        c.appendChild(tip);
        if (n.isSelf) {
            const pulse = document.createElementNS(SVGNS, 'animate');
            pulse.setAttribute('attributeName', 'r'); pulse.setAttribute('values', '14;16;14');
            pulse.setAttribute('dur', '3s'); pulse.setAttribute('repeatCount', 'indefinite');
            c.appendChild(pulse);
        }
        n.g = g; n.c = c; n.halo = halo;
        n.place = () => {
            halo.setAttribute('cx', n.x); halo.setAttribute('cy', n.y);
            c.setAttribute('cx', n.x); c.setAttribute('cy', n.y);
            label.setAttribute('x', n.x); label.setAttribute('y', n.y - 16);
            sub.setAttribute('x', n.x); sub.setAttribute('y', n.y + 26);
        };
        n.place();
        g.appendChild(halo); g.appendChild(c); g.appendChild(label); g.appendChild(sub);
        if (!n.isSelf) constelAttachDrag(n);
        g.onclick = () => { if (g._dragged) { g._dragged = false; return; } constelOnNodeClick(n); };
        svg.appendChild(g);
    }
    host.appendChild(svg);

    // (Legend + filters live in the side panel beside the graph, not appended here.)

    // Publish the controller so the toolbar can drive it without re-simulating.
    window.CONSTEL = {
        people, nodes, byId, edges, svg, hostId, W, H, CX, CY, placeEdge,
        selfId: selfNode ? selfNode.id : null, groupOf,
        state: { groups: new Set(), customGroup: null, tensions: false, sky: false, search: '', focus: null },
        todayKin: null,
    };
    if (window._constelSkyOn) { window.CONSTEL.state.sky = true; constelApplySky(); }
    if (window._constelTensionsOn) { window.CONSTEL.state.tensions = true; }
    applyConstelView();
    if (focusName) { window.CONSTEL.state.focus = focusName; applyConstelView();
        const fn = byId[focusName]; if (fn) setTimeout(() => constelOnNodeClick(fn), 250); }
}

// ── Constellation controller: filter · search · sky · drag · detail · export ──
function applyConstelView() {
    const C = window.CONSTEL; if (!C) return;
    const { nodes, edges, byId, groupOf, state } = C;
    const term = state.search.trim().toLowerCase();
    const groupActive = state.groups.size > 0;
    const focus = state.focus;
    const ego = focus ? new Set([focus, C.selfId]) : null;
    if (ego) for (const e of edges) { if (e.a === focus) ego.add(e.b); if (e.b === focus) ego.add(e.a); }

    const passes = (n) => {
        if (n.isSelf) return true;                                   // the weaver is always present
        if (groupActive && !state.groups.has(groupOf(n.relation))) return false;
        if (state.customGroup && !(n.person?.groups || []).includes(state.customGroup)) return false;
        if (term && !n.id.toLowerCase().includes(term)) return false;
        return true;
    };
    for (const n of nodes) {
        let on = passes(n);
        if (on && ego) on = ego.has(n.id);
        n.g.setAttribute('opacity', on ? '1' : '0.12');
    }
    for (const e of edges) {
        let on = passes(byId[e.a]) && passes(byId[e.b]);
        if (on && state.tensions) on = e.challenge;
        if (on && ego) on = (e.a === focus || e.b === focus);
        e.line.setAttribute('stroke-opacity', on ? (ego ? '0.9' : '0.45') : '0.05');
        if (e.lbl) e.lbl.setAttribute('opacity', on ? '1' : '0.1');
    }
}

function constelToggleGroup(grp) {
    const C = window.CONSTEL; if (!C) return;
    C.state.groups.has(grp) ? C.state.groups.delete(grp) : C.state.groups.add(grp);
    document.querySelectorAll(`.constel-chip[data-group="${grp}"]`).forEach(b => b.classList.toggle('ring-2', C.state.groups.has(grp)));
    applyConstelView();
}
function constelToggleTensions() {
    const C = window.CONSTEL; if (!C) return;
    C.state.tensions = !C.state.tensions;
    document.getElementById('constelTensions')?.classList.toggle('ring-2', C.state.tensions);
    applyConstelView();
}
function constelSetSearch(v) { const C = window.CONSTEL; if (!C) return; C.state.search = v || ''; applyConstelView(); }
// Driven by the People page's custom-group filter bar; null clears it.
function constelFilterGroup(group) { const C = window.CONSTEL; if (!C) return; C.state.customGroup = group || null; applyConstelView(); }

async function constelToggleSky() {
    const C = window.CONSTEL; if (!C) return;
    C.state.sky = !C.state.sky;
    window._constelSkyOn = C.state.sky;
    document.getElementById('constelSky')?.classList.toggle('ring-2', C.state.sky);
    if (C.state.sky && C.todayKin == null) {
        try { const d = await (await fetch('/api/today')).json(); C.todayKin = d.mayan?.kin ?? null; } catch (_) {}
    }
    constelApplySky();
}
// The same formula as systems/mayan-cross calculateDailyResonance, client-side.
function constelDailyQuality(birthKin, currentKin) {
    if (birthKin == null || currentKin == null) return null;
    const diff = Math.abs(birthKin - currentKin);
    if (diff === 0) return 'Mirror';
    if (diff % 13 === 0) return 'Tonal Harmony';
    if (diff % 20 === 0) return 'Nawal Resonance';
    if (diff % 7 === 0) return 'Challenge';
    return 'Gift';
}
const CONSTEL_SKY_COLOR = { 'Mirror': '#e6c576', 'Tonal Harmony': '#8fbf9f', 'Nawal Resonance': '#82b2ce', 'Challenge': '#d8b25a', 'Gift': '#82b2ce' };
function constelApplySky() {
    const C = window.CONSTEL; if (!C) return;
    for (const n of C.nodes) {
        if (!C.state.sky || n.isSelf) { n.halo.setAttribute('opacity', '0'); continue; }
        const q = constelDailyQuality(n.kin, C.todayKin);
        n.halo.setAttribute('stroke', CONSTEL_SKY_COLOR[q] || '#9ca3af');
        n.halo.setAttribute('opacity', '0.9');
        n.g.querySelector('title').textContent = `${n.id} · today: ${q || '—'}`;
    }
}

function constelAttachDrag(n) {
    const g = n.g;
    g.addEventListener('mousedown', (ev) => {
        const C = window.CONSTEL; if (!C || n.isSelf) return;
        ev.preventDefault(); let moved = false; g.style.cursor = 'grabbing';
        const toXY = (e) => { const r = C.svg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * C.W, y: (e.clientY - r.top) / r.height * C.H }; };
        const move = (e) => {
            const q = toXY(e);
            n.x = Math.max(40, Math.min(C.W - 40, q.x)); n.y = Math.max(28, Math.min(C.H - 28, q.y));
            n.place(); C.edges.forEach(ed => { if (ed.a === n.id || ed.b === n.id) C.placeEdge(ed); });
            moved = true;
        };
        const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); g.style.cursor = 'grab'; g._dragged = moved; };
        document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
    });
}

function constelOnNodeClick(n) {
    const C = window.CONSTEL; if (!C) return;
    C.state.focus = (C.state.focus === n.id) ? null : n.id;   // click again to release
    applyConstelView();
    if (C.state.focus) openPersonDrawer(n.id); else closePersonDrawer();
}
function constelOpenBook(name) { closePersonDrawer(); switchView('profiles'); openBook(name); }

function constelRecenter() {
    const C = window.CONSTEL; if (!C) return;
    closePersonDrawer();
    const s = document.getElementById('constelSearch'); if (s) s.value = '';
    // Clear the filter chips' highlight so the toolbar matches the fresh state.
    document.querySelectorAll('.constel-chip, #constelTensions').forEach(b => b.classList.remove('ring-2'));
    renderConstellation(C.people, C.hostId);          // re-seed + re-simulate from scratch (sky persists)
}

function constelExport() {
    const C = window.CONSTEL; if (!C) return;
    const xml = new XMLSerializer().serializeToString(C.svg);
    const img = new Image();
    img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = C.W * 2; canvas.height = C.H * 2;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#0c0e14'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png'); a.download = 'origin-constellation.png'; a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(xml)));
}

