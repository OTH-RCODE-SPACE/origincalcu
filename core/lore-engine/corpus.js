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

/** Build the corpus from every cached web source and every provided book. */
export function ingest() {
    const chunks = [];
    if (fs.existsSync(webDir())) {
        for (const f of fs.readdirSync(webDir()).filter(f => f.endsWith('.json'))) {
            const src = JSON.parse(fs.readFileSync(path.join(webDir(), f), 'utf-8'));
            chunks.push(...chunkText(src.text, { source: src.title, url: src.url, license: src.license, kind: 'web' }));
        }
    }
    if (fs.existsSync(booksDir())) {
        for (const f of fs.readdirSync(booksDir())) {
            if (f.startsWith('.') || f === 'README.md') continue;
            const bookPath = path.join(booksDir(), f);
            // Prefer converted Markdown when a converter has produced it.
            const converted = convertedMarkdownFor(bookPath);
            const via = converted ? converterFor(bookPath) : 'native';
            const text = converted ? fs.readFileSync(converted, 'utf-8') : extractBook(bookPath);
            if (!text) continue;
            const title = path.basename(f, path.extname(f));
            chunks.push(...chunkText(text, { source: title, license: 'provided by keeper', kind: 'book', via }));
            console.log(`  📚 ${title}: ingested (${via})`);
        }
    }
    fs.mkdirSync(sourcesDir(), { recursive: true });
    fs.writeFileSync(corpusFile(), JSON.stringify(chunks));
    return chunks;
}

export function loadCorpus() {
    return fs.existsSync(corpusFile()) ? JSON.parse(fs.readFileSync(corpusFile(), 'utf-8')) : [];
}
