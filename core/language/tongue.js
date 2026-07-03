/**
 * The tongue — one narrator for every finding.
 *
 * Canon: PEDAGOGY-WEAVERS-TONGUE.md. Findings are sounded, so everything here
 * speaks the sonic jurisdiction — unison, interval, depth, divergence — and
 * never the weave's (that vocabulary belongs to the vault and to time).
 *
 * Law 2 (timbre is untranslatable) is the load-bearing rule: narration QUOTES
 * claim statements verbatim and only supplies the connective tissue between
 * them. If a sentence here ever paraphrases a lens, it is a bug, and the
 * tongue tests treat it as one.
 *
 * This module is also the single owner of the voice conventions the lens
 * layer stamps on time-borne claims — the provenance prefixes ('attested.',
 * 'journal.', 'transit.') and the statement prefixes ('You say: ', 'Lived ',
 * 'Today — '). No other file may parse these; panels that used to regex
 * statements apart now call splitVoices.
 */

// ── The voice registry ──────────────────────────────────────────────────────
// A claim speaks in one of four voices. 'natal' is the default: the chart
// itself. The other three are time-borne — they exist because a moment was
// answered, written, or is passing overhead.
const PROVENANCE_VOICES = [
    ['attested.', 'testimony'],
    ['journal.', 'lived'],
    ['transit.', 'weather'],
];
const STATEMENT_VOICES = [
    ['You say: ', 'testimony'],
    ['Lived ', 'lived'],
    ['Today — ', 'weather'],
];

/** The voice of one provenance id or one claim statement. Default: natal. */
export function voiceOf(x) {
    const s = String(x || '');
    for (const [prefix, voice] of PROVENANCE_VOICES) if (s.startsWith(prefix)) return voice;
    for (const [prefix, voice] of STATEMENT_VOICES) if (s.startsWith(prefix)) return voice;
    return 'natal';
}

/**
 * Partition a finding's quoted statements into the time-borne voice and the
 * natal chorus. `voice` names which time-borne voice is present (null when
 * the finding is natal↔natal).
 */
export function splitVoices(finding) {
    const timeBorne = [], natal = [];
    let voice = null;
    for (const stmt of finding.claims || []) {
        const v = voiceOf(stmt);
        if (v === 'natal') natal.push(stmt);
        else { timeBorne.push(stmt); voice = v; }
    }
    return { timeBorne, natal, voice };
}

// ── The verb tables ─────────────────────────────────────────────────────────
// All sonic, all synchronic. The lived verbs are reading.js's own words
// ("echoes, or strains against"); the weather pair matches its comment
// ("meets, or pulls against"); testimony gets the tuning pair — in tune, or
// beating (two close frequencies wavering).
const RESONANCE_VERBS = { testimony: 'in tune with', lived: 'echoes', weather: 'meets', natal: 'sounds a unison with' };
const DISSONANCE_VERBS = { testimony: 'beats against', lived: 'strains against', weather: 'pulls against', natal: 'holds a tension with' };

const BODY_LABELS = {
    sun: 'The Sun', moon: 'The Moon', ascendant: 'Rising', midheaven: 'Midheaven',
    'moon-vedic': 'The Moon, two zodiacs',
};
const bodyLabel = (body) => BODY_LABELS[body] || (body ? body[0].toUpperCase() + body.slice(1) : 'One measurement');

const joinAnd = (parts) => parts.length <= 1 ? (parts[0] || '')
    : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];

// ── The narrators, one per kind ─────────────────────────────────────────────

function narrateIdentity(f) {
    const hats = f.hats || [];
    return {
        heading: `${bodyLabel(f.body)} — one string, ${hats.length} hats`,
        line: hats.join(' · '),
    };
}

function narrateResonance(f) {
    const { timeBorne, natal, voice } = splitVoices(f);
    const axisTag = f.axis ? ` on ${f.axis}` : '';
    if (voice && natal.length) {
        return {
            heading: `Unison${axisTag}`,
            line: `${joinAnd(timeBorne)} — ${RESONANCE_VERBS[voice]} ${joinAnd(natal)}.`,
        };
    }
    const all = f.claims || [];
    return {
        heading: `Unison${axisTag}`,
        line: all.length
            ? `${joinAnd(all)} — independent voices, one word: ${f.value}.`
            : `Independent voices arrive at the same word: ${f.value}.`,
    };
}

function narrateDissonance(f) {
    const poles = f.poles || [];
    const byPole = f.claimsByPole || {};
    const axisTag = f.axis ? ` on ${f.axis}` : '';
    // Which pole carries the time-borne voice? That pole speaks first.
    const poleVoice = (p) => (byPole[p] || []).map(voiceOf).find(v => v !== 'natal') || 'natal';
    const ordered = [...poles].sort((a, b) => (poleVoice(a) === 'natal' ? 1 : 0) - (poleVoice(b) === 'natal' ? 1 : 0));
    const voice = ordered.length ? poleVoice(ordered[0]) : 'natal';
    const verb = DISSONANCE_VERBS[voice];
    const side = (p) => (byPole[p] && byPole[p].length) ? `${p} (${byPole[p].join(', ')})` : p;
    const line = ordered.length === 2
        ? `${side(ordered[0])} ${verb} ${side(ordered[1])}.`
        : `${joinAnd(f.claims || [])} — an interval seeking resolution.`;
    return {
        heading: `An interval${axisTag}`,
        line,
        ...(f.medicine ? { medicine: f.medicine } : {}),
    };
}

function narratePolyphony(f) {
    const divergent = f.divergent || [];
    return {
        heading: `Gene Key ${f.archetype} — divergent vocabularies`,
        line: `Two voices speak Gene Key ${f.archetype} and diverge on ${joinAnd(divergent)} — hold all of them; the disagreement is part of the teaching.`,
    };
}

/**
 * Narration for one finding: `{ heading, line, medicine? }`. Pure, total —
 * an unknown kind narrates as its own quoted claims, never a throw.
 */
export function narrateFinding(f) {
    if (!f || typeof f !== 'object') return { heading: '', line: '' };
    switch (f.kind) {
        case 'identity': return narrateIdentity(f);
        case 'resonance': return narrateResonance(f);
        case 'dissonance': return narrateDissonance(f);
        case 'polyphony': return narratePolyphony(f);
        default: return { heading: f.kind || '', line: joinAnd(f.claims || []) };
    }
}
