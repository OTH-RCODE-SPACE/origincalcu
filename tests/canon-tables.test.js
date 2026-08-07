import { describe, test, expect } from 'bun:test';
import { NAWAL_LORE } from '../lore/nawal-lore.js';
import { NUMEROLOGY_LORE } from '../lore/numerology-lore.js';
import { cosmicCoordinate } from '../core/coordinate.js';
import { nameFields } from '../core/person-name.js';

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
});

describe('person-name yields structured fields, not prose', () => {
    // nameFields is the data half of the old naming module; the prose
    // composers moved back to OriginCodex (Task 9c). Every value here must
    // be a number or a short label — this is the boundary, asserted.
    test('every field is hard data or a short label', () => {
        const c = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
        const f = nameFields(c);
        expect(f).toEqual(nameFields(c));            // deterministic
        expect(f.kin).toBe(95);
        expect(f.nawal).toBe("Tz'ikin");
        for (const [k, v] of Object.entries(f)) {
            if (typeof v !== 'string') continue;
            expect(v.length, `${k} is prose`).toBeLessThanOrEqual(40);
            // Matches the spec's operating definition exactly, including a
            // value that merely ENDS in sentence punctuation — the earlier
            // regex missed that case and could have passed a short sentence.
            expect(v, `${k} is prose`).not.toMatch(/[.!?]\s|[.!?]$|—|;/);
        }
    });
});
