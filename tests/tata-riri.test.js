import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { parseFrontmatter } from '../core/vault.js';

let tmpVault;
beforeAll(async () => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-tata-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
});
afterAll(() => {
    delete process.env.ORIGIN_LORE_DIR;
    fs.rmSync(tmpVault, { recursive: true, force: true });
});

const { weaveProfile, reweaveAllBonds } = await import('../core/profile.js');
const { drawDay, circleToday, weaveDay, listDays, readDay } = await import('../core/tata-riri.js');

describe('Tata Riri draws the day', () => {
    test('the daily cross matches the Tzolkin anchor (2012-12-21 = 4 Ajpu)', async () => {
        const d = drawDay('2012-12-21');
        expect(d.kin).toBe(160);
        expect(d.center.tone).toBe(4);
        expect(d.center.nawal).toBe('Ajpu');
        expect(d.cross.east.nawal).toBeTruthy();
        expect(d.cross.west.nawal).toBeTruthy();
    });

    test('trecena context is correct', () => {
        const d = drawDay('2012-12-21'); // kin 160 -> trecena starts kin 157
        expect(d.trecena.startKin).toBe(157);
        expect(d.trecena.day).toBe(4);
        expect(d.trecena.total).toBe(13);
    });

    test('the reading speaks in her voice, with no leaks', () => {
        const d = drawDay('2026-06-12');
        expect(d.opener).toContain("Siwa'n");
        expect(d.affirmation).toContain('sits at the center');
        expect(d.affirmation).not.toContain('undefined');
        expect(d.question).toMatch(/^Where today/);
        expect(d.question).not.toContain('undefined');
    });
});

describe('The circle under today\'s sky', () => {
    beforeAll(async () => {
        await weaveProfile({ name: 'Sol', relation: 'Self', date: '2001-06-15', time: '10:00', city: 'London', timezone: 0 });
        await weaveProfile({ name: 'Mira', relation: 'Sister', date: '1998-04-10', time: '08:00', city: 'Paris', timezone: 0 });
        reweaveAllBonds();
    });

    test('every person is read against today with a resonance quality', () => {
        const circle = circleToday('2026-06-12');
        const valid = new Set(['Mirror', 'Tonal Harmony', 'Nawal Resonance', 'Challenge', 'Gift']);
        expect(circle.length).toBe(2);
        for (const p of circle) {
            expect(valid.has(p.quality)).toBe(true);
            expect(p.effect).toBeTruthy();
        }
        expect(circle.map(p => p.name).sort()).toEqual(['Mira', 'Sol']);
        expect(circle.find(p => p.name === 'Sol').relation).toBe('Self');
    });

    test("a person's own birthday is a Mirror to themselves", () => {
        // Sol born 2001-06-15; the same Tzolkin kin recurs every 260 days.
        const sol = circleToday('2001-06-15').find(p => p.name === 'Sol');
        expect(sol.quality).toBe('Mirror');
    });
});

describe('Weaving the day into the journal', () => {
    test('a day note is written with frontmatter, cross, reading, and circle links', () => {
        const file = weaveDay('2026-06-12');
        const text = fs.readFileSync(file, 'utf-8');
        const f = parseFrontmatter(text);
        expect(f.type).toBe('day-weaving');
        expect(Number(f.kin)).toBe(141);
        expect(f.nawal).toBe('Imox');
        expect(text).toContain('The Daily Cross');
        expect(text).toContain("Tata's Reading");
        expect(text).toContain('The Circle Under Today');
        expect(text).toContain('[[Sol]] (Self)');
        expect(text).toContain('[[Imox]]');
        expect(text).not.toContain('undefined');
    });

    test('weaving is idempotent per day, but force overwrites', () => {
        const file = weaveDay('2026-06-12');
        fs.writeFileSync(file, 'hand-edited');
        expect(weaveDay('2026-06-12')).toBe(file);
        expect(fs.readFileSync(file, 'utf-8')).toBe('hand-edited'); // not clobbered
        weaveDay('2026-06-12', { force: true });
        expect(fs.readFileSync(file, 'utf-8')).not.toBe('hand-edited');
    });

    test('the journal accumulates one note per day', () => {
        weaveDay('2026-06-13');
        const days = fs.readdirSync(path.join(tmpVault, 'weavings', 'days')).filter(f => f.endsWith('.md'));
        expect(days.length).toBe(2);
        expect(days.some(f => f.startsWith('2026-06-12'))).toBe(true);
        expect(days.some(f => f.startsWith('2026-06-13'))).toBe(true);
    });

    test('listDays returns parsed entries newest-first; readDay finds by date', () => {
        const days = listDays();
        expect(days.length).toBe(2);
        expect(days[0].date).toBe('2026-06-13'); // newest first
        expect(days[1].date).toBe('2026-06-12');
        expect(days[1].nawal).toBe('Imox');
        expect(days[1].kin).toBe(141);
        expect(readDay('2026-06-12')).toContain('The Daily Cross');
        expect(readDay('1999-01-01')).toBeNull();
    });
});
