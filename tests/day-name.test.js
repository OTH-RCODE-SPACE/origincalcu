import { describe, test, expect } from 'bun:test';
import { originDayName, originDayNameForDate } from '../core/day-name.js';
import { cosmicCoordinate } from '../core/coordinate.js';

describe('ORIGIN DAY NAME', () => {
    test('produces a complete, non-empty name for a fixed date', () => {
        const n = originDayNameForDate('2026-06-24');
        expect(n.title).toBeTruthy();
        expect(n.epithet).toBeTruthy();
        expect(n.essence).toBeTruthy();
        expect(n.line).toBeTruthy();
    });

    test('is deterministic — same date yields the same name', () => {
        const a = originDayNameForDate('2026-06-24');
        const b = originDayNameForDate('2026-06-24');
        expect(a).toEqual(b);
    });

    test("the line carries the day's tone + nawal", () => {
        const date = '2026-06-24';
        const coord = cosmicCoordinate(date, '12:00', null, 0);
        const n = originDayName(coord);
        expect(n.line).toContain(`${coord.tzolkin.tone} ${coord.tzolkin.nawal}`);
        // The title is built from the tone name + the day-sign's English name.
        expect(n.title).toContain(coord.tzolkin.english.toUpperCase());
    });

    test('consecutive days read distinctly (tone + nawal both advance)', () => {
        const a = originDayNameForDate('2026-06-24');
        const b = originDayNameForDate('2026-06-25');
        expect(a.title).not.toBe(b.title);
    });
});
