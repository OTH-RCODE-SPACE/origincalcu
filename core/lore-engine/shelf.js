/**
 * The personal bookshelf — books you own/love merged with the ones already
 * ingested into the corpus. "Ingested" is a *state*, not a category:
 *
 *   woven   — a book in _sources/books/ that has chunks in the corpus (live source)
 *   ready   — a file dropped in _sources/books/ but not yet ingested (weave to add)
 *   shelved — a personal entry (title/author/status/note) with no file yet
 *
 * The shelf store (_sources/shelf.json) holds only the aspirational/metadata
 * half — reading status and notes — and is layered onto the corpus-derived
 * books by title, so the shelf becomes the on-ramp: own → drop the file →
 * weave it in → it feeds your readings.
 */

import fs from 'fs';
import path from 'path';
import { sourcesDir, booksDir, corpusStats, loadExtraFolders } from './corpus.js';

const shelfFile = () => path.join(sourcesDir(), 'shelf.json');
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');

const STATUSES = ['want', 'reading', 'read'];

/** Split "Main — Subtitle (Author)" into its parts. */
function parseTitle(raw) {
    const am = String(raw).match(/\(([^)]+)\)\s*$/);
    const author = am ? am[1] : '';
    const rest = (am ? raw.slice(0, am.index) : raw).trim();
    const [title, ...sub] = rest.split(' — ');
    return { title: (title || raw).trim(), subtitle: sub.join(' — ').trim(), author };
}

export function loadShelf() {
    try {
        const j = JSON.parse(fs.readFileSync(shelfFile(), 'utf-8'));
        return Array.isArray(j) ? j : [];
    } catch (e) {
        return [];
    }
}

/** Add, update, or remove a personal shelf entry, keyed by title. */
export function upsertShelf({ title, author = '', status = 'want', note = '', remove = false }) {
    const t = String(title || '').trim();
    if (!t) throw new Error('A book title is required.');
    let shelf = loadShelf().filter(e => norm(e.title) !== norm(t));
    if (!remove) {
        shelf.push({
            title: t,
            author: String(author || '').trim(),
            status: STATUSES.includes(status) ? status : 'want',
            note: String(note || '').trim(),
        });
    }
    fs.mkdirSync(sourcesDir(), { recursive: true });
    fs.writeFileSync(shelfFile(), JSON.stringify(shelf, null, 1));
    return shelf;
}

/**
 * The unified shelf: every ingested book, every file awaiting ingest, and
 * every personal entry — each tagged with its state, with reading status and
 * notes merged on by title.
 */
export function unifiedShelf() {
    const rows = [];
    const keys = [];

    // 1. Woven in — books with chunks in the corpus.
    for (const s of corpusStats().sources.filter(s => s.kind === 'book')) {
        rows.push({ ...parseTitle(s.source), source: s.source, state: 'woven', chunks: s.chunks, chars: s.chars, via: s.via, status: null, note: '', file: null });
        keys.push(norm(s.source));
    }

    // 2. Ready — files in the books folder (or any extra folder) not yet ingested.
    for (const dir of [booksDir(), ...loadExtraFolders()]) {
        if (!fs.existsSync(dir)) continue;
        for (const f of fs.readdirSync(dir).filter(f => !f.startsWith('.') && f !== 'README.md')) {
            const base = f.replace(/\.[^.]+$/, '');
            if (keys.includes(norm(base))) continue;
            rows.push({ ...parseTitle(base), source: base, state: 'ready', chunks: 0, chars: 0, via: null, status: null, note: '', file: f });
            keys.push(norm(base));
        }
    }

    // 3. Shelved — personal entries; merge status/note onto a match, else add.
    for (const e of loadShelf()) {
        const ne = norm(e.title);
        // Only match on non-empty normalized titles, or includes('') matches the first row.
        const row = ne && rows.find(r => norm(r.source).includes(ne) || (norm(r.title) && ne.includes(norm(r.title))));
        if (row) {
            if (e.status) row.status = e.status;
            if (e.note) row.note = e.note;
            if (e.author && !row.author) row.author = e.author;
        } else {
            rows.push({ title: e.title, subtitle: '', author: e.author || '', source: e.title, state: 'shelved', chunks: 0, chars: 0, via: null, status: e.status || 'want', note: e.note || '', file: null });
        }
    }

    const order = { ready: 0, woven: 1, shelved: 2 };
    rows.sort((a, b) => (order[a.state] - order[b.state]) || (b.chunks - a.chunks) || a.title.localeCompare(b.title));
    return rows;
}
