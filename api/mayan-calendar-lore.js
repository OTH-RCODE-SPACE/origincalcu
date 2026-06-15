/**
 * Mayan calendar lore — the Long Count and the Haab', the two cycles that
 * complete the Maya count alongside the 260-day Tzolk'in (Chol Q'ij).
 *
 * The LONG COUNT is linear time: days tallied from the creation date
 * (13 Aug 3114 BCE, GMT correlation JDN 584283), written
 * baktun.katun.tun.winal.kin. The HAAB' is the 365-day "vague year": 18 months
 * of 20 days, closed by the WAYEB' — the five "nameless days," an ominous
 * threshold between years.
 */

export const LONG_COUNT_LORE = {
    title: 'The Long Count · Hun Ab',
    summary: 'Linear time — every day counted from the creation of this world-age. Five nested units, each twenty of the next (save the winal of eighteen), so a date reads baktun.katun.tun.winal.kin.',
    creation: '4 Ajaw 8 Kumk\'u — 13 Aug 3114 BCE (proleptic Gregorian), written 13.0.0.0.0.',
    units: [
        { unit: "K'in", cn: '', days: 1, of: 'one day' },
        { unit: 'Winal', days: 20, of: '20 k\'in' },
        { unit: 'Tun', days: 360, of: '18 winal — a 360-day count' },
        { unit: "K'atun", days: 7200, of: '20 tun (~19.7 years)' },
        { unit: "B'ak'tun", days: 144000, of: '20 k\'atun (~394 years)' },
    ],
    baktunNote: 'On 21 Dec 2012 the count completed 13 b\'ak\'tun (1,872,000 days) and rolled to 13.0.0.0.0 — not an ending, but the turning of a great cycle.',
};

// Brief gloss of the 18 Haab' months plus the Wayeb'.
export const HAAB_LORE = {
    Pop: 'the mat — authority, the seating of the year',
    Wo: 'the black conjuration — night, the jaguar',
    Sip: 'the red conjuration — the hunt, error',
    "Sotz'": 'the bat — the cave, descent',
    Sek: 'the sky and earth, the bee',
    Xul: 'the dog — the end, the descent of the sun',
    "Yaxk'in": 'the new/green sun — dry season, ripening',
    Mol: 'the gathering — water, jade',
    "Ch'en": 'the well — the black, the moon, caves',
    Yax: 'the green — first, the blue-green of renewal',
    Sak: 'the white — the frog, dawn',
    Keh: 'the deer — the red, the hunt',
    Mak: 'the cover — enclosing, the turtle',
    "K'ank'in": 'the yellow sun — ripening, the dog-underworld',
    Muwan: 'the owl — the screech-owl, clouds, rain',
    Pax: 'the drum — sowing, the great planting',
    "K'ayab": 'the turtle / song — the ripening, harvest',
    "Kumk'u": 'the granary — the ripened maize stored',
    Wayeb: 'the five nameless days — the dangerous threshold of the year',
};

/**
 * The Wayeb' (Uayeb) — the five "nameless days" (days 360–364 of the Haab').
 * The found reference the user asked for: the primary ethnohistoric source is
 * Diego de Landa's *Relación de las cosas de Yucatán* (c. 1566), describing the
 * year-renewal ("year-bearer") ceremonies and the dread of these days.
 */
export const WAYEB_LORE = {
    name: "Wayeb' (Uayeb)",
    meaning: 'The five days that close the 365-day Haab\', outside the eighteen named months — "the days without name."',
    character: 'An ominous, liminal time: the Maya held that the threshold between the mortal and divine worlds thinned, and malevolent forces could cross over. A period of caution, fasting, and stillness before the new year was "seated."',
    customs: 'People stayed home, avoided important work, did not wash or comb their hair, and made offerings — waiting out the danger until the new Haab\' began on 1 Pop with its year-bearer.',
    reference: {
        primary: 'Diego de Landa, *Relación de las cosas de Yucatán* (c. 1566) — the colonial-era account of the Maya new-year and Wayeb\' (Uayeb) ceremonies.',
        sources: [
            { title: 'Relación de las cosas de Yucatán', author: 'Diego de Landa (c. 1566)', note: 'Primary ethnohistoric source on the Wayeb\'/year-bearer rites.', url: 'https://www.gutenberg.org/ebooks/search/?query=relacion+yucatan' },
            { title: 'Reading the Maya Glyphs', author: 'Michael D. Coe & Mark Van Stone', note: 'Standard handbook — the Haab\', Wayeb\', and Calendar Round.', url: null },
            { title: 'Haab\' — Wikipedia', author: '', note: 'Overview of the 365-day count and the Wayeb\'.', url: 'https://en.wikipedia.org/wiki/Haab%CA%BC' },
        ],
    },
};
