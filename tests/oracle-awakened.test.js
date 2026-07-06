import { describe, test, expect, beforeAll, afterAll, afterEach } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { cosmicCoordinate } from '../core/coordinate.js';
import { nameFields } from '../core/person-name.js';
import { mintName, loadOracleConfig, resolveOracleProvider, oracleConfigPath } from '../core/language/oracle.js';

const manila = cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
const openai = { kind: 'openai', baseUrl: 'http://oracle.test', model: 'deep', apiKey: null };
const reply = (obj) => ({ ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(obj) } }] }) });

// Legal names built purely from Manila's fields — only the arrangement differs.
const NAME_A = { title: 'THE SELF-EXISTING BIRD', epithet: 'Freedom given Form', essence: 'A Projector of the deep Water.' };
const NAME_B = { title: 'THE BIRD OF DEEP WATER', epithet: 'Freedom given Form', essence: 'A Projector born under the New Moon.' };

describe('The vow of uniqueness — mintName with forbidden titles', () => {
    const realFetch = globalThis.fetch;
    afterEach(() => { globalThis.fetch = realFetch; });

    test('a colliding mint is a failed attempt; the re-mint may succeed', async () => {
        let calls = 0;
        globalThis.fetch = async () => { calls++; return reply(calls === 1 ? NAME_A : NAME_B); };
        const minted = await mintName(nameFields(manila), { provider: openai, forbidden: [NAME_A.title] });
        expect(calls).toBe(2);
        expect(minted.title).toBe(NAME_B.title);
    });

    test('collisions compare stripped of case and punctuation', async () => {
        globalThis.fetch = async () => reply(NAME_A);
        const minted = await mintName(nameFields(manila), { provider: openai, forbidden: ['the self existing bird.'] });
        expect(minted).toBe(null); // both attempts collide
    });

    test('the prompt names the taken titles', async () => {
        let promptSeen = '';
        globalThis.fetch = async (url, init) => {
            promptSeen = JSON.parse(init.body).messages[0].content;
            return reply(NAME_B);
        };
        await mintName(nameFields(manila), { provider: openai, forbidden: [NAME_A.title] });
        expect(promptSeen).toContain('VOW OF UNIQUENESS');
        expect(promptSeen).toContain(NAME_A.title);
    });
});

describe('The saved oracle — .oracle.json beneath, env on top', () => {
    let tmpVault;
    beforeAll(() => {
        tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'oracle-cfg-'));
        process.env.ORIGIN_LORE_DIR = tmpVault;
    });
    afterAll(() => {
        delete process.env.ORIGIN_LORE_DIR;
        fs.rmSync(tmpVault, { recursive: true, force: true });
    });

    test('a missing file is an empty config; a saved file resolves a provider', () => {
        expect(loadOracleConfig()).toEqual({});
        fs.writeFileSync(oracleConfigPath(), JSON.stringify({ ORACLE_BASE_URL: 'http://saved', ORACLE_MODEL: 'glm' }));
        expect(resolveOracleProvider({}).model).toBe('glm');
        expect(resolveOracleProvider({}).kind).toBe('openai');
    });

    test('env vars outrank the file', () => {
        fs.writeFileSync(oracleConfigPath(), JSON.stringify({ ORACLE_BASE_URL: 'http://saved', ORACLE_MODEL: 'glm' }));
        const p = resolveOracleProvider({ ORACLE_BASE_URL: 'http://env', ORACLE_MODEL: 'deep' });
        expect(p.baseUrl).toBe('http://env');
        expect(p.model).toBe('deep');
    });

    test('a corrupt file is silence, never a throw', () => {
        fs.writeFileSync(oracleConfigPath(), 'not json');
        expect(loadOracleConfig()).toEqual({});
        expect(resolveOracleProvider({})).toBe(null);
    });
});

describe('The grammar distinguishes itself — no two titles in a circle alike', () => {
    let tmpVault, weaveProfile;
    beforeAll(async () => {
        tmpVault = fs.mkdtempSync(path.join(os.tmpdir(), 'unique-names-'));
        process.env.ORIGIN_LORE_DIR = tmpVault;
        ({ weaveProfile } = await import('../core/profile.js'));
    });
    afterAll(() => {
        delete process.env.ORIGIN_LORE_DIR;
        fs.rmSync(tmpVault, { recursive: true, force: true });
    });

    test('same chart, three people: kin clause, then the called-name clause', async () => {
        const birth = { date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8 };
        const a = await weaveProfile({ name: 'Aria', ...birth });
        const b = await weaveProfile({ name: 'Bram', ...birth });
        const c = await weaveProfile({ name: 'Cleo', ...birth });
        expect(b.originName.title).toBe(`${a.originName.title} OF KIN ${manila.tzolkin.kin}`);
        expect(c.originName.title).toContain('CALLED CLEO');
        const titles = [a, b, c].map(r => r.originName.title);
        expect(new Set(titles).size).toBe(3);
        // Reweave keeps every distinguished name verbatim — cloth, not sound.
        const b2 = await weaveProfile({ name: 'Bram', ...birth });
        expect(b2.originName.title).toBe(b.originName.title);
    });
});
