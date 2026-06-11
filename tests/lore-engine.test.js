import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';

let tmpVault;
beforeAll(() => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-lore-engine-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
});
afterAll(() => {
    delete process.env.ORIGIN_LORE_DIR;
    fs.rmSync(tmpVault, { recursive: true, force: true });
});

const { chunkText, ingest, loadCorpus, webDir } = await import('../core/lore-engine/corpus.js');
const { buildIndex, search } = await import('../core/lore-engine/search.js');
const { cleanWikitext } = await import('../core/lore-engine/harvesters.js');
const { YUCATEC, enrichZodiac } = await import('../core/lore-engine/enrich.js');

describe('Corpus', () => {
    test('chunks carry provenance and merge paragraphs to ~1000 chars', () => {
        const text = Array.from({ length: 12 }, (_, i) => `Paragraph ${i} ${'lore '.repeat(40)}`).join('\n\n');
        const chunks = chunkText(text, { source: 'Test Book', license: 'test' });
        expect(chunks.length).toBeGreaterThan(1);
        for (const c of chunks) {
            expect(c.source).toBe('Test Book');
            expect(c.locator).toMatch(/^¶\d+–\d+$/);
            expect(c.text.length).toBeGreaterThan(100);
        }
    });

    test('ingest reads cached web sources into the corpus', () => {
        fs.mkdirSync(webDir(), { recursive: true });
        fs.writeFileSync(path.join(webDir(), 'wiki-test.json'), JSON.stringify({
            title: 'Wikipedia: Jaguar Test', url: 'https://example.org', license: 'CC BY-SA 4.0',
            text: `The jaguar is the shaman of the night, guardian of the hearth and the dark. ${'It sees. '.repeat(20)}\n\nUnrelated paragraph about accounting spreadsheets and tax law. ${'Numbers. '.repeat(20)}`,
        }));
        const chunks = ingest();
        expect(chunks.length).toBeGreaterThan(0);
        expect(loadCorpus().length).toBe(chunks.length);
    });
});

describe('Search', () => {
    test('BM25 ranks the on-topic chunk first', () => {
        const index = buildIndex(loadCorpus());
        const hits = search(index, 'jaguar shaman night', 2);
        expect(hits.length).toBeGreaterThan(0);
        expect(hits[0].chunk.text).toContain('jaguar');
    });

    test('no hits for vocabulary absent from the corpus', () => {
        const index = buildIndex(loadCorpus());
        expect(search(index, 'zzkw qqrv', 3)).toEqual([]);
    });
});

describe('Wikitext cleaning', () => {
    test('strips links, templates, refs; keeps prose', () => {
        const dirty = "{{Infobox|x=1}} The '''jaguar''' ([[Panthera onca|onca]]) hunts<ref>cite</ref> in [[Mesoamerica]].";
        const clean = cleanWikitext(dirty);
        expect(clean).toContain('jaguar');
        expect(clean).toContain('onca');
        expect(clean).toContain('Mesoamerica');
        expect(clean).not.toContain('[[');
        expect(clean).not.toContain('{{');
        expect(clean).not.toContain('<ref');
    });
});

describe('Enrichment', () => {
    test('Yucatec alias map covers all 20 nawals', () => {
        expect(Object.keys(YUCATEC).length).toBe(20);
        expect(YUCATEC["Tz'ikin"]).toBe('Men');
    });

    test('zodiac commentary is written with citations, then kept on re-run', () => {
        const first = enrichZodiac({ force: false });
        expect(first.written + first.empty).toBe(12);
        const dir = path.join(tmpVault, 'commentary');
        if (first.written > 0) {
            const files = fs.readdirSync(dir);
            const text = fs.readFileSync(path.join(dir, files[0]), 'utf-8');
            expect(text).toContain('type: commentary');
            expect(text).toContain('CC BY-SA 4.0');
            expect(text).toMatch(/> — \*/);
        }
        const second = enrichZodiac({ force: false });
        expect(second.written).toBe(0);
        expect(second.exists).toBe(first.written);
    });
});
