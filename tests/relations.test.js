import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { parseFrontmatter } from '../core/vault.js';

let tmpVault;
beforeAll(() => {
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
    beforeAll(() => {
        weaveProfile({ name: 'Keeper', relation: 'Self', date: '2001-06-15', time: '10:00', city: 'London', timezone: 0 });
        weaveProfile({ name: 'Ama', relation: 'Mother', date: '1965-03-10', time: '06:00', city: 'Lagos', timezone: 1 });
        weaveProfile({ name: 'Kwame', date: '1992-09-21', time: '21:15', city: 'London', timezone: 0 });
        reweaveAllBonds();
    });

    test('relation lands in frontmatter and listPeople', () => {
        const people = listPeople();
        const get = (n) => people.find(p => p.name === n);
        expect(get('Keeper').relation).toBe('Self');
        expect(get('Ama').relation).toBe('Mother');
        expect(get('Kwame').relation).toBeNull();
    });

    test('invalid relations are rejected at weave and at set', () => {
        const p = weaveProfile({ name: 'Stray', relation: 'Nemesis', date: '2000-01-01', time: '12:00', city: 'Lagos', timezone: 0 });
        const f = parseFrontmatter(fs.readFileSync(p.profile, 'utf-8'));
        expect(f.relation).toBeUndefined();
        expect(() => setRelation('Stray', 'Nemesis')).toThrow(/Unknown relation/);
        fs.rmSync(p.profile); fs.rmSync(bookOf('Stray'));
    });

    test('bond lines carry the relation label', () => {
        const keeper = fs.readFileSync(path.join(tmpVault, 'people', 'Keeper.md'), 'utf-8');
        expect(keeper).toMatch(/\[\[Ama\]\] \(Mother\) — /);
    });

    test("the keeper's book groups relations by Blood, with lore", () => {
        const book = fs.readFileSync(bookOf('Keeper'), 'utf-8');
        expect(book).toContain('TO ALL OUR RELATIONS');
        expect(book).toContain('### Blood');
        expect(book).toContain('**Ama**');
        expect(book).toContain(RELATION_SNIPPET);
        expect(book).toContain('Still unwoven');
        expect(book).toContain('**Kwame**');
    });
    const RELATION_SNIPPET = 'the first earth';

    test('a non-self book lists bonds plainly with keeper-relative tags', () => {
        const book = fs.readFileSync(bookOf('Ama'), 'utf-8');
        expect(book).toContain('TO ALL OUR RELATIONS');
        expect(book).not.toContain('### Blood');
        expect(book).toContain('**Keeper**');
    });

    test('setRelation names the unwoven, and the chapter regenerates in place', () => {
        setRelation('Kwame', 'Brother');
        reweaveAllBonds();
        const book = fs.readFileSync(bookOf('Keeper'), 'utf-8');
        expect(book).toContain('**Kwame** — ');
        expect(book).toMatch(/### Blood[\s\S]*\*\*Kwame\*\*/);
        // markers survive regeneration so it can happen again
        expect(book.match(/<!-- relations:start -->/g).length).toBe(1);
        expect(book.match(/<!-- relations:end -->/g).length).toBe(1);
    });

    test('Self is unique — promoting another demotes the first', () => {
        setRelation('Kwame', 'Self');
        const people = listPeople();
        expect(people.find(p => p.name === 'Kwame').relation).toBe('Self');
        expect(people.find(p => p.name === 'Keeper').relation).toBeNull();
        // restore
        setRelation('Keeper', 'Self');
        setRelation('Kwame', 'Brother');
    });
});
