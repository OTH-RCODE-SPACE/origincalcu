/**
 * ORIGIN DAY NAME — a synthesized name for a single day.
 *
 * Where an ORIGIN Profile names a person, this names a *day*: it distills the
 * whole reading of the day (Mayan tone + nawal as the spine, modified by the
 * moon phase, the Sun's sign, and the day's dominant transit gate/hexagram)
 * into a title, an epithet, a one-line woven essence, and a factual sub-line.
 *
 * Deterministic — every word traces to a structured lore field; nothing is
 * invented and there is no LLM in the path. The name is a pure function of the
 * day's coordinate, so it is recomputed wherever needed (never stored).
 */

import { cosmicCoordinate } from './coordinate.js';
import { spineEntry } from './spine.js';
import { NAWAL_LORE, NUMBER_LORE } from '../lore/interpret.js';
import { NUMEROLOGY_LORE } from '../lore/numerology-lore.js';

const lcw = (s) => (s ? String(s).trim().toLowerCase() : '');                 // noun phrase
const sentence = (s) => (s ? String(s).trim().charAt(0).toUpperCase() + String(s).trim().slice(1) : '');
const stripDot = (s) => String(s || '').trim().replace(/\.$/, '');
const stripThe = (s) => String(s || '').trim().replace(/^The\s+/i, '');       // "The Builder" → "Builder"

const NAWAL_LIST = ['Imox', "Iq'", "Aq'ab'al", "K'at", 'Kan', 'Kame', 'Kej', "Q'anil", 'Toj', "Tz'i'", "B'atz'", 'E', 'Aj', 'Ix', "Tz'ikin", 'Ajmaq', "No'j", 'Tijax', 'Kawoq', 'Ajpu'];

/** Day-of-13 within the current trecena (the 13-day wave) for a kin. */
function trecenaDayOf(kin) {
    return ((((kin - 1) % 13) + 13) % 13) + 1;
}

/** The day's dominant gate = the Sun's personality gate; resolved to its spine entry. */
function sunGateEntry(coord) {
    const ref = coord.humanDesign?.gates?.personality?.sun;
    const n = parseInt(String(ref || '').split('.')[0], 10);
    return Number.isInteger(n) ? spineEntry(n) : null;
}

/**
 * Synthesize the ORIGIN DAY NAME from a cosmic coordinate.
 * Returns { title, epithet, essence, line }.
 */
export function originDayName(coord) {
    const t = coord?.tzolkin || {};
    const toneLore = NUMEROLOGY_LORE.tones?.[String(t.tone)] || {};
    const toneName = toneLore.essence || `Tone ${t.tone}`;                    // Magnetic … Cosmic
    const toneGift = toneLore.gift || '';
    const toneMeaning = NUMBER_LORE[t.tone]?.meaning || '';
    const nawal = NAWAL_LORE[t.nawal] || {};
    const nawalMedicine = nawal.medicine || nawal.gift || '';
    const moon = coord?.moonPhase || {};
    const sunSign = coord?.bodies?.sun?.sign || '';
    const gate = sunGateEntry(coord);
    const trecenaDay = Number.isInteger(t.kin) ? trecenaDayOf(t.kin) : null;

    // The title is built from the day's tone and day-sign — it advances every day
    // (both tone and nawal step daily), so each calendar day reads distinctly.
    const title = `The ${toneName} ${t.english || t.nawal || ''}`.trim().toUpperCase();

    const epithet = [
        sentence(nawalMedicine),
        moon.archetype ? `under the ${stripThe(moon.archetype)} Moon` : '',
    ].filter(Boolean).join(' ');

    const essenceParts = [
        toneName && toneGift ? `Carried on the ${lcw(toneName)} tone of ${lcw(toneGift)}` : '',
        t.english ? `${t.english} (${t.nawal}) brings the medicine of ${lcw(nawalMedicine) || 'its day-sign'}` : '',
    ].filter(Boolean);
    let essence = essenceParts.join(', ') + '.';
    const tail = [];
    if (moon.name) tail.push(`the ${moon.name} ${moon.gift ? `offers ${lcw(moon.gift)}` : 'turns the day'}`);
    if (sunSign && gate) tail.push(`the Sun in ${sunSign} colours the day through Gate ${gate.number} — ${gate.hexagram?.name}${gate.geneKey?.gift ? `, ${lcw(gate.geneKey.gift)}` : ''}`);
    else if (sunSign) tail.push(`the Sun stands in ${sunSign}`);
    if (tail.length) essence += ` ${sentence(tail.join(', and '))}.`;
    // The factual sub-line.
    const line = [
        Number.isInteger(t.tone) && t.nawal ? `${t.tone} ${t.nawal}` : '',
        trecenaDay ? `day ${trecenaDay}/13` : '',
        moon.name ? `${moon.glyph || ''} ${moon.name}`.trim() : '',
        sunSign ? `Sun in ${sunSign}` : '',
    ].filter(Boolean).join(' · ');

    return { title, epithet, essence, line };
}

/** Convenience: the ORIGIN DAY NAME for a calendar date (noon UTC). */
export function originDayNameForDate(dateStr) {
    return originDayName(cosmicCoordinate(dateStr, '12:00', null, 0));
}
