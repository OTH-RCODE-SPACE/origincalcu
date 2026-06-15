/**
 * Reading — the orchestrator. A reading is pure data: ranked findings
 * with provenance, no prose. The narrative renderer consumes it; every
 * interpretive sentence downstream must trace back to a finding here.
 */

import { claimsFromCoordinate } from './lenses.js';
import { detectResonance, detectDissonance, detectIdentity, detectPolyphony, detectVedicMoon, detectChinese } from './detect.js';
import { synastry } from './compare.js';
import { ashtakuta } from '../systems/vedic/kuta.js';
import { NAKSHATRA_LORE } from '../api/vedic-lore.js';
import { kinToTzolkin } from '../systems/mayan-cross/logic.js';
import { NAWAL_LORE } from '../api/interpret.js';

/**
 * The relationship lens — the same channel/kin mechanics mean different
 * things by relationship. An electromagnetic channel is charge for Lovers,
 * imprinting for a parent, creative friction at work. `vedic` gates how much
 * of the Ashtakuta (a marriage-matching score) is meaningful for the bond.
 */
const RELATION_LENS = {
    Lover:     { frame: 'A bond of charge and union — read for attraction, polarity, and the friction that keeps it alive.', em: 'electric attraction — the magnetism that pulls you together', comp: 'easy companionship — energy that flows without effort', vedic: 'full', directional: false },
    Friend:    { frame: 'A chosen companionship — read for ease, loyalty, and shared rhythm.', em: 'a companionable charge — a spark that makes time together effortless', comp: 'natural rapport — you move at the same pace', vedic: 'partial', directional: false },
    Colleague: { frame: 'A working bond — read for output, drive, and creative friction rather than intimacy.', em: 'creative friction — the charge that fuels the work, not romance', comp: 'an easy working rhythm — you cover each other’s gaps', vedic: 'minimal', directional: false },
    Mother:    { frame: 'An imprinting bond — one shapes the other. Read it as lineage, not symmetry.', em: 'imprinting — the elder’s definition stamps the younger’s open centers', comp: 'a steady holding — presence that conditions and protects', vedic: 'minimal', directional: true },
    Father:    { frame: 'An imprinting bond — one shapes the other. Read it as lineage, not symmetry.', em: 'imprinting — the elder’s definition stamps the younger’s open centers', comp: 'a steady holding — presence that conditions and protects', vedic: 'minimal', directional: true },
    Sister:    { frame: 'A bond of shared origin — read for mirrored conditioning and parallel paths.', em: 'mirrored circuitry — the same wiring run side by side', comp: 'a shared rhythm from the same hearth', vedic: 'minimal', directional: false },
    Brother:   { frame: 'A bond of shared origin — read for mirrored conditioning and parallel paths.', em: 'mirrored circuitry — the same wiring run side by side', comp: 'a shared rhythm from the same hearth', vedic: 'minimal', directional: false },
    Self:      { frame: 'A reflection upon the self.', em: 'self-recognition', comp: 'self-recognition', vedic: 'minimal', directional: false },
};
const DEFAULT_LENS = { frame: 'An unspecified bond — name the relationship to read its meaning, not just its mechanics.', em: 'a charge between you', comp: 'an easy flow between you', vedic: 'full', directional: false };

const relationLens = (relation) => RELATION_LENS[relation] || DEFAULT_LENS;

/**
 * The bond as a third entity: the harmonic kin where the two combine
 * (positions summed around the 260-day wheel). A synthesis that governs the
 * relationship — distinct from either person's own kin.
 */
function compositeGovernor(kinA, kinB) {
    if (!Number.isInteger(kinA) || !Number.isInteger(kinB)) return null;
    const kin = (((kinA - 1) + (kinB - 1)) % 260) + 1;
    const t = kinToTzolkin(kin);
    const lore = NAWAL_LORE[t.nawal] || {};
    return { kin, tone: t.tone, nawal: t.nawal, english: t.english, meaning: lore.meaning || '', gift: lore.gift || '' };
}

const byStrength = (a, b) => (b.strength || 0) - (a.strength || 0);

// The selectable systems (the board's "system selector"). The spine —
// the gate=hexagram=geneKey backbone — is always on: it is the
// unification the whole codex rests on, not one lens among many.
export const ALL_SYSTEMS = ['human-design', 'mayan', 'gene-keys', 'astrology', 'iching', 'vedic', 'chinese'];

// Map a claim's source to the system that owns it. 'spine' claims are
// the shared connective tissue and survive any selection.
const SOURCE_SYSTEM = {
    astrology: 'astrology',
    cholqij: 'mayan',
    'human-design': 'human-design',
    spine: 'spine',
};

export function normalizeSystems(systems) {
    if (!systems || !systems.length) return [...ALL_SYSTEMS];
    const set = new Set(ALL_SYSTEMS);
    return systems.filter(s => set.has(s));
}

function filterClaims(claims, selected) {
    const set = new Set(selected);
    return claims.filter(c => {
        const sys = SOURCE_SYSTEM[c.source];
        return sys === 'spine' || set.has(sys);
    });
}

/** Natal reading: one coordinate through all four detectors. */
export function readingFromCoordinate(coord, { systems } = {}) {
    const selected = normalizeSystems(systems);
    const claims = filterClaims(claimsFromCoordinate(coord), selected);
    const resonance = detectResonance(claims).sort(byStrength);
    const dissonance = detectDissonance(claims).sort(byStrength);
    const identity = [
        ...detectIdentity(coord),
        ...(selected.includes('vedic') ? detectVedicMoon(coord, NAKSHATRA_LORE) : []),
        ...(selected.includes('chinese') ? detectChinese(coord) : []),
    ];
    const polyphony = selected.includes('gene-keys') ? detectPolyphony(coord) : [];
    return {
        schema: 'reading/1',
        context: 'natal',
        systems: selected,
        claims,
        findings: [...identity, ...resonance, ...dissonance, ...polyphony],
        top: {
            identity: identity[0] || null,
            resonance: resonance[0] || null,
            dissonance: dissonance[0] || null,
            polyphony: polyphony[0] || null,
        },
    };
}

/**
 * Pair reading (the Void Bond): the same finding vocabulary over two
 * coordinates, built from the comparison layer's mechanics.
 */
export function readingFromPair(a, b, relation = null) {
    const s = synastry(a, b);
    const lens = relationLens(relation);
    const findings = [];

    for (const ch of s.channels) {
        if (ch.kind === 'electromagnetic' || ch.kind === 'companionship') {
            findings.push({
                kind: 'resonance',
                axis: 'channel',
                value: ch.channel,
                mechanics: ch.kind,
                relationVoice: ch.kind === 'electromagnetic' ? lens.em : lens.comp,
                claims: [`Gates ${ch.gates.join(' + ')} form the channel of ${ch.channel} (${ch.theme})`],
                sources: ['human-design'],
                strength: ch.kind === 'electromagnetic' ? 2 : 1,
            });
        } else {
            findings.push({
                kind: 'dissonance',
                axis: 'channel',
                poles: [ch.kind === 'dominance' ? 'whole' : 'whole', 'open'],
                value: ch.channel,
                mechanics: ch.kind,
                claims: [`The channel of ${ch.channel} (${ch.theme}) runs ${ch.kind === 'dominance' ? 'entirely through one of you' : 'whole in one, half in the other'}`],
                sources: ['human-design'],
                medicine: ch.kind === 'dominance'
                    ? 'One transmits, the other receives. The open one tastes a definition that is not theirs — visit it, don\'t move in.'
                    : 'One carries the whole circuit, the other half of it. The half feels pulled into the whole\'s way of running it — name whose energy is whose.',
                strength: 1,
            });
        }
    }

    const kinQuality = s.tzolkin.resonance.quality;
    findings.push({
        kind: kinQuality === 'Challenge' ? 'dissonance' : 'resonance',
        axis: 'kin',
        value: kinQuality,
        claims: [`Kins ${s.tzolkin.kins.join(' and ')} — ${s.tzolkin.nawals.join(' and ')}`],
        sources: ['cholqij'],
        ...(kinQuality === 'Challenge' ? { poles: s.tzolkin.nawals, medicine: s.tzolkin.resonance.effect } : {}),
        strength: kinQuality === 'Mirror' ? 2 : 1,
    });

    for (const g of s.sharedGates) {
        findings.push({
            kind: 'resonance',
            axis: 'archetype',
            value: g.gate,
            claims: [`Both carry Gate ${g.gate} (${g.name}) — the gift of ${g.gift}`],
            sources: ['spine'],
            strength: 0.5,
        });
    }

    // Lunation: the two birth moon phases on the eight-fold wheel. Its provenance
    // (both luminaries) is independent of the channel, kin and gate findings.
    if (s.lunarPhase) {
        const lp = s.lunarPhase;
        const tense = lp.tone === 'challenging';
        findings.push({
            kind: tense ? 'dissonance' : 'resonance',
            axis: 'lunation',
            value: lp.kind,
            claims: [`${lp.a.glyph} ${lp.a.name} and ${lp.b.glyph} ${lp.b.name} — ${lp.kind}: ${lp.note}`],
            sources: ['moon-phase'],
            ...(tense ? { poles: [lp.a.name, lp.b.name], medicine: lp.note } : {}),
            strength: lp.tone === 'mirror' || lp.tone === 'complementary' ? 1 : 0.5,
        });
    }

    findings.sort(byStrength);
    // Ashtakuta — the Vedic 36-point compatibility, when both have a vedic block.
    const vedic = (a.vedic && b.vedic) ? ashtakuta(a.vedic, b.vedic) : null;
    const [kinA, kinB] = s.tzolkin.kins;
    return {
        schema: 'reading/1',
        context: 'pair',
        relation: relation || null,
        synastry: s,
        vedic,
        findings,
        lens: {
            relation: relation || null,
            frame: lens.frame,
            vedicRelevance: lens.vedic,       // full | partial | minimal
            directional: lens.directional,
            channelVoice: { electromagnetic: lens.em, companionship: lens.comp },
            governor: compositeGovernor(kinA, kinB),
        },
        top: {
            resonance: findings.find(f => f.kind === 'resonance') || null,
            dissonance: findings.find(f => f.kind === 'dissonance') || null,
        },
    };
}
