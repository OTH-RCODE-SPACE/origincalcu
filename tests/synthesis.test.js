import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';

let tmpVault;
beforeAll(() => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-synth-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
    const distillDir = path.join(tmpVault, 'weavings', 'distillations');
    const journalDir = path.join(tmpVault, 'journal');
    fs.mkdirSync(distillDir, { recursive: true });
    fs.mkdirSync(journalDir, { recursive: true });
    // A lived day whose transit Sun gate matches Manila's natal Sun gate (63),
    // distilled — and also present as a raw journal entry for the same date,
    // to prove distillation promotes rather than duplicates.
    fs.writeFileSync(path.join(distillDir, 'fake.md'),
        '---\ntype: distillation\ndate: 2026-06-30\nkin: 100\ntone: 9\nnawal: Ajpu\ntransit-sun-gate: 63\ntransit-moon-gate: 12\n---\nA day of questioning.');
    fs.writeFileSync(path.join(journalDir, '2026-06-30.md'),
        '---\ntype: journal\ndate: 2026-06-30\nkin: 100\ntone: 9\nnawal: Ajpu\ntransit-sun-gate: 63\ntransit-moon-gate: 12\n---\nA day of questioning (raw).');
    // A raw journal-only entry, never distilled.
    fs.writeFileSync(path.join(journalDir, '2026-06-20.md'),
        '---\ntype: journal\ndate: 2026-06-20\nkin: 90\ntone: 12\nnawal: Kej\ntransit-sun-gate: 40\ntransit-moon-gate: 8\n---\nJust noticed the day.');
});
afterAll(() => {
    delete process.env.ORIGIN_LORE_DIR;
    fs.rmSync(tmpVault, { recursive: true, force: true });
});

// Import after the env var is set so writeRoot() points at the temp vault.
const { cosmicCoordinate } = await import('../core/coordinate.js');
const { synthesisReading } = await import('../core/reading.js');
const { livedClaims } = await import('../core/language/lived.js');

const coord = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);

describe('The Synthesis loop', () => {
    test('a distilled day emits lived claims with journal provenance', () => {
        const lived = livedClaims();
        expect(lived.length).toBeGreaterThan(0);
        const gateClaim = lived.find(c => c.axis === 'archetype' && c.value === 63);
        expect(gateClaim).toBeTruthy();
        expect(gateClaim.source).toBe('lived');
        expect(gateClaim.provenance).toEqual(['journal.2026-06-30']);
    });

    test('a lived day that matches the natal Sun gate resonates with the blueprint', () => {
        expect(coord.bodies.sun.spine.gate).toBe(63); // sanity: Manila's Sun gate
        const synthesis = synthesisReading(coord);
        expect(synthesis.schema).toBe('reading/synthesis/1');
        const f = synthesis.findings.find(x => x.kind === 'resonance' && x.axis === 'archetype' && x.value === 63);
        expect(f).toBeTruthy();
        expect(f.sources).toContain('lived');
        expect(f.sources).toContain('spine');
        // The honesty rule: the two claims came from disjoint measurements.
        expect(f.provenance).toContain('journal.2026-06-30');
        expect(f.provenance.some(p => p.endsWith('.longitude'))).toBe(true);
    });

    test('every synthesis finding involves a lived claim (natal-only pairs are excluded)', () => {
        for (const f of synthesisReading(coord).findings) {
            expect(f.sources).toContain('lived');
        }
    });
});

describe('The journal feeds the system from day one', () => {
    test('a raw journal entry (never distilled) yields claims at weight 0.3', () => {
        const lived = livedClaims();
        const gateClaim = lived.find(c => c.axis === 'archetype' && c.value === 40);
        expect(gateClaim).toBeTruthy();
        expect(gateClaim.weight).toBe(0.3);
        expect(gateClaim.provenance).toEqual(['journal.2026-06-20']);
        const toneClaim = lived.find(c => c.axis === 'tone' && c.value === 12);
        expect(toneClaim.weight).toBe(0.3);
    });

    test('distillation promotes a day rather than duplicating it', () => {
        const lived = livedClaims();
        // 2026-06-30 exists in both journal/ and weavings/distillations/; it
        // must appear once, at the distilled weight, not twice or at 0.3.
        const gateClaims = lived.filter(c => c.axis === 'archetype' && c.provenance[0] === 'journal.2026-06-30');
        expect(gateClaims.length).toBe(1);
        expect(gateClaims[0].weight).toBe(0.5);
    });

    test('livedDays counts distinct written days, distilled and raw alike', () => {
        const synthesis = synthesisReading(coord);
        // 2026-06-30 (distilled+journal, counted once) + 2026-06-20 (journal only).
        expect(synthesis.livedDays).toBe(2);
    });
});
