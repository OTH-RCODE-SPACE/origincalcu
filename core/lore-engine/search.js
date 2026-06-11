/**
 * Lore Engine — search layer.
 * A small BM25 index over corpus chunks. No external services: the lore
 * engine must work offline once sources are cached.
 */

const tokenize = (s) => String(s).toLowerCase().normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .match(/[a-z0-9']{2,}/g) || [];

const K1 = 1.4, B = 0.75;

/** Build an index over chunks (objects with a .text field). */
export function buildIndex(chunks) {
    const docs = chunks.map(c => tokenize(c.text));
    const df = new Map();
    for (const doc of docs) {
        for (const t of new Set(doc)) df.set(t, (df.get(t) || 0) + 1);
    }
    const avgLen = docs.reduce((s, d) => s + d.length, 0) / (docs.length || 1);
    return { chunks, docs, df, avgLen, N: docs.length };
}

/** Top-k chunks for a query, scored by BM25. */
export function search(index, query, k = 5) {
    const { chunks, docs, df, avgLen, N } = index;
    const qTokens = [...new Set(tokenize(query))];
    const scored = [];
    for (let i = 0; i < docs.length; i++) {
        const doc = docs[i];
        let score = 0;
        for (const t of qTokens) {
            const n = df.get(t);
            if (!n) continue;
            const tf = doc.filter(x => x === t).length;
            if (!tf) continue;
            const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
            score += idf * (tf * (K1 + 1)) / (tf + K1 * (1 - B + B * doc.length / avgLen));
        }
        if (score > 0) scored.push({ score, chunk: chunks[i] });
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, k);
}
