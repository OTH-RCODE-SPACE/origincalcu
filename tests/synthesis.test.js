import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';

let tmpVault;
beforeAll(() => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-synth-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
    const dir = path.join(tmpVault, 'weavings', 'distillations');
    fs.mkdirSync(dir, { recursive: true });
    // A lived day whose transit Sun gate matches Manila's natal Sun gate (63).
    fs.writeFileSync(path.join(dir, 'fake.md'),
        '---\ntype: distillation\ndate: 2026-06-30\nkin: 100\ntone: 9\nnawal: Ajpu\ntransit-sun-gate: 63\ntransit-moon-gate: 12\n---\nA day of questioning.');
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
        expect(synthesis.livedDays).toBe(1);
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
