/**
 * Lore Engine — corpus layer.
 * Ingests gathered web sources and user-provided books into one corpus of
 * provenance-tagged chunks. Every chunk knows its source title, locator,
 * url and license, so anything woven into the vault can be cited.
 *
 * Books live in ORIGIN-LORE/_sources/books/ (.txt .md .epub natively;
 * .pdf only if pdftotext is installed). Web harvests cache to
 * ORIGIN-LORE/_sources/web/. The whole _sources/ tree is gitignored —
 * your books never enter version control.
 */

import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { writeRoot } from '../vault.js';
import { convertedMarkdownFor, converterFor } from './convert.js';

export const sourcesDir = () => path.join(writeRoot(), '_sources');
export const booksDir = () => path.join(sourcesDir(), 'books');
export const webDir = () => path.join(sourcesDir(), 'web');
const corpusFile = () => path.join(sourcesDir(), 'corpus.json');

const hasBin = (bin) => spawnSync('which', [bin]).status === 0;

function stripHtml(s) {
    return s.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
}

function extractBook(file) {
    const ext = path.extname(file).toLowerCase();
    if (ext === '.txt' || ext === '.md') return fs.readFileSync(file, 'utf-8');
    if (ext === '.epub') {
        if (!hasBin('unzip')) return null;
        const out = spawnSync('unzip', ['-p', file, '*.xhtml', '*.html', '*.htm'], { maxBuffer: 64 * 1024 * 1024 });
        return out.status === 0 ? stripHtml(out.stdout.toString('utf-8')) : null;
    }
    if (ext === '.pdf') {
        if (!hasBin('pdftotext')) {
            console.warn(`  ⚠ ${path.basename(file)}: pdftotext not installed (brew install poppler) — skipped`);
            return null;
        }
        const out = spawnSync('pdftotext', [file, '-'], { maxBuffer: 64 * 1024 * 1024 });
        return out.status === 0 ? out.stdout.toString('utf-8') : null;
    }
    return null;
}

/** Split text into ~1000-char chunks on paragraph boundaries. */
export function chunkText(text, meta) {
    const paras = String(text).split(/\n\s*\n/).map(p => p.replace(/\s+/g, ' ').trim()).filter(p => p.length > 40);
    const chunks = [];
    let buf = [], size = 0, startPara = 0;
    const flush = (endPara) => {
        if (!buf.length) return;
        chunks.push({ ...meta, locator: `¶${startPara + 1}–${endPara + 1}`, text: buf.join(' ') });
        buf = []; size = 0;
    };
    paras.forEach((p, i) => {
        if (size === 0) startPara = i;
        buf.push(p); size += p.length;
        if (size >= 1000) flush(i);
    });
    flush(paras.length - 1);
    return chunks;
}

/** Ingest every book file in one folder into chunks, skipping seen titles. */
function ingestBooksFrom(dir, chunks, seen) {
    if (!fs.existsSync(dir)) return;
    for (const f of fs.readdirSync(dir)) {
        if (f.startsWith('.') || f === 'README.md') continue;
        const bookPath = path.join(dir, f);
        let stat; try { stat = fs.statSync(bookPath); } catch { continue; }
        if (!stat.isFile()) continue;
        const title = path.basename(f, path.extname(f));
        if (seen.has(title.toLowerCase())) continue;
        // Prefer converted Markdown when a converter has produced it.
        const converted = convertedMarkdownFor(bookPath);
        const via = converted ? converterFor(bookPath) : 'native';
        const text = converted ? fs.readFileSync(converted, 'utf-8') : extractBook(bookPath);
        if (!text) continue;
        seen.add(title.toLowerCase());
        chunks.push(...chunkText(text, { source: title, license: 'provided by keeper', kind: 'book', via }));
        console.log(`  📚 ${title}: ingested (${via})`);
    }
}

/** Build the corpus from every cached web source and every provided book. */
export function ingest() {
    const chunks = [];
    if (fs.existsSync(webDir())) {
        for (const f of fs.readdirSync(webDir()).filter(f => f.endsWith('.json'))) {
            const src = JSON.parse(fs.readFileSync(path.join(webDir(), f), 'utf-8'));
            chunks.push(...chunkText(src.text, { source: src.title, url: src.url, license: src.license, kind: 'web' }));
        }
    }
    // The default books folder, plus any extra folders the keeper has added.
    const seen = new Set();
    for (const dir of [booksDir(), ...loadExtraFolders()]) ingestBooksFrom(dir, chunks, seen);
    fs.mkdirSync(sourcesDir(), { recursive: true });
    fs.writeFileSync(corpusFile(), JSON.stringify(chunks));
    return chunks;
}

// ── Extra source folders ────────────────────────────────────────────────────
// Beyond _sources/books/, the keeper can point the engine at their own
// folders of books/documents. Persisted as absolute paths in folders.json.
const foldersFile = () => path.join(sourcesDir(), 'folders.json');

function readFoldersRaw() {
    try {
        const j = JSON.parse(fs.readFileSync(foldersFile(), 'utf-8'));
        return Array.isArray(j.folders) ? j.folders : [];
    } catch (e) {
        return [];
    }
}

function saveFoldersRaw(list) {
    fs.mkdirSync(sourcesDir(), { recursive: true });
    fs.writeFileSync(foldersFile(), JSON.stringify({ folders: list }, null, 1));
}

/** Extra folders that currently exist as directories (used by ingest). */
export function loadExtraFolders() {
    return readFoldersRaw().filter(p => { try { return fs.statSync(p).isDirectory(); } catch { return false; } });
}

/** Extra folders with metadata for the UI (path, exists, ingestable file count). */
export function listExtraFolders() {
    return readFoldersRaw().map(p => {
        let exists = false, files = 0;
        try {
            if (fs.statSync(p).isDirectory()) {
                exists = true;
                files = fs.readdirSync(p).filter(f => !f.startsWith('.') && f !== 'README.md').length;
            }
        } catch (e) {}
        return { path: p, exists, files };
    });
}

export function addExtraFolder(dir) {
    const p = path.resolve(String(dir || '').trim());
    if (!p || p === '/') throw new Error('A folder path is required.');
    let stat; try { stat = fs.statSync(p); } catch { throw new Error('No such folder: ' + p); }
    if (!stat.isDirectory()) throw new Error('Not a folder: ' + p);
    if (path.resolve(booksDir()) === p) throw new Error('That is already the default books folder.');
    const raw = readFoldersRaw();
    if (!raw.includes(p)) raw.push(p);
    saveFoldersRaw(raw);
    return listExtraFolders();
}

export function removeExtraFolder(dir) {
    const p = path.resolve(String(dir || '').trim());
    saveFoldersRaw(readFoldersRaw().filter(x => x !== p));
    return listExtraFolders();
}

export function loadCorpus() {
    return fs.existsSync(corpusFile()) ? JSON.parse(fs.readFileSync(corpusFile(), 'utf-8')) : [];
}

/**
 * Book files on disk that produced no corpus chunks — the honest signal that a
 * drop was silently skipped at ingest (a .pdf with no pdftotext/converter, or a
 * file with no readable text). A book's `source` in the corpus is its filename
 * without extension, so absence of that title means nothing was ingested from
 * it. Reads across the default books folder and every extra folder.
 */
export function uningestedBooks(corpus = loadCorpus()) {
    const have = new Set(corpus.map(c => c.source).filter(Boolean));
    const out = [], seen = new Set();
    for (const dir of [booksDir(), ...loadExtraFolders()]) {
        if (!fs.existsSync(dir)) continue;
        for (const f of fs.readdirSync(dir)) {
            if (f.startsWith('.') || f === 'README.md') continue;
            let stat; try { stat = fs.statSync(path.join(dir, f)); } catch { continue; }
            if (!stat.isFile()) continue;
            const title = path.basename(f, path.extname(f));
            if (seen.has(title.toLowerCase())) continue;
            seen.add(title.toLowerCase());
            if (!have.has(title)) out.push({ title, ext: path.extname(f).toLowerCase() });
        }
    }
    return out;
}

/**
 * Aggregate the corpus into one row per source plus overall totals — the
 * provenance/audit view. Pure read over corpus.json; no side effects.
 */
export function corpusStats() {
    const corpus = loadCorpus();
    const bySource = new Map();
    for (const c of corpus) {
        const key = c.source || 'unknown';
        if (!bySource.has(key)) {
            bySource.set(key, { source: key, kind: c.kind || 'web', via: c.via || 'native', license: c.license || '', url: c.url || null, chunks: 0, chars: 0 });
        }
        const row = bySource.get(key);
        row.chunks++;
        row.chars += (c.text || '').length;
    }
    const sources = [...bySource.values()].sort((a, b) => b.chunks - a.chunks);
    return {
        totals: {
            chunks: corpus.length,
            sources: sources.length,
            web: sources.filter(s => s.kind === 'web').length,
            books: sources.filter(s => s.kind === 'book').length,
            converted: corpus.filter(c => c.via && c.via !== 'native').length,
        },
        sources,
    };
}
