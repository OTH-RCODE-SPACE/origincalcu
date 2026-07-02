/**
 * Detectors — pure functions from claims to findings.
 *
 * Four kinds of finding:
 *   identity   — one measurement read through several lenses (depth, not luck)
 *   resonance  — independent measurements agreeing on an axis value
 *   dissonance — independent measurements landing on opposing values
 *   polyphony  — one archetype, divergent vocabularies across lore sources
 *
 * The honesty rule: resonance and dissonance require disjoint provenance.
 */

import { loadAxes } from './vault.js';

// Classical element relations: fire+air and earth+water flow together;
// every other cross-pairing is a lived tension worth naming.
const ELEMENT_TENSION = {
    'Air|Water': 'Thought meets feeling. The mind wants to name what the heart only wants to feel — let each have its hour.',
    'Fire|Water': 'Steam rises where they touch. Passion and emotion can power or extinguish each other; the art is the simmer, not the boil-over.',
    'Air|Earth': 'Vision meets ground. Ideas demand wings, the body demands roots — build runways, not cages.',
    'Earth|Fire': 'The hearth holds the flame. Structure can smother spark or shelter it; tend the fire without gripping it.',
};

const TEMPO_TENSION = {
    'adapting|initiating': 'One voice in you starts the race, another waits for the weather to turn. Neither is wrong — learn which moment belongs to which.',
};

// The tension prose is authored in ORIGIN-LORE/language/. Each vault axis note
// overrides the built-in table; a missing note falls back to the literal above,
// so the detectors work with no vault at all.
const _axes = loadAxes();
const TENSION_TABLES = {
    element: _axes.element?.tension || ELEMENT_TENSION,
    tempo: _axes.tempo?.tension || TEMPO_TENSION,
};

const tensionKey = (a, b) => [String(a), String(b)].sort().join('|');
const provDisjoint = (a, b) => !a.some(p => b.includes(p));

function groupBy(claims, fn) {
    const out = new Map();
    for (const c of claims) {
        const k = fn(c);
        if (!out.has(k)) out.set(k, []);
        out.get(k).push(c);
    }
    return out;
}

/** Independent agreement: same axis value reached from disjoint provenance. */
export function detectResonance(claims) {
    const findings = [];
    for (const [key, group] of groupBy(claims, c => `${c.axis}|${c.value}`)) {
        if (group.length < 2) continue;
        // Greedy maximal set of mutually disjoint claims
        const independent = [];
        for (const c of group) {
            if (independent.every(o => provDisjoint(c.provenance, o.provenance))) independent.push(c);
        }
        if (independent.length < 2) continue;
        const [axis, value] = key.split('|');
        findings.push({
            kind: 'resonance',
            axis,
            value: group[0].value,
            claims: group.map(c => c.statement),
            sources: [...new Set(group.map(c => c.source))],
            provenance: independent.flatMap(c => c.provenance),
            strength: independent.reduce((s, c) => s + c.weight, 0) * independent.length,
        });
    }
    return findings;
}

/** Independent conflict: opposing axis values from disjoint provenance. */
export function detectDissonance(claims) {
    const findings = [];
    for (const [axis, table] of Object.entries(TENSION_TABLES)) {
        const byValue = groupBy(claims.filter(c => c.axis === axis), c => String(c.value));
        const values = [...byValue.keys()];
        for (let i = 0; i < values.length; i++) {
            for (let j = i + 1; j < values.length; j++) {
                const medicine = table[tensionKey(values[i], values[j])];
                if (!medicine) continue;
                const side1 = byValue.get(values[i]);
                const side2 = byValue.get(values[j]);
                const pairs = side1.flatMap(a => side2
                    .filter(b => provDisjoint(a.provenance, b.provenance))
                    .map(b => [a, b]));
                if (!pairs.length) continue;
                const involved = [...new Set(pairs.flat())];
                findings.push({
                    kind: 'dissonance',
                    axis,
                    poles: [values[i], values[j]],
                    claimsByPole: {
                        [values[i]]: [...new Set(pairs.map(p => p[0].statement))],
                        [values[j]]: [...new Set(pairs.map(p => p[1].statement))],
                    },
                    claims: involved.map(c => c.statement),
                    sources: [...new Set(involved.map(c => c.source))],
                    provenance: [...new Set(involved.flatMap(c => c.provenance))],
                    medicine,
                    strength: pairs.reduce((s, [a, b]) => s + a.weight + b.weight, 0) / 2,
                });
            }
        }
    }
    return findings;
}

/**
 * Identity stacks: the same longitude wearing its three spine hats.
 * Always narrated as depth — never as coincidence.
 */
export function detectIdentity(coord) {
    const findings = [];
    for (const body of ['sun', 'moon', 'ascendant']) {
        const s = coord.bodies?.[body]?.spine;
        if (!s) continue;
        findings.push({
            kind: 'identity',
            body,
            archetype: s.gate,
            keyLine: s.keyLine,
            hats: [
                `Gate ${s.keyLine} — ${s.name} (${s.theme})`,
                `Hexagram ${s.gate} — ${s.hexagram.name}`,
                `Gene Key ${s.gate} — ${s.geneKey.shadow} → ${s.geneKey.gift} → ${s.geneKey.siddhi}`,
            ],
            provenance: [`${body}.longitude`],
            strength: body === 'sun' ? 1 : 0.7,
        });
    }
    return findings;
}

/**
 * The Vedic Moon read three ways. One lunar longitude, two zodiacs and a
 * mansion — an identity stack, NOT a dissonance: tropical and sidereal
 * share provenance (moon.longitude), so by the honesty rule they can only
 * be depth, never an independent clash.
 */
export function detectVedicMoon(coord, nakshatraLore = {}) {
    const v = coord.vedic;
    const western = coord.bodies?.moon?.sign;
    if (!v || !western) return [];
    const nak = v.birthNakshatra?.name;
    const lore = nakshatraLore[nak] || {};
    return [{
        kind: 'identity',
        body: 'moon-vedic',
        archetype: nak,
        hats: [
            `Western Moon — ${western} (tropical)`,
            `Vedic Moon — ${v.moonRashi?.english} / ${v.moonRashi?.name} (sidereal)`,
            `Nakshatra — ${nak}${v.birthNakshatra?.pada ? ` pada ${v.birthNakshatra.pada}` : ''}${lore.deity ? `, ${lore.deity}'s mansion` : ''}`,
        ],
        provenance: ['moon.longitude'],
        strength: 0.85,
    }];
}

/**
 * The Chinese sexagenary year — animal, element, polarity — as an identity
 * finding. Provenance is the birth year alone (a different measurement than
 * the longitudes), so it stands as its own depth, not a cross-system clash.
 */
export function detectChinese(coord) {
    const c = coord.chinese;
    if (!c) return [];
    return [{
        kind: 'identity',
        body: 'chinese-year',
        archetype: c.animal,
        hats: [
            `Year — ${c.sexagenary} (${c.animalCn} ${c.elementCn})`,
            `Nature — ${c.traits}`,
            `Gift ${c.strength} · Shadow ${c.shadow}`,
        ],
        provenance: ['birth.year'],
        strength: 0.6,
    }];
}

/**
 * Polyphony: where the codex's own Gene Key voice and the engine's
 * built-in spectrum disagree about the same archetype. The divergence
 * is data, not an error to resolve.
 */
export function detectPolyphony(coord) {
    const findings = [];
    const sphere = coord.geneKeys?.activationSequence?.lifeWork;
    const spine = coord.bodies?.sun?.spine;
    if (!sphere || !spine || sphere.key !== spine.gate) return findings;
    const codex = spine.geneKey;
    const engine = { shadow: sphere.shadow, gift: sphere.gift, siddhi: sphere.siddhi };
    const divergent = ['shadow', 'gift', 'siddhi'].filter(k => codex[k] && engine[k] && codex[k] !== engine[k]);
    if (divergent.length) {
        findings.push({
            kind: 'polyphony',
            archetype: spine.gate,
            voices: { codex, engine },
            divergent,
            strength: divergent.length / 3,
        });
    }
    return findings;
}
