import { describe, test, expect } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { loadAxes, VAULT_DIR } from '../core/vault.js';

// These assertions describe the shipped language room. The engine never
// depends on it (every consumer has a fallback), so when the room is absent
// they skip rather than fail — that is the "fallbacks hold" guarantee made
// literal: the whole suite stays green with ORIGIN-LORE/language/ deleted.
const roomPresent = fs.existsSync(path.join(VAULT_DIR, 'language'));

describe('Declarative axes', () => {
    test.skipIf(!roomPresent)('the vault language room defines element and tempo with value spaces', () => {
        const axes = loadAxes();
        expect(axes.element).toBeTruthy();
        expect(axes.element.values).toEqual(['Fire', 'Earth', 'Air', 'Water']);
        expect(axes.tempo).toBeTruthy();
        expect(axes.tempo.values).toEqual(['initiating', 'sustaining', 'adapting']);
    });

    test.skipIf(!roomPresent)('tempo carries the correspondence maps both lenses read', () => {
        const axes = loadAxes();
        expect(axes.tempo.map['astrology.modality'].Cardinal).toBe('initiating');
        expect(axes.tempo.map['human-design.type'].Projector).toBe('adapting');
    });

    test.skipIf(!roomPresent)('element carries the tension prose the detector speaks', () => {
        const axes = loadAxes();
        expect(axes.element.tension['Fire|Water']).toContain('Steam rises');
    });

    test('a missing language room yields an empty map, not a throw', () => {
        expect(loadAxes(path.join(os.tmpdir(), 'origin-no-such-language-room'))).toEqual({});
    });

    test('a vault note overrides the built-in axis definition', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-axes-'));
        try {
            fs.writeFileSync(path.join(dir, 'tempo.md'),
                '---\naxis: tempo\nvalues: ["rushing","holding","drifting"]\ntension: {"drifting|rushing":"a temp override"}\n---\nbody');
            const axes = loadAxes(dir);
            expect(axes.tempo.values).toEqual(['rushing', 'holding', 'drifting']);
            expect(axes.tempo.tension['drifting|rushing']).toBe('a temp override');
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });
});
