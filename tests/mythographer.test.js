import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate } from '../core/reading.js';
import { mythSynthesis } from '../core/language/mythographer.js';
import { NAWAL_LORE, ELEMENT_POEM } from '../api/interpret.js';
import { NUMEROLOGY_LORE } from '../api/numerology-lore.js';

const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
const reading = readingFromCoordinate(manila);

describe('The Mythographer — mythSynthesis', () => {
    const blocks = mythSynthesis(manila, reading);

    test('composes a small book, never a catalogue: 1–5 ordered blocks', () => {
        expect(blocks.length).toBeGreaterThanOrEqual(2);
        expect(blocks.length).toBeLessThanOrEqual(5);
        const known = ['The Confirmed Self', 'The Forge', 'The Instrument', 'The Omens', 'The Tide'];
        for (const b of blocks) expect(known).toContain(b.theme);
        // Order is fixed: themes appear in canon order.
        const order = blocks.map(b => known.indexOf(b.theme));
        expect([...order].sort((a, b) => a - b)).toEqual(order);
    });

    test('is deterministic — same coordinate, same composition', () => {
        expect(mythSynthesis(manila, reading)).toEqual(blocks);
    });

    test('every block carries an audit trail of lore sources', () => {
        for (const b of blocks) {
            expect(Array.isArray(b.sources)).toBe(true);
            expect(b.sources.length).toBeGreaterThan(0);
            expect(typeof b.prose).toBe('string');
            expect(b.prose.length).toBeGreaterThan(40);
        }
    });

    test('the instrument quotes the sun spine verbatim — nothing invented', () => {
        const inst = blocks.find(b => b.theme === 'The Instrument');
        expect(inst).toBeTruthy();
        const s = manila.bodies.sun.spine;
        expect(inst.prose).toContain(`Gate ${s.gate}`);
        expect(inst.prose).toContain(s.geneKey.gift);
        expect(inst.prose).toContain(s.geneKey.shadow);
        expect(inst.sources).toContain(`spine.sun.gate.${s.gate}`);
    });

    test('the tide quotes the moon phase and tone lore verbatim', () => {
        const tide = blocks.find(b => b.theme === 'The Tide');
        expect(tide).toBeTruthy();
        expect(tide.prose).toContain(manila.moonPhase.name);
        const toneLore = NUMEROLOGY_LORE.tones[String(manila.tzolkin.tone)];
        if (toneLore?.essence) expect(tide.prose).toContain(toneLore.essence);
    });

    test('the confirmed self, when present, traces to the top resonance', () => {
        const self = blocks.find(b => b.theme === 'The Confirmed Self');
        if (!self) return; // a chart may honestly carry no resonance
        const topR = reading.top.resonance;
        expect(self.prose).toContain(String(topR.value));
        expect(self.sources[0]).toBe(`finding.resonance.${topR.axis}.${topR.value}`);
        // If the agreed value has authored lore, it is quoted whole.
        if (topR.axis === 'element') {
            expect(self.prose).toContain(ELEMENT_POEM[String(topR.value).toLowerCase()]);
        }
    });

    test('the forge, when present, quotes the authored medicine whole', () => {
        const forge = blocks.find(b => b.theme === 'The Forge');
        if (!forge) return;
        const topD = reading.top.dissonance;
        for (const pole of topD.poles) expect(forge.prose).toContain(pole);
        if (topD.medicine) expect(forge.prose).toContain(topD.medicine.replace(/\.$/, ''));
    });

    test('the omens quote the derived signs and their lineages', () => {
        const omens = blocks.find(b => b.theme === 'The Omens');
        expect(omens).toBeTruthy();
        // Manila's counted signs, verbatim from their tables.
        expect(omens.prose).toContain(manila.tarot.name);      // The Emperor
        expect(omens.prose).toContain(manila.runes.name);      // Tiwaz
        expect(omens.prose).toContain(manila.geomancy.name);   // Via
        expect(omens.prose).toContain('counted from the day itself');
        expect(omens.sources).toContain(`tarot.${manila.tarot.n}`);
    });

    test('every block carries proof — indexes resolving into the reading findings', () => {
        for (const b of blocks) {
            expect(Array.isArray(b.proof)).toBe(true);
            for (const i of b.proof) expect(reading.findings[i]).toBeTruthy();
        }
        const self = blocks.find(b => b.theme === 'The Confirmed Self');
        if (self) expect(reading.findings[self.proof[0]]).toBe(reading.top.resonance);
        const omens = blocks.find(b => b.theme === 'The Omens');
        const omenSources = ['tarot', 'runes', 'ogham', 'geomancy', 'orphic', 'kabbalah'];
        for (const i of omens.proof) {
            expect(reading.findings[i].sources.some(s => omenSources.includes(s))).toBe(true);
        }
    });

    test('the reading asks back — attest inquiries only on axes the detectors know', () => {
        const withInquiry = blocks.filter(b => b.inquiry);
        expect(withInquiry.length).toBeGreaterThan(0);
        const attestAxes = new Set(['tempo', 'element', 'rhythm', 'direction', 'polarity', 'number']);
        for (const b of blocks) {
            if (b.inquiry?.kind === 'attest') {
                expect(attestAxes.has(b.inquiry.axis)).toBe(true);
                expect(b.inquiry.options.length).toBeGreaterThan(1);
            }
        }
        // The Omens carries an open, journal-bound question, never an axis.
        const omens = blocks.find(b => b.theme === 'The Omens');
        expect(omens.inquiry.kind).toBe('contemplate');
        expect(omens.inquiry.axis).toBeUndefined();
    });

    test('blocks drop with their absent sources; an empty coordinate composes nothing', () => {
        expect(mythSynthesis({}, { top: {} })).toEqual([]);
        expect(mythSynthesis(null, null)).toEqual([]);
        // A coordinate with only a moon phase composes only the tide.
        const bare = mythSynthesis({ moonPhase: manila.moonPhase }, { top: {} });
        expect(bare.map(b => b.theme)).toEqual(['The Tide']);
    });
});

describe('The reading — interpret is opt-in', () => {
    test('the default payload is unchanged (no interpretation key)', () => {
        expect('interpretation' in readingFromCoordinate(manila)).toBe(false);
    });

    test('interpret: true attaches the composition', () => {
        const r = readingFromCoordinate(manila, { interpret: true });
        expect(Array.isArray(r.interpretation)).toBe(true);
        expect(r.interpretation.length).toBeGreaterThan(0);
    });
});
