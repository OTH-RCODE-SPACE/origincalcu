/**
 * Shelf diff — "here's what the codex just learned."
 *
 * When a book is ingested, the payoff is knowing where it landed. We read the
 * corpus before and after the ingest, and for each of the 64 spine gates we ask
 * the BM25 index which source now speaks loudest on that gate's own words
 * (name + theme). A gate whose loudest voice is now a newly-added source is a
 * gate the book taught us something about. 64 queries × 2 passes, offline, fast.
 *
 * Spine-only for v1: the 64 gates are the codex's densest, most-cited archetype
 * set, so they surface a new book's centre of gravity without querying every
 * room. Nothing here writes — it is a pure read over two corpus snapshots.
 */

import { SPINE } from '../spine.js';
import { buildIndex, search } from '../lore-engine/search.js';

/** A spine gate's own words, as a search query. */
function gateQuery(entry) {
    const g = (entry && entry.gate) || {};
    return [g.name, g.theme].filter(Boolean).join(' ').trim();
}

/** Top-1 source per gate (1–64) for a corpus. Empty corpus → empty map. */
export function topSourcesByGate(corpus) {
    const map = {};
    if (!corpus || !corpus.length) return map;
    const index = buildIndex(corpus);
    for (let n = 1; n <= 64; n++) {
        const q = gateQuery(SPINE[n]);
        if (!q) continue;
        const hits = search(index, q, 1);
        if (hits.length) map[n] = hits[0].chunk.source;
    }
    return map;
}

const sourceSet = (corpus) => new Set((corpus || []).map(c => c.source).filter(Boolean));

/**
 * Compare corpus snapshots before and after an ingest. Returns the gates each
 * newly-added source now speaks loudest on, grouped by source:
 *   [{ source, gates: [{ number, name }] }]
 * A source counts as "new" if it was absent before and present after. Only
 * gates where such a source is now top (and wasn't before) are reported, so an
 * ingest that merely deepens existing sources yields an empty array.
 */
export function shelfDiff(before, after) {
    const beforeTop = topSourcesByGate(before);
    const afterTop = topSourcesByGate(after);
    const beforeSources = sourceSet(before);
    const newSources = new Set([...sourceSet(after)].filter(s => !beforeSources.has(s)));
    const bySource = new Map();
    for (let n = 1; n <= 64; n++) {
        const src = afterTop[n];
        if (!src || !newSources.has(src) || beforeTop[n] === src) continue;
        if (!bySource.has(src)) bySource.set(src, []);
        bySource.get(src).push({ number: n, name: SPINE[n].gate.name });
    }
    return [...bySource.entries()].map(([source, gates]) => ({ source, gates }));
}
