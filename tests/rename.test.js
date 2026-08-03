import { describe, test, expect, beforeAll, afterAll, afterEach } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { bookChapters } from '../core/language/book.js';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate } from '../core/reading.js';
import { extractAuthoredNarrative } from '../core/weave.js';

// remintPerson (core/profile.js) is the extraction behind /api/rename and
// /api/rename-all — before this it was inline logic duplicated across both
// routes, and only ever ran against the filesystem vault, so signed-in
// (Postgres) users could never re-hold the naming ceremony at all. This
// proves the extracted function still does what the ceremony demands: it
// bypasses cloth (unlike an ordinary reweave) and never touches an
// unrelated field.

describe('remintPerson — the naming ceremony held again', () => {
    let tmpVault, weaveProfile, remintPerson;
    const realFetch = globalThis.fetch;
    const bookFile = (name) => path.join(tmpVault, 'weavings', 'books', `${name} — Book of Origin.md`);
    const peopleFile = (name) => path.join(tmpVault, 'people', `${name}.md`);

    beforeAll(async () => {
        tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'remint-'));
        process.env.ORIGIN_LORE_DIR = tmpVault;
        process.env.ORACLE_BASE_URL = 'http://oracle.test';
        process.env.ORACLE_MODEL = 'deep';
        ({ weaveProfile, remintPerson } = await import('../core/profile.js'));
    });
    afterAll(() => {
        globalThis.fetch = realFetch;
        delete process.env.ORIGIN_LORE_DIR;
        delete process.env.ORACLE_BASE_URL;
        delete process.env.ORACLE_MODEL;
        fs.rmSync(tmpVault, { recursive: true, force: true });
    });
    afterEach(() => { globalThis.fetch = realFetch; });

    test('throws for a person who was never woven', async () => {
        await expect(remintPerson('Nobody')).rejects.toThrow('No such person to rename.');
    });

    test('remint bypasses cloth — a second, different oracle name replaces the first', async () => {
        // Two legal names built purely from Manila's own fields (matching
        // tests/oracle-awakened.test.js's NAME_A/NAME_B) — only the
        // arrangement differs, so both pass the "never invent a word" rule.
        const NAME_A = { title: 'THE SELF-EXISTING BIRD', epithet: 'Freedom given Form', essence: 'A Projector of the deep Water.' };
        const NAME_B = { title: 'THE BIRD OF DEEP WATER', epithet: 'Freedom given Form', essence: 'A Projector born under the New Moon.' };
        let nameCalls = 0;
        globalThis.fetch = async (url, init) => {
            const body = JSON.parse(init.body);
            // The mint prompt always says "naming ceremony"; authorBook's
            // chapter-revoicing prompt never does — a reliable distinguisher.
            if (body.messages[0].content.includes('naming ceremony')) {
                nameCalls++;
                return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(nameCalls === 1 ? NAME_A : NAME_B) } }] }) };
            }
            const chapters = bookChapters(readingFromCoordinate(cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8), { interpret: true }));
            return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(chapters.map(c => ({ theme: c.theme, prose: c.text }))) } }] }) };
        };

        const first = await weaveProfile({ name: 'Nova', relation: 'Lover', date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 }, { ceremony: true });
        const firstTitle = first.originName.title;
        expect(first.originName.namedBy).toBe('oracle');

        // An ordinary reweave (no remint) keeps the name as cloth — same title.
        const reweave = await weaveProfile({ name: 'Nova', relation: 'Lover', date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 });
        expect(reweave.originName.title).toBe(firstTitle);

        // remintPerson forces a fresh ceremony — a new title, still oracle-named.
        const named = await remintPerson('Nova');
        expect(named.namedBy).toBe('oracle');
        expect(named.title).not.toBe(firstTitle);

        // The profile note and the book file both reflect the new name.
        const note = fs.readFileSync(peopleFile('Nova'), 'utf-8');
        expect(note).toContain(`origin-name: ${named.title}`);
        const book = fs.readFileSync(bookFile('Nova'), 'utf-8');
        expect(book).toContain('authored-by: oracle');
    });

    test('remint preserves relation — the ceremony never demotes Self or clears a relation', async () => {
        globalThis.fetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: 'not json' } }] }) }); // forces grammar fallback
        await weaveProfile({ name: 'Reed', relation: 'Self', date: '1990-06-15', time: '12:00', city: 'London', timezone: 0 }, { ceremony: true });
        await remintPerson('Reed');
        const note = fs.readFileSync(peopleFile('Reed'), 'utf-8');
        expect(note).toMatch(/^relation: Self$/m);
    });
});
