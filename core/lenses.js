/**
 * Lenses — each tradition reads a cosmic coordinate and emits typed claims.
 *
 * A claim is the atom of interpretation:
 *   { axis, value, statement, source, weight, provenance }
 *
 * provenance lists the raw measurements the claim was derived from.
 * Claims may only resonate or clash when their provenance is disjoint —
 * that rule is what separates real cross-system agreement from one fact
 * wearing several hats.
 */

import { ZODIAC_SIGNS } from 'natalengine/astrology';

const SIGN_ELEMENT = Object.fromEntries(ZODIAC_SIGNS.map(s => [s.name, s.element]));
const SIGN_MODALITY = Object.fromEntries(ZODIAC_SIGNS.map(s => [s.name, s.modality]));

// Shared tempo axis: how a system says you move through time.
const MODALITY_TEMPO = { Cardinal: 'initiating', Fixed: 'sustaining', Mutable: 'adapting' };
const TYPE_TEMPO = {
    'Manifestor': 'initiating',
    'Generator': 'sustaining',
    'Manifesting Generator': 'sustaining',
    'Projector': 'adapting',
    'Reflector': 'adapting',
};

function claim(axis, value, statement, source, provenance, weight = 1) {
    return { axis, value, statement, source, weight, provenance };
}

/** All claims a single natal coordinate makes about a person. */
export function claimsFromCoordinate(coord) {
    const claims = [];
    const placeWeight = coord.moment?.place?.resolved ? 1 : 0.4;

    // — Astrology: element and tempo per luminary —
    const bodyClaims = [
        ['sun', 1], ['moon', 1], ['ascendant', placeWeight],
    ];
    for (const [body, weight] of bodyClaims) {
        const sign = coord.bodies?.[body]?.sign;
        if (!sign) continue;
        const el = SIGN_ELEMENT[sign];
        if (el) claims.push(claim('element', el, `${body === 'ascendant' ? 'Rising' : body[0].toUpperCase() + body.slice(1)} in ${sign}`, 'astrology', [`${body}.longitude`], weight));
    }
    const sunSign = coord.bodies?.sun?.sign;
    if (sunSign && SIGN_MODALITY[sunSign]) {
        claims.push(claim('tempo', MODALITY_TEMPO[SIGN_MODALITY[sunSign]], `${SIGN_MODALITY[sunSign]} Sun in ${sunSign}`, 'astrology', ['sun.longitude']));
    }

    // — Mayan Cholq'ij: the birth nawal's element and tone —
    // Provenance is the continuous day count, fully independent of any longitude.
    if (coord.tzolkin?.element) {
        claims.push(claim('element', coord.tzolkin.element, `Birth nawal ${coord.tzolkin.nawal} (${coord.tzolkin.english})`, 'cholqij', ['birth.daycount']));
    }
    if (coord.tzolkin?.tone) {
        claims.push(claim('tone', coord.tzolkin.tone, `Galactic tone ${coord.tzolkin.tone}`, 'cholqij', ['birth.daycount']));
    }

    // — Human Design: the type's tempo —
    // The type emerges from the whole bodygraph's center topology, treated
    // as one composite measurement distinct from any single longitude.
    const type = coord.humanDesign?.type;
    if (type && TYPE_TEMPO[type]) {
        claims.push(claim('tempo', TYPE_TEMPO[type], `${type} by design`, 'human-design', ['hd.centers']));
    }

    // — The spine: every body's gate as an archetype claim —
    // Two bodies landing in the same gate is a genuine doubled activation.
    for (const [body, data] of Object.entries(coord.bodies || {})) {
        const s = data.spine;
        if (!s) continue;
        const weight = body === 'ascendant' || body === 'midheaven' ? placeWeight : 1;
        claims.push(claim('archetype', s.gate, `${body} in Gate ${s.gate} (${s.name})`, 'spine', [`${body}.longitude`], weight));
    }

    return claims;
}
