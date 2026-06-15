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

import { MOON_PHASE_LORE } from '../../api/moon-phase-lore.js';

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

export { PHASES };
