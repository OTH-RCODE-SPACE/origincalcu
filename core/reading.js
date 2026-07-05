/**
 * Reading — the orchestrator. A reading is pure data: ranked findings
 * with provenance, no prose. The narrative renderer consumes it; every
 * interpretive sentence downstream must trace back to a finding here.
 */

import { claimsFromCoordinate } from './lenses.js';
import { detectResonance, detectDissonance, detectIdentity, detectPolyphony, detectVedicMoon, detectChinese, detectEnneagram, detectTarot, detectRunes, detectOgham, detectGeomancy, detectNakshatra, detectKabbalah, detectLenormand, detectOrphic } from './detect.js';
import { evidenceFor } from './language/evidence.js';
import { narrateFinding } from './language/tongue.js';
import { mythSynthesis } from './language/mythographer.js';
import { mythicMirrors } from './language/mythology.js';
import { livedClaims } from './language/lived.js';
import { attestedClaims } from './language/attested.js';
import { claim } from './language/claim.js';
import { synastry, coordinateNow } from './compare.js';
import { ashtakuta } from '../systems/vedic/kuta.js';
import { NAKSHATRA_LORE } from '../api/vedic-lore.js';
import { kinToTzolkin } from '../systems/mayan-cross/logic.js';
import { NAWAL_LORE } from '../api/interpret.js';
import { relationProfile, relationEmphasis } from '../api/relation-lore.js';

// The relationship lens — the same channel/kin mechanics mean different things
// by relationship — now lives in api/relation-lore.js (relationProfile). An
// electromagnetic channel is charge for Lovers, imprinting for a parent,
// creative friction at work; `vedic` gates how much of the Ashtakuta (a
// marriage-matching score) is meaningful for the bond.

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
    return { kin, tone: t.tone, nawal: t.nawal, english: t.english, element: t.element || null, meaning: lore.meaning || '', gift: lore.gift || '' };
}

const byStrength = (a, b) => (b.strength || 0) - (a.strength || 0);

// The selectable systems (the board's "system selector"). The spine —
// the gate=hexagram=geneKey backbone — is always on: it is the
// unification the whole codex rests on, not one lens among many.
export const ALL_SYSTEMS = ['human-design', 'mayan', 'gene-keys', 'astrology', 'iching', 'vedic', 'chinese', 'moon', 'numerology', 'enneagram', 'tarot', 'runes', 'ogham', 'geomancy', 'nakshatra', 'kabbalah', 'lenormand', 'orphic'];

// Map a claim's source to the system that owns it. 'spine' claims are
// the shared connective tissue and survive any selection.
const SOURCE_SYSTEM = {
    astrology: 'astrology',
    cholqij: 'mayan',
    'human-design': 'human-design',
    spine: 'spine',
    vedic: 'vedic',
    chinese: 'chinese',
    'gene-keys': 'gene-keys',
    'moon-phase': 'moon',
    numerology: 'numerology',
    enneagram: 'enneagram',
    tarot: 'tarot',
    runes: 'runes',
    ogham: 'ogham',
    geomancy: 'geomancy',
    nakshatra: 'nakshatra',
    kabbalah: 'kabbalah',
    lenormand: 'lenormand',
    orphic: 'orphic',
    // Newly-woken axes ride under their parent tradition's selector.
    season: 'astrology',
    'mayan-direction': 'mayan',
    'hd-center': 'human-design',
    'tzolkin-number': 'mayan',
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

/**
 * Natal reading: one coordinate through all four detectors. Pass
 * `{ evidence: true }` to attach cited corpus quotes to each finding,
 * `{ narrate: true }` to attach the tongue's narration, and
 * `{ interpret: true }` to attach the Mythographer's synthesis — all opt-in,
 * so the default payload is unchanged.
 */
export function readingFromCoordinate(coord, { systems, evidence = false, narrate = false, interpret = false } = {}) {
    const selected = normalizeSystems(systems);
    const claims = filterClaims(claimsFromCoordinate(coord), selected);
    const resonance = detectResonance(claims).sort(byStrength);
    const dissonance = detectDissonance(claims).sort(byStrength);
    const identity = [
        ...detectIdentity(coord),
        ...(selected.includes('vedic') ? detectVedicMoon(coord, NAKSHATRA_LORE) : []),
        ...(selected.includes('chinese') ? detectChinese(coord) : []),
        ...(selected.includes('enneagram') ? detectEnneagram(coord) : []),
        ...(selected.includes('tarot') ? detectTarot(coord) : []),
        ...(selected.includes('runes') ? detectRunes(coord) : []),
        ...(selected.includes('ogham') ? detectOgham(coord) : []),
        ...(selected.includes('geomancy') ? detectGeomancy(coord) : []),
        ...(selected.includes('nakshatra') ? detectNakshatra(coord) : []),
        ...(selected.includes('kabbalah') ? detectKabbalah(coord) : []),
        ...(selected.includes('lenormand') ? detectLenormand(coord) : []),
        ...(selected.includes('orphic') ? detectOrphic(coord) : []),
    ];
    const polyphony = selected.includes('gene-keys') ? detectPolyphony(coord) : [];
    const findings = [...identity, ...resonance, ...dissonance, ...polyphony];
    if (evidence) for (const f of findings) f.evidence = evidenceFor(f);
    if (narrate) for (const f of findings) f.narration = narrateFinding(f);
    const reading = {
        schema: 'reading/1',
        context: 'natal',
        systems: selected,
        claims,
        findings,
        top: {
            identity: identity[0] || null,
            resonance: resonance[0] || null,
            dissonance: dissonance[0] || null,
            polyphony: polyphony[0] || null,
        },
    };
    if (interpret) {
        // The mythology layer mirrors the findings (canon IV.9): sonic,
        // computed fresh, never a claim. Its parallels hang beside the blocks
        // whose findings they reflect.
        const mirrors = mythicMirrors(reading);
        reading.interpretation = mythSynthesis(coord, reading, { mirrors });
    }
    return reading;
}

/**
 * Synthesis reading: the natal blueprint held against how the person has been
 * living. Natal claims and lived claims (from the distilled journal) run
 * through the same resonance/dissonance detectors; a finding counts as
 * Synthesis only when a lived claim meets a natal one — the moment the
 * operational life echoes, or strains against, the original design.
 */
export function synthesisReading(coord, { sinceDays = 90 } = {}) {
    const lived = livedClaims(sinceDays);
    const claims = [...claimsFromCoordinate(coord), ...lived];
    const involvesLived = (f) => Array.isArray(f.sources) && f.sources.includes('lived');
    const resonance = detectResonance(claims).filter(involvesLived).sort(byStrength);
    const dissonance = detectDissonance(claims).filter(involvesLived).sort(byStrength);
    const findings = [...resonance, ...dissonance];
    for (const f of findings) f.narration = narrateFinding(f);
    return {
        schema: 'reading/synthesis/1',
        context: 'synthesis',
        livedDays: new Set(lived.map(c => c.provenance[0])).size,
        findings,
        top: {
            resonance: resonance[0] || null,
            dissonance: dissonance[0] || null,
        },
    };
}

/**
 * Self reading: the natal blueprint held against the weaver's own testimony.
 * Attested claims (source 'weaver', provenance 'attested.<axis>') run through
 * the same detectors as everything else; a finding counts here only when it
 * involves testimony — the moment your own word confirms, or clashes with,
 * what the chart says. With no answers given, this returns no findings and
 * never touches the default reading — answering nothing changes nothing.
 */
export function selfReading(coord, answers = {}) {
    const attested = attestedClaims(answers);
    if (!attested.length) return { schema: 'reading/self/1', context: 'self', findings: [], top: { resonance: null, dissonance: null } };
    const claims = [...claimsFromCoordinate(coord), ...attested];
    const involvesAttested = (f) => Array.isArray(f.sources) && f.sources.includes('weaver');
    const resonance = detectResonance(claims).filter(involvesAttested).sort(byStrength);
    const dissonance = detectDissonance(claims).filter(involvesAttested).sort(byStrength);
    const findings = [...resonance, ...dissonance];
    for (const f of findings) f.narration = narrateFinding(f);
    return {
        schema: 'reading/self/1',
        context: 'self',
        findings,
        top: {
            resonance: resonance[0] || null,
            dissonance: dissonance[0] || null,
        },
    };
}

// Today's sky, spoken as claims: the same lens registry over the transit
// coordinate, with every provenance id prefixed 'transit.' so a transit claim
// and its natal twin are always disjoint (uniform prefix over per-id renaming —
// simpler, and the honesty is in the disjointness, not the string), and weight
// halved — the sky is a passing mood, not a birth. Statements are prefixed so
// they read as the weather, not the chart.
function transitClaims(momentCoord) {
    return claimsFromCoordinate(momentCoord)
        // A moment in the sky has no aura type and no birthplace, so the
        // human-design (type) and ascendant claims are meaningless as weather —
        // they are birth properties, not properties of the day. Drop them;
        // everything else (where the Sun/Moon/planets are, the day's nawal and
        // tone, the year's element) is genuine weather.
        .filter(c => c.source !== 'human-design' && !c.provenance.some(p => p.startsWith('ascendant')))
        .map(c => ({
            ...c,
            statement: `Today — ${c.statement}`,
            provenance: c.provenance.map(p => `transit.${p}`),
            weight: c.weight * 0.5,
        }));
}

// A finding is weather only when the sky (transit) meets the chart (natal):
// its provenance must carry both a transit id and a non-transit one. The
// synthesis loop filters by source ('lived'); weather filters by provenance,
// because transit claims keep their lens's source.
const involvesTransit = (f) => {
    const prov = f.provenance || [];
    return prov.some(p => String(p).startsWith('transit.')) && prov.some(p => !String(p).startsWith('transit.'));
};

/**
 * Weather reading: today's sky held against the natal blueprint. The transit
 * coordinate speaks the same claim language, run through the same detectors; a
 * finding counts as weather only when a transit claim meets a natal one — the
 * moment the sky echoes, or pulls against, who you are. Identity and polyphony
 * are natal-only concepts and don't apply.
 */
export function weatherReading(natalCoord, momentCoord = coordinateNow()) {
    const claims = [...claimsFromCoordinate(natalCoord), ...transitClaims(momentCoord)];
    const resonance = detectResonance(claims).filter(involvesTransit).sort(byStrength);
    const dissonance = detectDissonance(claims).filter(involvesTransit).sort(byStrength);
    const findings = [...resonance, ...dissonance];
    for (const f of findings) f.narration = narrateFinding(f);
    return {
        schema: 'reading/weather/1',
        context: 'weather',
        date: momentCoord.moment?.date || null,
        findings,
        top: {
            resonance: resonance[0] || null,
            dissonance: dissonance[0] || null,
        },
    };
}

/**
 * Pair weather: today's sky held against the bond itself — sonic by canon
 * (PEDAGOGY-WEAVERS-TONGUE.md IV.3: the duet in today's key). The composite
 * is the bond's own set: the shared gates and the governor kin (its tone and
 * nawal element), spoken as claims with 'pair.' provenance so a transit claim
 * and a bond claim are always disjoint. At most three findings — one honest
 * line beats five reaching ones; an empty day is an honest, quiet result.
 * Narrated unconditionally; its only consumer is the synastry panel.
 */
function bondSetClaims(s, governor) {
    const out = [];
    for (const g of s.sharedGates) {
        out.push(claim('archetype', g.gate, `Between you — both carry Gate ${g.gate} (${g.name})`, 'pair', [`pair.gate.${g.gate}`], 0.6));
    }
    if (governor) {
        out.push(claim('tone', governor.tone, `Between you — the governor, ${governor.tone} ${governor.nawal}`, 'pair', ['pair.governor'], 0.6));
        if (governor.element) {
            out.push(claim('element', governor.element, `Between you — the governor's element, ${governor.element}`, 'pair', ['pair.governor'], 0.6));
        }
    }
    return out;
}

export function pairWeather(a, b, momentCoord = coordinateNow()) {
    const s = synastry(a, b);
    const governor = compositeGovernor(...s.tzolkin.kins);
    const claims = [...bondSetClaims(s, governor), ...transitClaims(momentCoord)];
    // Weather for the bond only when the sky meets the bond: provenance must
    // carry both a transit id and a pair id (transit-vs-transit is the day
    // talking to itself; pair-vs-pair cannot happen — one shared spindle).
    const involvesPair = (f) => {
        const prov = f.provenance || [];
        return prov.some(p => String(p).startsWith('transit.')) && prov.some(p => String(p).startsWith('pair.'));
    };
    const findings = [
        ...detectResonance(claims).filter(involvesPair),
        ...detectDissonance(claims).filter(involvesPair),
    ].sort(byStrength).slice(0, 3);
    for (const f of findings) f.narration = narrateFinding(f);
    return {
        schema: 'reading/pair-weather/1',
        context: 'pair-weather',
        date: momentCoord.moment?.date || null,
        governor,
        findings,
    };
}

/**
 * The bond's lived echoes: the keeper's mentioned days (bondMemory claims,
 * core/language/bond.js) meeting the bond's own set. The days are cloth; the
 * echo is sounded fresh — a resonance whose provenance mixes journal.<date>
 * with pair.*, narrated by the tongue in the lived voice. One honest line
 * beats five reaching ones, so k defaults to 1.
 */
export function bondEchoes(a, b, livedBondClaims, k = 1) {
    if (!livedBondClaims || !livedBondClaims.length) return [];
    const s = synastry(a, b);
    const governor = compositeGovernor(...s.tzolkin.kins);
    const claims = [...bondSetClaims(s, governor), ...livedBondClaims];
    const involvesBoth = (f) => {
        const prov = f.provenance || [];
        return prov.some(p => String(p).startsWith('journal.')) && prov.some(p => String(p).startsWith('pair.'));
    };
    const findings = detectResonance(claims).filter(involvesBoth).sort(byStrength).slice(0, k);
    for (const f of findings) f.narration = narrateFinding(f);
    return findings;
}

/**
 * Pair reading (the Void Bond): the same finding vocabulary over two
 * coordinates, built from the comparison layer's mechanics.
 */
export function readingFromPair(a, b, relation = null, { evidence = false, narrate = false } = {}) {
    const s = synastry(a, b);
    const profile = relationProfile(relation);
    const L = profile.lens;
    const findings = [];

    for (const ch of s.channels) {
        if (ch.kind === 'electromagnetic' || ch.kind === 'companionship') {
            findings.push({
                kind: 'resonance',
                axis: 'channel',
                value: ch.channel,
                mechanics: ch.kind,
                relationVoice: ch.kind === 'electromagnetic' ? L.em : L.comp,
                claims: [`Gates ${ch.gates.join(' + ')} form the channel of ${ch.channel} (${ch.theme})`],
                sources: ['human-design'],
                strength: ch.kind === 'electromagnetic' ? 2 : 1,
            });
        } else {
            findings.push({
                kind: 'dissonance',
                axis: 'channel',
                poles: ['whole', 'open'],
                value: ch.channel,
                mechanics: ch.kind,
                relationVoice: ch.kind === 'dominance' ? L.dominance : L.compromise,
                claims: [`The channel of ${ch.channel} (${ch.theme}) runs ${ch.kind === 'dominance' ? 'entirely through one of you' : 'whole in one, half in the other'}`],
                sources: ['human-design'],
                // The medicine reads through the relationship — imprinting for a
                // parent, one-leads for a friend, ownership for a colleague.
                medicine: ch.kind === 'dominance' ? L.dominance : L.compromise,
                strength: 1,
            });
        }
    }

    const kinQuality = s.tzolkin.resonance.quality;
    findings.push({
        kind: kinQuality === 'Challenge' ? 'dissonance' : 'resonance',
        axis: 'kin',
        value: kinQuality,
        relationVoice: L.kin,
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
            relationVoice: L.sharedGate,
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

    // Re-weight by the relationship: the same findings, ranked toward what the
    // bond is about (channels for colleagues, lineage + kin for family, charge
    // and lunation for lovers). baseStrength is kept so the scaling is honest.
    const emphasis = relationEmphasis(relation);
    for (const f of findings) {
        f.baseStrength = f.strength;
        f.strength = Number(((f.strength || 0) * (emphasis[f.axis] ?? 1)).toFixed(3));
    }
    findings.sort(byStrength);
    if (evidence) for (const f of findings) f.evidence = evidenceFor(f);
    if (narrate) for (const f of findings) f.narration = narrateFinding(f);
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
            archetype: profile.archetype,
            group: profile.group,
            frame: profile.frame,
            reads: profile.reads,             // what this bond is read FOR
            thriving: profile.thriving,
            strained: profile.strained,
            vedicRelevance: profile.vedic,    // full | partial | minimal
            directional: profile.directional,
            emphasis,                          // axis weights that ranked these findings
            channelVoice: { electromagnetic: L.em, companionship: L.comp, dominance: L.dominance, compromise: L.compromise },
            governor: compositeGovernor(kinA, kinB),
        },
        top: {
            resonance: findings.find(f => f.kind === 'resonance') || null,
            dissonance: findings.find(f => f.kind === 'dissonance') || null,
        },
    };
}
