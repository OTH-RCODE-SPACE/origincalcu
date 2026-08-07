import { describe, test, expect } from 'bun:test';
import { NAWAL_LORE } from '../lore/nawal-lore.js';
import { NUMEROLOGY_LORE } from '../lore/numerology-lore.js';
import { originDayName } from '../core/day-name.js';
import { cosmicCoordinate } from '../core/coordinate.js';
import { originName } from '../core/person-name.js';

describe('canonical lore tables carry labels, not meanings', () => {
    test('NAWAL_LORE has 20 nawals with labels and no meaning field', () => {
        expect(Object.keys(NAWAL_LORE).length).toBe(20);
        expect(NAWAL_LORE.Imox.medicine).toBe('Intuition');
        expect(NAWAL_LORE.Imox.gift).toBe('Vision');
        expect(NAWAL_LORE.Imox.meaning).toBeUndefined();
    });

    test('NUMEROLOGY_LORE keeps tones and drops roots', () => {
        expect(NUMEROLOGY_LORE.tones).toBeDefined();
        expect(NUMEROLOGY_LORE.roots).toBeUndefined();
    });

    test('originDayName no longer emits toneMeaning', () => {
        const coord = cosmicCoordinate('2001-06-15', '12:00', null, 0);
        const d = originDayName(coord);
        expect(d.toneMeaning).toBeUndefined();
    });
});

describe('person-name computes from a coordinate without lore prose', () => {
    // person-name.js is exported by the package but its original test was
    // oracle-coupled and did not travel. This is the engine-only floor:
    // the module must import cleanly and produce deterministic values.
    test('originName is deterministic and carries no prose', () => {
        const c = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
        const a = originName(c);
        const b = originName(c);
        expect(a).toEqual(b);
        expect(a.toneMeaning).toBeUndefined();
    });
});
