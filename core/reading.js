/**
 * Reading — the orchestrator. A reading is pure data: ranked findings
 * with provenance, no prose. The narrative renderer consumes it; every
 * interpretive sentence downstream must trace back to a finding here.
 */

import { claimsFromCoordinate } from './lenses.js';
import { detectResonance, detectDissonance, detectIdentity, detectPolyphony, detectVedicMoon } from './detect.js';
import { synastry } from './compare.js';
import { ashtakuta } from '../systems/vedic/kuta.js';
import { NAKSHATRA_LORE } from '../api/vedic-lore.js';

const byStrength = (a, b) => (b.strength || 0) - (a.strength || 0);

// The selectable systems (the board's "system selector"). The spine —
// the gate=hexagram=geneKey backbone — is always on: it is the
// unification the whole codex rests on, not one lens among many.
export const ALL_SYSTEMS = ['human-design', 'mayan', 'gene-keys', 'astrology', 'iching', 'vedic'];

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
export function readingFromPair(a, b) {
    const s = synastry(a, b);
    const findings = [];

    for (const ch of s.channels) {
        if (ch.kind === 'electromagnetic' || ch.kind === 'companionship') {
            findings.push({
                kind: 'resonance',
                axis: 'channel',
                value: ch.channel,
                mechanics: ch.kind,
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

    findings.sort(byStrength);
    // Ashtakuta — the Vedic 36-point compatibility, when both have a vedic block.
    const vedic = (a.vedic && b.vedic) ? ashtakuta(a.vedic, b.vedic) : null;
    return {
        schema: 'reading/1',
        context: 'pair',
        synastry: s,
        vedic,
        findings,
        top: {
            resonance: findings.find(f => f.kind === 'resonance') || null,
            dissonance: findings.find(f => f.kind === 'dissonance') || null,
        },
    };
}
