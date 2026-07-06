import { describe, test, expect, beforeAll, afterAll, afterEach } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate } from '../core/reading.js';
import { bookChapters, skeletonNarrative } from '../core/language/book.js';
import { authorBook, validateAuthoredChapter } from '../core/language/oracle.js';
import { extractAuthoredNarrative } from '../core/weave.js';

const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
const reading = readingFromCoordinate(manila, { interpret: true });
const openai = { kind: 'openai', baseUrl: 'http://oracle.test', model: 'deep', apiKey: null };

describe('The chapters — the deterministic skeleton', () => {
    test('one chapter per Mythographer block, each carrying its prose', () => {
        const chapters = bookChapters(reading);
        expect(chapters.length).toBe(reading.interpretation.length);
        expect(chapters.length).toBeGreaterThanOrEqual(3);
        for (const c of chapters) {
            expect(typeof c.theme).toBe('string');
            expect(c.text.length).toBeGreaterThan(40);
        }
        // A mirrored block carries its myth's words into the chapter text.
        const mirrored = reading.interpretation.find(b => b.mirror);
        if (mirrored) {
            const c = chapters.find(x => x.theme === mirrored.theme);
            expect(c.text).toContain('In the old stories');
        }
    });

    test('the skeleton narrative is complete markdown with no oracle', () => {
        const md = skeletonNarrative(reading);
        expect(md).toContain('## The Confirmed Self');
        expect(md.length).toBeGreaterThan(200);
    });
});

describe('The book validator — re-voice, never re-invent', () => {
    const source = 'You are a Projector of the deep Water, carrying Gate 63 toward Omniscience.';
    test('accepts prose built from the source words and numbers', () => {
        expect(validateAuthoredChapter('You carry the deep Water; a Projector toward Omniscience.', source).ok).toBe(true);
    });
    test('rejects an invented number (a smuggled gate)', () => {
        expect(validateAuthoredChapter('You carry Gate 41 of the deep Water.', source).ok).toBe(false);
        expect(validateAuthoredChapter('You carry Gate 41 of the deep Water.', source).reason).toMatch(/invented number/);
    });
    test('rejects an invented archetype word', () => {
        const c = validateAuthoredChapter('You are a Projector of the deep Phoenix.', source);
        expect(c.ok).toBe(false);
        expect(c.reason).toMatch(/invented word: phoenix/);
    });
});

describe('The oracle authors — validated, per-chapter fallback', () => {
    const realFetch = globalThis.fetch;
    afterEach(() => { globalThis.fetch = realFetch; });
    const chapters = bookChapters(reading);
    const arrayReply = (arr) => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(arr) } }] }) });

    test('a clean re-voicing is kept; the book is marked authored', async () => {
        // Echo each chapter's own text back — trivially passes the validator.
        globalThis.fetch = async () => arrayReply(chapters.map(c => ({ theme: c.theme, prose: c.text })));
        const authored = await authorBook(chapters, { provider: openai });
        expect(authored.length).toBe(chapters.length);
        expect(authored.every(c => c.authored)).toBe(true);
    });

    test('a chapter that invents a word falls back to its skeleton alone', async () => {
        globalThis.fetch = async () => arrayReply(chapters.map((c, i) =>
            ({ theme: c.theme, prose: i === 0 ? 'A wild Phoenix rises from nowhere.' : c.text })));
        const authored = await authorBook(chapters, { provider: openai });
        expect(authored[0].authored).toBe(false);
        expect(authored[0].prose).toBe(chapters[0].text);   // skeleton stood
        expect(authored.slice(1).every(c => c.authored)).toBe(true);
    });

    test('no provider → null (the caller keeps the skeleton)', async () => {
        expect(await authorBook(chapters, { provider: null })).toBe(null);
    });

    test('a network error is quiet — every chapter falls back', async () => {
        globalThis.fetch = async () => { throw new Error('down'); };
        const authored = await authorBook(chapters, { provider: openai });
        expect(authored.every(c => !c.authored)).toBe(true);
    });
});

describe('The book as cloth — authored once, kept on reweave', () => {
    let tmpVault, weaveProfile;
    const realFetch = globalThis.fetch;
    beforeAll(async () => {
        tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'book-'));
        process.env.ORIGIN_LORE_DIR = tmpVault;
        process.env.ORACLE_BASE_URL = 'http://oracle.test';
        process.env.ORACLE_MODEL = 'deep';
        ({ weaveProfile } = await import('../core/profile.js'));
    });
    afterAll(() => {
        globalThis.fetch = realFetch;
        delete process.env.ORIGIN_LORE_DIR;
        delete process.env.ORACLE_BASE_URL;
        delete process.env.ORACLE_MODEL;
        fs.rmSync(tmpVault, { recursive: true, force: true });
    });

    test('a ceremony authors the book; a reweave keeps it and never calls the oracle', async () => {
        let calls = 0;
        // The oracle echoes the reading's own chapters back (always valid).
        globalThis.fetch = async (url, init) => {
            calls++;
            const chapters = bookChapters(readingFromCoordinate(cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8), { interpret: true }));
            return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(chapters.map(c => ({ theme: c.theme, prose: c.text }))) } }] }) };
        };
        const first = await weaveProfile({ name: 'Aria', date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 }, { ceremony: true });
        const note = fs.readFileSync(first.book, 'utf-8');
        expect(note).toContain('authored-by: oracle');
        expect(extractAuthoredNarrative(note)).toContain('## The Confirmed Self');
        const afterCeremony = calls;
        expect(afterCeremony).toBeGreaterThan(0);

        const second = await weaveProfile({ name: 'Aria', date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 });
        expect(calls).toBe(afterCeremony); // zero oracle calls on reweave
        expect(fs.readFileSync(second.book, 'utf-8')).toContain('authored-by: oracle');
    });

    test('with no oracle answer, the skeleton names the book and reweave may still author later', async () => {
        globalThis.fetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: 'not json' } }] }) });
        const r = await weaveProfile({ name: 'Bram', date: '1990-06-15', time: '12:00', city: 'London', timezone: 0 }, { ceremony: true });
        const note = fs.readFileSync(r.book, 'utf-8');
        expect(note).toContain('authored-by: skeleton');
        expect(note).toContain('## The Confirmed Self');   // still a real book
    });
});
