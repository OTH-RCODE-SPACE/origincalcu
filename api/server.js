import { serve } from 'bun';
import { calculateHD } from '../systems/human-design/logic.js';
import { renderBodygraphSVG as generateBodygraph } from '../systems/human-design/bodygraph.js';
import { calculateMayan, getCross, getCurrentTzolkinDate, calculateDailyResonance } from '../systems/mayan-cross/logic.js';
import { calculateAstrology } from '../systems/astrology/logic.js';
import { calculateIChing } from '../systems/iching/logic.js';
import { getBirthdayLanguage } from '../systems/birthday-language/logic.js';
import { getSabbat, calculateLunarPhase, getAnimisticTotem } from '../systems/natural-rhythm/logic.js';
import { renderShort, renderOdyssey, LoreCodex, NAWAL_LORE, NUMBER_LORE, HD_STORIES } from './interpret.js';
import { cosmicCoordinate } from '../core/coordinate.js';
import { coordinateNow, transits } from '../core/compare.js';
import { readingFromCoordinate, readingFromPair } from '../core/reading.js';
import { weaveBookOfOrigin } from '../core/weave.js';
import { weaveProfile, reweaveAllBonds, listPeople, setRelation, RELATIONS, listBooks, readBook } from '../core/profile.js';
import { keeperReport } from '../core/lore-engine/keeper.js';
import { drawDay, circleToday, weaveDay, listDays, readDay } from '../core/tata-riri.js';
import { listHabits, setHabits, readJournal, saveJournal, journalHistory, trecenaGrid } from '../core/journal.js';
import { SPINE } from '../core/spine.js';
import { readCommentary, commentarySet } from '../core/lore-engine/enrich.js';
import { calculateVedic } from '../systems/vedic/logic.js';
import { NAKSHATRA_LORE, TITHI_LORE } from './vedic-lore.js';
import fs from 'fs';
import path from 'path';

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

console.log('🌌 ORIGIN Codex Server starting on port 8766...');

serve({
    port: 8766,
    async fetch(req) {
        const url = new URL(req.url);

        if (req.method === 'POST' && url.pathname === '/api/calculate') {
            try {
                const body = await req.json();
                const { date, time, city, timezone, systems } = body;

                const hd = calculateHD(date, time, city, timezone);
                const mayan = calculateMayan(date, time, city, timezone);
                const astro = calculateAstrology(date, time, city, timezone);
                const iching = calculateIChing(hd.primaryKey || 1);
                const bdayLang = getBirthdayLanguage(new Date(date).getMonth() + 1, new Date(date).getDate());
                const sabbat = getSabbat(new Date(date).getMonth() + 1, new Date(date).getDate());
                const lunarPhase = calculateLunarPhase(date);
                const totem = getAnimisticTotem(astro.dominantElement || 'Earth', mayan.cross.center.nawal);
                const naturalRhythm = { sabbat, lunarPhase, totem };
                const cross = getCross(mayan);

                // Synthesis is rendered from detected findings, not concatenation
                const coordinate = cosmicCoordinate(date, time, city, timezone);
                const reading = readingFromCoordinate(coordinate, { systems });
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
                    cross,
                    location: astro.location || null,
                    synthesis: synthesisText,
                    findings: reading.findings,
                    bodygraphSvg
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Calculation error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/coordinate') {
            try {
                const { date, time, city, timezone } = await req.json();
                const coordinate = cosmicCoordinate(date, time, city, timezone);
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

        if (req.method === 'GET' && url.pathname === '/api/lore') {
            return new Response(JSON.stringify({ ok: true, lore: LoreCodex }), { headers: { 'Content-Type': 'application/json' } });
        }

        if (req.method === 'POST' && url.pathname === '/api/origin-card') {
            try {
                const body = await req.json();
                const { name, date, time, city, timezone, systems } = body;

                const hd = calculateHD(date, time, city, timezone);
                const mayan = calculateMayan(date, time, city, timezone);
                const astro = calculateAstrology(date, time, city, timezone);
                const iching = calculateIChing(hd.primaryKey || 1);
                const bdayLang = getBirthdayLanguage(new Date(date).getMonth() + 1, new Date(date).getDate());
                const sabbat = getSabbat(new Date(date).getMonth() + 1, new Date(date).getDate());
                const lunarPhase = calculateLunarPhase(date);
                const totem = getAnimisticTotem(astro.dominantElement || 'Earth', mayan.cross.center.nawal);
                const naturalRhythm = { sabbat, lunarPhase, totem };
                const cross = getCross(mayan);

                // Mayan Awakening: Current Tzolkin Resonance
                const currentTzolkin = getCurrentTzolkinDate();
                const dailyResonance = calculateDailyResonance(mayan.kin, currentTzolkin.kin);

                const coordinate = cosmicCoordinate(date, time, city, timezone);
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
                    cross: c.tzolkin.cross
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/transit') {
            try {
                const { natal, moment } = await req.json();
                const natalCoord = cosmicCoordinate(natal.date, natal.time, natal.city, natal.timezone);
                const momentCoord = moment
                    ? cosmicCoordinate(moment.date, moment.time, moment.city, moment.timezone)
                    : coordinateNow();
                return new Response(JSON.stringify({ ok: true, transit: transits(natalCoord, momentCoord) }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Transit error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/synastry') {
            try {
                const { a, b } = await req.json();
                const ca = cosmicCoordinate(a.date, a.time, a.city, a.timezone);
                const cb = cosmicCoordinate(b.date, b.time, b.city, b.timezone);
                const pair = readingFromPair(ca, cb);
                return new Response(JSON.stringify({ ok: true, synastry: pair.synastry, vedic: pair.vedic, findings: pair.findings, top: pair.top }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Synastry error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/profile') {
            try {
                const body = await req.json();
                const { profile, book } = weaveProfile(body);
                const bondsUpdated = reweaveAllBonds();
                return new Response(JSON.stringify({ ok: true, profile, book, bondsUpdated }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Profile error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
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

        // ── Journal & habit tracker (the authored half of day-keeping) ──
        if (url.pathname === '/api/journal') {
            try {
                if (req.method === 'GET') {
                    const date = url.searchParams.get('date') || undefined;
                    return new Response(JSON.stringify({
                        ok: true,
                        entry: readJournal(date),
                        trecena: trecenaGrid(date),
                    }), { headers: { 'Content-Type': 'application/json' } });
                }
                if (req.method === 'POST') {
                    const { date, text, habitsDone } = await req.json();
                    if (!date) throw new Error('A date (YYYY-MM-DD) is required.');
                    const entry = saveJournal(date, { text, habitsDone });
                    return new Response(JSON.stringify({ ok: true, entry, trecena: trecenaGrid(date) }), { headers: { 'Content-Type': 'application/json' } });
                }
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/journal/history') {
            try {
                return new Response(JSON.stringify({ ok: true, history: journalHistory() }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (url.pathname === '/api/habits') {
            try {
                if (req.method === 'GET') {
                    return new Response(JSON.stringify({ ok: true, habits: listHabits() }), { headers: { 'Content-Type': 'application/json' } });
                }
                if (req.method === 'POST') {
                    const { habits } = await req.json();
                    return new Response(JSON.stringify({ ok: true, habits: setHabits(habits || []) }), { headers: { 'Content-Type': 'application/json' } });
                }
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
                ]
            }), { headers: { 'Content-Type': 'application/json' } });
        }

        if (req.method === 'GET' && url.pathname === '/api/books') {
            try {
                return new Response(JSON.stringify({ ok: true, books: listBooks() }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/book') {
            try {
                const name = url.searchParams.get('name');
                const markdown = name ? readBook(name) : null;
                if (markdown == null) return new Response(JSON.stringify({ ok: false, error: 'No such book' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
                return new Response(JSON.stringify({ ok: true, name, markdown }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/people') {
            try {
                return new Response(JSON.stringify({ ok: true, people: listPeople(), relations: RELATIONS }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/relation') {
            try {
                const { name, relation } = await req.json();
                const relations = setRelation(name, relation || null);
                reweaveAllBonds();
                return new Response(JSON.stringify({ ok: true, relations }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 400 });
            }
        }

        if (req.method === 'POST' && url.pathname === '/api/reading') {
            try {
                const { date, time, city, timezone, systems } = await req.json();
                const coordinate = cosmicCoordinate(date, time, city, timezone);
                return new Response(JSON.stringify({ ok: true, reading: readingFromCoordinate(coordinate, { systems }) }), { headers: { 'Content-Type': 'application/json' } });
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
                    version: '1.0.0',
                    systems: systems.filter(s => !s.startsWith('.')),
                    loreEntries: {
                        nawals: Object.keys(NAWAL_LORE).length,
                        numbers: Object.keys(NUMBER_LORE).length,
                        hdTypes: Object.keys(HD_STORIES.type).length,
                        hdAuthorities: Object.keys(HD_STORIES.authority).length,
                        hdProfiles: Object.keys(HD_STORIES.profile).length,
                    },
                    apiEndpoints: ['/api/calculate', '/api/coordinate', '/api/reading', '/api/profile', '/api/transit', '/api/synastry', '/api/dashboard', '/api/lore', '/api/origin-card', '/api/today', '/api/status', '/api/profiles']
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/profiles') {
            try {
                const profilesPath = path.join(UI_DIR, 'profiles.json');
                if (fs.existsSync(profilesPath)) {
                    const data = JSON.parse(fs.readFileSync(profilesPath, 'utf-8'));
                    return new Response(JSON.stringify({ ok: true, profiles: data }), { 
                        headers: { 'Content-Type': 'application/json' } 
                    });
                }
                return new Response(JSON.stringify({ ok: true, profiles: [] }), { 
                    headers: { 'Content-Type': 'application/json' } 
                });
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
                        hd: { type: hd.type, strategy: hd.strategy, authority: hd.authority }
                    },
                    trecena: {
                        startKin: trecenaStart,
                        nawal: NAWAL_LIST[trecenaNawalIndex],
                        day: dayInTrecena,
                        totalDays: 13,
                        nawalMeaning: NAWAL_LORE[NAWAL_LIST[trecenaNawalIndex]]?.meaning || ''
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
});
