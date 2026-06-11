/**
 * Lore Engine — document conversion via MinerU (optional).
 *
 * MinerU (https://github.com/opendatalab/MinerU) turns PDFs, EPUBs, and
 * scanned documents into clean Markdown with real layout, reading order,
 * tables, and OCR — far better corpus material than pdftotext's flattened
 * output. It is an optional accelerator: when the `mineru` CLI is present,
 * source documents are converted to Markdown and cached in
 * _sources/converted/; when it is absent, ingestion falls back to the
 * built-in extractors. Converted Markdown is what the corpus prefers,
 * because its paragraph breaks map cleanly to the ¶ citation locators.
 *
 * Install (in a Python 3.10–3.12 venv):  uv pip install -U "mineru[all]"
 * Run by hand:                            mineru -p <input> -o <output>
 */

import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { booksDir, sourcesDir } from './corpus.js';

export const convertedDir = () => path.join(sourcesDir(), 'converted');

// Formats MinerU handles better than our native extractors.
const MINERU_FORMATS = new Set(['.pdf', '.epub', '.doc', '.docx', '.ppt', '.pptx', '.png', '.jpg', '.jpeg']);

const hasBin = (bin) => spawnSync('which', [bin]).status === 0;
export const hasMinerU = () => hasBin('mineru');

const base = (file) => path.basename(file, path.extname(file));

/** The cached Markdown path for a source file, if conversion has run. */
export function convertedMarkdownFor(file) {
    const md = path.join(convertedDir(), `${base(file)}.md`);
    return fs.existsSync(md) ? md : null;
}

/** Recursively find the Markdown MinerU produced under an output dir. */
function findMarkdown(dir) {
    const found = [];
    const walk = (d) => {
        for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
            const full = path.join(d, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.name.endsWith('.md')) found.push(full);
        }
    };
    if (fs.existsSync(dir)) walk(dir);
    // Prefer the largest .md (the body, not a sidecar).
    return found.sort((a, b) => fs.statSync(b).size - fs.statSync(a).size)[0] || null;
}

/**
 * Convert one source document to Markdown with MinerU, caching the result.
 * Returns { status, md }. status: converted | cached | skipped | unavailable | failed.
 */
export function convertFile(file, { force = false, backend = 'pipeline' } = {}) {
    const ext = path.extname(file).toLowerCase();
    if (!MINERU_FORMATS.has(ext)) return { status: 'skipped', md: null };

    const cached = convertedMarkdownFor(file);
    if (cached && !force) return { status: 'cached', md: cached };
    if (!hasMinerU()) return { status: 'unavailable', md: null };

    fs.mkdirSync(convertedDir(), { recursive: true });
    const outDir = path.join(convertedDir(), `_work_${base(file)}`);
    fs.rmSync(outDir, { recursive: true, force: true });

    const run = spawnSync('mineru', ['-p', file, '-o', outDir, '-b', backend], {
        stdio: 'inherit',
        timeout: 1000 * 60 * 20,
    });
    if (run.status !== 0) {
        fs.rmSync(outDir, { recursive: true, force: true });
        return { status: 'failed', md: null };
    }

    const produced = findMarkdown(outDir);
    if (!produced) {
        fs.rmSync(outDir, { recursive: true, force: true });
        return { status: 'failed', md: null };
    }
    const dest = path.join(convertedDir(), `${base(file)}.md`);
    fs.copyFileSync(produced, dest);
    fs.rmSync(outDir, { recursive: true, force: true });
    return { status: 'converted', md: dest };
}

/** Convert every eligible book. Returns a per-file report. */
export function convertBooks({ force = false } = {}) {
    const dir = booksDir();
    if (!fs.existsSync(dir)) return [];
    const report = [];
    for (const f of fs.readdirSync(dir)) {
        if (f.startsWith('.') || f === 'README.md') continue;
        const ext = path.extname(f).toLowerCase();
        if (!MINERU_FORMATS.has(ext)) continue;
        report.push([f, convertFile(path.join(dir, f), { force }).status]);
    }
    return report;
}
