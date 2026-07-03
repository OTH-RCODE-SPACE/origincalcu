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
 * Identity stacks: the same longitude wearing its spine hats (Gate,
 * Hexagram, Gene Key) plus its Sabian Symbol — four layers of depth
 * from one measurement. Always narrated as depth — never as coincidence.
 */
export function detectIdentity(coord) {
    const findings = [];
    for (const body of ['sun', 'moon', 'ascendant']) {
        const s = coord.bodies?.[body]?.spine;
        if (!s) continue;
        const sabian = coord.bodies[body]?.sabian;
        const hats = [
            `Gate ${s.keyLine} — ${s.name} (${s.theme})`,
            `Hexagram ${s.gate} — ${s.hexagram.name}`,
            `Gene Key ${s.gate} — ${s.geneKey.shadow} → ${s.geneKey.gift} → ${s.geneKey.siddhi}`,
        ];
        if (sabian?.symbol) {
            hats.push(`Sabian — ${sabian.signDegree}° ${sabian.sign}: ${sabian.symbol}`);
        }
        findings.push({
            kind: 'identity',
            body,
            archetype: s.gate,
            keyLine: s.keyLine,
            hats,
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
 * finding, plus the BaZi Day Master core-self identification. Both come
 * from the Chinese solar calendar but from entirely different pillars of the
 * chart (year vs day), so each stands on its own provenance.
 */
export function detectChinese(coord) {
    const c = coord.chinese;
    if (!c) return [];
    const findings = [];

    // Year pillar identity — the animal of the birth year.
    findings.push({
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
    });

    // BaZi Day Master — the core self from the day pillar.
    const b = coord.bazi;
    if (b?.dayMaster) {
        const dm = b.dayMaster;
        const missing = b.missing.length ? `Missing ${b.missing.join(', ')}` : 'All phases present';
        findings.push({
            kind: 'identity',
            body: 'bazi-day-master',
            archetype: dm.label,
            hats: [
                `Day Master — ${dm.stem} ${dm.label}`,
                `Favorable — ${dm.favorable.join(', ')}`,
                `${dm.strength} (${dm.ratio}%) · ${missing}`,
            ],
            provenance: ['bazi.dayMaster'],
            strength: 0.7,
        });
    }

    return findings;
}

/**
 * The Enneagram type — a psychologically-derived identity finding.
 * Provenance is always ['enneagram'], disjoint from every sky-based
 * measurement. Wears three hats: type + name, center of intelligence,
 * and growth/stress directions.
 */
export function detectEnneagram(coord) {
    const e = coord.enneagram;
    if (!e) return [];
    return [{
        kind: 'identity',
        body: 'enneagram',
        archetype: `Type ${e.type}`,
        hats: [
            `Type ${e.type} — ${e.name}`,
            `${e.center} Center — ${e.passion} → ${e.virtue}`,
            `Integration → ${e.integrationName} · Disintegration → ${e.disintegrationName}`,
        ],
        provenance: ['enneagram'],
        strength: 0.65,
    }];
}

/**
 * The Tarot Major Arcana card — a user-supplied archetypal key.
 * Provenance is always ['tarot'], disjoint from every sky-based
 * measurement. Wears three hats: card name, element + astro
 * correspondence, and keyword.
 */
export function detectTarot(coord) {
    const t = coord.tarot;
    if (!t) return [];
    return [{
        kind: 'identity',
        body: 'tarot',
        archetype: t.name,
        hats: [
            `Major Arcana ${t.n} — ${t.name}`,
            `${t.element || '—'} · ${t.astro}`,
            `${t.keyword}`,
        ],
        provenance: ['tarot'],
        strength: 0.6,
    }];
}

/**
 * The Elder Futhark rune — a user-supplied runic key. Provenance is
 * always ['runes'], disjoint from every sky-based measurement. Wears
 * three hats: name + glyph, element + ætt, and meaning.
 */
export function detectRunes(coord) {
    const r = coord.runes;
    if (!r) return [];
    return [{
        kind: 'identity',
        body: 'runes',
        archetype: r.name,
        hats: [
            `Rune ${r.idx + 1} — ${r.glyph} ${r.name}`,
            `${r.element} · ${r.aett} ætt`,
            `${r.meaning}`,
        ],
        provenance: ['runes'],
        strength: 0.55,
    }];
}

/**
 * The Ogham tree-letter — a user-supplied Ogham key. Provenance is
 * always ['ogham'], disjoint from every sky-based measurement. Wears
 * three hats: letter + tree, element + aicme, and meaning.
 */
export function detectOgham(coord) {
    const o = coord.ogham;
    if (!o) return [];
    return [{
        kind: 'identity',
        body: 'ogham',
        archetype: o.name,
        hats: [
            `Ogham ${o.idx + 1} — ${o.letter} ${o.name} (${o.tree})`,
            `${o.element} · ${o.aicme} aicme`,
            `${o.meaning}`,
        ],
        provenance: ['ogham'],
        strength: 0.55,
    }];
}

/**
 * The geomantic figure — a user-supplied figure index. Provenance is
 * always ['geomancy'], disjoint from every sky-based measurement.
 * Wears four hats: name + pattern, element, planet, and zodiac.
 */
export function detectGeomancy(coord) {
    const g = coord.geomancy;
    if (!g) return [];
    return [{
        kind: 'identity',
        body: 'geomancy',
        archetype: g.name,
        hats: [
            `Figure ${g.idx + 1} — ${g.name} (${g.pattern})`,
            `${g.element}`,
            `${g.planet}`,
            `${g.zodiac}`,
        ],
        provenance: ['geomancy'],
        strength: 0.6,
    }];
}

/**
 * The Nakshatra (lunar mansion) — a user-supplied index 0–26.
 * Provenance is ['nakshatra']. Unlike Runes/Ogham/Geomancy, this
 * shares the element axis with sky-based systems (the Moon's station
 * is celestial). Wears four hats: name, lord, deity, symbol.
 */
export function detectNakshatra(coord) {
    const n = coord.nakshatra;
    if (!n) return [];
    return [{
        kind: 'identity',
        body: 'nakshatra',
        archetype: n.name,
        hats: [
            `Nakshatra ${n.idx + 1} — ${n.name}`,
            `Ruled by ${n.lord}`,
            `Deity: ${n.deity}`,
            `${n.symbol}`,
        ],
        provenance: ['nakshatra'],
        strength: 0.6,
    }];
}

/**
 * Kabbalah — a user-supplied Sephirah index (0–9) and/or Path index
 * (0–21). Provenance is ['kabbalah']. Returns one finding; hats adapt
 * to which of sephirah and path are present.
 */
export function detectKabbalah(coord) {
    const k = coord.kabbalah;
    if (!k) return [];
    const s = k.sephirah;
    const p = k.path;
    if (!s && !p) return [];
    const hats = [];
    if (s) hats.push(`Sephirah ${s.number} — ${s.name} (${s.divineName})`);
    if (s) hats.push(`${s.sphere} sphere · ${s.archangel}`);
    if (p) hats.push(`Path ${p.number} — ${p.hebrew} (${p.letter}) ${p.name}`);
    if (p) hats.push(`Connects ${p.connecting} · ${p.element}`);
    return [{
        kind: 'identity',
        body: 'kabbalah',
        archetype: s ? s.name : p.name,
        hats,
        provenance: ['kabbalah'],
        strength: 0.6,
    }];
}

/**
 * Lenormand — a user-supplied card index (0–35). Provenance is
 * ['lenormand']. Two hats: card number + name, and meaning.
 */
export function detectLenormand(coord) {
    const c = coord.lenormand;
    if (!c) return [];
    return [{
        kind: 'identity',
        body: 'lenormand',
        archetype: c.name,
        hats: [
            `Card ${c.card} — ${c.name}`,
            `${c.meaning}`,
        ],
        provenance: ['lenormand'],
        strength: 0.5,
    }];
}

/**
 * Orphic Hymn — a user-supplied hymn index (0–86). Provenance is
 * ['orphic']. Three hats: hymn number + name, epithet, element.
 */
export function detectOrphic(coord) {
    const h = coord.orphic;
    if (!h) return [];
    return [{
        kind: 'identity',
        body: 'orphic',
        archetype: h.name,
        hats: [
            `Hymn ${h.idx + 1} — ${h.name}`,
            `${h.epithet}`,
            `${h.element}${h.planet ? ` · ${h.planet}` : ''}`,
        ],
        provenance: ['orphic'],
        strength: 0.55,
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
