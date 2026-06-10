import { serve } from 'bun';
import { calculateHD } from '../systems/human-design/logic.js';
import { renderBodygraphSVG as generateBodygraph } from '../systems/human-design/bodygraph.js';
import { calculateMayan, getCross, getCurrentTzolkinDate, calculateDailyResonance } from '../systems/mayan-cross/logic.js';
import { calculateAstrology } from '../systems/astrology/logic.js';
import { calculateIChing } from '../systems/iching/logic.js';
import { getBirthdayLanguage } from '../systems/birthday-language/logic.js';
import { getSabbat, calculateLunarPhase, getAnimisticTotem } from '../systems/natural-rhythm/logic.js';
import { synthesize, generateOdyssey, LoreCodex, synthesizeShort } from './interpret.js';

// Stub for missing heptabase-api.js
const saveToHeptabase = async (name, narrative) => {
    console.log(`[STUB] Saving to Heptabase: ${name}`);
    return { ok: true, cardId: 'stub-id' };
};

console.log('🌌 ORIGIN Codex Server starting on port 8766...');

serve({
    port: 8766,
    async fetch(req) {
        const url = new URL(req.url);

        if (req.method === 'POST' && url.pathname === '/api/calculate') {
            try {
                const body = await req.json();
                const { date, time, city, timezone } = body;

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

                // Use the enhanced short synthesis for the quick calculator
                const synthesisText = synthesizeShort(hd, mayan, astro, iching, bdayLang);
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
                    synthesis: synthesisText,
                    bodygraphSvg
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Calculation error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/lore') {
            return new Response(JSON.stringify({ ok: true, lore: LoreCodex }), { headers: { 'Content-Type': 'application/json' } });
        }

        if (req.method === 'POST' && url.pathname === '/api/origin-card') {
            try {
                const body = await req.json();
                const { name, date, time, city, timezone } = body;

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

                const narrative = generateOdyssey(hd, mayan, astro, iching, bdayLang, naturalRhythm, cross, dailyResonance);

                const result = await saveToHeptabase(name, narrative);
                return new Response(JSON.stringify({ ok: result.ok, cardId: result.cardId, error: result.error }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                console.error('Card error:', error);
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        if (req.method === 'GET' && url.pathname === '/api/today') {
            try {
                const now = new Date();
                const dateStr = now.toISOString().split('T')[0];
                const timeStr = now.toTimeString().slice(0, 5);

                const hd = calculateHD(dateStr, timeStr, 'Universal', 0);
                const mayan = calculateMayan(dateStr, timeStr, 'Universal', 0);

                return new Response(JSON.stringify({
                    ok: true,
                    hd,
                    mayan,
                    cross: getCross(mayan)
                }), { headers: { 'Content-Type': 'application/json' } });
            } catch (error) {
                return new Response(JSON.stringify({ ok: false, error: error.message }), { status: 500 });
            }
        }

        return new Response('Not Found', { status: 404 });
    }
});
