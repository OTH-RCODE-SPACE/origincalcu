import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { parseFrontmatter } from '../core/vault.js';

// Redirect the vault to a temp dir so tests never touch the real ORIGIN-LORE.
let tmpVault;
beforeAll(async () => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-profile-vault-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
});
afterAll(() => fs.rmSync(tmpVault, { recursive: true, force: true }));

const { weaveProfile, reweaveAllBonds, normalizeDate, setGroups, normalizeGroups, listPeople } = await import('../core/profile.js');

describe('Date normalization', () => {
    test('accepts human and ISO forms', async () => {
        expect(normalizeDate('March 15, 2003')).toBe('2003-03-15');
        expect(normalizeDate('2001-06-15')).toBe('2001-06-15');
        expect(normalizeDate('September 20, 2004')).toBe('2004-09-20');
    });
});

describe('ORIGIN PROFILE weaving', () => {
    let sage;
    beforeAll(async () => {
        sage = await weaveProfile({
            name: 'Sage', title: 'The Visionary',
            date: 'March 15, 2003', time: '11:00',
            // Birth hamlet isn't in the gazetteer, so coordinates anchor to the
            // nearby city — exercising the fallback-anchor recompute key.
            city: 'Kleindorf', near: 'Berlin, Germany', timezone: 1,
        });
    });

    test('writes a person note and a distinct book note', async () => {
        expect(fs.existsSync(sage.profile)).toBe(true);
        expect(fs.existsSync(sage.book)).toBe(true);
        expect(sage.profile.endsWith('Sage.md')).toBe(true);
        expect(sage.book.endsWith('Sage — Book of Origin.md')).toBe(true);
    });

    test('frontmatter carries computed blueprint + recompute keys', () => {
        const f = parseFrontmatter(fs.readFileSync(sage.profile, 'utf-8'));
        expect(f.type).toBe('person');
        expect(f.date).toBe('2003-03-15');
        expect(f.time).toBe('11:00');
        expect(f['anchor-city']).toBe('Berlin, Germany');
        expect(Number(f.kin)).toBeGreaterThan(0);
        expect(f['hd-type']).toBeTruthy();
        expect(f['coordinates-anchored-to']).toBe('Berlin, Germany');
    });

    test('note links into the lore graph and to its own book', () => {
        const text = fs.readFileSync(sage.profile, 'utf-8');
        expect(text).toMatch(/\[\[[\w'']+\]\]/);   // any nawal wikilink
        expect(text).toMatch(/\[\[(Generator|Projector|Manifestor|Reflector|Manifesting Generator)\]\]/);
        expect(text).toContain('— Book of Origin|Read the full Book of Origin]]');
        expect(text).not.toContain('[object Object]');
        expect(text).not.toContain('undefined');
    });
});

describe('Relational map (Void Bonds)', () => {
    beforeAll(async () => {
        await weaveProfile({ name: 'River', date: 'September 20, 2004', time: '14:00', city: 'Rome, Italy', timezone: 1 });
        reweaveAllBonds();
    });

    test('both profiles now name each other as a bond', async () => {
        const peopleDir = path.join(tmpVault, 'people');
        const sage = fs.readFileSync(path.join(peopleDir, 'Sage.md'), 'utf-8');
        const river = fs.readFileSync(path.join(peopleDir, 'River.md'), 'utf-8');
        expect(sage).toContain('[[River]]');
        expect(river).toContain('[[Sage]]');
        expect(sage).toMatch(/electromagnetic channel/);
        expect(sage).toMatch(/shared gate/);
    });

    test('bonds are symmetric — same shared-gate count both ways', () => {
        const peopleDir = path.join(tmpVault, 'people');
        const sage = fs.readFileSync(path.join(peopleDir, 'Sage.md'), 'utf-8');
        const river = fs.readFileSync(path.join(peopleDir, 'River.md'), 'utf-8');
        const shared = (t) => t.match(/(\d+) shared gate/)?.[1];
        expect(shared(sage)).toBe(shared(river));
    });
});

describe('Custom groups', () => {
    test('normalizeGroups trims, strips commas, drops empties, dedupes case-insensitively', () => {
        expect(normalizeGroups([' Band ', 'band', '', 'Work,Team', null])).toEqual(['Band', 'Work Team']);
        expect(normalizeGroups(undefined)).toEqual([]);
    });

    test('setGroups writes the frontmatter line and listPeople reads it back', async () => {
        await weaveProfile({ name: 'Nova', date: '2001-06-15', time: '10:00', city: 'London', timezone: 0 });
        const saved = setGroups('Nova', ['Band', 'Retreat 2026']);
        expect(saved).toEqual(['Band', 'Retreat 2026']);

        const text = fs.readFileSync(path.join(tmpVault, 'people', 'Nova.md'), 'utf-8');
        expect(parseFrontmatter(text).groups).toBe('Band, Retreat 2026');

        const nova = listPeople().find(p => p.name === 'Nova');
        expect(nova.groups).toEqual(['Band', 'Retreat 2026']);
    });

    test('an empty list clears the groups line', () => {
        setGroups('Nova', ['Band']);
        setGroups('Nova', []);
        const text = fs.readFileSync(path.join(tmpVault, 'people', 'Nova.md'), 'utf-8');
        expect(/^groups:/m.test(text)).toBe(false);
        expect(listPeople().find(p => p.name === 'Nova').groups).toEqual([]);
    });

    test('setGroups on an unknown person throws', () => {
        expect(() => setGroups('Nobody', ['X'])).toThrow(/No profile named/);
    });
});
