/**
 * Lore Engine — document conversion (tiered, all optional).
 *
 * Tier 1 — MinerU (https://github.com/opendatalab/MinerU): PDFs, EPUBs and
 *   scanned documents to clean Markdown with real layout, reading order,
 *   tables, and OCR. Heavy (~5 GB Python/ML stack); auto-detected when the
 *   `mineru` CLI is on PATH. Install: uv pip install -U "mineru[all]"
 *   (Python 3.10–3.12 venv).
 * Tier 2 — PyMuPDF4LLM: lightweight (~170 MB venv at .venv-lore) Markdown
 *   conversion for PDF/EPUB with reading order preserved. Much better than
 *   pdftotext, much smaller than MinerU.
 * Tier 3 — none available: ingestion falls back to the built-in extractors.
 *
 * Converted Markdown caches to _sources/converted/<book>.md and a manifest
 * records which converter produced it, so chunk provenance stays honest.
 * The corpus prefers converted Markdown because its paragraph breaks map
 * cleanly to the ¶ citation locators.
 */

import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { booksDir, sourcesDir } from './corpus.js';

export const convertedDir = () => path.join(sourcesDir(), 'converted');
const manifestFile = () => path.join(convertedDir(), 'manifest.json');

// Formats MinerU handles better than our native extractors.
const MINERU_FORMATS = new Set(['.pdf', '.epub', '.doc', '.docx', '.ppt', '.pptx', '.png', '.jpg', '.jpeg']);
// PyMuPDF can open these document types.
const PYMUPDF_FORMATS = new Set(['.pdf', '.epub']);

const hasBin = (bin) => spawnSync('which', [bin]).status === 0;
export const hasMinerU = () => hasBin('mineru');

// The lightweight converter venv (scripts/pdf2md.py runs inside it).
const PY_BIN = process.env.ORIGIN_PDF_PYTHON
    || path.join(import.meta.dir, '..', '..', '.venv-lore', 'bin', 'python');
const PDF2MD = path.join(import.meta.dir, '..', '..', 'scripts', 'pdf2md.py');
export const hasPyMuPDF = () => fs.existsSync(PY_BIN);

/** Which converter tier is active: 'mineru' | 'pymupdf4llm' | null. */
export const converterName = () => (hasMinerU() ? 'mineru' : hasPyMuPDF() ? 'pymupdf4llm' : null);

function loadManifest() {
    try { return JSON.parse(fs.readFileSync(manifestFile(), 'utf-8')); } catch { return {}; }
}

function recordManifest(file, converter) {
    fs.mkdirSync(convertedDir(), { recursive: true });
    const m = loadManifest();
    m[path.basename(file, path.extname(file))] = converter;
    fs.writeFileSync(manifestFile(), JSON.stringify(m, null, 1));
}

/** Which converter produced a book's cached Markdown ('converted' if unknown). */
export function converterFor(file) {
    return loadManifest()[path.basename(file, path.extname(file))] || 'converted';
}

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

function convertWithMinerU(file, dest, backend) {
    const outDir = path.join(convertedDir(), `_work_${base(file)}`);
    fs.rmSync(outDir, { recursive: true, force: true });
    const run = spawnSync('mineru', ['-p', file, '-o', outDir, '-b', backend], {
        stdio: 'inherit',
        timeout: 1000 * 60 * 20,
    });
    const produced = run.status === 0 ? findMarkdown(outDir) : null;
    if (produced) fs.copyFileSync(produced, dest);
    fs.rmSync(outDir, { recursive: true, force: true });
    return Boolean(produced);
}

function convertWithPyMuPDF(file, dest) {
    const run = spawnSync(PY_BIN, [PDF2MD, file, dest], {
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 1000 * 60 * 10,
    });
    return run.status === 0 && fs.existsSync(dest) && fs.statSync(dest).size > 0;
}

/**
 * Convert one source document to Markdown with the best available tier.
 * Returns { status, md, converter }.
 * status: converted | cached | skipped | unavailable | failed.
 */
export function convertFile(file, { force = false, backend = 'pipeline' } = {}) {
    const ext = path.extname(file).toLowerCase();
    if (!MINERU_FORMATS.has(ext)) return { status: 'skipped', md: null, converter: null };

    const cached = convertedMarkdownFor(file);
    if (cached && !force) return { status: 'cached', md: cached, converter: converterFor(file) };

    fs.mkdirSync(convertedDir(), { recursive: true });
    const dest = path.join(convertedDir(), `${base(file)}.md`);

    if (hasMinerU()) {
        if (convertWithMinerU(file, dest, backend)) {
            recordManifest(file, 'mineru');
            return { status: 'converted', md: dest, converter: 'mineru' };
        }
        return { status: 'failed', md: null, converter: 'mineru' };
    }

    if (hasPyMuPDF() && PYMUPDF_FORMATS.has(ext)) {
        if (convertWithPyMuPDF(file, dest)) {
            recordManifest(file, 'pymupdf4llm');
            return { status: 'converted', md: dest, converter: 'pymupdf4llm' };
        }
        return { status: 'failed', md: null, converter: 'pymupdf4llm' };
    }

    return { status: 'unavailable', md: null, converter: null };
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
