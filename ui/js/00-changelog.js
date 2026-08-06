// ── What's New ───────────────────────────────────────────────────────────
// A single source of truth for the app version and its release notes. The
// sidebar version badge reads APP_VERSION directly, so the number is never
// out of sync between the popup and the footer. On load, if the visitor's
// last-seen version is older than APP_VERSION, every entry they missed is
// shown once — a first-ever visit is not "an update", so it's marked seen
// silently instead of popping a wall of history at a stranger.

const APP_VERSION = '0.6.5';

const CHANGELOG = [
    {
        version: '0.6.5', date: '2026-08-06', title: 'Closing the gaps — auth and account-mode saves',
        items: [
            'Fixed several account-mode gaps: testimony from the Center interview, and the ORIGIN Name ceremony, oracle-authored Book, and circle chapters now save properly for signed-in users on the shared web app — previously these only worked in local/file mode.',
            'Renaming yourself or a bond (Rename, Rename All) now works correctly for signed-in users too — this was silently broken on the shared web app before.',
            'Closed four routes that were reachable without signing in on the live site; the app now denies access by default and only opens what it explicitly should.',
        ],
    },
    {
        version: '0.6.4', date: '2026-07-15', title: 'The Center — the codex asks you',
        items: [
            'The Journey (your first time weaving yourself) gains a new step: after your reading, the wheel turns inward and the codex asks you ten plain questions — one at a time — before you return North to your name. Each answer meets your chart live, right there.',
            'The Weaver\'s Account (previously five quick questions on the Observatory) is now this same ten-question interview, reachable anytime — deeper self-portrait, same honest comparison against the sky.',
            'Fixed a bug where those testimony answers silently failed to save on the shared web app — they now keep properly, every time.',
        ],
    },
    {
        version: '0.6.3', date: '2026-07-14', title: 'The mending — weaving restored',
        items: [
            'Fixed a bug on the shared web app where weaving a new profile could fail outright with "Weaving failed" — a database mismatch was silently rejecting every save. New profiles weave cleanly again.',
            'The birth-date form — wherever you enter it, starting your own journey, adding a person, or a bond\'s second half — is now the same form everywhere, so it behaves the same everywhere too.',
            'Connect (finding and linking other weavers) now has its own place in the sidebar instead of living at the bottom of People.',
        ],
    },
    {
        version: '0.6.2', date: '2026-07-12', title: 'The Night Observatory',
        items: [
            'A new look, top to bottom: brass and star-blue in place of purple, ledger-style panels instead of glass cards — the whole app now matches the look of the front page.',
            'The Observatory no longer hides half its readout behind a "full readout" fold — everything is laid out under clear headings, story first.',
            'The Constellation is finally clickable the way it should be: tap any person\'s node — or their card in the roster below — and their whole profile slides in beside the graph, no need to leave and go find their Book.',
            'Fixed a few buttons where light text had become hard to read against the new lighter backgrounds, and retuned the Human Design chart\'s colors to match.',
        ],
    },
    {
        version: '0.6.1', date: '2026-07-07', title: 'The audit — locks and anchors',
        items: [
            'Security: on the shared web app, the actions that change your vault, spend the AI key, or trigger a full re-weave now require you to be signed in — before, they were reachable by anyone. The open calculator (charts from birth data) stays public as intended.',
            'Accuracy, verified: the planet positions were cross-checked against NASA’s JPL Horizons and agree to a thousandth of a degree; the Maya day-count, Vedic nakshatra, and moon phase were checked against independent authorities. New anchor tests freeze that ground truth so it can never silently drift.',
            'A quiet note now marks each Book of Origin file as regenerated on re-weave, so hand-edits aren’t lost by surprise, and the Maya panel notes which day-count correlation it uses (584283).',
        ],
    },
    {
        version: '0.6.0', date: '2026-07-07', title: 'The Binding',
        items: [
            'A worthy door: sign-in and sign-up are now separate, guided steps, with a passwordless sign-in link and a proper "forgot password" that returns you here to set a new one — and every error now speaks plainly.',
            'Your first minute is now a journey: a brand-new vault opens straight into the guided walk instead of an empty dashboard, and it ends by bestowing your ORIGIN Name — a small ceremony, not a form receipt.',
            'The oracle can be woken: add a provider in Settings and every name — and every Book of Origin — is composed fresh instead of assembled from templates, still checked line by line before it\'s kept, still never touched again after the weaving.',
            'The Book of Origin is authored, not printed: your chapters now read as continuous prose, and the book grows a second part — one chapter for every person in your circle, written in that relationship\'s own voice.',
            'The whole app reads like a book now: chapter numerals in the sidebar, a proper reading typeface with drop capitals, and your Book of Origin opens on a cover with a table of contents rather than a wall of text.',
        ],
    },
    {
        version: '0.5.0', date: '2026-07-05', title: "The Weaver's Circle",
        items: [
            'Every profile now bears an ORIGIN Name — an epic, archetypal title woven from your whole chart, bestowed once at the weaving (and, where an oracle is configured, given real music — under strict validation, never on a re-read).',
            'The Mythographer: readings now open with composed meaning — the Confirmed Self, the Forge, the Instrument, the Omens, the Tide — with the raw findings tucked into a “proof” drawer beneath each. The story leads; the connections are its evidence.',
            'The Hall of Mirrors: mythology enters as its own layer. When your chart rhymes with an old story — Inanna’s descent, the forge of Hephaestus, the Flood — the myth is offered as a mirror, never a measurement, and only where the keeper declared the correspondence.',
            'Every tradition speaks: your tarot birth card, half-month rune, tree-calendar ogham, geomantic figure, Orphic hymn, and Tree-of-Life sephirah are now derived from your birth along each tradition’s own lineage — no longer silent unless hand-set.',
            'Readings ask back: each passage closes with a question. Answer inline and your testimony meets the chart; the Enneagram enters here, as something you know rather than something computed.',
            'The circle remembers: bonds now carry lived memory from your journal, and pair readings show “today between you.” One-click re-weave keeps the whole circle current.',
            'A calmer Observatory that leads with your story and folds the dense meters away — and one shared tongue (resonance, dissonance, polyphony) beneath all of it.',
        ],
    },
    {
        version: '0.4.2', date: '2026-07-02', title: 'The Living Codex speaks up',
        items: [
            "New: a What's New popup (this one) — every release now announces itself once, right here.",
            'The claim language grew five new voices: Bazi (Day Master), Enneagram, Tarot, Ogham, and Runes — each speaking the shared element/tempo/number/direction axes alongside astrology, Human Design, and the Cholq’ij.',
            'Human Design gained its four Variables (Cognition, Determination, Environment, Perspective) and Vedic gained rashi, Lagna, and Tithi lenses.',
            'The polarity and element axes now cross-reference three and four independent traditions respectively, so more genuine agreements and tensions surface in every reading.',
        ],
    },
    {
        version: '0.4.1', date: '2026-07-02', title: 'The Living Codex',
        items: [
            "Today's sky now speaks the same claim language as your birth chart — the daily “weather” panel.",
            'The direction and center axes woke up: Human Design centers and the four cardinal directions can now resonate across systems.',
            'Numerology and the Cholq’ij tone now cross-talk on the number axis, and pair (synastry) readings can cite the lore library.',
            'Backfilled transit stamps on existing journal distillations and cleaned up source citations.',
        ],
    },
    {
        version: '0.3.0', date: '2026-07-02', title: 'The Codex Tongue',
        items: [
            'Every system — astrology, Human Design, the spine, Vedic, Chinese, Gene Keys, moon phase, numerology — now speaks one shared claim language.',
            'Readings can cite real passages from your own lore library, with source and license attached.',
            'New Gene Keys and Numerology pages in the Systems view.',
            'The Synthesis: your journal entries can now resonate against your natal blueprint.',
        ],
    },
];

const _CHANGELOG_KEY = 'origin.pref.lastSeenVersion';
const _versionParts = (v) => String(v).split('.').map(Number);
const _versionGt = (a, b) => {
    const pa = _versionParts(a), pb = _versionParts(b);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        const x = pa[i] || 0, y = pb[i] || 0;
        if (x !== y) return x > y;
    }
    return false;
};

function closeChangelog() {
    try { localStorage.setItem(_CHANGELOG_KEY, APP_VERSION); } catch (e) {}
    const overlay = document.getElementById('changelogOverlay');
    if (overlay) overlay.classList.add('hidden');
}

// Build (once) and populate the popup with the given entries, then reveal it.
function _renderChangelog(entries) {
    if (!entries.length) return;
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const sections = entries.map(entry => `
        <div class="mb-6 last:mb-0">
            <div class="flex items-baseline gap-2 mb-2">
                <span class="text-xs font-mono px-2 py-0.5 rounded-full bg-purple-900/40 text-purple-300 border border-purple-500/30">v${esc(entry.version)}</span>
                <h4 class="text-lg font-bold text-white">${esc(entry.title)}</h4>
            </div>
            <ul class="space-y-1.5">
                ${entry.items.map(i => `<li class="text-sm text-gray-300 leading-relaxed flex gap-2"><span class="text-purple-400 shrink-0">✦</span><span>${esc(i)}</span></li>`).join('')}
            </ul>
        </div>`).join('');

    let overlay = document.getElementById('changelogOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'changelogOverlay';
        overlay.innerHTML = `
            <div class="fixed inset-0 z-[90]" style="background:rgba(2,6,23,.75)" onclick="closeChangelog()"></div>
            <div class="fixed z-[91] left-1/2 top-1/2 w-[92%] max-w-lg max-h-[80vh] overflow-y-auto rounded-3xl border border-purple-500/30 bg-gray-950 p-7 shadow-2xl" style="transform:translate(-50%,-50%)">
                <div class="flex items-start justify-between mb-4">
                    <div>
                        <div class="text-[10px] uppercase tracking-[0.2em] text-purple-300/70">✨ What's New</div>
                        <h3 class="text-2xl font-bold gradient-text">The codex has grown</h3>
                    </div>
                    <button onclick="closeChangelog()" class="text-gray-500 hover:text-white text-2xl leading-none">×</button>
                </div>
                <div id="changelogBody"></div>
                <button onclick="closeChangelog()" class="btn-primary w-full mt-2 py-2.5 text-sm font-semibold">Continue weaving →</button>
            </div>`;
        document.body.appendChild(overlay);
    }
    document.getElementById('changelogBody').innerHTML = sections;
    overlay.classList.remove('hidden');
}

// Show the What's New popup if the last version this browser saw is behind
// APP_VERSION. Never shown on a brand-new browser — nothing has "updated"
// yet — it just silently records the current version as seen.
function showChangelogIfNew() {
    let lastSeen = null;
    try { lastSeen = localStorage.getItem(_CHANGELOG_KEY); } catch (e) {}

    if (!lastSeen) {
        try { localStorage.setItem(_CHANGELOG_KEY, APP_VERSION); } catch (e) {}
        return;
    }
    if (!_versionGt(APP_VERSION, lastSeen)) return;

    const missed = CHANGELOG.filter(entry => _versionGt(entry.version, lastSeen));
    if (!missed.length) { try { localStorage.setItem(_CHANGELOG_KEY, APP_VERSION); } catch (e) {} return; }
    _renderChangelog(missed);
}

// Manually open the full release history (clicking the version badge).
function showChangelog() {
    _renderChangelog(CHANGELOG);
}

// Keep the sidebar badge in lockstep with APP_VERSION, so the number can only
// ever be edited in one place.
function syncVersionBadge() {
    const badge = document.getElementById('appVersionBadge');
    if (badge) badge.textContent = 'v' + APP_VERSION;
}
