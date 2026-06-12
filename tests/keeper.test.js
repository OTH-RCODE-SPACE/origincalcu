import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';

let tmpVault;
beforeAll(() => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-keeper-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;

    const write = (rel, content) => {
        const f = path.join(tmpVault, rel);
        fs.mkdirSync(path.dirname(f), { recursive: true });
        fs.writeFileSync(f, content);
    };

    // A whole spine note (diverging voices = polyphony, not a gap)
    write('spine/7 The Army.md', `---
type: spine
number: 7
center: g
shadow: Division
gift: Guidance
siddhi: Virtue
rudd-shadow: Division
rudd-gift: Guidance
rudd-siddhi: Humility
aliases:
  - Gate 7
---
# 7 — The Army

The disciplined heart leads from behind, a current under the field.
`);
    // A broken spine note: missing arc fields, bad center, orphan link, placeholder
    write('spine/13 Fellowship.md', `---
type: spine
number: 13
center: voidheart
shadow: Discord
---
# 13 — Fellowship

TODO: coming soon. See [[99 Nonexistent]].
`);
    // A nawal with an off-wheel element
    write('nawals/Imox.md', `---
type: nawal
medicine: Intuition
shadow: Confusion
gift: Vision
element: Plasma
---
# Imox

The deep waters dream the world before it happens, and we listen.
`);
    // Commentary covering exactly one spine note
    write('commentary/7 The Army — Commentary.md', `---
type: commentary
about: "[[7 The Army]]"
---
# Commentary
`);
});
afterAll(() => {
    delete process.env.ORIGIN_LORE_DIR;
    fs.rmSync(tmpVault, { recursive: true, force: true });
});

const { auditArcs, auditSymmetry, auditVoice, keeperReport, writeReport } = await import('../core/lore-engine/keeper.js');

describe('The Lore Keeper', () => {
    test('the Complete Arc audit finds exactly the broken note', () => {
        const gaps = auditArcs();
        expect(gaps.length).toBe(1);
        expect(gaps[0].note).toBe('13 Fellowship');
        expect(gaps[0].missing).toContain('gift');
        expect(gaps[0].missing).toContain('siddhi');
    });

    test('symmetry: orphan links, bad elements, bad centers — and aliases resolve', () => {
        const s = auditSymmetry();
        expect(s.orphanLinks.map(o => o.target)).toContain('99 Nonexistent');
        // [[7 The Army]] in the commentary resolves via the real note
        expect(s.orphanLinks.map(o => o.target)).not.toContain('7 The Army');
        expect(s.badElements).toEqual([{ room: 'nawals', note: 'Imox', element: 'Plasma' }]);
        expect(s.badCenters).toEqual([{ note: '13 Fellowship', center: 'voidheart' }]);
        expect(s.commentaryCoverage.spine).toEqual({ covered: 1, total: 2 });
    });

    test('polyphony is recorded as held divergence, not a defect', () => {
        const s = auditSymmetry();
        expect(s.polyphony).toEqual([{ note: '7 The Army', diverging: ['siddhi'] }]);
    });

    test('voice flags placeholders but leaves real prose alone', () => {
        const flags = auditVoice();
        expect(flags.some(f => f.note === '13 Fellowship' && f.issue === 'placeholder text')).toBe(true);
        expect(flags.some(f => f.note === '7 The Army')).toBe(false);
    });

    test('the report summarizes honestly and weaves into keeper/', () => {
        const report = keeperReport();
        expect(report.summary.notesAudited).toBe(3);
        expect(report.summary.arcCompletePct).toBe(67);
        const file = writeReport(report);
        const text = fs.readFileSync(file, 'utf-8');
        expect(text).toContain('type: keeper-report');
        expect(text).toContain('[[13 Fellowship]]');
        expect(text).toContain('held, not erased');
    });
});
