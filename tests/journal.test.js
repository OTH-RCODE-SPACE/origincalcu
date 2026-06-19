import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { parseFrontmatter } from '../core/vault.js';

let tmpVault;
beforeAll(() => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-journal-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
});
afterAll(() => {
    delete process.env.ORIGIN_LORE_DIR;
    fs.rmSync(tmpVault, { recursive: true, force: true });
});

const { stampFor, saveJournal, readJournal, journalHistory, distillToLore } = await import('../core/journal.js');

describe('The day stamp', () => {
    test('matches the Tzolkin anchor (2012-12-21 = 4 Ajpu, kin 160) and its trecena', () => {
        const s = stampFor('2012-12-21');
        expect(s.kin).toBe(160);
        expect(s.tone).toBe(4);
        expect(s.nawal).toBe('Ajpu');
        expect(s.trecenaNawal).toBe("No'j"); // kin 160 sits in the trecena that opens kin 157
        expect(s.trecenaDay).toBe(4);
        expect(s.trecenaTheme).toBeTruthy();
    });
});

describe('Writing a reflection', () => {
    test('an unwritten day reads back empty but still carries its stamp', () => {
        const j = readJournal('2026-06-12');
        expect(j.written).toBe(false);
        expect(j.text).toBe('');
        expect(j.nawal).toBeTruthy();
        expect(j.kin).toBeGreaterThan(0);
    });

    test('a saved reflection writes frontmatter and round-trips its words', () => {
        const saved = saveJournal('2026-06-12', { text: 'The river taught me patience today.' });
        expect(saved.written).toBe(true);

        const file = path.join(tmpVault, 'journal', '2026-06-12.md');
        const f = parseFrontmatter(fs.readFileSync(file, 'utf-8'));
        expect(f.type).toBe('journal');
        expect(f.date).toBe('2026-06-12');
        expect(Number(f.kin)).toBe(saved.kin);

        // readJournal strips the generated heading + stamp blockquote, returning only the words.
        const back = readJournal('2026-06-12');
        expect(back.written).toBe(true);
        expect(back.text).toBe('The river taught me patience today.');
        expect(back.text).not.toContain('Reflection —');
        expect(back.text).not.toContain('Written under');
    });

    test('saving empty text removes the note', () => {
        saveJournal('2026-06-12', { text: 'temporary' });
        const cleared = saveJournal('2026-06-12', { text: '   ' });
        expect(cleared.written).toBe(false);
        expect(fs.existsSync(path.join(tmpVault, 'journal', '2026-06-12.md'))).toBe(false);
    });
});

describe('Distilling a reflection into lore', () => {
    test('writes a distillation note wikilinked to its nawal', () => {
        saveJournal('2026-06-12', { text: 'The river taught me patience today.' });
        const { file, title, nawal } = distillToLore('2026-06-12');
        expect(file).toContain(path.join('weavings', 'distillations'));
        expect(title).toContain('2026-06-12');
        expect(fs.existsSync(file)).toBe(true);

        const text = fs.readFileSync(file, 'utf-8');
        const f = parseFrontmatter(text);
        expect(f.type).toBe('distillation');
        expect(f.source).toBe('journal');
        expect(f.nawal).toBe(nawal);
        expect(text).toContain(`[[${nawal}]]`);              // joins the constellation graph
        expect(text).toContain('The river taught me patience today.');
        expect(text).not.toContain('undefined');
    });

    test('refuses to distill a day with no reflection', () => {
        saveJournal('2026-06-12', { text: '' }); // clears the note
        expect(() => distillToLore('2026-06-12')).toThrow(/write a reflection/i);
    });
});

describe('The journal history', () => {
    test('lists written days newest-first', () => {
        saveJournal('2026-06-12', { text: 'first' });
        saveJournal('2026-06-14', { text: 'later' });
        const h = journalHistory();
        expect(h.length).toBe(2);
        expect(h[0].date).toBe('2026-06-14'); // newest first
        expect(h[1].date).toBe('2026-06-12');
        expect(h[0].nawal).toBeTruthy();
        expect(Number.isFinite(h[0].tone)).toBe(true);
    });
});
