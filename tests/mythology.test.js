import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { parseMirrorSpec, loadMyths, mythicMirrors } from '../core/language/mythology.js';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate } from '../core/reading.js';
import { mythSynthesis } from '../core/language/mythographer.js';

describe('parseMirrorSpec — inline maps, braces optional', () => {
    test('reads axis/value pairs and coerces numbers', () => {
        expect(parseMirrorSpec('axis: element, value: Water')).toEqual({ axis: 'element', value: 'Water' });
        expect(parseMirrorSpec('{ kind: dissonance, axis: element }')).toEqual({ kind: 'dissonance', axis: 'element' });
        expect(parseMirrorSpec('archetype: 63')).toEqual({ archetype: 63 });
        expect(parseMirrorSpec('')).toBe(null);
    });
});

describe('The Hall of Mirrors — a temp corpus', () => {
    let dir;
    beforeAll(() => {
        dir = fs.mkdtempSync(path.join(os.tmpdir(), 'myth-'));
        // A myth that DECLARES the Water accord — it must surface.
        fs.writeFileSync(path.join(dir, 'declared.md'), `---
myth: The Declared Deep
tradition: Test
cycle: descent-and-return
tone: grave, patient
mirrors:
  - axis: element, value: Water
---

> The passage, quoted whole and verbatim.

The body prose that should never be taken as the passage.
`);
        // A myth whose story is ABOUT water but declares no matching mirror —
        // however apt, it must never surface (declared correspondence is the gate).
        fs.writeFileSync(path.join(dir, 'undeclared.md'), `---
myth: The Undeclared Sea
tradition: Test
cycle: the-flood
mirrors:
  - archetype: 999
---

> A story drenched in water and tides and the deep, never declared.
`);
    });
    afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

    const readingWithWater = () => {
        const r = readingFromCoordinate(cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8));
        expect(r.top.resonance.value).toBe('Water'); // the fixture premise
        return r;
    };

    test('loadMyths parses mirrors and quotes the blockquote as the passage', () => {
        const myths = loadMyths(dir);
        expect(myths.length).toBe(2);
        const declared = myths.find(m => m.myth === 'The Declared Deep');
        expect(declared.mirrors).toEqual([{ axis: 'element', value: 'Water' }]);
        expect(declared.passage).toBe('The passage, quoted whole and verbatim.');
        expect(declared.tone).toBe('grave, patient');
        expect(declared.note).toContain('mythology');
    });

    test('only DECLARED correspondences surface — aptness is not a match', () => {
        const mirrors = mythicMirrors(readingWithWater(), { myths: loadMyths(dir) });
        const names = mirrors.map(m => m.myth);
        expect(names).toContain('The Declared Deep');
        expect(names).not.toContain('The Undeclared Sea');
    });

    test('the passage is carried verbatim from the note', () => {
        const [m] = mythicMirrors(readingWithWater(), { myths: loadMyths(dir) });
        expect(m.passage).toBe('The passage, quoted whole and verbatim.');
        expect(m.why).toContain('Water');
    });

    test('deterministic — same reading, same mirrors', () => {
        const r = readingWithWater();
        const myths = loadMyths(dir);
        expect(mythicMirrors(r, { myths })).toEqual(mythicMirrors(r, { myths }));
    });

    test('an empty hall is honest, not an error', () => {
        const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'myth-empty-'));
        expect(loadMyths(empty)).toEqual([]);
        expect(mythicMirrors(readingWithWater(), { myths: [] })).toEqual([]);
        fs.rmSync(empty, { recursive: true, force: true });
    });
});

describe('Myth never claims — the mirror stays out of the calculation layer', () => {
    const r = readingFromCoordinate(cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8), { interpret: true });

    test('no claim or finding ever carries a myth', () => {
        for (const c of r.claims) expect(c.source).not.toBe('mythology');
        for (const f of r.findings) expect('myth' in f).toBe(false);
    });

    test('the default reading has no interpretation and no mirrors', () => {
        const plain = readingFromCoordinate(cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8));
        expect('interpretation' in plain).toBe(false);
    });

    test('mirrors hang on the interpretation blocks, by the finding they reflect', () => {
        const mirrored = r.interpretation.filter(b => b.mirror);
        expect(mirrored.length).toBeGreaterThan(0);
        for (const b of mirrored) {
            // The mirror reflects a finding this block actually rests on.
            expect(typeof b.mirror.passage).toBe('string');
            expect(b.mirror.passage.length).toBeGreaterThan(0);
        }
    });

    test("tone words are register only — never load-bearing nouns in the prose", () => {
        for (const b of r.interpretation.filter(x => x.tone)) {
            const toneWords = b.tone.split(',').map(s => s.trim().toLowerCase());
            const prose = b.prose.toLowerCase();
            for (const w of toneWords) expect(prose.includes(w)).toBe(false);
        }
    });
});
