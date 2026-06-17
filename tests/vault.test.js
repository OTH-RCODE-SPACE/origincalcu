import { describe, test, expect } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { VAULT_DIR, parseFrontmatter, loadSpineOverrides } from '../core/vault.js';
import { spineEntry } from '../core/spine.js';
import { weaveBookOfOrigin } from '../core/weave.js';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate } from '../core/reading.js';

describe('ORIGIN-LORE vault', () => {
    test('the spine room holds all 64 notes, each parseable, numbers unique', () => {
        const dir = path.join(VAULT_DIR, 'spine');
        const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
        expect(files.length).toBe(64);
        const numbers = new Set();
        for (const f of files) {
            const front = parseFrontmatter(fs.readFileSync(path.join(dir, f), 'utf-8'));
            numbers.add(Number(front.number));
            expect(front.shadow).toBeTruthy();
            expect(front.gift).toBeTruthy();
            expect(front.siddhi).toBeTruthy();
            expect(front['rudd-gift']).toBeTruthy();
        }
        expect(numbers.size).toBe(64);
    });

    test('every lore room is populated', () => {
        const counts = {
            nawals: 20, tones: 13, zodiac: 12, elements: 4,
            'human-design/channels': 36, 'human-design/centers': 9,
        };
        for (const [room, expected] of Object.entries(counts)) {
            const files = fs.readdirSync(path.join(VAULT_DIR, room)).filter(f => f.endsWith('.md'));
            expect(files.length, room).toBe(expected);
        }
    });

    test('frontmatter parser handles scalars and lists', () => {
        const f = parseFrontmatter('---\ntype: spine\nnumber: 12\naliases:\n  - Gate 12\n  - Hexagram 12\n---\nbody');
        expect(f.type).toBe('spine');
        expect(f.number).toBe('12');
        expect(f.aliases).toEqual(['Gate 12', 'Hexagram 12']);
    });
});

describe('Read-back: the vault is the authorable voice', () => {
    test('engine spine carries the vault voices (rudd present)', () => {
        const e = spineEntry(12);
        expect(e.geneKey.gift).toBe('Discernment');
        expect(e.voices?.rudd?.gift).toBe('Discrimination');
    });

    test('an edited vault note overrides the built-in lore', () => {
        const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-lore-'));
        fs.writeFileSync(path.join(tmp, '12 Standstill.md'),
            '---\ntype: spine\nnumber: 12\ngift: Hand-Edited Gift\n---\n# edited');
        const o = loadSpineOverrides(tmp);
        expect(o[12].gift).toBe('Hand-Edited Gift');
        fs.rmSync(tmp, { recursive: true, force: true });
    });
});

describe('Weave-back: Books of Origin join the graph', () => {
    test('a woven book carries frontmatter and wikilink threads', () => {
        const coord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0);
        const reading = readingFromCoordinate(coord);
        const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-weave-'));
        const file = weaveBookOfOrigin({
            name: 'Weave Test', narrative: 'The story goes here.',
            coordinate: coord, reading, dir: tmp,
        });
        const text = fs.readFileSync(file, 'utf-8');
        const front = parseFrontmatter(text);
        expect(front.type).toBe('weaving');
        expect(Number(front.kin)).toBe(255);
        expect(front.nawal).toBe("Tz'ikin");
        expect(text).toContain("[[Tz'ikin]]");
        expect(text).toContain('[[12 Standstill]]');
        expect(text).toContain('[[Manifesting Generator]]');
        expect(text).toContain('## Threads');
        expect(text).not.toContain('[object Object]');
        expect(text).not.toContain('undefined');
        fs.rmSync(tmp, { recursive: true, force: true });
    });
});
