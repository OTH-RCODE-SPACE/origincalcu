import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';

// A temp vault so ingest/upload/corpus all read and write under our control.
// Everything below is dynamically imported after the env var is set, matching
// the pattern in lore-engine.test.js (writeRoot() reads ORIGIN_LORE_DIR at
// call time, but a static import of spine.js would snapshot the vault first).
let tmpVault;
beforeAll(() => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-shelf-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
});
afterAll(() => {
    delete process.env.ORIGIN_LORE_DIR;
    fs.rmSync(tmpVault, { recursive: true, force: true });
});

// These exercise the local keeper/vault routes (upload, ingest). Force
// single-user mode so the session guard — which only fires when Supabase is
// configured — doesn't 401 them under a developer's ambient .env. supabase.js
// captures these at import time, so they must be cleared before server.js.
delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_ANON_KEY;
delete process.env.SUPABASE_SERVICE_KEY;

const { SPINE } = await import('../core/spine.js');
const { shelfDiff, topSourcesByGate } = await import('../core/language/shelf-diff.js');
const { ingest, loadCorpus, booksDir, uningestedBooks } = await import('../core/lore-engine/corpus.js');
const { evidenceFor, resetEvidenceIndex } = await import('../core/language/evidence.js');
const { handler } = await import('../api/server.js');

// Gate 1's own words — the query the diff runs. Craft book text that echoes
// them hard so BM25 ranks that book first on gate 1, deterministically.
const g1 = SPINE[1].gate;
const gate1Words = `${g1.name} ${g1.theme}`.trim();
const loud = (words, n = 40) => `${words}. `.repeat(n);
const chunk = (source, text) => ({ source, text });

describe('shelfDiff — which new source now speaks loudest', () => {
    test('a newly-added source surfaces on the gates its text is about', () => {
        // Before: one book about something with no gate vocabulary at all.
        const before = [chunk('Ledger of Accounts', loud('quarterly tax spreadsheet depreciation'))];
        // After: that book plus a new one saturated with gate 1's words.
        const after = [...before, chunk('The Book of Gate One', loud(gate1Words))];
        const diff = shelfDiff(before, after);
        const entry = diff.find(d => d.source === 'The Book of Gate One');
        expect(entry).toBeTruthy();
        expect(entry.gates.some(x => x.number === 1)).toBe(true);
    });

    test('deepening an existing source (no new source) reports nothing', () => {
        const before = [chunk('The Book of Gate One', loud(gate1Words))];
        const after = [...before, chunk('The Book of Gate One', loud(gate1Words, 60))];
        expect(shelfDiff(before, after)).toEqual([]);
    });

    test('an empty corpus yields an empty top-by-gate map, never throws', () => {
        expect(topSourcesByGate([])).toEqual({});
        expect(shelfDiff([], [])).toEqual([]);
    });
});

// One book file whose whole text is gate 1's vocabulary — used by the endpoint
// and evidence tests below. A named .md is ingested natively (no converter).
function writeGate1Book(name = 'Gate One Grimoire.md') {
    fs.mkdirSync(booksDir(), { recursive: true });
    fs.writeFileSync(path.join(booksDir(), name), `# ${g1.name}\n\n${loud(gate1Words)}\n\n${loud(gate1Words)}`);
    return path.basename(name, path.extname(name));
}

describe('resetEvidenceIndex — a fresh book is citable without a restart', () => {
    test('the cached index goes stale after ingest until it is reset', () => {
        // Gate-1-flavoured finding: its own words are the search query.
        const finding = { kind: 'resonance', axis: g1.name, value: g1.theme };
        // Start clean and prime the cache over the empty corpus.
        ingest();
        resetEvidenceIndex();
        expect(evidenceFor(finding)).toEqual([]);
        // Ingest a book directly — corpus.json now has it, but the cache is stale.
        writeGate1Book();
        ingest();
        expect(evidenceFor(finding)).toEqual([]); // proves the cache did not see it
        // Invalidate, and the same lookup now cites the new book.
        resetEvidenceIndex();
        const ev = evidenceFor(finding);
        expect(ev.length).toBeGreaterThan(0);
        expect(ev[0].source).toBeTruthy();
    });
});

describe('POST /api/lore/upload — a dropped book lands in the books folder', () => {
    test('a named .md is accepted and written to _sources/books/', async () => {
        const form = new FormData();
        form.append('file', new File(['# Uploaded\n\nSome readable lore prose here.'], 'Uploaded Tome.md', { type: 'text/markdown' }));
        const res = await handler.fetch(new Request('http://t/api/lore/upload', { method: 'POST', body: form }));
        const data = await res.json();
        expect(data.ok).toBe(true);
        expect(data.name).toBe('Uploaded Tome.md');
        expect(fs.existsSync(path.join(booksDir(), 'Uploaded Tome.md'))).toBe(true);
    });

    test('a file with no usable extension is rejected', async () => {
        const form = new FormData();
        form.append('file', new File(['x'], 'notes.exe', { type: 'application/octet-stream' }));
        const res = await handler.fetch(new Request('http://t/api/lore/upload', { method: 'POST', body: form }));
        const data = await res.json();
        expect(data.ok).toBe(false);
    });
});

describe('POST /api/lore/ingest — local ingest reports what changed', () => {
    test('ingesting a gate-1 book returns it in the changed diff', async () => {
        const title = writeGate1Book('Endpoint Gate One.md');
        const res = await handler.fetch(new Request('http://t/api/lore/ingest', { method: 'POST' }));
        const data = await res.json();
        expect(data.ok).toBe(true);
        expect(data.totals.books).toBeGreaterThan(0);
        expect(loadCorpus().some(c => c.source === title)).toBe(true);
        // The just-ingested book should top gate 1 (its whole text is gate 1).
        expect((data.changed || []).some(d => d.source === title && d.gates.some(x => x.number === 1))).toBe(true);
    });

    test('a .pdf with no converter is surfaced as skipped, not silently dropped', async () => {
        fs.mkdirSync(booksDir(), { recursive: true });
        // A .pdf whose bytes are not real PDF — pdftotext (if present) yields no
        // text; either way it produces no chunks and must be reported.
        fs.writeFileSync(path.join(booksDir(), 'Unreadable.pdf'), 'not a real pdf');
        const skipped = uningestedBooks(ingest());
        expect(skipped.some(s => s.title === 'Unreadable' && s.ext === '.pdf')).toBe(true);
    });
});
