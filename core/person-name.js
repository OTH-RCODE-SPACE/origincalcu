/**
 * ORIGIN NAME — a synthesized, mythic name for a person.
 *
 * Where originDayName (core/day-name.js) names a day, this names a *person*:
 * the whole natal reading distilled into a title, an epithet, a woven essence,
 * and a factual sub-line. Deterministic — every load-bearing word traces to a
 * structured lore field; nothing is invented and there is no LLM in this path.
 * This grammar is the floor: the Naming Ceremony (core/language/oracle.js) may
 * fuse the same fields into better music, but this name is always computable,
 * offline, and honest.
 *
 * nameFields() is the oracle's entire worldview and the validator's whitelist:
 * the flat, auditable set of lore-derived words a minted name may be built of.
 */

import { NAWAL_LORE, NUMBER_LORE } from '../lore/interpret.js';
import { NUMEROLOGY_LORE } from '../lore/numerology-lore.js';

const lcw = (s) => (s ? String(s).trim().toLowerCase() : '');
// Lore meaning fields can run several sentences; a woven clause wants only
// the first breath of one.
const firstBreath = (s) => String(s || '').trim().split(/\.\s+/)[0].replace(/\.$/, '');

/**
 * The flat field set the name is made of — every value a lore-derived string
 * (or number) the person's coordinate actually carries. Missing systems just
 * leave their fields undefined; the grammar and the oracle both degrade.
 */
export function nameFields(coord) {
    const t = coord?.tzolkin || {};
    const toneLore = NUMEROLOGY_LORE.tones?.[String(t.tone)] || {};
    const nawal = NAWAL_LORE[t.nawal] || {};
    const s = coord?.bodies?.sun?.spine;
    const gk = s?.geneKey;
    const moon = coord?.moonPhase || {};
    return {
        kin: Number.isInteger(t.kin) ? t.kin : undefined,
        tone: Number.isInteger(t.tone) ? t.tone : undefined,
        toneEssence: toneLore.essence || undefined,              // Magnetic … Cosmic
        toneGift: toneLore.gift || undefined,
        toneMeaning: NUMBER_LORE[t.tone]?.meaning || undefined,
        nawal: t.nawal || undefined,
        nawalEnglish: t.english || undefined,                    // Bird, Deer …
        nawalMedicine: nawal.medicine || nawal.gift || undefined,
        gate: s?.gate,
        keyLine: s?.keyLine,
        gateName: s?.name,
        hexagram: s?.hexagram?.name,
        shadow: gk?.shadow,
        gift: gk?.gift,
        siddhi: gk?.siddhi,
        gateMeaning: gk?.meaning,                                // "The eye of the observer…"
        hdType: coord?.humanDesign?.type,
        authority: coord?.humanDesign?.authority,
        profile: coord?.humanDesign?.profile?.numbers,
        moonName: moon.name,                                     // New Moon …
        moonGlyph: moon.glyph,
        moonArchetype: moon.archetype,                           // The Seed …
        moonGift: moon.gift,
        sunSign: coord?.bodies?.sun?.sign,
        element: coord?.astrology?.balance?.dominantElement,
        nakshatra: coord?.vedic?.birthNakshatra?.name,
    };
}

/**
 * The grammar: a deterministic mythic name from the field set.
 * Returns { title, epithet, essence, line } — same contract as originDayName.
 */
export function originName(coord) {
    const f = nameFields(coord);

    // Title — tone essence + day-sign + the gene-key arc, whichever exist.
    // "THE SELF-EXISTING BIRD WHO TURNS DOUBT TO DISCERNMENT"
    const being = [f.toneEssence, f.nawalEnglish || f.hdType || f.element]
        .filter(Boolean).join(' ');
    const arc = (f.shadow && f.gift) ? ` WHO TURNS ${f.shadow} TO ${f.gift}` : '';
    const title = being ? `THE ${being}${arc}`.toUpperCase() : (f.gift ? `THE ${f.gift}`.toUpperCase() : 'THE UNNAMED');

    // Epithet — "Freedom given Form, under the New Moon"
    const epithet = [
        f.nawalMedicine && f.toneGift ? `${f.nawalMedicine} given ${f.toneGift}` : (f.nawalMedicine || f.toneGift || ''),
        f.moonName ? `under the ${f.moonName}` : '',
    ].filter(Boolean).join(', ');

    // Essence — one woven sentence; clauses drop with their missing systems.
    const parts = [];
    if (f.hdType) parts.push(`A ${f.hdType}${f.element ? ` of the deep ${f.element}` : ''}`);
    else if (f.element) parts.push(`A soul of the deep ${f.element}`);
    if (f.tone && f.toneMeaning) parts.push(`born on the ${lcw(f.toneEssence) || `tone ${f.tone}`} tone — ${lcw(firstBreath(f.toneMeaning))}`);
    if (f.gate && f.gateMeaning) parts.push(`carrying Gate ${f.gate}, ${lcw(firstBreath(f.gateMeaning))}`);
    else if (f.gate && f.hexagram) parts.push(`carrying Gate ${f.gate} — ${f.hexagram}`);
    if (f.shadow && f.siddhi) parts.push(`from ${f.shadow} toward ${f.siddhi}`);
    let essence = parts.length ? parts.join(', ') + '.' : '';
    if (f.nakshatra) essence += `${essence ? ' ' : ''}${f.nakshatra}'s mansion shelters the crossing.`;

    // The factual sub-line.
    const line = [
        f.kin ? `kin ${f.kin}` : '',
        f.keyLine ? `Gate ${f.keyLine}` : '',
        f.hdType ? `${f.hdType}${f.profile ? ` ${f.profile}` : ''}` : '',
        f.moonName ? `${f.moonGlyph || ''} ${f.moonName}`.trim() : '',
        f.element || '',
    ].filter(Boolean).join(' · ');

    return { title, epithet, essence, line };
}
