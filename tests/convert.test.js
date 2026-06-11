import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';

let tmpVault;
beforeAll(() => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-convert-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
});
afterAll(() => {
    delete process.env.ORIGIN_LORE_DIR;
    fs.rmSync(tmpVault, { recursive: true, force: true });
});

const { hasMinerU, hasPyMuPDF, converterName, convertedMarkdownFor, convertedDir, convertFile } = await import('../core/lore-engine/convert.js');
const { ingest, booksDir } = await import('../core/lore-engine/corpus.js');

describe('Converter tiers', () => {
    test('detection returns booleans and a coherent tier name', () => {
        expect(typeof hasMinerU()).toBe('boolean');
        expect(typeof hasPyMuPDF()).toBe('boolean');
        const tier = converterName();
        if (hasMinerU()) expect(tier).toBe('mineru');
        else if (hasPyMuPDF()) expect(tier).toBe('pymupdf4llm');
        else expect(tier).toBeNull();
    });

    test('non-document formats are skipped (no converter needed)', () => {
        const r = convertFile('/tmp/notes.txt');
        expect(r.status).toBe('skipped');
    });

    test('PDF with no converter and no cache reports unavailable, not a crash', () => {
        if (converterName()) return; // environment-dependent; only assert the fallback path
        const r = convertFile(path.join(booksDir(), 'ghost.pdf'));
        expect(r.status).toBe('unavailable');
    });
});

describe('Converted Markdown is preferred over native extraction', () => {
    test('ingest reads _sources/converted/<book>.md when present', () => {
        // Simulate a raw PDF and the clean Markdown MinerU would have produced.
        fs.mkdirSync(booksDir(), { recursive: true });
        fs.mkdirSync(convertedDir(), { recursive: true });
        const pdf = path.join(booksDir(), 'Sacred Text.pdf');
        fs.writeFileSync(pdf, '%PDF-1.4 binary garbage that pdftotext could not read well');
        fs.writeFileSync(path.join(convertedDir(), 'Sacred Text.md'),
            `# Sacred Text\n\nThe jaguar walks the night road, guardian of the threshold. ${'It watches. '.repeat(20)}\n\nThe serpent sheds its skin beneath the ceiba tree. ${'It renews. '.repeat(20)}`);

        expect(convertedMarkdownFor(pdf)).toBeTruthy();
        const chunks = ingest();
        const fromBook = chunks.filter(c => c.source === 'Sacred Text');
        expect(fromBook.length).toBeGreaterThan(0);
        // Provenance records that converted Markdown was the source (no
        // manifest entry for a hand-placed file -> generic 'converted'),
        // and the clean paragraph breaks produced real ¶ locators.
        expect(fromBook.every(c => c.via === 'converted')).toBe(true);
        expect(fromBook[0].text).toContain('jaguar');
        expect(fromBook.some(c => /^¶\d+/.test(c.locator))).toBe(true);
    });

    test('a book with no converted Markdown falls back to native extraction', () => {
        const txt = path.join(booksDir(), 'Plain.txt');
        fs.writeFileSync(txt, `First paragraph about the dawn sign. ${'Light. '.repeat(20)}\n\nSecond paragraph about the road. ${'Journey. '.repeat(20)}`);
        const chunks = ingest();
        const fromTxt = chunks.filter(c => c.source === 'Plain');
        expect(fromTxt.length).toBeGreaterThan(0);
        expect(fromTxt.every(c => c.via === 'native')).toBe(true);
    });
});

describe('PyMuPDF tier end to end', () => {
    test('a real PDF converts to Markdown and ingests with pymupdf4llm provenance', () => {
        if (hasMinerU() || !hasPyMuPDF()) return; // exercise exactly the tier-2 path
        const { spawnSync } = require('child_process');
        const pyBin = process.env.ORIGIN_PDF_PYTHON
            || path.join(import.meta.dir, '..', '.venv-lore', 'bin', 'python');
        const pdf = path.join(booksDir(), 'Tiny Codex.pdf');
        const make = spawnSync(pyBin, ['-c', `
import pymupdf
doc = pymupdf.open()
page = doc.new_page()
page.insert_text((72, 100), "The serpent of the dawn sheds its skin in the east.")
page.insert_text((72, 130), "The road unfolds beneath the traveler's feet.")
doc.save(${JSON.stringify(pdf)})
`]);
        expect(make.status).toBe(0);

        const r = convertFile(pdf);
        expect(r.status).toBe('converted');
        expect(r.converter).toBe('pymupdf4llm');
        expect(fs.readFileSync(r.md, 'utf-8')).toContain('serpent');

        const chunks = ingest();
        const fromPdf = chunks.filter(c => c.source === 'Tiny Codex');
        expect(fromPdf.length).toBeGreaterThan(0);
        expect(fromPdf.every(c => c.via === 'pymupdf4llm')).toBe(true);
    }, 60000);
});
