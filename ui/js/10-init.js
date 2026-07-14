// ══════════════════════════════════════════════════
// INIT
// ══════════════════════════════════════════════════
// ── Account / social sign-in ─────────────────────────────────────────────────
let __sb = null;

async function bootAuth() {
    let cfg;
    try { cfg = await fetch('/api/config').then(r => r.json()); } catch (e) { return; }
    window.__AUTH.configured = !!cfg.configured;
    if (!cfg.configured) return;                         // legacy single-user mode
    __sb = window.supabase.createClient(cfg.url, cfg.anonKey);
    await showEnabledProviders(cfg.url, cfg.anonKey);
    const { data: { session } } = await __sb.auth.getSession();
    window.__AUTH.session = session;
    window.__AUTH.enabled = true;
    __sb.auth.onAuthStateChange((evt, s) => {
        const was = window.__AUTH.session;
        window.__AUTH.session = s;
        // A reset-email arrival signs the user in but must let them set a new
        // password before entering — keep the door open on the recovery pane.
        if (evt === 'PASSWORD_RECOVERY') { showSignIn(); showRecoveryPane(true); return; }
        if (!was && s) { hideSignIn(); renderAccountChip(); loadDashboard(); maybeBeginThreshold(); }
        if (was && !s) showSignIn();
    });
    if (session) renderAccountChip(); else showSignIn();
}

// ── The threshold — the journey is the first thing, once ────────────────────
// A brand-new vault (no Self) opens directly into the guided journey with the
// account's name and Self preset. One-time by design: the flag is set the
// moment it auto-launches, and set again (as done) when a Self is woven, so
// the vault's own truth — not just this browser — retires it.
async function maybeBeginThreshold() {
    if (localStorage.getItem('origin-threshold')) return;
    try {
        const d = await (await fetch('/api/self')).json();
        if (!d.ok) return; // vault unreachable — stay on land, the arc still guides
        if (d.self) { localStorage.setItem('origin-threshold', 'done'); return; }
        localStorage.setItem('origin-threshold', 'shown');
        startJourney(true);
    } catch (e) { /* the Observatory's arc still guides them */ }
}

// Show only the OAuth buttons whose providers are actually enabled in the
// Supabase project — no dead controls. GoTrue's /settings is public (anon key),
// and reports which external providers are live. When a provider is enabled
// later in the Supabase dashboard, its button appears automatically; no code
// change needed. On any error, leave the buttons as authored (fail open).
async function showEnabledProviders(url, anonKey) {
    const btns = [...document.querySelectorAll('#authOverlay button[data-provider]')];
    try {
        const s = await fetch(url + '/auth/v1/settings', { headers: { apikey: anonKey } }).then(r => r.json());
        const ext = s.external || {};
        // Remember which OAuth providers are live so Settings can offer to link them.
        window.__AUTH.providers = ['google', 'apple', 'facebook'].filter(p => ext[p]);
        let anyShown = false;
        for (const b of btns) {
            const on = !!ext[b.dataset.provider];
            b.classList.toggle('hidden', !on);
            anyShown = anyShown || on;
        }
        // No social providers at all → drop the "or" divider so the panel
        // reads as a plain email form rather than an orphaned separator.
        document.getElementById('authOrDivider')?.classList.toggle('hidden', !anyShown);
    } catch (e) { /* fail open: keep whatever buttons the markup authored */ }
}

async function signIn(provider) {
    if (!__sb) return;
    const { error } = await __sb.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } });
    if (error) {
        const el = document.getElementById('authError');
        if (el) { el.textContent = error.message; el.classList.remove('hidden'); }
    }
}

function authErr(msg) {
    const el = document.getElementById('authError');
    if (el) { el.textContent = msg; el.classList.toggle('hidden', !msg); }
    if (msg) authNotice('');
}

function authNotice(msg) {
    const el = document.getElementById('authNotice');
    if (el) { el.textContent = msg; el.classList.toggle('hidden', !msg); }
    if (msg) authErr('');
}

// Supabase error strings are developer-speak; the door speaks weaver.
const AUTH_ERRORS = {
    'Invalid login credentials': "That email and password don't match — try again, or use the sign-in link below.",
    'User already registered': 'That email already has a codex — sign in instead.',
    'Email not confirmed': 'That email is not confirmed yet — check your inbox.',
    'Password should be at least 6 characters': 'The password needs at least 6 characters.',
    'Signups not allowed for otp': 'No codex under that email yet — create one first.',
    'Email rate limit exceeded': 'Too many emails just now — give it a minute and try again.',
};
const friendlyAuthErr = (m) => AUTH_ERRORS[m] || m;

// ── The door: one email pane, two modes ─────────────────────────────────────
let authMode = 'signin';

function toggleAuthMode() {
    authMode = authMode === 'signin' ? 'signup' : 'signin';
    const signup = authMode === 'signup';
    document.getElementById('authName')?.classList.toggle('hidden', !signup);
    const pass = document.getElementById('authPass');
    if (pass) {
        pass.placeholder = signup ? 'Choose a password (min 6 chars)' : 'Password';
        pass.autocomplete = signup ? 'new-password' : 'current-password';
    }
    const primary = document.getElementById('authPrimary');
    if (primary) primary.textContent = signup ? '✦ Begin your codex' : 'Sign in';
    const toggle = document.getElementById('authModeToggle');
    if (toggle) toggle.textContent = signup ? 'Already a weaver? Sign in' : 'New here? Begin your codex';
    document.getElementById('authForgot')?.classList.toggle('hidden', signup);
    authErr(''); authNotice('');
}

// Buttons say what they're doing; a door that hangs silently feels locked.
async function withAuthBusy(btnId, busyText, fn) {
    const btn = document.getElementById(btnId);
    const idle = btn?.textContent;
    if (btn) { btn.disabled = true; btn.textContent = busyText; }
    try { await fn(); }
    finally { if (btn) { btn.disabled = false; btn.textContent = idle; } }
}

async function submitEmailAuth() {
    if (!__sb) return;
    authErr('');
    const name = document.getElementById('authName')?.value.trim();
    const email = document.getElementById('authEmail')?.value.trim();
    const password = document.getElementById('authPass')?.value || '';
    if (!email || !password) { authErr('Enter an email and password.'); return; }
    await withAuthBusy('authPrimary', 'Opening the vault…', async () => {
        try {
            if (authMode === 'signup') {
                const r = await fetch('/api/signup', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password, name }),
                }).then(r => r.json());
                if (!r.ok) throw new Error(r.error || 'Could not create the account.');
            }
            const { error } = await __sb.auth.signInWithPassword({ email, password });
            if (error) throw new Error(error.message);
            // onAuthStateChange handles hiding the overlay and booting the app.
        } catch (e) {
            authErr(friendlyAuthErr(e.message));
        }
    });
}

// Passwordless: a one-time sign-in link by email.
async function sendMagicLink() {
    if (!__sb) return;
    const email = document.getElementById('authEmail')?.value.trim();
    if (!email) { authErr('Enter your email first, then request the link.'); return; }
    const { error } = await __sb.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin, shouldCreateUser: false },
    });
    if (error) authErr(friendlyAuthErr(error.message));
    else authNotice('A sign-in link is on its way — check your email.');
}

async function forgotPassword() {
    if (!__sb) return;
    const email = document.getElementById('authEmail')?.value.trim();
    if (!email) { authErr('Enter your email first, then tap forgot password.'); return; }
    const { error } = await __sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
    if (error) authErr(friendlyAuthErr(error.message));
    else authNotice('A reset link is on its way — it will bring you back here to choose a new password.');
}

// Arrival from a reset email: Supabase fires PASSWORD_RECOVERY; the door
// swaps to the recovery pane until a new password is set.
function showRecoveryPane(show) {
    document.getElementById('authEmailPane')?.classList.toggle('hidden', show);
    document.getElementById('authRecoveryPane')?.classList.toggle('hidden', !show);
    document.getElementById('authOrDivider')?.classList.toggle('hidden', show);
}

async function setNewPassword() {
    if (!__sb) return;
    const password = document.getElementById('authNewPass')?.value || '';
    if (password.length < 6) { authErr('The password needs at least 6 characters.'); return; }
    const { error } = await __sb.auth.updateUser({ password });
    if (error) { authErr(friendlyAuthErr(error.message)); return; }
    showRecoveryPane(false);
    authNotice('New password set — welcome back.');
}

async function signOut() {
    if (__sb) await __sb.auth.signOut();
    window.location.reload();
}

// ── Connected accounts (manual identity linking) ─────────────────────────────
// A signed-in user can attach an OAuth identity (e.g. Facebook) to THIS account
// regardless of whether the provider's email matches — that's manual linking.
// After linking, signing in with that provider lands in the same account/vault.
const PROVIDER_LABEL = { google: 'Google', apple: 'Apple', facebook: 'Facebook' };

async function renderIdentities() {
    const host = document.getElementById('settingsIdentities');
    if (!host || !__sb) return;
    const { data, error } = await __sb.auth.getUserIdentities();
    if (error) { host.innerHTML = ''; return; }
    const identities = data?.identities || [];
    const linked = new Set(identities.map(i => i.provider));
    const linkable = (window.__AUTH.providers || []).filter(p => !linked.has(p));

    const rows = identities.map(i => {
        const label = PROVIDER_LABEL[i.provider] || (i.provider[0].toUpperCase() + i.provider.slice(1));
        // The last remaining identity can't be unlinked — it's the only way in.
        const canUnlink = identities.length > 1 && i.provider !== 'email';
        const right = canUnlink
            ? `<button onclick='unlinkProvider(${JSON.stringify(i).replace(/'/g, "&#39;")})' class="text-xs text-rose-300 hover:text-rose-200">Unlink</button>`
            : `<span class="text-xs text-gray-600">${i.provider === 'email' ? 'primary' : 'linked'}</span>`;
        return `<div class="flex items-center justify-between py-1.5">
            <span class="text-gray-300 capitalize">${label}</span>${right}</div>`;
    }).join('');

    const links = linkable.map(p =>
        `<button onclick="linkProvider('${p}')" class="px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 text-sm hover:bg-gray-700">＋ Link ${PROVIDER_LABEL[p] || p}</button>`
    ).join(' ');

    host.innerHTML = `
        <div class="text-gray-500 mb-1">Connected accounts <span class="text-gray-600">(sign in with any of these — email need not match)</span></div>
        ${rows}
        ${links ? `<div class="flex flex-wrap gap-2 mt-2">${links}</div>` : ''}
        <p id="linkError" class="hidden text-rose-400 text-xs pt-2"></p>`;
}

async function linkProvider(provider) {
    if (!__sb) return;
    const err = document.getElementById('linkError');
    const { error } = await __sb.auth.linkIdentity({ provider, options: { redirectTo: window.location.origin } });
    if (error && err) {
        err.textContent = /manual linking|disabled/i.test(error.message)
            ? 'Manual linking is turned off for this project. Enable it in Supabase → Authentication settings, then try again.'
            : error.message;
        err.classList.remove('hidden');
    }
    // On success the browser redirects to the provider and back; the identity is
    // attached to this account on return.
}

async function unlinkProvider(identity) {
    if (!__sb) return;
    const err = document.getElementById('linkError');
    const { error } = await __sb.auth.unlinkIdentity(identity);
    if (error && err) { err.textContent = error.message; err.classList.remove('hidden'); return; }
    renderIdentities();
}

// ══════════════════════════════════════════════════
// CONNECT — social graph + chat
// ══════════════════════════════════════════════════
let _chatConn = null, _chatSub = null, _chatPoll = null;
const _avatar = (a) => a.avatar_url
    ? `<img src="${a.avatar_url}" class="w-8 h-8 rounded-full" alt="">`
    : `<span class="w-8 h-8 rounded-full bg-purple-900/50 flex items-center justify-center text-sm">${(a.display_name||'?')[0]}</span>`;
const _name = (a) => a.display_name || 'A weaver';

async function loadConnect() {
    // Connect has its own nav destination; its content only appears with an account,
    // so a signed-out visitor sees a prompt instead of a blank page.
    const section = document.getElementById('connectSection');
    const signedOut = document.getElementById('connectSignedOut');
    if (!window.__AUTH?.session) { section?.classList.add('hidden'); signedOut?.classList.remove('hidden'); return; }
    section?.classList.remove('hidden');
    signedOut?.classList.add('hidden');
    const data = await fetch('/api/connections').then(r => r.json()).catch(() => null);
    if (!data?.ok) return;

    const inc = document.getElementById('connectIncoming');
    inc.innerHTML = data.incoming.length ? data.incoming.map(c => `
        <div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-gray-900/60">
            <div class="flex items-center gap-2">${_avatar(c.other)}<span class="text-gray-200">${_name(c.other)}</span></div>
            <div class="flex gap-1">
                <button onclick="connectRespond('${c.id}','accepted')" class="px-3 py-1 text-xs rounded-full bg-emerald-600/80 hover:bg-emerald-600 text-white">Accept</button>
                <button onclick="connectRespond('${c.id}','blocked')" class="px-3 py-1 text-xs rounded-full border border-gray-700 text-gray-400 hover:bg-gray-800">Decline</button>
            </div>
        </div>`).join('') : '<div class="text-gray-600 text-sm">None right now.</div>';

    const outWrap = document.getElementById('connectOutgoingWrap');
    outWrap.classList.toggle('hidden', !data.outgoing.length);
    document.getElementById('connectOutgoing').innerHTML = data.outgoing.map(c => `
        <div class="flex items-center gap-2 text-sm text-gray-400">${_avatar(c.other)}<span>${_name(c.other)}</span><span class="text-xs text-gray-600">· pending</span></div>`).join('');

    const acc = document.getElementById('connectAccepted');
    acc.innerHTML = data.accepted.length ? data.accepted.map(c => `
        <button onclick="openChat('${c.id}', ${JSON.stringify(_name(c.other)).replace(/"/g,'&quot;')})" class="w-full flex items-center justify-between gap-2 p-2 rounded-xl bg-gray-900/60 hover:bg-gray-800 text-left">
            <div class="flex items-center gap-2">${_avatar(c.other)}<span class="text-gray-200">${_name(c.other)}</span></div>
            <span class="text-xs text-purple-300">💬 chat</span>
        </button>`).join('') : '<div class="text-gray-600 text-sm">No bonds yet — search above to begin.</div>';
}

let _searchTimer = null;
function connectSearchDebounced(q) { clearTimeout(_searchTimer); _searchTimer = setTimeout(() => connectSearch(q), 300); }
async function connectSearch(q) {
    const host = document.getElementById('connectSearchResults');
    if (!q || q.trim().length < 2) { host.innerHTML = ''; return; }
    const data = await fetch('/api/connect/search?q=' + encodeURIComponent(q)).then(r => r.json()).catch(() => null);
    if (!data?.ok) return;
    host.innerHTML = data.results.length ? data.results.map(a => {
        const st = a.connection?.status;
        const action = st === 'accepted' ? '<span class="text-xs text-emerald-400">bonded ✓</span>'
            : st === 'pending' ? '<span class="text-xs text-gray-500">pending…</span>'
            : `<button onclick="connectRequest('${a.id}')" class="px-3 py-1 text-xs rounded-full bg-purple-600/80 hover:bg-purple-600 text-white">＋ Bond</button>`;
        return `<div class="flex items-center justify-between gap-2 p-2 rounded-xl bg-gray-900/60">
            <div class="flex items-center gap-2">${_avatar(a)}<span class="text-gray-200">${_name(a)}</span></div>${action}</div>`;
    }).join('') : '<div class="text-gray-600 text-sm py-2">No one by that name yet.</div>';
}

async function connectRequest(targetId) {
    await fetch('/api/connections', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ targetId }) });
    connectSearch(document.getElementById('connectSearchInput').value);
    loadConnect();
}
async function connectRespond(id, status) {
    await fetch('/api/connections/respond', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
    loadConnect();
    if (status === 'accepted' && typeof loadPeople === 'function') loadPeople();  // bond now in the constellation
}

async function openChat(connId, withName) {
    _chatConn = connId;
    document.getElementById('connectChat').classList.remove('hidden');
    document.getElementById('connectChatWith').textContent = '💬 ' + withName;
    await renderChat();
    document.getElementById('connectChat').scrollIntoView({ behavior: 'smooth' });
    // Poll for new messages (reliable everywhere), plus an optional Realtime
    // subscription for instant updates if the messages table is in the
    // supabase_realtime publication.
    if (_chatPoll) clearInterval(_chatPoll);
    _chatPoll = setInterval(renderChat, 3000);
    if (_chatSub) { __sb.removeChannel(_chatSub); _chatSub = null; }
    if (__sb) {
        _chatSub = __sb.channel('chat-' + connId)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'connection_id=eq.' + connId }, renderChat)
            .subscribe();
    }
}
async function renderChat() {
    if (!_chatConn) return;
    const data = await fetch('/api/messages?connection=' + _chatConn).then(r => r.json()).catch(() => null);
    if (!data?.ok) return;
    const me = window.__AUTH.session?.user?.id;
    const log = document.getElementById('connectChatLog');
    log.innerHTML = data.messages.map(m => {
        const mine = m.sender_account === me;
        return `<div class="flex ${mine ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[75%] px-3 py-2 rounded-2xl text-sm ${mine ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-200'}">${m.body.replace(/</g,'&lt;')}</div>
        </div>`;
    }).join('') || '<div class="text-gray-600 text-sm text-center py-4">No messages yet — say hello.</div>';
    log.scrollTop = log.scrollHeight;
}
async function sendChat(e) {
    e.preventDefault();
    const input = document.getElementById('connectChatInput');
    const body = input.value.trim();
    if (!body || !_chatConn) return;
    input.value = '';
    await fetch('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ connectionId: _chatConn, body }) });
    renderChat();
}
function closeChat() {
    document.getElementById('connectChat').classList.add('hidden');
    if (_chatSub) { __sb.removeChannel(_chatSub); _chatSub = null; }
    if (_chatPoll) { clearInterval(_chatPoll); _chatPoll = null; }
    _chatConn = null;
}

// ══════════════════════════════════════════════════
// SETTINGS
// ══════════════════════════════════════════════════
const PREF = {
    get: (k, d = false) => { try { const v = localStorage.getItem('origin.pref.' + k); return v === null ? d : v === '1'; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem('origin.pref.' + k, v ? '1' : '0'); } catch (e) {} },
};

// Apply stored preferences to the live app (called on boot and on change).
function applyAppPrefs() {
    document.body.classList.toggle('reduce-motion', PREF.get('reduceMotion'));
    window._constelSkyOn = PREF.get('sky');
    window._constelTensionsOn = PREF.get('tensions');
}

// Reweave the circle — every profile recomputed in place, locally. The
// response carries the full list, so progress renders per person on arrival.
async function reweaveCircle() {
    const btn = document.getElementById('reweaveBtn');
    const prog = document.getElementById('reweaveProgress');
    if (!btn || !prog) return;
    btn.disabled = true;
    prog.innerHTML = '<span class="text-gray-500">Reweaving the circle — the loom is working…</span>';
    try {
        const res = await fetch('/api/reweave', { method: 'POST' });
        const data = await res.json();
        if (!data.ok) throw new Error(data.error);
        const rows = (data.rewoven || []).map(n => `<div class="text-xs text-gray-400">✓ ${String(n).replace(/</g, '&lt;')} rewoven</div>`).join('');
        prog.innerHTML = `${rows}
            <div class="text-sm text-emerald-300 mt-2">${data.rewoven.length} ${data.rewoven.length === 1 ? 'person' : 'people'} rewoven · 0 network calls</div>`;
    } catch (e) {
        prog.innerHTML = `<span class="text-rose-400">Reweave failed: ${String(e.message).replace(/</g, '&lt;')}</span>`;
    } finally {
        btn.disabled = false;
    }
}

// ── The Oracle (Settings) — PLAN-THE-BINDING B1 ─────────────────────────────
async function loadOracleStatus() {
    const host = document.getElementById('oracleStatus');
    if (!host) return;
    try {
        const d = await (await fetch('/api/oracle-config')).json();
        if (!d.ok) throw new Error(d.error);
        host.innerHTML = d.configured
            ? `<span class="text-amber-200">The oracle listens</span> — <span class="text-gray-300">${d.kind === 'anthropic' ? 'Anthropic' : d.baseUrl} · ${d.model}</span> <span class="text-gray-600">(${d.source === 'env' ? 'set by environment' : 'saved in Settings'})</span>`
            : `<span class="text-gray-400">The oracle is silent</span> — names use the grammar floor until a provider is set.`;
        const btn = document.getElementById('renameAllBtn');
        if (btn) btn.disabled = !d.configured;
    } catch (e) { host.textContent = 'Could not reach the oracle config.'; }
}

async function saveOracleConfig() {
    const body = {
        baseUrl: document.getElementById('oracleBaseUrl')?.value.trim(),
        model: document.getElementById('oracleModel')?.value.trim(),
    };
    const key = document.getElementById('oracleKey')?.value.trim();
    if (body.baseUrl && body.model) body.apiKey = key || undefined;
    else if (key) body.anthropicKey = key;
    const d = await (await fetch('/api/oracle-config', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })).json();
    if (!d.ok) { alert('Could not save: ' + d.error); return; }
    const keyEl = document.getElementById('oracleKey');
    if (keyEl) keyEl.value = '';       // never redisplay a stored key
    loadOracleStatus();
}

async function clearOracleConfig() {
    await fetch('/api/oracle-config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    loadOracleStatus();
}

async function renameCircle() {
    const btn = document.getElementById('renameAllBtn');
    const prog = document.getElementById('renameAllProgress');
    if (!confirm('Hold the naming ceremony for everyone still carrying a grammar name? Bestowed names are kept.')) return;
    btn.disabled = true;
    if (prog) prog.textContent = 'The oracle is naming the circle…';
    try {
        const d = await (await fetch('/api/rename-all', { method: 'POST' })).json();
        if (!d.ok) throw new Error(d.error);
        if (prog) prog.innerHTML = d.renamed.length
            ? `✦ ${d.renamed.length} of ${d.considered} named anew:<br>` + d.renamed.map(r => `<span class="text-amber-200" style="font-variant:small-caps">${r.name} — ${String(r.title).toLowerCase()}</span>`).join('<br>')
            : `The oracle spoke for no one — all ${d.considered} already bear their names (or the mint failed quietly).`;
        if (typeof loadPeople === 'function') loadPeople();
    } catch (e) {
        if (prog) prog.textContent = 'The ceremony failed: ' + e.message;
    } finally { btn.disabled = false; }
}

async function loadSettings() {
    loadOracleStatus();
    // Account section
    const acc = document.getElementById('settingsAccount');
    if (window.__AUTH?.session) {
        const [a, me] = await Promise.all([
            fetch('/api/account').then(r => r.json()).catch(() => null),
            fetch('/api/me').then(r => r.json()).catch(() => null),
        ]);
        const name = a?.account?.display_name || '';
        const email = me?.user?.email || '';
        const provider = a?.account?.provider || 'email';
        const avatar = a?.account?.avatar_url || '';
        acc.innerHTML = `
            <div class="flex items-center gap-4 mb-4">
                <div id="setAvatarPreview" class="w-16 h-16 rounded-full bg-purple-900/50 flex items-center justify-center text-2xl overflow-hidden">
                    ${avatar ? `<img src="${avatar}" class="w-full h-full object-cover" alt="">` : '👤'}
                </div>
                <div class="flex-1 space-y-2">
                    <label class="inline-block px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 text-sm cursor-pointer hover:bg-gray-700">
                        Upload image<input type="file" accept="image/*" class="hidden" onchange="settingsUploadAvatar(this)">
                    </label>
                    <div class="flex gap-2">
                        <input id="setAvatarUrl" value="${avatar.replace(/"/g, '&quot;')}" placeholder="…or paste an image URL" class="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-gray-200 text-sm focus:outline-none focus:border-purple-500">
                        <button onclick="settingsSetAvatarUrl()" class="px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 text-sm hover:bg-gray-700">Set</button>
                    </div>
                </div>
            </div>
            <label class="block text-gray-500 mb-1">Display name <span class="text-gray-600">(how others find you in Connect)</span></label>
            <div class="flex gap-2 mb-3">
                <input id="setName" value="${(name).replace(/"/g, '&quot;')}" class="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-gray-200 focus:outline-none focus:border-purple-500">
                <button onclick="settingsRename()" class="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold">Save</button>
            </div>
            <div class="flex justify-between py-1"><span class="text-gray-500">Email</span><span class="text-gray-300">${email}</span></div>
            <div class="flex justify-between py-1"><span class="text-gray-500">Signed in via</span><span class="text-gray-300 capitalize">${provider}</span></div>
            <div id="settingsIdentities" class="mt-3 pt-3 border-t border-gray-800"></div>
            <div class="flex gap-2 mt-4 pt-3 border-t border-gray-800">
                <button onclick="signOut()" class="px-4 py-2 rounded-xl border border-gray-700 text-gray-300 hover:bg-gray-800 text-sm">Sign out</button>
                <button onclick="settingsDelete()" class="px-4 py-2 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-sm">Delete account</button>
            </div>`;
        renderIdentities();
    } else {
        acc.innerHTML = `<p class="text-gray-400">Running locally in single-vault mode. Account sign-in appears once Supabase is configured.</p>`;
    }

    // Your centre (Self) dropdown
    const sel = document.getElementById('settingsSelf');
    const data = await fetch('/api/people').then(r => r.json()).catch(() => null);
    if (data?.ok) {
        const cur = data.people.find(p => p.relation === 'Self');
        sel.innerHTML = '<option value="">— none —</option>' +
            data.people.map(p => `<option value="${p.name.replace(/"/g, '&quot;')}" ${p.relation === 'Self' ? 'selected' : ''}>${p.name}</option>`).join('');
    }

    // Connect privacy (only meaningful when signed in)
    const privCard = document.getElementById('settingsPrivacyCard');
    if (window.__AUTH?.session && data?.ok !== undefined) {
        privCard.classList.remove('hidden');
        document.getElementById('setDiscoverable').checked = (await fetch('/api/account').then(r => r.json()).catch(() => null))?.account?.discoverable ?? true;
    } else {
        privCard.classList.add('hidden');
    }

    // Default reading systems
    await renderSettingsSystems();

    // Preference toggles reflect stored state
    document.getElementById('setSky').checked = PREF.get('sky');
    document.getElementById('setTensions').checked = PREF.get('tensions');
    document.getElementById('setReduceMotion').checked = PREF.get('reduceMotion');
}

// Default reading systems — stored as a localStorage allow-list (null = all on).
function getSystemPrefs() {
    try { const v = localStorage.getItem('origin.pref.systems'); return v ? JSON.parse(v) : null; } catch (e) { return null; }
}
async function renderSettingsSystems() {
    const host = document.getElementById('settingsSystems');
    const data = await fetch('/api/systems').then(r => r.json()).catch(() => null);
    if (!data?.ok) { host.innerHTML = '<p class="text-xs text-rose-400">Could not load systems.</p>'; return; }
    const prefs = getSystemPrefs();
    const on = (k) => prefs ? prefs.includes(k) : true;
    host.innerHTML = data.systems.map(s => `
        <label class="flex items-center justify-between py-1.5 cursor-pointer">
            <span class="text-gray-300 text-sm">${s.glyph} ${s.name}</span>
            <input type="checkbox" class="set-system w-5 h-5 accent-purple-500" value="${s.key}" ${on(s.key) ? 'checked' : ''} onchange="settingsSaveSystems()">
        </label>`).join('');
}
function settingsSaveSystems() {
    const keys = [...document.querySelectorAll('.set-system:checked')].map(b => b.value);
    try { localStorage.setItem('origin.pref.systems', JSON.stringify(keys)); } catch (e) {}
    // Re-apply to the live calculator selector if it's loaded.
    applySystemPrefsToSelector();
}
function applySystemPrefsToSelector() {
    const prefs = getSystemPrefs();
    if (!prefs) return;
    document.querySelectorAll('.system-toggle').forEach(b => { b.checked = prefs.includes(b.value); });
}

async function settingsRename() {
    const displayName = document.getElementById('setName').value.trim();
    await fetch('/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ displayName }) });
    renderAccountChip();
}

async function settingsDelete() {
    if (!confirm('Delete your account and everything in your vault? This cannot be undone.')) return;
    await fetch('/api/account', { method: 'DELETE' });
    await signOut();
}

async function settingsUploadAvatar(input) {
    const file = input.files?.[0];
    if (!file) return;
    const fd = new FormData(); fd.append('file', file);
    const r = await fetch('/api/account/avatar', { method: 'POST', body: fd }).then(r => r.json()).catch(() => null);
    if (r?.ok) { loadSettings(); renderAccountChip(); }
    else alert(r?.error || 'Upload failed.');
}
async function settingsSetAvatarUrl() {
    const avatarUrl = document.getElementById('setAvatarUrl').value.trim();
    await fetch('/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ avatarUrl }) });
    loadSettings(); renderAccountChip();
}
async function settingsSaveDiscoverable() {
    const discoverable = document.getElementById('setDiscoverable').checked;
    const r = await fetch('/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ discoverable }) }).then(r => r.json()).catch(() => null);
    if (!r?.ok) alert(r?.error || 'Could not save (the discoverable column may need migration 0002).');
}

async function settingsSaveSelf() {
    const name = document.getElementById('settingsSelf').value;
    if (!name) return;
    await fetch('/api/self', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
    if (typeof loadDashboard === 'function') loadDashboard();
}

function settingsSavePrefs() {
    PREF.set('sky', document.getElementById('setSky').checked);
    PREF.set('tensions', document.getElementById('setTensions').checked);
    PREF.set('reduceMotion', document.getElementById('setReduceMotion').checked);
    applyAppPrefs();
}

function showSignIn() { document.getElementById('authOverlay')?.classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
function hideSignIn() { document.getElementById('authOverlay')?.classList.add('hidden'); document.body.style.overflow = ''; }

async function renderAccountChip() {
    const host = document.getElementById('accountChip');
    if (!host) return;
    const me = await fetch('/api/me').then(r => r.json()).catch(() => null);
    if (!me?.user) return;
    const u = me.user;
    const label = u.full_name || u.name || u.email || 'Weaver';
    host.innerHTML = `<div class="flex items-center gap-2 justify-center">
            ${u.avatar_url ? `<img src="${u.avatar_url}" class="w-6 h-6 rounded-full" alt="">` : '<span>👤</span>'}
            <span class="truncate max-w-[8rem]" title="${label}">${label}</span>
        </div>
        <button onclick="signOut()" class="mt-2 text-[11px] text-gray-500 hover:text-rose-300 underline">sign out</button>`;
    host.classList.remove('hidden');
    document.getElementById('connectSection')?.classList.remove('hidden');  // pre-warm Connect's content for once they visit it
}

document.addEventListener('DOMContentLoaded', async () => {
    applyAppPrefs();
    if (typeof syncVersionBadge === 'function') syncVersionBadge();
    await bootAuth();
    // When sign-in is required and there's no session, the overlay is up and we
    // hold off booting the app until the user authenticates.
    if (window.__AUTH.configured && !window.__AUTH.session) return;
    loadDashboard();
    maybeBeginThreshold();
    // Announce anything new since this browser last visited (silent on a
    // first-ever visit — nothing has "updated" yet).
    if (typeof showChangelogIfNew === 'function') showChangelogIfNew();
});
