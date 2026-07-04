import { describe, test, expect, beforeAll, afterAll, afterEach } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { cosmicCoordinate } from '../core/coordinate.js';
import { originName, nameFields } from '../core/person-name.js';
import { validateMintedName, fieldWhitelist, oracleProvider, mintName } from '../core/language/oracle.js';

const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);

describe('The grammar floor — originName', () => {
    test('is deterministic: same coordinate, same name', () => {
        expect(originName(manila)).toEqual(originName(manila));
    });

    test('title and epithet trace to the field set (nothing invented)', () => {
        const n = originName(manila);
        const whitelist = fieldWhitelist(nameFields(manila));
        // The grammar is a lawful minter of itself: it passes its own gate.
        expect(validateMintedName(n, nameFields(manila)).ok).toBe(true);
        // Spot-check a load-bearing word really came from a field.
        expect(whitelist.has('bird')).toBe(true); // nawalEnglish for Tz'ikin
    });

    test('degrades gracefully — a bare tzolkin still names', () => {
        const n = originName({ tzolkin: { tone: 4, nawal: "Tz'ikin", english: 'Bird', kin: 95 } });
        expect(n.title).toContain('BIRD');
        expect(typeof n.epithet).toBe('string');
        expect(n.line).toContain('kin 95');
    });

    test('an empty coordinate names without throwing', () => {
        const n = originName({});
        expect(n.title).toBeTruthy();
        expect(n.line).toBe('');
    });
});

describe('The honesty gate — validateMintedName', () => {
    const fields = nameFields(manila);

    test('accepts a name built only of field words and connectives', () => {
        const legal = { title: 'THE SELF-EXISTING BIRD WHO TURNS DOUBT TO DISCERNMENT', epithet: 'Freedom given Form', essence: 'A Projector of the deep Water.' };
        expect(validateMintedName(legal, fields).ok).toBe(true);
    });

    test('rejects an invented archetype', () => {
        const invented = { title: 'THE SHIMMERING PHOENIX OF ETERNAL DAWN', epithet: 'Freedom', essence: 'A Projector.' };
        const check = validateMintedName(invented, fields);
        expect(check.ok).toBe(false);
        expect(check.reason).toMatch(/invented word/);
    });

    test('rejects over-long parts and malformed shapes', () => {
        expect(validateMintedName({ title: 'BIRD'.repeat(40), epithet: '', essence: '' }, fields).ok).toBe(false);
        expect(validateMintedName(null, fields).ok).toBe(false);
        expect(validateMintedName({ epithet: 'x', essence: 'y' }, fields).ok).toBe(false);
    });
});

describe('The oracle — provider resolution', () => {
    test('OpenAI-compatible vars win, then Anthropic, then null', () => {
        expect(oracleProvider({ ORACLE_BASE_URL: 'http://x', ORACLE_MODEL: 'm' }).kind).toBe('openai');
        expect(oracleProvider({ ANTHROPIC_API_KEY: 'sk' }).kind).toBe('anthropic');
        expect(oracleProvider({})).toBe(null);
    });

    test('the openai provider strips a trailing slash and carries the key', () => {
        const p = oracleProvider({ ORACLE_BASE_URL: 'http://x/', ORACLE_MODEL: 'm', ORACLE_API_KEY: 'k' });
        expect(p.baseUrl).toBe('http://x');
        expect(p.apiKey).toBe('k');
    });
});

describe('The ceremony — mintName with a stubbed OpenAI-compatible oracle', () => {
    const realFetch = globalThis.fetch;
    afterEach(() => { globalThis.fetch = realFetch; });

    const openaiProvider = { kind: 'openai', baseUrl: 'http://oracle.test', model: 'deep', apiKey: null };
    const reply = (obj) => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(obj) } }] }) });

    test('keeps a validated mint and reports the model', async () => {
        globalThis.fetch = async () => reply({ title: 'THE SELF-EXISTING BIRD', epithet: 'Freedom given Form', essence: 'A Projector of the deep Water.' });
        const minted = await mintName(nameFields(manila), { provider: openaiProvider });
        expect(minted.title).toBe('THE SELF-EXISTING BIRD');
        expect(minted.model).toBe('deep');
    });

    test('an invented name fails validation both attempts → null (caller falls to grammar)', async () => {
        let calls = 0;
        globalThis.fetch = async () => { calls++; return reply({ title: 'THE SHIMMERING PHOENIX', epithet: 'x', essence: 'y' }); };
        const minted = await mintName(nameFields(manila), { provider: openaiProvider });
        expect(minted).toBe(null);
        expect(calls).toBe(2); // one mint, one re-mint, then silence
    });

    test('a network error is a quiet ceremony, never a throw', async () => {
        globalThis.fetch = async () => { throw new Error('down'); };
        expect(await mintName(nameFields(manila), { provider: openaiProvider })).toBe(null);
    });

    test('no provider → the ceremony is not held', async () => {
        expect(await mintName(nameFields(manila), { provider: null })).toBe(null);
    });
});

describe('Weave integration — bestowed once, never on reweave', () => {
    let tmpVault;
    const realFetch = globalThis.fetch;
    let weaveProfile;
    let fetchCalls = 0;

    beforeAll(async () => {
        tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'origin-name-'));
        process.env.ORIGIN_LORE_DIR = tmpVault;
        process.env.ORACLE_BASE_URL = 'http://oracle.test';
        process.env.ORACLE_MODEL = 'deep';
        ({ weaveProfile } = await import('../core/profile.js'));
    });
    afterAll(() => {
        globalThis.fetch = realFetch;
        delete process.env.ORIGIN_LORE_DIR;
        delete process.env.ORACLE_BASE_URL;
        delete process.env.ORACLE_MODEL;
        fs.rmSync(tmpVault, { recursive: true, force: true });
    });

    test('a ceremony mints an oracle name; a reweave keeps it and never calls the oracle', async () => {
        // The oracle answers with a validated name built from Manila's fields.
        globalThis.fetch = async () => { fetchCalls++; return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify({ title: 'THE SELF-EXISTING BIRD', epithet: 'Freedom given Form', essence: 'A Projector of the deep Water.' }) } }] }) }; };

        const first = await weaveProfile({ name: 'Aria', date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 }, { ceremony: true });
        expect(first.originName.namedBy).toBe('oracle');
        expect(first.originName.title).toBe('THE SELF-EXISTING BIRD');
        const note = fs.readFileSync(first.profile, 'utf-8');
        expect(note).toContain('origin-name: THE SELF-EXISTING BIRD');
        expect(note).toContain('named-by: oracle');
        expect(note).toContain('named-model: deep');
        const afterFirst = fetchCalls;

        // Reweave WITHOUT ceremony — reads the stored name back, oracle untouched.
        const second = await weaveProfile({ name: 'Aria', date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 });
        expect(second.originName.title).toBe('THE SELF-EXISTING BIRD');
        expect(second.originName.namedBy).toBe('oracle');
        expect(fetchCalls).toBe(afterFirst); // zero oracle calls on reweave
    });

    test('when the oracle fails validation, the grammar names — still once', async () => {
        globalThis.fetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify({ title: 'THE INVENTED CHIMERA', epithet: 'x', essence: 'y' }) } }] }) });
        const r = await weaveProfile({ name: 'Bram', date: '1990-06-15', time: '12:00', city: 'London', timezone: 0 }, { ceremony: true });
        expect(r.originName.namedBy).toBe('grammar');
        expect(r.originName.title).toContain('THE');
    });
});
