/**
 * Vimshottari Dasha — the 120-year planetary period system of Jyotish.
 *
 * The Moon's position in its birth nakshatra determines the starting
 * planetary period (Mahadasha). Each of the nine grahas rules a fixed
 * number of years, and they cycle in a set order:
 *
 *   Ketu 7 · Venus 20 · Sun 6 · Moon 10 · Mars 7 · Rahu 18 ·
 *   Jupiter 16 · Saturn 19 · Mercury 17   = 120 years total
 *
 * Within each Mahadasha, the same nine lords cycle as Antardashas
 * (sub-periods), each proportional to its base allotment. The result is
 * a complete timeline from birth through 120 years — the predictive
 * backbone of Vedic astrology.
 */

import { NAKSHATRAS } from './logic.js';

const DASHA_LORDS = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
const DASHA_YEARS = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const TOTAL_YEARS = 120;

const DAY_MS = 86400000;

/** The nakshatra lord sequence: each group of 3 nakshatras shares a lord. */
function nakshatraLordIndex(nakshatraIndex) {
    return nakshatraIndex % 9;
}

/** The next lord in the cycle. */
function nextLord(lord) {
    return DASHA_LORDS[(DASHA_LORDS.indexOf(lord) + 1) % 9];
}

/** Add decimal years to an ISO date string; returns an ISO date string. */
function addYears(dateStr, decimalYears) {
    const d = new Date(dateStr + 'T00:00:00Z');
    const result = new Date(d.getTime() + decimalYears * 365.2422 * DAY_MS);
    return result.toISOString().slice(0, 10);
}

/**
 * Compute the full Vimshottari timeline from a Vedic reading.
 *
 * Returns the birth nakshatra's lord, the elapsed/remaining balance at
 * birth (as a fraction of the lord's total years), the Mahadasha
 * sequence with start/end dates, the current Mahadasha + Antardasha for
 * "now" (or a given date), and the Antardashas within the current period.
 */
export function vimshottariDasha(vedic, referenceDate) {
    const moonNak = vedic.moon?.nakshatra;
    if (!moonNak || typeof moonNak.index !== 'number') return null;

    const nakIdx = moonNak.index;
    const lordIdx = nakshatraLordIndex(nakIdx);
    const birthLord = DASHA_LORDS[lordIdx];
    const lordTotal = DASHA_YEARS[birthLord];

    // How far the Moon has traveled into its nakshatra (0–1).
    const nakArc = 360 / 27;
    const traversed = moonNak.degreeInto / nakArc;
    const remainingFraction = 1 - traversed;

    // The balance of the birth lord's period at the moment of birth.
    const balanceYears = lordTotal * remainingFraction;

    // Build the Mahadasha timeline: the birth lord's remaining portion,
    // then each subsequent lord's full allotment, cycling through 120 years.
    const periods = [];
    let cursor = vedic.moment?.date || `${new Date().toISOString().slice(0, 10)}`;
    let lord = birthLord;
    let isBirthPeriod = true;

    for (let i = 0; i < 9; i++) {
        const years = isBirthPeriod ? balanceYears : DASHA_YEARS[lord];
        const start = cursor;
        const end = addYears(cursor, years);
        periods.push({
            lord,
            years: Number(years.toFixed(3)),
            start: start.slice(0, 10),
            end,
            isBirthPeriod,
        });
        cursor = end;
        lord = nextLord(lord);
        isBirthPeriod = false;
    }

    // Find the current Mahadasha.
    const now = referenceDate || new Date().toISOString().slice(0, 10);
    const currentMaha = periods.find(p => now >= p.start && now < p.end)
        || periods[periods.length - 1];

    // Compute Antardashas within the current Mahadasha.
    let antardashaTimeline = [];
    let currentAntar = null;
    if (currentMaha) {
        const mahaLord = currentMaha.lord;
        const mahaTotal = currentMaha.years;
        let subCursor = currentMaha.start;
        let subLord = mahaLord;

        for (let i = 0; i < 9; i++) {
            const subYears = mahaTotal * (DASHA_YEARS[subLord] / TOTAL_YEARS);
            const subEnd = addYears(subCursor, subYears);
            const entry = {
                lord: subLord,
                years: Number(subYears.toFixed(3)),
                start: subCursor.slice(0, 10),
                end: subEnd,
            };
            antardashaTimeline.push(entry);
            if (now >= entry.start && now < entry.end) currentAntar = entry;
            subCursor = subEnd;
            subLord = nextLord(subLord);
        }
    }

    return {
        birthNakshatra: { name: moonNak.name, pada: moonNak.pada, lord: birthLord },
        balanceAtBirth: {
            lord: birthLord,
            yearsRemaining: Number(balanceYears.toFixed(3)),
            totalYears: lordTotal,
            elapsedFraction: Number(traversed.toFixed(4)),
        },
        mahadashas: periods,
        current: {
            mahadasha: currentMaha ? { lord: currentMaha.lord, start: currentMaha.start, end: currentMaha.end } : null,
            antardasha: currentAntar ? { lord: currentAntar.lord, start: currentAntar.start, end: currentAntar.end } : null,
            antardashas: antardashaTimeline,
        },
    };
}
