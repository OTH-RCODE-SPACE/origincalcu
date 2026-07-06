/**
 * The oracle — the Naming Ceremony's voice. (PLAN-MYTHOGRAPHERS-QUILL)
 *
 * Doctrine: the oracle speaks only at a weaving, only from given fields, and
 * its words are checked before they are kept. It renders, never interprets —
 * it receives the traceable lore fields (nameFields, core/person-name.js) and
 * fuses them into music. Validation, not the model, owns honesty: every
 * load-bearing word of the output must come from the field set; a failure is
 * one re-mint, then the deterministic grammar names the person instead.
 *
 * Provider resolution (env, in order):
 *   1. ORACLE_BASE_URL + ORACLE_MODEL (+ ORACLE_API_KEY) — any
 *      OpenAI-compatible endpoint: DeepSeek, z.ai/GLM, OpenRouter, or a local
 *      Ollama (which keeps the network doctrine unamended).
 *   2. ANTHROPIC_API_KEY — the official SDK, claude-opus-4-8, structured
 *      output so validation is mechanical.
 *   3. Neither — null: the ceremony silently uses the grammar. Never an
 *      error, never a prompt.
 *
 * Zero oracle calls in the read path; zero on re-weave. The caller
 * (weaveProfile) enforces mint-once; this module only speaks when asked.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot } from '../vault.js';

// Connective grammar the oracle may own — everything else must trace to a
// lore field. Kept deliberately small: the tighter this list, the stronger
// the honesty gate.
const CONNECTIVES = new Set([
    'the', 'a', 'an', 'and', 'of', 'who', 'whose', 'that', 'this',
    'to', 'from', 'toward', 'towards', 'into', 'in', 'on', 'under', 'over',
    'through', 'between', 'beneath', 'within', 'by', 'with', 'as', 'at',
    'is', 'was', 'are', 'be', 'born', 'given', 'turns', 'turned', 'turning',
    'becomes', 'became', 'becoming', 'carries', 'carried', 'carrying',
    'walks', 'walking', 'rises', 'rising', 'moves', 'moving', 'learns',
    'learning', 'keeps', 'keeping', 'holds', 'holding', 'speaks', 'speaking',
    'one', 'their', 'its', 'her', 'his', 'they', 'them',
    'tone', 'gate', 'kin', 'moon', 'mansion', 'shelters', 'crossing',
    'deep', 'still', 'first', 'light', 'dark', 'sky', 'earth', 'water',
    'fire', 'air', 'not', 'but', 'yet', 'until', 'when', 'where', 'every',
    'each', 'all', 'no', 'nor', 'so', 'for', 'or',
]);

const tokenize = (s) => (String(s || '').toLowerCase().match(/[a-z][a-z'’-]*/g) || [])
    .map(w => w.replace(/['’]s$/, ''));

/** The whitelist a minted name is checked against: every word of every field. */
export function fieldWhitelist(fields) {
    const set = new Set();
    for (const v of Object.values(fields || {})) {
        for (const w of tokenize(v)) set.add(w);
    }
    return set;
}

/**
 * Doctrine rule 2 as a predicate. Every word longer than two letters must be
 * a field word or a connective; lengths must hold; the title must exist.
 * Returns { ok, reason }.
 */
export function validateMintedName(minted, fields, { maxTitle = 90, maxEpithet = 140, maxEssence = 480 } = {}) {
    if (!minted || typeof minted !== 'object') return { ok: false, reason: 'not an object' };
    const { title, epithet, essence } = minted;
    if (!title || typeof title !== 'string') return { ok: false, reason: 'no title' };
    if (typeof epithet !== 'string' || typeof essence !== 'string') return { ok: false, reason: 'missing parts' };
    if (title.length > maxTitle) return { ok: false, reason: 'title too long' };
    if (epithet.length > maxEpithet) return { ok: false, reason: 'epithet too long' };
    if (essence.length > maxEssence) return { ok: false, reason: 'essence too long' };
    const whitelist = fieldWhitelist(fields);
    for (const part of [title, epithet, essence]) {
        for (const w of tokenize(part)) {
            if (w.length <= 2) continue;
            if (whitelist.has(w) || CONNECTIVES.has(w)) continue;
            return { ok: false, reason: `invented word: ${w}` };
        }
    }
    return { ok: true };
}

/** Which oracle can speak, per the env. Null means the grammar names alone. */
export function oracleProvider(env = process.env) {
    if (env.ORACLE_BASE_URL && env.ORACLE_MODEL) {
        return { kind: 'openai', baseUrl: env.ORACLE_BASE_URL.replace(/\/$/, ''), model: env.ORACLE_MODEL, apiKey: env.ORACLE_API_KEY || null };
    }
    if (env.ANTHROPIC_API_KEY) {
        return { kind: 'anthropic', model: 'claude-opus-4-8' };
    }
    return null;
}

// ── Provider config from the vault (PLAN-THE-BINDING B1) ────────────────────
// `.oracle.json` beside the vault holds the same keys the env would carry
// (ORACLE_BASE_URL, ORACLE_MODEL, ORACLE_API_KEY, ANTHROPIC_API_KEY), written
// from Settings and gitignored. Env vars win over the file, so a Fly secret
// or a test's process.env always outranks a saved config. Read per call —
// the file is tiny and Settings edits must take effect without a restart.
export const oracleConfigPath = () => path.join(writeRoot(), '.oracle.json');

export function loadOracleConfig() {
    try {
        const raw = fs.readFileSync(oracleConfigPath(), 'utf-8');
        const cfg = JSON.parse(raw);
        return (cfg && typeof cfg === 'object') ? cfg : {};
    } catch { return {}; }
}

/** The live resolution: file config beneath, present env vars on top. */
export function resolveOracleProvider(env = process.env) {
    const file = loadOracleConfig();
    const merged = { ...file };
    for (const k of ['ORACLE_BASE_URL', 'ORACLE_MODEL', 'ORACLE_API_KEY', 'ANTHROPIC_API_KEY']) {
        if (env[k]) merged[k] = env[k];
    }
    return oracleProvider(merged);
}

const NAME_SCHEMA = {
    type: 'object',
    properties: {
        title: { type: 'string', description: 'The mythic name, in capitals, e.g. THE SELF-EXISTING BIRD WHO TURNS DOUBT TO DISCERNMENT' },
        epithet: { type: 'string', description: 'One short line beneath the title' },
        essence: { type: 'string', description: 'One to three woven sentences' },
    },
    required: ['title', 'epithet', 'essence'],
    additionalProperties: false,
};

function buildPrompt(fields, forbidden = []) {
    const given = Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== undefined && v !== null && v !== ''));
    const vow = forbidden.length
        ? `\nTHE VOW OF UNIQUENESS: these titles are already borne in this circle and may not be given again, nor near-echoed:\n${forbidden.map(t => `- ${t}`).join('\n')}\n`
        : '';
    return `You are the Mythographer of a codex, holding a naming ceremony. From the fields below — a person's computed natal lore — fuse a mythic, archetypal name. Compression is the art: a true name fuses several fields into one image; it never merely lists them.

THE LAW OF THE CEREMONY: every meaningful word you use MUST appear in the fields below (connective words like "the", "who", "under", "given", "turns" are yours). Do not invent archetypes, epithets, places, or qualities. Do not paraphrase a field — use its own words.
${vow}
FIELDS:
${JSON.stringify(given, null, 1)}

Return ONLY a JSON object: {"title": "...", "epithet": "...", "essence": "..."}.
- title: the name itself, in capitals, at most 80 characters.
- epithet: one short line, at most 120 characters.
- essence: one to three sentences, at most 400 characters, second person is welcome.`;
}

/** Strip code fences and parse the first JSON object found. Null on failure. */
function parseMinted(text) {
    if (!text) return null;
    const cleaned = String(text).replace(/```(?:json)?/gi, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start < 0 || end <= start) return null;
    try { return JSON.parse(cleaned.slice(start, end + 1)); } catch { return null; }
}

async function callOpenAICompatible(provider, prompt, { maxTokens = 500 } = {}) {
    const res = await fetch(`${provider.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(provider.apiKey ? { Authorization: `Bearer ${provider.apiKey}` } : {}),
        },
        body: JSON.stringify({
            model: provider.model,
            max_tokens: maxTokens,
            messages: [{ role: 'user', content: prompt }],
        }),
    });
    if (!res.ok) throw new Error(`oracle ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || '';
}

async function callAnthropic(provider, prompt, { schema = NAME_SCHEMA, maxTokens = 1000 } = {}) {
    // Lazy import: no key → the SDK is never loaded.
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    const client = new Anthropic();
    const response = await client.messages.create({
        model: provider.model,
        max_tokens: maxTokens,
        // Structured output when the shape is fixed (naming); free text when the
        // book returns a variable array validated by hand.
        ...(schema ? { output_config: { format: { type: 'json_schema', schema } } } : {}),
        messages: [{ role: 'user', content: prompt }],
    });
    const block = (response.content || []).find(b => b.type === 'text');
    return block?.text || '';
}

// Titles compare stripped of case and outer punctuation — "The Bird." and
// "THE BIRD" are the same name for the vow of uniqueness.
const titleKey = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// ── The Book authored (PLAN-THE-BINDING B2) ─────────────────────────────────
// Ordinary prose connectives the book-authoring oracle may use beyond the
// skeleton's own words — enough to weave sentences, never enough to smuggle in
// an archetype. Load-bearing nouns must still come from the skeleton text.
const NARRATIVE = new Set([
    'you', 'your', 'yours', 'yourself', 'here', 'there', 'then', 'now', 'thus',
    'because', 'while', 'where', 'which', 'what', 'how', 'why', 'these', 'those',
    'both', 'either', 'neither', 'again', 'still', 'once', 'even', 'only', 'also',
    'never', 'always', 'often', 'sometimes', 'never', 'perhaps', 'may', 'might',
    'can', 'will', 'would', 'should', 'must', 'do', 'does', 'did', 'have', 'has',
    'had', 'make', 'makes', 'made', 'let', 'lets', 'say', 'says', 'said', 'call',
    'called', 'come', 'comes', 'came', 'go', 'goes', 'went', 'stand', 'stands',
    'stood', 'find', 'finds', 'found', 'know', 'knows', 'knew', 'live', 'lives',
    'lived', 'meet', 'meets', 'met', 'refuse', 'refuses', 'refused', 'work',
    'works', 'worked', 'wants', 'want', 'part', 'place', 'thing', 'way', 'ways',
    'like', 'unlike', 'against', 'about', 'across', 'along', 'around', 'before',
    'after', 'behind', 'beyond', 'inside', 'outside', 'without', 'upon', 'off',
    'out', 'up', 'down', 'back', 'together', 'apart', 'itself', 'themselves',
    'something', 'someone', 'nothing', 'everything', 'oldest', 'true', 'own',
    'more', 'most', 'less', 'least', 'many', 'few', 'much', 'same', 'other',
    'this', 'point', 'road', 'roads', 'door', 'story', 'stories', 'old',
]);

/**
 * The book's honesty gate: every number in the authored chapter must appear in
 * the skeleton, and every word longer than two letters must be a skeleton word,
 * a connective, or ordinary narrative vocabulary. The oracle re-voices; it may
 * not invent an archetype, a gift, a gate, or a number. Returns { ok, reason }.
 */
// Prose re-voices, so a word matches its source by stem — "carrying",
// "carries", "carry" are one word for the honesty gate. Naming stays exact
// (its validator is untouched); only the book tolerates conjugation.
const stem = (w) => w.replace(/(ingly|edly|ing|ed|es|ly|s)$/,'').replace(/i$/, 'y');

export function validateAuthoredChapter(prose, sourceText, { max = 1400 } = {}) {
    if (!prose || typeof prose !== 'string') return { ok: false, reason: 'no prose' };
    if (prose.length > max) return { ok: false, reason: 'too long' };
    const sourceNums = new Set(String(sourceText).match(/\d+/g) || []);
    for (const n of prose.match(/\d+/g) || []) {
        if (!sourceNums.has(n)) return { ok: false, reason: `invented number: ${n}` };
    }
    const allowed = new Set([...tokenize(sourceText), ...CONNECTIVES, ...NARRATIVE].map(stem));
    for (const w of tokenize(prose)) {
        if (w.length <= 2) continue;
        if (allowed.has(stem(w))) continue;
        return { ok: false, reason: `invented word: ${w}` };
    }
    return { ok: true };
}

function buildBookPrompt(chapters) {
    return `You are the Mythographer of a codex, authoring a Book of Origin. Below are its chapters, each already composed from the person's true lore. Re-voice each chapter as continuous, mythic prose — the register of an old storyteller, addressed to the person as "you". Weave the sentences; deepen the music; keep every chapter to one flowing paragraph.

THE LAW OF THE CEREMONY: use ONLY the words and numbers already present in each chapter (ordinary connective words are yours). Invent no new archetype, gift, gate, number, place, or quality. Do not add facts. You are re-voicing, not re-reading.

CHAPTERS:
${JSON.stringify(chapters.map(c => ({ theme: c.theme, text: c.text })), null, 1)}

Return ONLY a JSON array, one object per chapter in the same order: [{"theme": "...", "prose": "..."}]. Each prose at most 1200 characters.`;
}

/**
 * Author the book: one oracle call re-voicing the skeleton chapters, each
 * validated against its own source; a failed chapter keeps its skeleton prose,
 * so a bad mint costs music, never truth. Returns an array of
 * { theme, prose, authored } (authored=false where the skeleton stood), or
 * null if there is no oracle at all. Never throws.
 */
export async function authorBook(chapters, { provider = resolveOracleProvider() } = {}) {
    if (!provider || !chapters?.length) return null;
    let minted = null;
    try {
        const raw = provider.kind === 'anthropic'
            ? await callAnthropic(provider, buildBookPrompt(chapters), { schema: null, maxTokens: 4000 })
            : await callOpenAICompatible(provider, buildBookPrompt(chapters), { maxTokens: 4000 });
        minted = parseMintedArray(raw);
    } catch { /* a failed ceremony is a quiet one */ }
    const byTheme = new Map((minted || []).map(c => [c.theme, c.prose]));
    return chapters.map(c => {
        const prose = byTheme.get(c.theme);
        const ok = prose && validateAuthoredChapter(prose, c.text).ok;
        return ok
            ? { theme: c.theme, prose: prose.trim(), authored: true }
            : { theme: c.theme, prose: c.text, authored: false };
    });
}

/** Parse the first JSON array of objects from a model reply. Null on failure. */
function parseMintedArray(text) {
    if (!text) return null;
    const cleaned = String(text).replace(/```(?:json)?/gi, '').trim();
    const start = cleaned.indexOf('[');
    const end = cleaned.lastIndexOf(']');
    if (start < 0 || end <= start) return null;
    try { const a = JSON.parse(cleaned.slice(start, end + 1)); return Array.isArray(a) ? a : null; } catch { return null; }
}

/**
 * Hold the ceremony: one mint, one validation, one re-mint on failure, then
 * silence. `forbidden` is the vow of uniqueness — titles already borne in
 * the circle; a colliding mint counts as a failed attempt. Returns
 * { title, epithet, essence, model } or null (caller falls back to the
 * grammar). Never throws — a failed ceremony is a quiet one.
 */
export async function mintName(fields, { provider = resolveOracleProvider(), attempts = 2, forbidden = [] } = {}) {
    if (!provider) return null;
    const taken = new Set(forbidden.map(titleKey));
    const prompt = buildPrompt(fields, forbidden);
    for (let i = 0; i < attempts; i++) {
        try {
            const raw = provider.kind === 'anthropic'
                ? await callAnthropic(provider, prompt)
                : await callOpenAICompatible(provider, prompt);
            const minted = parseMinted(raw);
            const check = validateMintedName(minted, fields);
            if (check.ok && !taken.has(titleKey(minted.title))) {
                return { title: minted.title.trim(), epithet: minted.epithet.trim(), essence: minted.essence.trim(), model: provider.model };
            }
        } catch { /* a failed ceremony is a quiet one */ }
    }
    return null;
}
