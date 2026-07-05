/**
 * THE HALL OF MIRRORS — mythology as the first mirror system.
 *
 * Canon ruling IV.9 (PEDAGOGY-WEAVERS-TONGUE.md). The calculation layer never
 * lies; the mythology layer never claims. A myth has no weight, no axis value,
 * and no voice inside the detectors — it cannot create resonance or dissonance.
 * It *mirrors findings after they exist*: the engine below matches a myth's
 * DECLARED correspondences (its frontmatter) against a reading's findings, and
 * offers the story as a parallel. Never inference, never fuzzy resemblance —
 * the keeper's authorship in `mirrors:` is the gate.
 *
 * Mirrors are sonic (Law 1): computed fresh from the corpus at reading time,
 * never stored in cloth. A myth authored tonight is reflected tomorrow,
 * everywhere, without a reweave. Deterministic, offline, zero oracle.
 *
 * Corpus: ORIGIN-LORE/mythology/*.md, one authored myth per note. Frontmatter:
 *   myth:      The Descent of Inanna
 *   tradition: Sumerian
 *   cycle:     descent-and-return
 *   figures:   [Inanna, Ereshkigal]
 *   tone:      grave, chthonic, patient
 *   mirrors:
 *     - axis: element, value: Water
 *     - kind: dissonance, axis: element
 *     - archetype: 63
 * Body: the story, in the keeper's voice. The first blockquote (`> …`) is the
 * marked passage; absent one, the first paragraph's first breath.
 */

import fs from 'fs';
import path from 'path';
import { VAULT_DIR, parseFrontmatter } from '../vault.js';

/**
 * Parse one declared mirror. Authored as an inline map, braces optional:
 *   "axis: element, value: Water"  ·  "kind: dissonance, axis: element"
 *   "archetype: 63"
 * Returns a flat spec object; numeric-looking values coerce to numbers so a
 * gate written `63` matches a finding's numeric archetype.
 */
export function parseMirrorSpec(str) {
    const body = String(str || '').trim().replace(/^\{/, '').replace(/\}$/, '').trim();
    if (!body) return null;
    const spec = {};
    for (const pair of body.split(',')) {
        const m = pair.match(/^\s*([\w-]+)\s*:\s*(.+?)\s*$/);
        if (!m) continue;
        const [, k, raw] = m;
        spec[k] = /^-?\d+$/.test(raw) ? Number(raw) : raw;
    }
    return Object.keys(spec).length ? spec : null;
}

/** The marked passage: the first blockquote line(s), else the first breath. */
function extractPassage(text) {
    const afterMatter = String(text).replace(/^---\n[\s\S]*?\n---\n?/, '').trim();
    const quoted = afterMatter
        .split('\n')
        .filter(l => l.startsWith('>'))
        .map(l => l.replace(/^>\s?/, '').trim())
        .join(' ')
        .trim();
    if (quoted) return quoted;
    const firstPara = afterMatter.split('\n\n')[0].replace(/^#.*$/m, '').trim();
    const firstBreath = firstPara.split(/\.\s+/)[0].trim();
    return firstBreath ? firstBreath.replace(/\.$/, '') + '.' : '';
}

let _mythCache = null;
/**
 * Load the myth corpus. Cached at module scope like loadAxes; a missing
 * directory is an empty hall, never an error. Each myth carries its parsed
 * mirror specs, its passage, and the vault path for citation.
 */
export function loadMyths(dir) {
    const isDefault = dir === undefined;
    if (isDefault && _mythCache) return _mythCache;
    const root = dir || path.join(VAULT_DIR, 'mythology');
    const myths = [];
    if (fs.existsSync(root)) {
        for (const file of fs.readdirSync(root).sort()) {
            if (!file.endsWith('.md')) continue;
            const raw = fs.readFileSync(path.join(root, file), 'utf-8');
            const f = parseFrontmatter(raw);
            if (!f.myth || !Array.isArray(f.mirrors) || !f.mirrors.length) continue;
            const mirrors = f.mirrors.map(parseMirrorSpec).filter(Boolean);
            if (!mirrors.length) continue;
            myths.push({
                myth: f.myth,
                tradition: f.tradition || '',
                cycle: f.cycle || '',
                figures: parseInlineList(f.figures),
                tone: f.tone || '',
                mirrors,
                passage: extractPassage(raw),
                note: path.join('mythology', file),
            });
        }
    }
    if (isDefault) _mythCache = myths;
    return myths;
}

/** `[Inanna, Ereshkigal]` (string from the flat parser) → array. */
function parseInlineList(v) {
    if (Array.isArray(v)) return v;
    if (typeof v !== 'string') return [];
    return v.replace(/^\[/, '').replace(/\]$/, '').split(',').map(s => s.trim()).filter(Boolean);
}

const eq = (a, b) => String(a) === String(b);

/**
 * Does a declared mirror match a finding? Three declared shapes, all exact:
 *   { axis, value }    — resonance on that axis+value, or dissonance where a
 *                        pole is that value.
 *   { kind, axis? }    — a finding of that kind (and axis, if named): a shape
 *                        mirror ("any element dissonance").
 *   { archetype }      — a finding whose archetype (gate/nawal/nakshatra) is it.
 * Returns a specificity score (higher = more specific) or 0 for no match.
 */
function mirrorScore(spec, f) {
    // archetype mirror — identity/polyphony carry a gate or name.
    if (spec.archetype !== undefined) {
        if (f.archetype !== undefined && eq(f.archetype, spec.archetype)) return 3;
        return 0;
    }
    // value mirror — the most specific: a named agreement or tension.
    if (spec.value !== undefined) {
        if (spec.axis !== undefined && !eq(f.axis, spec.axis)) return 0;
        if (f.kind === 'resonance' && eq(f.value, spec.value)) return 3;
        if (f.kind === 'dissonance' && Array.isArray(f.poles) && f.poles.some(p => eq(p, spec.value))) return 3;
        return 0;
    }
    // shape mirror — a kind (optionally on an axis).
    if (spec.kind !== undefined) {
        if (!eq(f.kind, spec.kind)) return 0;
        if (spec.axis !== undefined && !eq(f.axis, spec.axis)) return 0;
        return spec.axis !== undefined ? 2 : 1;
    }
    // a bare axis mirror — any finding on that axis.
    if (spec.axis !== undefined) return eq(f.axis, spec.axis) ? 1 : 0;
    return 0;
}

function whyLine(spec, f) {
    if (spec.archetype !== undefined) return `your Gate ${f.archetype} mirrors this myth's figure`;
    if (spec.value !== undefined) {
        const rel = f.kind === 'dissonance' ? 'tension' : 'accord';
        return `your ${spec.value} ${rel} mirrors this myth's declared ${spec.axis ? `${spec.axis}:` : ''}${spec.value}`;
    }
    if (spec.kind !== undefined) return `your ${spec.axis ? `${spec.axis} ` : ''}${f.kind} mirrors this myth's shape`;
    return `your ${spec.axis} finding mirrors this myth`;
}

/**
 * The mirrors a reading calls up. For each myth, its single best-matching
 * finding (most specific mirror, then strongest finding). At most one mirror
 * per finding — when several myths reflect the same finding, the best-scoring
 * (then alphabetical) speaks, so the mirrors spread across the reading rather
 * than crowding one accord. Every mirror names the finding it reflects
 * (findingIndex) so a consumer can attach it to the block that rests on that
 * finding. One deep mirror beats five shallow ones — max defaults to 3.
 */
export function mythicMirrors(reading, { max = 3, myths = loadMyths() } = {}) {
    const findings = reading?.findings || [];
    if (!findings.length || !myths.length) return [];
    const hits = [];
    for (const m of myths) {
        let best = null;
        for (const spec of m.mirrors) {
            for (let i = 0; i < findings.length; i++) {
                const spec_score = mirrorScore(spec, findings[i]);
                if (!spec_score) continue;
                const score = spec_score * 10 + (findings[i].strength || 0);
                if (!best || score > best.score) {
                    best = { score, findingIndex: i, why: whyLine(spec, findings[i]) };
                }
            }
        }
        if (best) hits.push({
            myth: m.myth, tradition: m.tradition, cycle: m.cycle, figures: m.figures,
            tone: m.tone, passage: m.passage, note: m.note,
            why: best.why, findingIndex: best.findingIndex, score: best.score,
        });
    }
    // One mirror per finding: the best (then alphabetical) claims each.
    const byFinding = new Map();
    for (const h of hits) {
        const prev = byFinding.get(h.findingIndex);
        if (!prev || h.score > prev.score || (h.score === prev.score && h.myth.localeCompare(prev.myth) < 0)) {
            byFinding.set(h.findingIndex, h);
        }
    }
    return [...byFinding.values()]
        .sort((a, b) => (b.score - a.score) || a.myth.localeCompare(b.myth))
        .slice(0, max);
}

/** Test seam: drop the module-level cache so a temp corpus is re-read. */
export function _resetMythCache() { _mythCache = null; }
