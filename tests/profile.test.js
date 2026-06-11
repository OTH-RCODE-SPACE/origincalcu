import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { parseFrontmatter } from '../core/vault.js';

// Redirect the vault to a temp dir so tests never touch the real ORIGIN-LORE.
let tmpVault;
beforeAll(() => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-profile-vault-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
});
afterAll(() => fs.rmSync(tmpVault, { recursive: true, force: true }));

const { weaveProfile, reweaveAllBonds, normalizeDate } = await import('../core/profile.js');

describe('Date normalization', () => {
    test('accepts human and ISO forms', () => {
        expect(normalizeDate('January 1, 2000')).toBe('2000-01-01');
        expect(normalizeDate('2000-01-01')).toBe('2000-01-01');
        expect(normalizeDate('August 25, 2005')).toBe('2005-08-25');
    });
});

describe('ORIGIN PROFILE weaving', () => {
    let angelo;
    beforeAll(() => {
        angelo = weaveProfile({
            name: 'Alex', title: 'The Grounded Visionary',
            date: 'January 1, 2000', time: '11:11',
            city: 'Lisbon, Portugal', near: 'Lisbon, Portugal', timezone: 8,
        });
    });

    test('writes a person note and a distinct book note', () => {
        expect(fs.existsSync(angelo.profile)).toBe(true);
        expect(fs.existsSync(angelo.book)).toBe(true);
        expect(angelo.profile.endsWith('Alex.md')).toBe(true);
        expect(angelo.book.endsWith('Alex — Book of Origin.md')).toBe(true);
    });

    test('frontmatter carries computed blueprint + recompute keys', () => {
        const f = parseFrontmatter(fs.readFileSync(angelo.profile, 'utf-8'));
        expect(f.type).toBe('person');
        expect(f.date).toBe('2000-01-01');
        expect(f.time).toBe('11:11');
        expect(f['anchor-city']).toBe('Lisbon, Portugal');
        expect(Number(f.kin)).toBeGreaterThan(0);
        expect(f['hd-type']).toBeTruthy();
        expect(f['coordinates-anchored-to']).toBe('Lisbon, Portugal');
    });

    test('note links into the lore graph and to its own book', () => {
        const text = fs.readFileSync(angelo.profile, 'utf-8');
        expect(text).toContain('[[Tz\'ikin]]');
        expect(text).toContain('[[Projector]]');
        expect(text).toContain('— Book of Origin|Read the full Book of Origin]]');
        expect(text).not.toContain('[object Object]');
        expect(text).not.toContain('undefined');
    });
});

describe('Relational map (Void Bonds)', () => {
    beforeAll(() => {
        weaveProfile({ name: 'Robin', date: 'August 25, 2005', time: '19:20', city: 'Stockholm, Sweden', timezone: 1 });
        reweaveAllBonds();
    });

    test('both profiles now name each other as a bond', () => {
        const peopleDir = path.join(tmpVault, 'people');
        const angelo = fs.readFileSync(path.join(peopleDir, 'Alex.md'), 'utf-8');
        const elicia = fs.readFileSync(path.join(peopleDir, 'Robin.md'), 'utf-8');
        expect(angelo).toContain('[[Robin]]');
        expect(elicia).toContain('[[Alex]]');
        expect(angelo).toMatch(/electromagnetic channel/);
        expect(angelo).toMatch(/shared gate/);
    });

    test('bonds are symmetric — same shared-gate count both ways', () => {
        const peopleDir = path.join(tmpVault, 'people');
        const angelo = fs.readFileSync(path.join(peopleDir, 'Alex.md'), 'utf-8');
        const elicia = fs.readFileSync(path.join(peopleDir, 'Robin.md'), 'utf-8');
        const shared = (t) => t.match(/(\d+) shared gate/)?.[1];
        expect(shared(angelo)).toBe(shared(elicia));
    });
});
