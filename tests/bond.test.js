import { describe, test, expect, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';

// A temp vault with one woven person (Maria) and a Self, so mentions have
// something exact to match and the bond endpoint can find its target.
let tmpVault;
beforeAll(() => {
    tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-bond-'));
    process.env.ORIGIN_LORE_DIR = tmpVault;
    const peopleDir = path.join(tmpVault, 'people');
    fs.mkdirSync(peopleDir, { recursive: true });
    fs.writeFileSync(path.join(peopleDir, 'Maria.md'),
        '---\ntype: person\nperson: Maria\nrelation: Friend\ndate: 1990-06-15\n---\n# Maria\n');
    fs.writeFileSync(path.join(peopleDir, 'Keeper.md'),
        '---\ntype: person\nperson: Keeper\nrelation: Self\ndate: 1987-03-03\n---\n# Keeper\n');
});
afterAll(() => {
    delete process.env.ORIGIN_LORE_DIR;
    fs.rmSync(tmpVault, { recursive: true, force: true });
});

const { saveJournal, mentionsIn } = await import('../core/journal.js');
const { bondMemory } = await import('../core/language/bond.js');
const { pairWeather, bondEchoes } = await import('../core/reading.js');
const { cosmicCoordinate } = await import('../core/coordinate.js');
const { synastry } = await import('../core/compare.js');
const { claim } = await import('../core/language/claim.js');
const { handler } = await import('../api/server.js');

// A recent date, inside every sinceDays window used below.
const day = (() => {
    const d = new Date(Date.now() - 2 * 86400000);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
})();

const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
const london = cosmicCoordinate('1990-06-15', '12:00', 'London', 0);

describe('Mentions — [[Name]] wikilinks become frontmatter', () => {
    test('only exact people/ names count as mentions, deduplicated', () => {
        expect(mentionsIn('Walked with [[Maria]] under [[Ajpu]]; later [[Maria|she]] laughed.')).toEqual(['Maria']);
        expect(mentionsIn('No links at all.')).toEqual([]);
        expect(mentionsIn('[[Nobody Known]] came by.')).toEqual([]);
    });

    test('saveJournal stamps mentions: into the day note frontmatter', () => {
        saveJournal(day, { text: 'Long talk with [[Maria]] about the river.' });
        const raw = fs.readFileSync(path.join(tmpVault, 'journal', `${day}.md`), 'utf-8');
        expect(raw).toContain(`mentions: Maria`);
    });

    test('an entry with no mentions carries no mentions key', () => {
        const other = '2026-01-01';
        saveJournal(other, { text: 'A quiet day, nobody around.' });
        const raw = fs.readFileSync(path.join(tmpVault, 'journal', `${other}.md`), 'utf-8');
        expect(raw).not.toContain('mentions:');
    });
});

describe('Bond memory — the shared panel history, keeper-vault only', () => {
    test('a mentioned day returns pair-scoped lived claims', () => {
        const m = bondMemory('Maria');
        expect(m.count).toBe(1);
        expect(m.dates).toEqual([day]);
        expect(m.claims.length).toBeGreaterThan(0);
        for (const c of m.claims) {
            expect(c.source).toBe('lived');
            expect(c.provenance).toEqual([`journal.${day}`]);
            expect(c.statement.startsWith('Lived ')).toBe(true);
            expect(c.statement).toContain('Maria');
            expect(c.weight).toBe(0.3);
        }
        // The day's sky is carried: the sun gate and the galactic tone.
        expect(m.claims.some(c => c.axis === 'archetype')).toBe(true);
        expect(m.claims.some(c => c.axis === 'tone')).toBe(true);
    });

    test('an unmentioned person has an empty memory, never an error', () => {
        const m = bondMemory('Keeper');
        expect(m.count).toBe(0);
        expect(m.claims).toEqual([]);
        expect(bondMemory('').count).toBe(0);
    });
});

describe('Pair weather — the duet in today\'s key', () => {
    test('findings always mix transit with pair provenance, at most three', () => {
        const w = pairWeather(manila, london);
        expect(w.schema).toBe('reading/pair-weather/1');
        expect(w.findings.length).toBeLessThanOrEqual(3);
        for (const f of w.findings) {
            const prov = f.provenance || [];
            expect(prov.some(p => String(p).startsWith('transit.'))).toBe(true);
            expect(prov.some(p => String(p).startsWith('pair.'))).toBe(true);
            expect(f.narration).toBeTruthy();
        }
        expect(w.governor).toBeTruthy();
        expect(w.governor.element).toBeTruthy();
    });
});

describe('Bond echoes — a lived day meets the bond\'s own set', () => {
    test('a lived claim on a shared gate echoes, mixing journal with pair provenance', () => {
        // Identical charts share every gate — a guaranteed surface.
        const s = synastry(manila, manila);
        const gate = s.sharedGates[0].gate;
        const lived = [claim('archetype', gate, `Lived ${day} — with Maria, the sky held Gate ${gate}`, 'lived', [`journal.${day}`], 0.3)];
        const echoes = bondEchoes(manila, manila, lived);
        expect(echoes.length).toBe(1);
        const prov = echoes[0].provenance;
        expect(prov.some(p => String(p).startsWith('journal.'))).toBe(true);
        expect(prov.some(p => String(p).startsWith('pair.'))).toBe(true);
        expect(echoes[0].narration.line).toContain('echoes');
        expect(echoes[0].narration.line).toContain(`Lived ${day} — with Maria, the sky held Gate ${gate}`);
    });

    test('no lived claims yields no echoes, quietly', () => {
        expect(bondEchoes(manila, london, [])).toEqual([]);
        expect(bondEchoes(manila, london, null)).toEqual([]);
    });
});

describe('POST /api/synastry — the bond block', () => {
    test('naming a woven non-Self person attaches memory, echoes, and weather', async () => {
        const res = await handler.fetch(new Request('http://t/api/synastry', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                a: { date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 },
                b: { date: '1990-06-15', time: '12:00', city: 'London', timezone: 0 },
                names: ['Keeper', 'Maria'],
            }),
        }));
        const data = await res.json();
        expect(data.ok).toBe(true);
        expect(data.bond).toBeTruthy();
        expect(data.bond.weather.schema).toBe('reading/pair-weather/1');
        expect(data.bond.memory.name).toBe('Maria');
        expect(data.bond.memory.count).toBe(1);
        expect(Array.isArray(data.bond.echoes)).toBe(true);
    });

    test('with no names the weather still arrives and memory stays null', async () => {
        const res = await handler.fetch(new Request('http://t/api/synastry', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                a: { date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 },
                b: { date: '1990-06-15', time: '12:00', city: 'London', timezone: 0 },
            }),
        }));
        const data = await res.json();
        expect(data.ok).toBe(true);
        expect(data.bond.memory).toBe(null);
        expect(data.bond.echoes).toEqual([]);
        expect(Array.isArray(data.bond.weather.findings)).toBe(true);
    });
});
