/**
 * The Natal Moon Phase — the lunation you were born under.
 *
 * The Sun and Moon are already resolved by the ephemeris core; the phase is
 * simply their elongation — the Moon's angular distance ahead of the Sun,
 * 0°–360°. This is the same arc the Vedic tithi divides into thirty; here it
 * is read through the eight-fold lunation cycle (Dane Rudhyar's "soul phases"),
 * which the Western tradition treats as a layer of identity in its own right:
 * not where the Moon sits, but where in the breath between two New Moons your
 * life began.
 *
 * Provenance is the pair (sun.longitude, moon.longitude) — distinct from any
 * single body's sign or gate, so it never doubles an existing claim.
 */

import { MOON_PHASE_LORE } from '../../lore/moon-phase-lore.js';

const norm = (deg) => ((deg % 360) + 360) % 360;

/**
 * The eight phases of the lunation cycle, each a 45° segment of elongation.
 * `key` is the lore key; `glyph` is the Northern-hemisphere Unicode moon.
 */
const PHASES = [
    { key: 'new',           name: 'New Moon',            glyph: '🌑' },
    { key: 'crescent',      name: 'Crescent Moon',       glyph: '🌒' },
    { key: 'first-quarter', name: 'First Quarter Moon',  glyph: '🌓' },
    { key: 'gibbous',       name: 'Gibbous Moon',        glyph: '🌔' },
    { key: 'full',          name: 'Full Moon',           glyph: '🌕' },
    { key: 'disseminating', name: 'Disseminating Moon',  glyph: '🌖' },
    { key: 'last-quarter',  name: 'Last Quarter Moon',   glyph: '🌗' },
    { key: 'balsamic',      name: 'Balsamic Moon',       glyph: '🌘' },
];

/**
 * Resolve a Sun and Moon longitude (degrees) into the natal moon phase.
 * Returns the phase identity, the exact elongation, the illuminated fraction,
 * whether the light is waxing or waning, and the woven lore for the phase.
 */
export function calculateLunarPhase(sunLongitude, moonLongitude) {
    if (typeof sunLongitude !== 'number' || typeof moonLongitude !== 'number') return null;

    const angle = norm(moonLongitude - sunLongitude);   // elongation, 0..360
    const idx = Math.min(PHASES.length - 1, Math.floor(angle / 45));
    const phase = PHASES[idx];

    // Illuminated fraction of the disc: 0 at New, 1 at Full.
    const illumination = (1 - Math.cos((angle * Math.PI) / 180)) / 2;
    const waxing = angle < 180;
    const lore = MOON_PHASE_LORE[phase.key] || {};

    return {
        key: phase.key,
        name: phase.name,
        glyph: phase.glyph,
        angle: Number(angle.toFixed(2)),
        illumination: Math.round(illumination * 100),
        hemisphere: waxing ? 'waxing' : 'waning',
        waxing,
        archetype: lore.archetype || '',
        essence: lore.essence || '',
        meaning: lore.meaning || '',
        gift: lore.gift || '',
        shadow: lore.shadow || '',
        image: lore.image || '',
        // A compact label for tables and frontmatter, e.g. "🌔 Gibbous Moon (waxing · 78% lit)".
        label: `${phase.glyph} ${phase.name} (${waxing ? 'waxing' : 'waning'} · ${Math.round(illumination * 100)}% lit)`,
    };
}

// The relational meaning of the cyclic distance between two phases (0..4 steps
// of 45° around the eight-fold wheel). Same phase shares a rhythm; the square
// is a crisis of action; the opposition is the New↔Full polarity that completes.
const PHASE_RELATION = {
    0: { kind: 'Phase twins',  tone: 'mirror',       note: 'born to the same lunation — one instinctive rhythm of beginning, doing and releasing, with the same blind spots doubled' },
    1: { kind: 'Flowing',      tone: 'harmonious',   note: 'neighbouring phases — one a step ahead of the other, an easy hand-off of momentum' },
    2: { kind: 'Squaring',     tone: 'challenging',  note: 'a quarter-turn apart — a crisis of action between you, friction that builds when you let it' },
    3: { kind: 'Supportive',   tone: 'harmonious',   note: 'a gibbous reach apart — enough distance to give each other perspective without strain' },
    4: { kind: 'Polarity',     tone: 'complementary',note: 'opposite faces of the cycle — one seeds where the other harvests; magnetic, and completing when honoured' },
};

/**
 * Lunation compatibility between two natal phases: where each stands on the
 * eight-fold wheel and the relationship between them. `mpA`/`mpB` are the
 * objects returned by calculateLunarPhase (or coord.moonPhase).
 */
export function lunarPhaseCompatibility(mpA, mpB) {
    if (!mpA || !mpB) return null;
    const ia = PHASES.findIndex(p => p.key === mpA.key);
    const ib = PHASES.findIndex(p => p.key === mpB.key);
    if (ia < 0 || ib < 0) return null;

    const raw = Math.abs(ia - ib);
    const distance = Math.min(raw, PHASES.length - raw); // 0..4 around the wheel
    const rel = PHASE_RELATION[distance];

    const quality = rel.tone === 'mirror' || rel.tone === 'harmonious' ? 'Harmonious'
        : rel.tone === 'complementary' ? 'Complementary'
        : 'Tensile';

    return {
        a: { key: mpA.key, name: mpA.name, glyph: mpA.glyph },
        b: { key: mpB.key, name: mpB.name, glyph: mpB.glyph },
        distance,
        kind: rel.kind,
        tone: rel.tone,
        note: rel.note,
        quality,
    };
}

export { PHASES };
