import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';

describe('Part II — a chapter for every bond', () => {
    let tmpVault, weaveProfile, reweaveAllBonds;
    const read = (name) => fs.readFileSync(path.join(tmpVault, 'weavings', 'books', `${name} — Book of Origin.md`), 'utf-8');

    beforeAll(async () => {
        tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'relbook-'));
        process.env.ORIGIN_LORE_DIR = tmpVault;
        ({ weaveProfile, reweaveAllBonds } = await import('../core/profile.js'));
        await weaveProfile({ name: 'Aria', relation: 'Self', date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 });
        await weaveProfile({ name: 'Bram', relation: 'Lover', date: '1990-06-15', time: '12:00', city: 'London', timezone: 0 });
        await weaveProfile({ name: 'Cleo', relation: 'Colleague', date: '1985-11-02', time: '09:30', city: 'Tokyo', timezone: 9 });
    });
    afterAll(() => {
        delete process.env.ORIGIN_LORE_DIR;
        fs.rmSync(tmpVault, { recursive: true, force: true });
    });

    test('a lone first weave has no circle; a later weave binds the whole circle', () => {
        // Cleo, woven last, sees Aria and Bram.
        const cleo = read('Cleo');
        expect(cleo).toContain('# Part II — The Circle');
        expect(cleo).toContain('## Aria — Self');
        expect(cleo).toContain('## Bram — Lover');
        expect((cleo.match(/# Part II — The Circle/g) || []).length).toBe(1); // no duplicate
    });

    test('the full reweave makes every book comprehensive', async () => {
        // Aria was woven alone, so her book had no circle yet.
        expect(read('Aria')).not.toContain('# Part II');
        // Re-weave Aria now that the circle exists (what /api/reweave does per person).
        await weaveProfile({ name: 'Aria', relation: 'Self', date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 });
        const aria = read('Aria');
        expect(aria).toContain('## Bram — Lover');
        expect(aria).toContain('## Cleo — Colleague');
    });

    test('each chapter speaks in its relation\'s register — a Lover and a Colleague differ', () => {
        const cleo = read('Cleo');
        const loverPara = cleo.slice(cleo.indexOf('## Bram — Lover'), cleo.indexOf('## Aria — Self'));
        // The Lover frame is about charge and union; not a working bond's frame.
        expect(loverPara.toLowerCase()).toMatch(/charge|union|attraction|polarity/);
        // Aria (the Self) is framed as the keeper, not as a peer bond.
        const selfPara = cleo.slice(cleo.indexOf('## Aria — Self'));
        expect(selfPara.toLowerCase()).toMatch(/keeper|self/);
    });

    test('bond memory is silent without the keeper\'s own journal', () => {
        // No journal entries were written, so no "walked N days beside …" line.
        expect(read('Cleo')).not.toMatch(/walked \d+ days? beside/i);
    });

    test('the circle chapters sit outside the authored fence — they refresh, not cloth', () => {
        const cleo = read('Cleo');
        const fenceEnd = cleo.indexOf('<!-- authored:end -->');
        expect(fenceEnd).toBeGreaterThan(0);
        expect(cleo.indexOf('# Part II — The Circle')).toBeGreaterThan(fenceEnd);
    });
});
