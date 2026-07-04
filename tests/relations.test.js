import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { parseFrontmatter } from '../core/vault.js';

let tmpVault;
beforeAll(async () => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-relations-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
});
afterAll(() => {
    delete process.env.ORIGIN_LORE_DIR;
    fs.rmSync(tmpVault, { recursive: true, force: true });
});

const { weaveProfile, reweaveAllBonds, setRelation, listPeople, RELATIONS } = await import('../core/profile.js');

const bookOf = (name) => path.join(tmpVault, 'weavings', 'books', `${name} — Book of Origin.md`);

describe('Relations assigned with the name', () => {
    beforeAll(async () => {
        await weaveProfile({ name: 'Keeper', relation: 'Self', date: '2001-06-15', time: '10:00', city: 'London', timezone: 0 });
        await weaveProfile({ name: 'Nora', relation: 'Mother', date: '1972-07-04', time: '08:00', city: 'London', timezone: 0 });
        await weaveProfile({ name: 'Reed', date: '1997-11-20', time: '15:00', city: 'Amsterdam', timezone: 1 });
        reweaveAllBonds();
    });

    test('relation lands in frontmatter and listPeople', async () => {
        const people = listPeople();
        const get = (n) => people.find(p => p.name === n);
        expect(get('Keeper').relation).toBe('Self');
        expect(get('Nora').relation).toBe('Mother');
        expect(get('Reed').relation).toBeNull();
    });

    test('invalid relations are rejected at weave and at set', async () => {
        const p = await weaveProfile({ name: 'Stray', relation: 'Nemesis', date: '2000-01-01', time: '12:00', city: 'Lagos', timezone: 0 });
        const f = parseFrontmatter(fs.readFileSync(p.profile, 'utf-8'));
        expect(f.relation).toBeUndefined();
        expect(() => setRelation('Stray', 'Nemesis')).toThrow(/Unknown relation/);
        fs.rmSync(p.profile); fs.rmSync(bookOf('Stray'));
    });

    test('bond lines carry the relation label', () => {
        const keeper = fs.readFileSync(path.join(tmpVault, 'people', 'Keeper.md'), 'utf-8');
        expect(keeper).toMatch(/\[\[Nora\]\] \(Mother\) — /);
    });

    test("the keeper's book groups relations by Blood, with lore", () => {
        const book = fs.readFileSync(bookOf('Keeper'), 'utf-8');
        expect(book).toContain('TO ALL OUR RELATIONS');
        expect(book).toContain('### Blood');
        expect(book).toContain('**Nora**');
        expect(book).toContain(RELATION_SNIPPET);
        expect(book).toContain('Still unwoven');
        expect(book).toContain('**Reed**');
    });
    const RELATION_SNIPPET = 'the first earth';

    test('a non-self book lists bonds plainly with keeper-relative tags', () => {
        const book = fs.readFileSync(bookOf('Nora'), 'utf-8');
        expect(book).toContain('TO ALL OUR RELATIONS');
        expect(book).not.toContain('### Blood');
        expect(book).toContain('**Keeper**');
    });

    test('setRelation names the unwoven, and the chapter regenerates in place', () => {
        setRelation('Reed', 'Brother');
        reweaveAllBonds();
        const book = fs.readFileSync(bookOf('Keeper'), 'utf-8');
        expect(book).toContain('**Reed** — ');
        expect(book).toMatch(/### Blood[\s\S]*\*\*Reed\*\*/);
        // markers survive regeneration so it can happen again
        expect(book.match(/<!-- relations:start -->/g).length).toBe(1);
        expect(book.match(/<!-- relations:end -->/g).length).toBe(1);
    });

    test('Self is unique — promoting another demotes the first', () => {
        setRelation('Reed', 'Self');
        const people = listPeople();
        expect(people.find(p => p.name === 'Reed').relation).toBe('Self');
        expect(people.find(p => p.name === 'Keeper').relation).toBeNull();
        // restore
        setRelation('Keeper', 'Self');
        setRelation('Reed', 'Brother');
    });
});
