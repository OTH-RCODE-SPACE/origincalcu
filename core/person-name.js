/**
 * PERSON NAME FIELDS — the flat, structured field set a name could be made of.
 *
 * nameFields() is hard data: every value is a number or a short lore-derived
 * label the person's coordinate actually carries. Missing systems just leave
 * their fields undefined. Name *composition* (titles, epithets, woven prose)
 * is interpretation and lives in OriginCodex, not here.
 */

import { NAWAL_LORE } from '../lore/nawal-lore.js';
import { NUMEROLOGY_LORE } from '../lore/numerology-lore.js';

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
