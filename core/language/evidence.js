/**
 * Evidence — the library speaking inside a reading.
 *
 * A finding traces to a measurement through its provenance. Evidence gives it
 * the second half: a citation from the lore corpus (the keeper's books and web
 * harvests), found by BM25 over the finding's own words. The corpus already
 * carries source, locator, url and license on every chunk, so an evidence item
 * is a real, attributable quote — never invented prose.
 *
 * The index is built lazily, once per process, and only over primary sources
 * (loadCorpus). Commentary notes are deliberately not indexed: they are a
 * derived layer that already cites the corpus, and folding them in would blur
 * the provenance of a quote. A fresh clone with no _sources/ yields an empty
 * corpus, an empty index, and therefore no evidence — never an error.
 */

import { loadCorpus } from '../lore-engine/corpus.js';
import { buildIndex, search } from '../lore-engine/search.js';

/** The finding's own words, as a search query. */
function queryFor(finding) {
    const parts = [];
    if (finding.axis) parts.push(finding.axis);
    if (finding.value != null) parts.push(String(finding.value));
    if (finding.archetype != null) parts.push(String(finding.archetype));
    if (Array.isArray(finding.claims)) parts.push(...finding.claims);
    if (Array.isArray(finding.hats)) parts.push(...finding.hats);
    if (Array.isArray(finding.poles)) parts.push(...finding.poles);
    return parts.join(' ').trim();
}

function truncate(text, max = 300) {
    let t = String(text || '').trim();
    if (t.length > max) t = t.slice(0, max).replace(/\s+\S*$/, '') + ' …';
    return t;
}

// A source label fit for the reader. Books are named by filename, so a bad
// ingest can leave a converter suffix or a bare content hash; strip the noise
// rather than show it. (The corpus itself carries the real title once a book is
// named properly — this is the belt for anything that slips through.)
function prettySource(source) {
    const s = String(source || '').trim();
    if (!s) return "Keeper's shelf — untitled";
    const cleaned = s.replace(/_md_full$/i, '').trim();
    if (/^[0-9a-f]{16,}$/i.test(cleaned)) return "Keeper's shelf — untitled";
    return cleaned || "Keeper's shelf — untitled";
}

/** Build a BM25 index over the given chunks (defaults to the whole corpus). */
export function buildEvidenceIndex(chunks = loadCorpus()) {
    return chunks && chunks.length ? buildIndex(chunks) : null;
}

/** Cited quotes for one finding from a prebuilt index. Empty when nothing fits. */
export function evidenceFrom(index, finding, k = 2) {
    if (!index || !index.N) return [];
    const q = queryFor(finding);
    if (!q) return [];
    return search(index, q, k).map(({ chunk }) => ({
        quote: truncate(chunk.text),
        source: prettySource(chunk.source),
        locator: chunk.locator || null,
        url: chunk.url || null,
        license: chunk.license || null,
    }));
}

let _index = null;
let _built = false;
/** Cited quotes for one finding, using the lazily-built process-wide index. */
export function evidenceFor(finding, k = 2) {
    if (!_built) { _index = buildEvidenceIndex(); _built = true; }
    return evidenceFrom(_index, finding, k);
}

/**
 * Drop the cached index so the next evidenceFor() rebuilds over the current
 * corpus. The index is built once per process with no invalidation, so a book
 * ingested after the first lookup would stay invisible until restart — call
 * this immediately after any ingest() that changes _sources/.
 */
export function resetEvidenceIndex() {
    _index = null;
    _built = false;
}
