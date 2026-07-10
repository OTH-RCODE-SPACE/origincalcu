import { serve } from 'bun';
import { calculateHD } from '../systems/human-design/logic.js';
import { renderBodygraphSVG as generateBodygraph } from '../systems/human-design/bodygraph.js';
import { calculateMayan, getCross, getCurrentTzolkinDate, calculateDailyResonance, calculateLongCount, calculateHaab } from '../systems/mayan-cross/logic.js';
import { LONG_COUNT_LORE, HAAB_LORE, WAYEB_LORE } from './mayan-calendar-lore.js';
import { calculateAstrology } from '../systems/astrology/logic.js';
import { calculateIChing } from '../systems/iching/logic.js';
import { getBirthdayLanguage } from '../systems/birthday-language/logic.js';
import { getSabbat, calculateLunarPhase, getAnimisticTotem } from '../systems/natural-rhythm/logic.js';
import { calculateChinese, chineseCompatibility, calculateBazi, baziCompatibility } from '../systems/chinese-zodiac/logic.js';
import { ANIMAL_LORE as CHINESE_ANIMALS, ELEMENT_LORE as CHINESE_ELEMENTS } from './chinese-zodiac-lore.js';
import { renderShort, renderOdyssey, LoreCodex, NAWAL_LORE, NUMBER_LORE, HD_STORIES } from './interpret.js';
import { ZODIAC_SIGNS } from 'natalengine/astrology';
import { cosmicCoordinate } from '../core/coordinate.js';
import { coordinateNow, transits } from '../core/compare.js';
import { readingFromCoordinate, readingFromPair, synthesisReading, weatherReading, selfReading, pairWeather, bondEchoes } from '../core/reading.js';
import { bondMemory } from '../core/language/bond.js';
import { weaveBookOfOrigin } from '../core/weave.js';
import { RELATIONS, setAttested, readAttested, weaveProfile, reweaveAllBonds } from '../core/profile.js';
import { ATTESTED_QUESTIONS } from '../core/language/attested.js';
import { isConfigured, accountFromToken, publicConfig, admin as supabaseAdmin } from '../core/supabase.js';
import { vaultFor } from '../core/vault-access.js';
import { ensureAccount, getAccount, updateAccount, deleteAccount } from '../core/store.js';
import * as connect from '../core/connect.js';
import { keeperReport } from '../core/lore-engine/keeper.js';
import { corpusStats, listExtraFolders, addExtraFolder, removeExtraFolder, booksDir, ingest, loadCorpus, uningestedBooks } from '../core/lore-engine/corpus.js';
import { resetEvidenceIndex } from '../core/language/evidence.js';
import { shelfDiff } from '../core/language/shelf-diff.js';
import { loadUserTopics, addUserTopic, DEFAULT_TOPICS, DEFAULT_PAGES, harvestUrl } from '../core/lore-engine/harvesters.js';
import { unifiedShelf, upsertShelf } from '../core/lore-engine/shelf.js';
import { drawDay, circleToday, weaveDay, listDays, readDay } from '../core/tata-riri.js';
import { originDayName, originDayNameForDate } from '../core/day-name.js';
import { originName as computeOriginName } from '../core/person-name.js';
import { loadOracleConfig, oracleConfigPath, resolveOracleProvider } from '../core/language/oracle.js';
// Journal storage now flows through the vault façade (per-account in multi-user
// mode, legacy filesystem otherwise) — see core/vault-access.js.
import { geocodeCity, utcOffsetHours } from '../core/geocode.js';
import { writeRoot, parseFrontmatter } from '../core/vault.js';
import { SPINE } from '../core/spine.js';
import { CHANNELS, CENTERS } from 'natalengine/humandesign';
import { readCommentary, commentarySet } from '../core/lore-engine/enrich.js';
import { calculateVedic } from '../systems/vedic/logic.js';
import { NAKSHATRA_LORE, TITHI_LORE } from './vedic-lore.js';
import { TRECENA_LORE } from './trecena-lore.js';
import { NAWAL_GLYPH, NAWAL_GLYPH_SOURCES } from './nawal-glyph-lore.js';
import { ZODIAC_LORE } from './astrology-lore.js';
import { PLANET_LORE } from './planet-lore.js';
import { HOUSE_LORE, HOUSE_NOTE } from './house-lore.js';
import { ASPECT_LORE, ASPECT_NOTE } from './aspect-lore.js';
import fs from 'fs';
import path from 'path';
import os from 'os';

// Browsable reference rooms → their vault subdirectory. The /api/note and
// /api/room endpoints are sandboxed to these keys; personal rooms (people,
// journal, weavings) are intentionally excluded so they can never be served.
const LORE_ROOMS = {
    spine: 'spine',
    channels: path.join('human-design', 'channels'),
    zodiac: 'zodiac',
    planets: 'planets',
    tones: 'tones',
    trecenas: 'trecenas',
    vedic: 'vedic',
    numerology: 'numerology',
    kabbalah: 'kabbalah',
    elements: 'elements',
    'medicine-wheel': 'medicine-wheel',
    'moon-phases': 'moon-phases',
    nawals: 'nawals',
    'hd-types': path.join('human-design', 'types'),
    'hd-centers': path.join('human-design', 'centers'),
    'hd-authorities': path.join('human-design', 'authorities'),
    'hd-profiles': path.join('human-design', 'profiles'),
};

// ── Lore enrichment jobs ────────────────────────────────────────────────────
// Running the harvest→ingest→weave pipeline is long (network + ~150 file
// writes), so it runs as a detached child of the existing CLI, logging to a
// temp file the status endpoint tails. One job at a time — enrich writes
// shared commentary files, so concurrent runs would clash.
const PROJECT_ROOT = path.join(import.meta.dir, '..');
const loreJobs = new Map();
let activeLoreJob = null;

function startLoreJob({ room = 'all', force = false } = {}) {
    if (activeLoreJob && loreJobs.get(activeLoreJob)?.running) return activeLoreJob;
    const id = `lore-${Date.now().toString(36)}`;
    const logPath = path.join(os.tmpdir(), `origin-${id}.log`);
    const cmd = room && room !== 'all' && room !== 'run'
        ? ['enrich', room]
        : ['run'];
    if (force) cmd.push('--force');
    const fd = fs.openSync(logPath, 'w');
    const proc = Bun.spawn({
        cmd: [process.execPath, path.join('scripts', 'lore-engine.js'), ...cmd],
        cwd: PROJECT_ROOT,
        stdout: fd,
        stderr: fd,
        env: process.env,
    });
    fs.closeSync(fd);
    const job = { id, logPath, running: true, started: Date.now(), cmd: cmd.join(' '), exitCode: null };
    loreJobs.set(id, job);
    activeLoreJob = id;
    proc.exited.then((code) => { job.running = false; job.exitCode = code; if (activeLoreJob === id) activeLoreJob = null; });
    return id;
}

function loreJobStatus(id) {
    const job = loreJobs.get(id);
    if (!job) return null;
    let log = '';
    try { log = fs.readFileSync(job.logPath, 'utf-8'); } catch (e) {}
    return { id: job.id, running: job.running, exitCode: job.exitCode, cmd: job.cmd, log: log.slice(-6000) };
}

// Books of Origin are woven into the ORIGIN-LORE vault, where their
// wikilinks tie each person into the lore graph.
const saveWeaving = async (name, narrative, coordinate, reading) => {
    const filePath = weaveBookOfOrigin({ name, narrative, coordinate, reading });
    console.log(`[VAULT] Book of Origin woven into ${filePath}`);
    return { ok: true, cardId: filePath };
};

// Serve static files from the ui/ directory
const UI_DIR = path.join(import.meta.dir, '..', 'ui');
const ASSETS_DIR = path.join(import.meta.dir, 'assets');

const STATIC_TYPES = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
};

function serveStatic(urlPath) {
    const filePath = urlPath === '/' || urlPath === '' 
        ? path.join(UI_DIR, 'index.html')
        : urlPath.startsWith('/assets/')
            ? path.join(ASSETS_DIR, urlPath.replace('/assets/', ''))
            : path.join(UI_DIR, urlPath);
    
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath);
        const type = STATIC_TYPES[ext] || 'application/octet-stream';
        return new Response(fs.readFileSync(filePath), { 
            headers: { 'Content-Type': type } 
        });
    }
    return null;
}

const PREFERRED_PORT = Number(process.env.PORT || process.env.ORIGIN_PORT || 8766);

const handler = {
    async fetch(req) {
        const url = new URL(req.url);
        const json = (body, status = 200) =>
            new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

        // ── Auth gate ────────────────────────────────────────────────────────
        // Resolve the caller's account from the bearer token. When Supabase is
        // configured, per-account data routes require a session; otherwise the
        // app runs in legacy single-vault mode (local dev / pre-migration).
        const bearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
        const user = bearer ? await accountFromToken(bearer) : null;
        const accountId = user?.id || null;
        const vault = vaultFor(accountId);

        // Public config so the browser can boot its own Supabase client.
        if (req.method === 'GET' && url.pathname === '/api/config') {
            return json({ ok: true, ...publicConfig() });
        }

        // Email sign-up — create a confirmed account via the service key so there's
        // no email-confirmation round-trip. The browser then logs in with the
        // password. (Social sign-in goes straight through Supabase, not here.)
        if (req.method === 'POST' && url.pathname === '/api/signup') {
            if (!isConfigured()) return json({ ok: false, error: 'Auth is not configured.' }, 400);
            try {
                const { email, password, name } = await req.json();
                if (!email || !password) throw new Error('Email and password are required.');
                if (String(password).length < 6) throw new Error('Password must be at least 6 characters.');
                const { data, error } = await supabaseAdmin().auth.admin.createUser({
                    email, password, email_confirm: true,
                    user_metadata: name ? { full_name: name } : undefined,
                });
                if (error) throw new Error(error.message);
                await ensureAccount(data.user);
                return json({ ok: true });
            } catch (error) {
                return json({ ok: false, error: error.message }, 400);
            }
        }

        // Account settings — read, rename, or delete the signed-in account.
        if (url.pathname === '/api/account') {
            if (!accountId) return json({ ok: false, error: 'Sign in to continue.' }, 401);
            try {
                if (req.method === 'GET') return json({ ok: true, account: await getAccount(accountId) });
                if (req.method === 'POST') {
                    const { displayName } = await req.json();
                    return json({ ok: true, account: await updateAccount(accountId, { displayName }) });
                }
                if (req.method === 'DELETE') { await deleteAccount(accountId); return json({ ok: true }); }
                return json({ ok: false, error: 'Unsupported method.' }, 405);
            } catch (error) {
                return json({ ok: false, error: error.message }, 400);
            }
        }

        // Avatar upload — accept an image, store it in the public `avatars`
        // bucket (auto-created), and save the URL on the account.
        if (req.method === 'POST' && url.pathname === '/api/account/avatar') {
            if (!accountId) return json({ ok: false, error: 'Sign in to continue.' }, 401);
            try {
                const form = await req.formData();
                const file = form.get('file');
                if (!file || typeof file === 'string') throw new Error('No image provided.');
                if (file.size > 5 * 1024 * 1024) throw new Error('Image must be under 5 MB.');
                const db = supabaseAdmin();
                await db.storage.createBucket('avatars', { public: true }).catch(() => {}); // ignore "already exists"
                const ext = (file.name?.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
                const path = `${accountId}/${Date.now()}.${ext}`;
                const buf = new Uint8Array(await file.arrayBuffer());
                const up = await db.storage.from('avatars').upload(path, buf, { contentType: file.type || 'image/png', upsert: true });
                if (up.error) throw new Error(up.error.message);
                const { data: pub } = db.storage.from('avatars').getPublicUrl(path);
                const account = await updateAccount(accountId, { avatarUrl: pub.publicUrl });
                return json({ ok: true, account });
            } catch (error) {
                return json({ ok: false, error: error.message }, 400);
            }
        }

        // Who am I — ensures the accounts row exists and returns the session user.
        // The accounts row is the source of truth for the editable display name.
        if (url.pathname === '/api/me') {
            if (!accountId) return json({ ok: true, user: null });
            try { await ensureAccount(user); } catch (e) { /* trigger usually handles it */ }
            const account = await getAccount(accountId).catch(() => null);
            return json({ ok: true, user: {
                id: user.id, email: user.email, ...user.user_metadata,
                full_name: account?.display_name || user.user_metadata?.full_name || user.email,
                avatar_url: account?.avatar_url || user.user_metadata?.avatar_url || null,
            } });
        }

        // Per-account data routes — require a session once Supabase is live.
        // Everything here either reads/writes the vault, spends the oracle key,
        // or burns real CPU (reweave is O(n²)); a pure-compute route
        // (/api/calculate, /api/coordinate, /api/synastry, /api/reading, …)
        // stays public on purpose — that's the open calculator. Local
        // single-user mode (Supabase not configured) leaves all of these open,
        // as before, since there is no account to check.
        const DATA_ROUTES = [
            '/api/people', '/api/self', '/api/relation', '/api/groups', '/api/profile',
            '/api/books', '/api/book', '/api/journal', '/api/journal/history', '/api/journal/distill',
            // Mutating / fs-touching / paid routes that were reachable
            // unauthenticated on the live deployment before this list grew:
            '/api/rename', '/api/rename-all', '/api/reweave', '/api/tata/weave',
            '/api/oracle-config', '/api/attested',
            '/api/lore/enrich', '/api/lore/fetch-url', '/api/lore/upload', '/api/lore/ingest',
        ];
        const isConnectRoute = url.pathname.startsWith('/api/connect') || url.pathname.startsWith('/api/connections') || url.pathname.startsWith('/api/messages');
        if (isConfigured() && !accountId && (DATA_ROUTES.includes(url.pathname) || isConnectRoute)) {
            return json({ ok: false, error: 'Sign in to continue.' }, 401);
        }

        // ── Connect: the social graph + chat ─────────────────────────────────
        if (isConnectRoute) {
            if (!accountId) return json({ ok: false, error: 'Sign in to continue.' }, 401);
            try {
                if (req.method === 'GET' && url.pathname === '/api/connect/search') {
                    return json({ ok: true, results: await connect.searchAccounts(accountId, url.searchParams.get('q') || '') });
                }
                if (req.method === 'GET' && url.pathname === '/api/connections') {
                    return json({ ok: true, ...(await connect.listConnections(accountId)) });
                }
                if (req.method === 'POST' && url.pathname === '/api/connections') {
                    const { targetId } = await req.json();
                    return json({ ok: true, connection: await connect.sendRequest(accountId, targetId) });
                }
                if (req.method === 'POST' && url.pathname === '/api/connections/respond') {
                    const { id, status } = await req.json();
                    return json({ ok: true, connection: await connect.respondToRequest(accountId, id, status) });
                }
                if (req.method === 'GET' && url.pathname === '/api/messages') {
                    return json({ ok: true, messages: await connect.listMessages(accountId, url.searchParams.get('connection')) });
                }
                if (req.method === 'POST' && url.pathname === '/api/messages') {
                    const { connectionId, body } = await req.json();
                    return json({ ok: true, message: await connect.sendMessage(accountId, connectionId, body) });
                }
                return json({ ok: false, error: 'Unknown Connect route.' }, 404);
            } catch (error) {
                return json({ ok: false, error: error.message }, 400);
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/calculate') {
            try {
                const body = await req.json();
                const { date, time, city, timezone, systems, gender, enneagramType, tarotCard, runeIndex, oghamIndex, figureIndex, nakshatraIndex, sephirahIndex, pathIndex, lenormandIndex, hymnIndex, evidence, narrate, interpret } = body;

                const hd = calculateHD(date, time, city, timezone);
                const mayan = calculateMayan(date, time, city, timezone);
                const astro = calculateAstrology(date, time, city, timezone);
                const iching = calculateIChing(hd.primaryKey || 1);
                const bdayLang = getBirthdayLanguage(new Date(date).getMonth() + 1, new Date(date).getDate());
                const sabbat = getSabbat(new Date(date).getMonth() + 1, new Date(date).getDate());
                const totem = getAnimisticTotem(astro.dominantElement || 'Earth', mayan.cross.center.nawal);
                const chinese = calculateChinese(date);
                const bazi = calculateBazi(date, time, gender);
                const longCount = calculateLongCount(date);
                const haab = calculateHaab(date);
                if (haab.isWayeb) haab.wayeb = WAYEB_LORE;
                haab.monthLore = HAAB_LORE[haab.month] || '';
                const vedic = calculateVedic(date, time, city, Number(timezone) || 0);
                const cross = getCross(mayan);

                // Synthesis is rendered from detected findings, not concatenation
                const coordinate = cosmicCoordinate(date, time, city, timezone, gender, enneagramType, tarotCard, runeIndex, oghamIndex, figureIndex, nakshatraIndex, sephirahIndex, pathIndex, lenormandIndex, hymnIndex);
                // The precise natal phase (Sun–Moon elongation) supersedes the
                // date-only approximation; fall back to it only if unavailable.
                const moonPhase = coordinate.moonPhase;
                const lunarPhase = moonPhase ? moonPhase.label : calculateLunarPhase(date);
                const naturalRhythm = { sabbat, lunarPhase, totem };
                const reading = readingFromCoordinate(coordinate, { systems, evidence: !!evidence, narrate: !!narrate, interpret: !!interpret });
                const synthesisText = renderShort(coordinate, reading);
                const bodygraphSvg = generateBodygraph(hd);

                return new Response(JSON.stringify({
                    ok: true,
                    hd,
                    mayan,
                    astro,
                    iching,
                    bdayLang,
                    naturalRhythm,
                    chinese,
                    bazi,
                    longCount,
                    haab,
                    vedic,
                    moonPhase,
                    cross,
                    location: astro.location || null,
                    synthesis: synthesisText,
                    findings: reading.findings,
                    // The Mythographer's composition — present only when asked for.
                    interpretation: reading.interpretation || null,
                    // The grammar ORIGIN Name — read path, so grammar only; the
                    // oracle is never consulted here (only at a weaving).
                    originName: computeOriginName(coordinate),
                    bodygraphSvg
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Calculation error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/coordinate') {
            try {
                const { date, time, city, timezone, gender, enneagramType, tarotCard, runeIndex, oghamIndex, figureIndex, nakshatraIndex, sephirahIndex, pathIndex, lenormandIndex, hymnIndex } = await req.json();
                const coordinate = cosmicCoordinate(date, time, city, timezone, gender, enneagramType, tarotCard, runeIndex, oghamIndex, figureIndex, nakshatraIndex, sephirahIndex, pathIndex, lenormandIndex, hymnIndex);
                return new Response(JSON.stringify({ ok: true, coordinate }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Coordinate error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/spine') {
            try {
                const haveComment = commentarySet();
                const spine = Object.values(SPINE).map(e => ({
                    number: e.number,
                    gate: e.gate.name,
                    center: e.gate.center,
                    hexagram: e.hexagram.name,
                    codex: { shadow: e.geneKey.shadow, gift: e.geneKey.gift, siddhi: e.geneKey.siddhi },
                    rudd: e.voices?.rudd || null,
                    hasCommentary: haveComment.has(`${e.number} ${e.hexagram.name}`),
                }));
                return new Response(JSON.stringify({ ok: true, spine }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/commentary') {
            try {
                const about = url.searchParams.get('about');
                const markdown = about ? readCommentary(about) : null;
                if (markdown == null) return new Response(JSON.stringify({ ok: false, error: 'No commentary woven for this archetype yet.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
                return new Response(JSON.stringify({ ok: true, about, markdown }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // The 36 channels, for the Lore Codex grid. Centers are humanized; `note`
        // is the vault file basename, so the card can open the full note.
        if (req.method === 'GET' && url.pathname === '/api/channels') {
            try {
                const channels = CHANNELS.map(ch => ({
                    gates: ch.gates,
                    name: ch.name,
                    theme: ch.theme,
                    centers: ch.centers.map(c => CENTERS[c]?.name || c),
                    note: `Channel ${ch.gates.join('-')} ${ch.name}`,
                })).sort((a, b) => a.gates[0] - b.gates[0] || a.gates[1] - b.gates[1]);
                return new Response(JSON.stringify({ ok: true, channels }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // Serve the full markdown of a vault note, frontmatter stripped. Path is
        // sandboxed to the named room — no traversal. Every browsable reference
        // room is whitelisted here; personal rooms (people, journal, weavings)
        // are deliberately absent.
        if (req.method === 'GET' && url.pathname === '/api/note') {
            try {
                const sub = LORE_ROOMS[url.searchParams.get('room')];
                const name = url.searchParams.get('name') || '';
                if (!sub) return new Response(JSON.stringify({ ok: false, error: 'Unknown room.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
                const safe = path.basename(name).replace(/[\\/]/g, '');   // defang traversal
                const dir = path.join(writeRoot(), sub);
                let file = path.join(dir, `${safe}.md`);
                // Fallback: resolve a note by its leading number (e.g. a gate by
                // number alone — "63" → "63 After Completion.md"). Callers that
                // know a gate's number but not its hexagram name rely on this.
                if (!fs.existsSync(file) && /^\d+$/.test(safe)) {
                    const match = fs.existsSync(dir) && fs.readdirSync(dir).find(f => f.startsWith(`${safe} `) && f.endsWith('.md'));
                    if (match) file = path.join(dir, match);
                }
                if (!file.startsWith(dir + path.sep) || !fs.existsSync(file)) {
                    return new Response(JSON.stringify({ ok: false, error: 'Note not found.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
                }
                const markdown = fs.readFileSync(file, 'utf-8')
                    .replace(/^---\n[\s\S]*?\n---\n/, '')          // drop frontmatter
                    .replace(/<!--[\s\S]*?-->/g, '')               // drop the enrichment marker
                    .trim();
                return new Response(JSON.stringify({ ok: true, name: safe, markdown }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // List the notes in a sandboxed reference room as browse cards: each
        // carries its display title, epigraph, and shadow/gift badges pulled
        // from the note's own frontmatter + leading blockquote. Powers the
        // generic Lore Codex grids (tones, kabbalah, elements, medicine-wheel,
        // HD centers/authorities/profiles) without bespoke per-room wiring.
        if (req.method === 'GET' && url.pathname === '/api/room') {
            try {
                const sub = LORE_ROOMS[url.searchParams.get('room')];
                if (!sub) return new Response(JSON.stringify({ ok: false, error: 'Unknown room.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
                const dir = path.join(writeRoot(), sub);
                if (!fs.existsSync(dir)) return new Response(JSON.stringify({ ok: true, notes: [] }), { headers: { 'Content-Type': 'application/json' } });
                const fm = (text, key) => (text.match(new RegExp(`^${key}:\\s*(.+)$`, 'm')) || [])[1]?.trim() || '';
                const notes = fs.readdirSync(dir)
                    .filter(f => f.endsWith('.md'))
                    .map(f => {
                        const text = fs.readFileSync(path.join(dir, f), 'utf-8');
                        const front = (text.match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
                        const body = text.replace(/^---\n[\s\S]*?\n---\n/, '');
                        const heading = (body.match(/^#\s+(.+)$/m) || [])[1]?.trim() || f.replace(/\.md$/, '');
                        const epigraph = (body.match(/^>\s+(.+)$/m) || [])[1]?.trim() || '';
                        return {
                            name: f.replace(/\.md$/, ''),
                            title: heading,
                            epigraph,
                            gift: fm(front, 'gift'),
                            shadow: fm(front, 'shadow'),
                            essence: fm(front, 'essence') || fm(front, 'attribute') || fm(front, 'theme') || fm(front, 'archetype'),
                        };
                    })
                    .sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }));
                return new Response(JSON.stringify({ ok: true, notes }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/lore') {
            // The browsable archetype data for the Lore Codex. (LoreCodex itself
            // is accessor functions — they serialize away — so send the maps.)
            // Merge the engine's sign data with the rich ZODIAC_LORE, plus the
            // ruling-planet glyph and polarity (Fire/Air positive, Earth/Water negative).
            const POLARITY = { Fire: 'Positive · Yang', Air: 'Positive · Yang', Earth: 'Negative · Yin', Water: 'Negative · Yin' };
            const zodiac = Object.fromEntries(ZODIAC_SIGNS.map(s => {
                const lore = ZODIAC_LORE[s.name] || {};
                const rulerGlyph = PLANET_LORE[s.ruler]?.glyph || '';
                return [s.name, {
                    symbol: s.symbol, element: s.element, modality: s.modality, ruler: s.ruler, rulerGlyph,
                    polarity: POLARITY[s.element] || '', traits: s.traits, shadow: lore.shadow || s.shadow,
                    dates: `${s.startMonth}/${s.startDay} – ${s.endMonth}/${s.endDay}`,
                    essence: lore.essence || '', energy: lore.energy || '', gift: lore.gift || '', meaning: lore.meaning || '',
                }];
            }));
            // Merge the hieroglyph reading onto each nawal's divinatory lore.
            const nawals = Object.fromEntries(Object.entries(NAWAL_LORE).map(([k, v]) => [k, { ...v, ...(NAWAL_GLYPH[k] || {}) }]));
            return new Response(JSON.stringify({
                ok: true,
                glyphSources: NAWAL_GLYPH_SOURCES,
                notes: { houses: HOUSE_NOTE, aspects: ASPECT_NOTE },
                lore: {
                    nawals,
                    numbers: NUMBER_LORE,
                    hdTypes: HD_STORIES.type,
                    zodiac,
                    planets: PLANET_LORE,
                    houses: HOUSE_LORE,
                    aspects: ASPECT_LORE,
                    nakshatras: NAKSHATRA_LORE,
                    trecenas: TRECENA_LORE,
                    chinese: CHINESE_ANIMALS,
                    chineseElements: CHINESE_ELEMENTS,
                },
            }), { headers: { 'Content-Type': 'application/json' } });
        }

        if (req.method === 'POST' && url.pathname === '/api/origin-card') {
            try {
                const body = await req.json();
                const { name, date, time, city, timezone, systems, enneagramType, tarotCard, runeIndex, oghamIndex, figureIndex, nakshatraIndex, sephirahIndex, pathIndex, lenormandIndex, hymnIndex } = body;

                const hd = calculateHD(date, time, city, timezone);
                const mayan = calculateMayan(date, time, city, timezone);
                const astro = calculateAstrology(date, time, city, timezone);
                const iching = calculateIChing(hd.primaryKey || 1);
                const bdayLang = getBirthdayLanguage(new Date(date).getMonth() + 1, new Date(date).getDate());
                const sabbat = getSabbat(new Date(date).getMonth() + 1, new Date(date).getDate());
                const totem = getAnimisticTotem(astro.dominantElement || 'Earth', mayan.cross.center.nawal);
                const cross = getCross(mayan);

                // Mayan Awakening: Current Tzolkin Resonance
                const currentTzolkin = getCurrentTzolkinDate();
                const dailyResonance = calculateDailyResonance(mayan.kin, currentTzolkin.kin);

                const coordinate = cosmicCoordinate(date, time, city, timezone, undefined, enneagramType, tarotCard, runeIndex, oghamIndex, figureIndex, nakshatraIndex, sephirahIndex, pathIndex, lenormandIndex, hymnIndex);
                // Precise natal phase from the coordinate; date-only as fallback.
                const lunarPhase = coordinate.moonPhase ? coordinate.moonPhase.label : calculateLunarPhase(date);
                const naturalRhythm = { sabbat, lunarPhase, totem };
                const reading = readingFromCoordinate(coordinate, { systems });
                const narrative = renderOdyssey(coordinate, reading, { bdayLang, naturalRhythm, dailyResonance });

                const result = await saveWeaving(name, narrative, coordinate, reading);
                return new Response(JSON.stringify({ ok: result.ok, cardId: result.cardId, error: result.error }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Card error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/today') {
            try {
                const c = coordinateNow();
                return new Response(JSON.stringify({
                    ok: true,
                    hd: c.humanDesign,
                    mayan: c.tzolkin,
                    cross: c.tzolkin.cross,
                    originName: originDayName(c)
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/transit') {
            try {
                const { natal, moment } = await req.json();
                const natalCoord = cosmicCoordinate(natal.date, natal.time, natal.city, natal.timezone, natal.gender, natal.enneagramType, natal.tarotCard, natal.runeIndex, natal.oghamIndex, natal.figureIndex, natal.nakshatraIndex, natal.sephirahIndex, natal.pathIndex, natal.lenormandIndex, natal.hymnIndex);
                const momentCoord = moment
                    ? cosmicCoordinate(moment.date, moment.time, moment.city, moment.timezone)
                    : coordinateNow();
                return new Response(JSON.stringify({ ok: true, transit: transits(natalCoord, momentCoord), weather: weatherReading(natalCoord, momentCoord).findings }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Transit error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/synastry') {
            try {
                const { a, b, relation, evidence, narrate, names } = await req.json();
                const ca = cosmicCoordinate(a.date, a.time, a.city, a.timezone, a.gender, a.enneagramType, a.tarotCard, a.runeIndex, a.oghamIndex, a.figureIndex, a.nakshatraIndex, a.sephirahIndex, a.pathIndex, a.lenormandIndex, a.hymnIndex);
                const cb = cosmicCoordinate(b.date, b.time, b.city, b.timezone, b.gender, b.enneagramType, b.tarotCard, b.runeIndex, b.oghamIndex, b.figureIndex, b.nakshatraIndex, b.sephirahIndex, b.pathIndex, b.lenormandIndex, b.hymnIndex);
                const pair = readingFromPair(ca, cb, relation || null, { evidence: !!evidence, narrate: !!narrate });
                const chinese = chineseCompatibility(calculateChinese(a.date), calculateChinese(b.date));
                const bazi = baziCompatibility(calculateBazi(a.date, a.time), calculateBazi(b.date, b.time));
                // The bond block: today's sky against the bond (always), plus the
                // bond's lived history when a woven non-Self person is named.
                // Memory reads ONLY the keeper's own journal — nothing about the
                // other person is computed from anything but the keeper's vault.
                let bond = null;
                try {
                    const people = await vault.listPeople();
                    const woven = (Array.isArray(names) ? names : []).map(n => people.find(p => p.name === n)).filter(Boolean);
                    const target = woven.find(p => p.relation !== 'Self') || null;
                    const memory = target ? bondMemory(target.name) : null;
                    bond = {
                        weather: pairWeather(ca, cb),
                        memory: memory ? { name: memory.name, sinceDays: memory.sinceDays, count: memory.count, dates: memory.dates.slice(0, 7) } : null,
                        echoes: memory ? bondEchoes(ca, cb, memory.claims) : [],
                    };
                } catch (e) { /* the bond block is additive — never fail the reading over it */ }
                return new Response(JSON.stringify({ ok: true, synastry: pair.synastry, vedic: pair.vedic, findings: pair.findings, lens: pair.lens, relation: pair.relation, chinese, bazi, bond, top: pair.top }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Synastry error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/profile') {
            try {
                const body = await req.json();
                const result = await vault.upsertPerson(body);
                return new Response(JSON.stringify({ ok: true, ...result }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Profile error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // Rename — the only re-mint path. Holds the naming ceremony again for
        // one person, reconstructing their weave inputs from the note's own
        // frontmatter; the oracle speaks (remint) and the new name is kept.
        if (req.method === 'POST' && url.pathname === '/api/rename') {
            try {
                const { name } = await req.json();
                const file = path.join(writeRoot(), 'people', `${String(name || '').replace(/[\\/:*?"<>|]/g, '')}.md`);
                if (!name || !fs.existsSync(file)) throw new Error('No such person to rename.');
                const f = parseFrontmatter(fs.readFileSync(file, 'utf-8'));
                const anchorCity = f['anchor-city'] || null;
                const birthplace = f.birthplace && f.birthplace !== 'unknown' ? f.birthplace : anchorCity;
                const result = await weaveProfile({
                    name: f.person, title: f.title || undefined, date: f.date, time: f.time || '',
                    city: birthplace, near: anchorCity && anchorCity !== birthplace ? anchorCity : undefined,
                    timezone: f['anchor-tz'] != null ? Number(f['anchor-tz']) : 0, relation: f.relation || undefined,
                }, { remint: true });
                reweaveAllBonds();
                return new Response(JSON.stringify({ ok: true, originName: result.originName }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        // The oracle's standing — configured from Settings (PLAN-THE-BINDING
        // B1). GET reports status without ever returning a key; POST writes
        // `.oracle.json` beside the vault (env vars still win at resolution).
        if (url.pathname === '/api/oracle-config') {
            try {
                if (req.method === 'POST') {
                    const { baseUrl, model, apiKey, anthropicKey } = await req.json();
                    const cfg = {};
                    if (baseUrl && model) {
                        cfg.ORACLE_BASE_URL = String(baseUrl).trim();
                        cfg.ORACLE_MODEL = String(model).trim();
                        if (apiKey) cfg.ORACLE_API_KEY = String(apiKey).trim();
                    } else if (anthropicKey) {
                        cfg.ANTHROPIC_API_KEY = String(anthropicKey).trim();
                    }
                    if (Object.keys(cfg).length) fs.writeFileSync(oracleConfigPath(), JSON.stringify(cfg, null, 2));
                    else if (fs.existsSync(oracleConfigPath())) fs.unlinkSync(oracleConfigPath()); // silence the oracle
                }
                const provider = resolveOracleProvider();
                const file = loadOracleConfig();
                const envHas = !!(process.env.ORACLE_BASE_URL || process.env.ANTHROPIC_API_KEY);
                return new Response(JSON.stringify({
                    ok: true,
                    configured: !!provider,
                    kind: provider?.kind || null,
                    model: provider?.model || null,
                    baseUrl: provider?.kind === 'openai' ? provider.baseUrl : null,
                    source: provider ? (envHas ? 'env' : 'file') : null,
                    fileSet: Object.keys(file).length > 0,
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        // Name the circle anew — re-mint everyone still carrying a grammar
        // name. An explicit user act; oracle-named people are never touched.
        if (req.method === 'POST' && url.pathname === '/api/rename-all') {
            try {
                if (!resolveOracleProvider()) throw new Error('The oracle is silent — configure a provider first.');
                const dir = path.join(writeRoot(), 'people');
                const renamed = [];
                let considered = 0;
                for (const file of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
                    if (!file.endsWith('.md')) continue;
                    const f = parseFrontmatter(fs.readFileSync(path.join(dir, file), 'utf-8'));
                    if (!f.person || !f.date) continue;
                    considered++;
                    if (f['named-by'] === 'oracle') continue;   // bestowed names are kept
                    const anchorCity = f['anchor-city'] || null;
                    const birthplace = f.birthplace && f.birthplace !== 'unknown' ? f.birthplace : anchorCity;
                    const result = await weaveProfile({
                        name: f.person, title: f.title || undefined, date: f.date, time: f.time || '',
                        city: birthplace, near: anchorCity && anchorCity !== birthplace ? anchorCity : undefined,
                        timezone: f['anchor-tz'] != null ? Number(f['anchor-tz']) : 0, relation: f.relation || undefined,
                    }, { remint: true });
                    if (result.originName?.namedBy === 'oracle') renamed.push({ name: f.person, title: result.originName.title });
                }
                if (renamed.length) reweaveAllBonds();
                return new Response(JSON.stringify({ ok: true, considered, renamed }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/vedic') {
            try {
                const now = new Date();
                const date = url.searchParams.get('date') || now.toISOString().slice(0, 10);
                const time = url.searchParams.get('time') || now.toISOString().slice(11, 16);
                const city = url.searchParams.get('city') || undefined;
                const tz = url.searchParams.get('timezone');
                const vedic = calculateVedic(date, time, city, tz != null ? Number(tz) : 0);
                const nakLore = NAKSHATRA_LORE[vedic.panchanga.nakshatra.name] || null;
                const tithiLore = TITHI_LORE[vedic.panchanga.tithi.name] || null;
                return new Response(JSON.stringify({ ok: true, date, vedic, nakshatraLore: nakLore, tithiLore }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/tata') {
            try {
                const date = url.searchParams.get('date') || undefined;
                return new Response(JSON.stringify({ ok: true, day: drawDay(date), circle: circleToday(date) }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/tata/weave') {
            try {
                const { date, force } = await req.json().catch(() => ({}));
                const file = weaveDay(date || undefined, { force: !!force });
                return new Response(JSON.stringify({ ok: true, file }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/days') {
            try {
                return new Response(JSON.stringify({ ok: true, days: listDays() }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/day') {
            try {
                const date = url.searchParams.get('date');
                const markdown = date ? readDay(date) : null;
                if (markdown == null) return new Response(JSON.stringify({ ok: false, error: 'No weaving for that day' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
                return new Response(JSON.stringify({ ok: true, date, markdown }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // ── Geocode a city → IANA timezone + historical UTC offset ──
        if (req.method === 'GET' && url.pathname === '/api/geocode') {
            try {
                const city = url.searchParams.get('city');
                const place = geocodeCity(city || '');
                if (!place) {
                    return new Response(JSON.stringify({ ok: true, resolved: false, query: city || null }), { headers: { 'Content-Type': 'application/json' } });
                }
                const date = url.searchParams.get('date');
                const time = url.searchParams.get('time') || '12:00';
                const offsetHours = date ? utcOffsetHours(place.timezone, date, time) : null;
                return new Response(JSON.stringify({ ok: true, resolved: true, ...place, offsetHours }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // ── Day journal (the authored half of day-keeping) — per account ──
        if (url.pathname === '/api/journal') {
            try {
                if (req.method === 'GET') {
                    const date = url.searchParams.get('date') || undefined;
                    return new Response(JSON.stringify({
                        ok: true,
                        entry: await vault.getJournal(date),
                        prompt: drawDay(date).question,
                    }), { headers: { 'Content-Type': 'application/json' } });
                }
                if (req.method === 'POST') {
                    const { date, text } = await req.json();
                    if (!date) throw new Error('A date (YYYY-MM-DD) is required.');
                    const entry = await vault.saveJournal(date, text);
                    return new Response(JSON.stringify({ ok: true, entry }), { headers: { 'Content-Type': 'application/json' } });
                }
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/journal/history') {
            try {
                // Attach each day's ORIGIN DAY NAME (deterministic from its date)
                // so the Daybook's "earlier" list can show it per row.
                const history = (await vault.journalHistory()).map(d => {
                    if (!d?.date) return d;
                    const { title, line } = originDayNameForDate(d.date);
                    return { ...d, originName: { title, line } };
                });
                return new Response(JSON.stringify({ ok: true, history }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // Distill a day's reflection into a permanent lore note in the vault.
        if (req.method === 'POST' && url.pathname === '/api/journal/distill') {
            try {
                const { date } = await req.json();
                if (!date) throw new Error('A date (YYYY-MM-DD) is required.');
                const result = await vault.distill(date);
                return new Response(JSON.stringify({ ok: true, ...result }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/keeper') {
            try {
                return new Response(JSON.stringify({ ok: true, report: keeperReport() }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // ── Lore Forge: coverage, sources, and the enrichment pipeline ──
        if (req.method === 'GET' && url.pathname === '/api/lore/coverage') {
            try {
                const report = keeperReport();
                return new Response(JSON.stringify({
                    ok: true,
                    coverage: report.symmetry?.commentaryCoverage || {},
                    arcCompletePct: report.summary?.arcCompletePct ?? null,
                    corpus: corpusStats().totals,
                    job: activeLoreJob ? loreJobStatus(activeLoreJob) : null,
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/lore/sources') {
            try {
                return new Response(JSON.stringify({ ok: true, ...corpusStats() }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/lore/enrich') {
            try {
                const { room, force } = await req.json().catch(() => ({}));
                const id = startLoreJob({ room: room || 'all', force: !!force });
                return new Response(JSON.stringify({ ok: true, id, status: loreJobStatus(id) }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/lore/fetch-url') {
            try {
                const { url: pageUrl } = await req.json();
                const result = await harvestUrl(pageUrl);
                return new Response(JSON.stringify({ ok: true, ...result }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/lore/upload') {
            try {
                const form = await req.formData();
                const file = form.get('file');
                if (!file || typeof file === 'string') throw new Error('No file uploaded.');
                // Strip path parts, illegal chars, and any leading dots — a name
                // beginning with '.' would be silently skipped by ingest().
                const name = path.basename(String(file.name || '')).replace(/[\\/:*?"<>|]/g, '').replace(/^\.+/, '').trim();
                const ext = path.extname(name).toLowerCase();
                if (!name || !['.md', '.txt', '.epub', '.pdf'].includes(ext)) throw new Error('Use a named .md, .txt, .epub, or .pdf file.');
                const dir = booksDir();
                fs.mkdirSync(dir, { recursive: true });
                fs.writeFileSync(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
                return new Response(JSON.stringify({ ok: true, name }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        // Local, in-process ingest of the books folder into the corpus — the
        // light path behind "drop a book, watch the codex learn". No network,
        // no enrichment: it rebuilds corpus.json, invalidates the evidence
        // index (so the new book is citable immediately), and reports which
        // spine gates a newly-added source now speaks loudest on.
        if (req.method === 'POST' && url.pathname === '/api/lore/ingest') {
            try {
                const before = loadCorpus();
                const after = ingest();
                resetEvidenceIndex();
                return new Response(JSON.stringify({
                    ok: true,
                    changed: shelfDiff(before, after),
                    skipped: uningestedBooks(after),
                    totals: corpusStats().totals,
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (url.pathname === '/api/lore/folders') {
            try {
                if (req.method === 'GET') {
                    return new Response(JSON.stringify({ ok: true, booksDir: booksDir(), folders: listExtraFolders() }), { headers: { 'Content-Type': 'application/json' } });
                }
                if (req.method === 'POST') {
                    const { path: dir, remove } = await req.json();
                    const folders = remove ? removeExtraFolder(dir) : addExtraFolder(dir);
                    return new Response(JSON.stringify({ ok: true, folders }), { headers: { 'Content-Type': 'application/json' } });
                }
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        if (url.pathname === '/api/lore/shelf') {
            try {
                if (req.method === 'GET') {
                    return new Response(JSON.stringify({ ok: true, shelf: unifiedShelf() }), { headers: { 'Content-Type': 'application/json' } });
                }
                if (req.method === 'POST') {
                    const body = await req.json();
                    upsertShelf(body);
                    return new Response(JSON.stringify({ ok: true, shelf: unifiedShelf() }), { headers: { 'Content-Type': 'application/json' } });
                }
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        if (url.pathname === '/api/lore/topics') {
            try {
                if (req.method === 'GET') {
                    return new Response(JSON.stringify({
                        ok: true,
                        defaults: { topics: DEFAULT_TOPICS, pages: DEFAULT_PAGES },
                        user: loadUserTopics(),
                    }), { headers: { 'Content-Type': 'application/json' } });
                }
                if (req.method === 'POST') {
                    const { type, value } = await req.json();
                    const user = addUserTopic({ type, value });
                    return new Response(JSON.stringify({ ok: true, user }), { headers: { 'Content-Type': 'application/json' } });
                }
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/lore/enrich/status') {
            try {
                const id = url.searchParams.get('id') || activeLoreJob;
                const status = id ? loreJobStatus(id) : null;
                if (!status) return new Response(JSON.stringify({ ok: true, status: null, idle: true }), { headers: { 'Content-Type': 'application/json' } });
                return new Response(JSON.stringify({ ok: true, status }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/systems') {
            return new Response(JSON.stringify({
                ok: true,
                systems: [
                    { key: 'human-design', name: 'Human Design', glyph: '✨', blurb: 'Type, authority, profile — your energetic mechanics.' },
                    { key: 'mayan', name: 'Mayan Cholq\'ij', glyph: '☀️', blurb: 'Nawal, galactic tone, and the 5-direction cross.' },
                    { key: 'gene-keys', name: 'Gene Keys', glyph: '🧬', blurb: 'The Shadow → Gift → Siddhi transmutation arc.' },
                    { key: 'astrology', name: 'Western Astrology', glyph: '🌟', blurb: 'Sun, Moon, Rising — the archetypal mask.' },
                    { key: 'iching', name: 'I Ching', glyph: '☯️', blurb: 'The birth hexagram and its current flux.' },
                    { key: 'vedic', name: 'Vedic (Jyotish)', glyph: '🕉️', blurb: 'Nakshatra, rashi, and the Panchanga — the sidereal sky.' },
                    { key: 'chinese', name: 'Chinese Zodiac', glyph: '🐉', blurb: 'The animal, element, and polarity of your sexagenary year.' },
                    { key: 'tarot', name: 'Tarot', glyph: '🃏', blurb: 'Major Arcana — 22 keys of the Fool\'s Journey.' },
                    { key: 'runes', name: 'Elder Futhark', glyph: 'ᚠ', blurb: '24 runes — the ancient Germanic oracle.' },
                    { key: 'ogham', name: 'Ogham', glyph: '᚛', blurb: '20 tree-letters — the Celtic oracle.' },
                    { key: 'geomancy', name: 'Geomancy', glyph: ':·:', blurb: '16 figures — the earth oracle.' },
                    { key: 'nakshatra', name: 'Nakshatra', glyph: '☽', blurb: '27 lunar mansions — the Moon\'s nightly stations.' },
                    { key: 'kabbalah', name: 'Kabbalah', glyph: 'עץ', blurb: '10 Sephiroth + 22 paths — the Tree of Life.' },
                    { key: 'lenormand', name: 'Lenormand', glyph: '🃏', blurb: '36 cards — the narrative oracle.' },
                    { key: 'orphic', name: 'Orphic Hymns', glyph: '🏛️', blurb: '87 hymns — the Greek pantheon.' },
                ]
            }), { headers: { 'Content-Type': 'application/json' } });
        }

        if (req.method === 'GET' && url.pathname === '/api/books') {
            try {
                return new Response(JSON.stringify({ ok: true, books: await vault.listBooks() }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/book') {
            try {
                const name = url.searchParams.get('name');
                const markdown = name ? await vault.readBook(name) : null;
                if (markdown == null) return new Response(JSON.stringify({ ok: false, error: 'No such book' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
                return new Response(JSON.stringify({ ok: true, name, markdown }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // ── Reweave the circle — every profile recomputed in place, locally ──
        // The reweave doctrine (canon IV.7): the same score performed again in
        // today's hall. Recomputes every person note through the live engine
        // (the loop from scripts/reweave-people.js, which stays for the CLI),
        // preserving relation/title/anchor. Zero network calls: the geocoder
        // is the offline gazetteer and the engine is pure compute.
        if (req.method === 'POST' && url.pathname === '/api/reweave') {
            try {
                const dir = path.join(writeRoot(), 'people');
                const rewoven = [];
                if (fs.existsSync(dir)) {
                    for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
                        const f = parseFrontmatter(fs.readFileSync(path.join(dir, file), 'utf-8'));
                        if (f.type !== 'person' || !f.date) continue;
                        const anchorCity = f['anchor-city'] || null;
                        const birthplace = f.birthplace && f.birthplace !== 'unknown' ? f.birthplace : anchorCity;
                        await weaveProfile({
                            name: f.person,
                            title: f.title || undefined,
                            date: f.date,
                            time: f.time || '',
                            city: birthplace,
                            near: anchorCity && anchorCity !== birthplace ? anchorCity : undefined,
                            timezone: f['anchor-tz'] != null ? Number(f['anchor-tz']) : 0,
                            relation: f.relation || undefined,
                        });
                        rewoven.push(f.person);
                    }
                }
                const bonds = reweaveAllBonds();
                return new Response(JSON.stringify({ ok: true, rewoven, bonds }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // ── The main weaver (Self) — the owner profile the experience centres on ──
        if (req.method === 'GET' && url.pathname === '/api/self') {
            try {
                const people = await vault.listPeople();
                const self = people.find(p => p.relation === 'Self') || null;
                if (!self) return new Response(JSON.stringify({ ok: true, self: null, candidates: people.map(p => p.name) }), { headers: { 'Content-Type': 'application/json' } });
                const today = getCurrentTzolkinDate();
                const resonance = Number.isInteger(self.kin) ? calculateDailyResonance(self.kin, today.kin) : null;
                return new Response(JSON.stringify({
                    ok: true,
                    self,
                    today: { kin: today.kin, tone: today.tone, nawal: today.nawal, english: today.english },
                    resonance,
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // The Synthesis — the saved Self's blueprint held against the distilled
        // journal. Lived days that echo (or strain against) the natal design.
        if (req.method === 'GET' && url.pathname === '/api/synthesis') {
            try {
                const people = await vault.listPeople();
                const self = people.find(p => p.relation === 'Self') || null;
                if (!self || !self.date) {
                    return new Response(JSON.stringify({ ok: false, reason: 'no-self', error: 'Weave a Self with a birth date to see the Synthesis.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
                }
                const coordinate = cosmicCoordinate(self.date, self.time || '12:00', self.anchorCity || self.birthplace || null, self.anchorTz ?? 0);
                const synthesis = synthesisReading(coordinate);
                if (!synthesis.livedDays) {
                    return new Response(JSON.stringify({ ok: false, reason: 'no-lived-days', error: 'Write in the Daybook and the codex starts listening — no distilling required.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
                }
                return new Response(JSON.stringify({ ok: true, synthesis }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // The Weaver's Account — five questions about who you are, compared
        // against what the sky measured. GET returns the question set, what's
        // already answered, and any confirmation/friction findings; POST saves
        // one answer (value: null clears it) and returns the same, refreshed.
        if (url.pathname === '/api/attested') {
            try {
                const people = await vault.listPeople();
                const self = people.find(p => p.relation === 'Self') || null;
                if (!self || !self.date) {
                    return new Response(JSON.stringify({ ok: false, reason: 'no-self', error: 'Weave a Self with a birth date to answer the Weaver\'s Account.' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
                }
                if (req.method === 'POST') {
                    const { axis, value } = await req.json();
                    setAttested(self.name, axis, value ?? null);
                }
                const answered = readAttested(self.name);
                const coordinate = cosmicCoordinate(self.date, self.time || '12:00', self.anchorCity || self.birthplace || null, self.anchorTz ?? 0);
                const self_ = selfReading(coordinate, answered);
                return new Response(JSON.stringify({ ok: true, questions: ATTESTED_QUESTIONS, answered, findings: self_.findings }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: req.method === 'POST' ? 400 : 500 });
            }
        }

        // Set (or move) the main weaver — marks a woven person as Self.
        if (req.method === 'POST' && url.pathname === '/api/self') {
            try {
                const { name } = await req.json();
                if (!name) throw new Error('A name is required.');
                const relations = await vault.setRelation(name, 'Self');
                return new Response(JSON.stringify({ ok: true, relations }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/people') {
            try {
                return new Response(JSON.stringify({ ok: true, people: await vault.listPeople(), relations: RELATIONS }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/relation') {
            try {
                const { name, relation } = await req.json();
                const relations = await vault.setRelation(name, relation || null);
                return new Response(JSON.stringify({ ok: true, relations }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/groups') {
            try {
                const { name, groups } = await req.json();
                if (!name) throw new Error('A person name is required.');
                const saved = await vault.setGroups(name, Array.isArray(groups) ? groups : []);
                return new Response(JSON.stringify({ ok: true, groups: saved }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/reading') {
            try {
                const { date, time, city, timezone, systems, evidence, narrate, interpret } = await req.json();
                const coordinate = cosmicCoordinate(date, time, city, timezone);
                return new Response(JSON.stringify({ ok: true, reading: readingFromCoordinate(coordinate, { systems, evidence: !!evidence, narrate: !!narrate, interpret: !!interpret }) }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Reading error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/status') {
            try {
                const systems = fs.readdirSync(path.join(import.meta.dir, '..', 'systems'));
                return new Response(JSON.stringify({
                    ok: true,
                    status: 'online',
                    version: '0.1.0',
                    vault: writeRoot(),
                    systems: systems.filter(s => !s.startsWith('.')),
                    loreEntries: {
                        nawals: Object.keys(NAWAL_LORE).length,
                        numbers: Object.keys(NUMBER_LORE).length,
                        hdTypes: Object.keys(HD_STORIES.type).length,
                        hdAuthorities: Object.keys(HD_STORIES.authority).length,
                        hdProfiles: Object.keys(HD_STORIES.profile).length,
                    },
                    apiEndpoints: ['/api/calculate', '/api/coordinate', '/api/reading', '/api/profile', '/api/transit', '/api/synastry', '/api/dashboard', '/api/lore', '/api/origin-card', '/api/today', '/api/status', '/api/people']
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/dashboard') {
            try {
                const c = coordinateNow();
                const dateStr = c.moment.date;
                const mayan = c.tzolkin;
                const cross = c.tzolkin.cross;
                const hd = c.humanDesign;

                // Calculate current trecena
                const trecenaStart = Math.floor((mayan.kin - 1) / 13) * 13 + 1;
                const trecenaNawalIndex = (trecenaStart - 1) % 20;
                const dayInTrecena = ((mayan.kin - 1) % 13) + 1;
                const NAWAL_LIST = ["Imox","Iq'","Aq'ab'al","K'at","Kan","Kame","Kej","Q'anil","Toj","Tz'i'","B'atz'","E","Aj","Ix","Tz'ikin","Ajmaq","No'j","Tijax","Kawoq","Ajpu"];
                
                const systems = fs.readdirSync(path.join(import.meta.dir, '..', 'systems'));
                
                return new Response(JSON.stringify({
                    ok: true,
                    today: {
                        date: dateStr,
                        mayan,
                        cross,
                        longCount: calculateLongCount(dateStr),
                        haab: (() => { const h = calculateHaab(dateStr); h.monthLore = HAAB_LORE[h.month] || ''; if (h.isWayeb) h.wayeb = WAYEB_LORE; return h; })(),
                        hd: { type: hd.type, strategy: hd.strategy, authority: hd.authority }
                    },
                    trecena: {
                        startKin: trecenaStart,
                        nawal: NAWAL_LIST[trecenaNawalIndex],
                        day: dayInTrecena,
                        totalDays: 13,
                        nawalMeaning: NAWAL_LORE[NAWAL_LIST[trecenaNawalIndex]]?.meaning || '',
                        ...(TRECENA_LORE[NAWAL_LIST[trecenaNawalIndex]] || {}),
                    },
                    system: {
                        systems: systems.filter(s => !s.startsWith('.')),
                        loreCounts: {
                            nawals: Object.keys(NAWAL_LORE).length,
                            numbers: Object.keys(NUMBER_LORE).length,
                            hdTypes: Object.keys(HD_STORIES.type).length,
                            authorities: Object.keys(HD_STORIES.authority).length,
                            profiles: Object.keys(HD_STORIES.profile).length,
                        }
                    }
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        // Static file serving
        const staticResponse = serveStatic(url.pathname);
        if (staticResponse) return staticResponse;

        return new Response('Not Found', { status: 404 });
    }
};

// Bind the preferred port; if it's taken, fall back to an OS-assigned free
// port so the app never crashes on launch and two instances can coexist.
function start(port, allowFallback = true) {
    try {
        const server = serve({ port, ...handler });
        console.log(`🌌 ORIGIN Codex Server listening on http://localhost:${server.port}`);
        console.log(`   vault: ${writeRoot()}`);
        return server;
    } catch (err) {
        const busy = err?.code === 'EADDRINUSE' || /EADDRINUSE|in use/i.test(err?.message || '');
        if (allowFallback && busy) {
            console.warn(`⚠ Port ${port} is busy — retrying on an OS-assigned free port…`);
            return start(0, false);
        }
        throw err;
    }
}

// Exported so tests can drive routes via handler.fetch(new Request(...))
// without binding a socket. Only auto-start when run as the entrypoint.
export { handler };
if (import.meta.main) start(PREFERRED_PORT);
