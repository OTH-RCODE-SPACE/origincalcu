import { describe, test, expect } from 'bun:test';
import { cosmicCoordinate } from '../core/coordinate.js';
import { readingFromCoordinate } from '../core/reading.js';
import { bookChapters } from '../core/language/book.js';
import { mintOriginName, composeBookNarrative, buildRelationsPartII, bondChapterMarkdown } from '../core/language/compose.js';

// The shared composer both backends call — core/profile.js (markdown vault)
// and core/store.js (Postgres vault). Storage-agnostic by construction (no fs,
// no admin()), so this is the one place the "close the seam" guarantee can be
// tested without a live Supabase project: whatever passes here, both weave
// paths get for free.

const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
const london = cosmicCoordinate('1990-06-15', '12:00', 'London', 0);
const reading = readingFromCoordinate(manila, { interpret: true });
const openai = { kind: 'openai', baseUrl: 'http://oracle.test', model: 'deep', apiKey: null };

describe('mintOriginName', () => {
    test('no ceremony, no remint → grammar name, never consults the oracle', async () => {
        const realFetch = globalThis.fetch;
        globalThis.fetch = async () => { throw new Error('the oracle must not be called'); };
        try {
            const named = await mintOriginName({ name: 'Aria', coord: manila });
            expect(named.namedBy).toBe('grammar');
            expect(named.title).toBeTruthy();
        } finally { globalThis.fetch = realFetch; }
    });

    test('a title collision with the circle falls back to a kin-suffixed variant', async () => {
        const grammarOnly = await mintOriginName({ name: 'Aria', coord: manila });
        const named = await mintOriginName({ name: 'Aria', coord: manila, forbiddenTitles: [grammarOnly.title] });
        expect(named.title).not.toBe(grammarOnly.title);
        expect(named.title).toContain('OF KIN');
    });

    test('a collision even after the kin suffix falls back to CALLED <name>', async () => {
        const grammarOnly = await mintOriginName({ name: 'Aria', coord: manila });
        const kinned = `${grammarOnly.title} OF KIN ${manila.tzolkin.kin}`;
        const named = await mintOriginName({ name: 'Aria', coord: manila, forbiddenTitles: [grammarOnly.title, kinned] });
        expect(named.title).toContain('CALLED ARIA');
    });
});

describe('composeBookNarrative', () => {
    test('no ceremony → skeleton, no oracle call', async () => {
        const realFetch = globalThis.fetch;
        globalThis.fetch = async () => { throw new Error('the oracle must not be called'); };
        try {
            const composed = await composeBookNarrative({ reading });
            expect(composed.authoredBy).toBe('skeleton');
            expect(composed.narrative).toContain('## The Confirmed Self');
        } finally { globalThis.fetch = realFetch; }
    });

    test('priorNarrative is cloth — returned verbatim, zero oracle calls', async () => {
        let calls = 0;
        const realFetch = globalThis.fetch;
        globalThis.fetch = async () => { calls++; throw new Error('should not be reached'); };
        try {
            const prior = { narrative: '## Kept As Is\n\nUntouched.', authoredBy: 'oracle', model: 'deep' };
            const composed = await composeBookNarrative({ reading, ceremony: true, priorNarrative: prior });
            expect(composed).toEqual({ narrative: prior.narrative, authoredBy: 'oracle', model: 'deep' });
            expect(calls).toBe(0);
        } finally { globalThis.fetch = realFetch; }
    });

    test('ceremony + a clean oracle re-voicing is authored', async () => {
        const chapters = bookChapters(reading);
        const realFetch = globalThis.fetch;
        globalThis.fetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(chapters.map(c => ({ theme: c.theme, prose: c.text }))) } }] }) });
        process.env.ORACLE_BASE_URL = openai.baseUrl;
        process.env.ORACLE_MODEL = openai.model;
        try {
            const composed = await composeBookNarrative({ reading, ceremony: true });
            expect(composed.authoredBy).toBe('oracle');
            expect(composed.narrative).toContain('## The Confirmed Self');
        } finally {
            globalThis.fetch = realFetch;
            delete process.env.ORACLE_BASE_URL;
            delete process.env.ORACLE_MODEL;
        }
    });
});

describe('buildRelationsPartII (storage-agnostic circle chapters)', () => {
    test('an empty circle yields no chapter', () => {
        expect(buildRelationsPartII(manila, [])).toBe('');
    });

    test('one chapter per circle member, in their relation\'s register', () => {
        const circle = [
            { name: 'Bram', relation: 'Lover', coord: london, memory: null },
            { name: 'Cleo', relation: 'Colleague', coord: london, memory: null },
        ];
        const md = buildRelationsPartII(manila, circle);
        expect(md).toContain('# Part II — The Circle');
        expect(md).toContain('## Bram — Lover');
        expect(md).toContain('## Cleo — Colleague');
        const loverPara = md.slice(md.indexOf('## Bram — Lover'), md.indexOf('## Cleo — Colleague'));
        expect(loverPara.toLowerCase()).toMatch(/charge|union|attraction|polarity/);
    });

    test('memory: null is silent (no lived-memory clause) — the account-mode shape', () => {
        const chapter = bondChapterMarkdown(manila, { name: 'Bram', relation: 'Lover', coord: london, memory: null });
        expect(chapter).not.toMatch(/walked \d+ days? beside/i);
    });

    test('an injected memory produces the lived-memory clause — proves memory injection works, not just fs disk reads', () => {
        const chapter = bondChapterMarkdown(manila, {
            name: 'Bram', relation: 'Lover', coord: london,
            memory: { count: 3, dates: ['2026-07-01', '2026-06-20'] },
        });
        expect(chapter).toMatch(/walked 3 days beside Bram/i);
        expect(chapter).toContain('2026-07-01');
    });
});
