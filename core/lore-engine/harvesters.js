/**
 * Lore Engine — harvesters.
 * Gather public web sources into the local cache (_sources/web/), each as
 * a JSON file with title, url, license and plain text. Harvesting is
 * polite (sequential, cached) and resumable: existing cache files are
 * never re-fetched unless force is set.
 */

import fs from 'fs';
import path from 'path';
import { webDir } from './corpus.js';

const UA = 'ORIGIN-CODEX lore engine (personal research vault; contact: local)';

const cachePath = (id) => path.join(webDir(), `${id}.json`);

function save(id, record) {
    fs.mkdirSync(webDir(), { recursive: true });
    fs.writeFileSync(cachePath(id), JSON.stringify(record, null, 1));
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Polite: pace requests and back off on 429.
async function fetchText(url) {
    for (let attempt = 0; attempt < 4; attempt++) {
        await sleep(attempt === 0 ? 1200 : 4000 * attempt);
        const res = await fetch(url, { headers: { 'User-Agent': UA } });
        if (res.status === 429) continue;
        if (!res.ok) throw new Error(`${res.status} ${url}`);
        return res.text();
    }
    throw new Error(`429 (rate limited after retries) ${url}`);
}

/** Strip the worst of wikitext down to readable prose. */
export function cleanWikitext(s) {
    let t = String(s);
    for (let i = 0; i < 4; i++) t = t.replace(/\{\{[^{}]*\}\}/g, ' ');
    return t
        .replace(/<ref[^>]*\/>/g, ' ')
        .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\[\[(?:File|Image):[^\]]*\]\]/gi, ' ')
        .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1')
        .replace(/\[\[([^\]]*)\]\]/g, '$1')
        .replace(/'''?/g, '')
        .replace(/^[|!{}].*$/gm, ' ')
        .replace(/[ \t]+/g, ' ');
}

/** Wikipedia REST summary for one topic. Returns true if harvested. */
export async function harvestWikiSummary(topic, { force = false } = {}) {
    const id = `wiki-${topic.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
    if (!force && fs.existsSync(cachePath(id))) return 'cached';
    try {
        const raw = await fetchText(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`);
        const j = JSON.parse(raw);
        if (!j.extract) return 'empty';
        save(id, {
            title: `Wikipedia: ${j.title}`,
            url: j.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(topic)}`,
            license: 'CC BY-SA 4.0',
            text: j.extract,
        });
        return 'fetched';
    } catch (e) {
        return `failed (${e.message.slice(0, 60)})`;
    }
}

/** Full wikitext of one Wikipedia page, cleaned to prose. */
export async function harvestWikiPage(page, { force = false } = {}) {
    const id = `wikipage-${page.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`;
    if (!force && fs.existsSync(cachePath(id))) return 'cached';
    try {
        const raw = await fetchText(`https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(page)}&prop=wikitext&format=json&formatversion=2`);
        const wikitext = JSON.parse(raw)?.parse?.wikitext;
        if (!wikitext) return 'empty';
        save(id, {
            title: `Wikipedia: ${page.replace(/_/g, ' ')}`,
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page)}`,
            license: 'CC BY-SA 4.0',
            text: cleanWikitext(wikitext),
        });
        return 'fetched';
    } catch (e) {
        return `failed (${e.message.slice(0, 60)})`;
    }
}

/** Legge's I Ching translation (public domain) from Project Gutenberg. */
export async function harvestLeggeIChing({ force = false } = {}) {
    const id = 'gutenberg-legge-iching';
    if (!force && fs.existsSync(cachePath(id))) return 'cached';
    const candidates = [
        'https://www.gutenberg.org/cache/epub/16434/pg16434.txt',
        'https://www.gutenberg.org/files/16434/16434-0.txt',
    ];
    for (const url of candidates) {
        try {
            const text = await fetchText(url);
            if (!/Project Gutenberg/i.test(text)) continue;
            save(id, {
                title: 'The I Ching (tr. James Legge, 1899)',
                url,
                license: 'public domain (Project Gutenberg #16434)',
                text,
            });
            return 'fetched';
        } catch { /* try next mirror */ }
    }
    return 'failed (no mirror reachable)';
}

/** The default harvest set: everything the vault's rooms can cite. */
export const DEFAULT_TOPICS = [
    'Aries (astrology)', 'Taurus (astrology)', 'Gemini (astrology)', 'Cancer (astrology)',
    'Leo (astrology)', 'Virgo (astrology)', 'Libra (astrology)', 'Scorpio (astrology)',
    'Sagittarius (astrology)', 'Capricorn (astrology)', 'Aquarius (astrology)', 'Pisces (astrology)',
    "Tzolk'in", 'Maya calendar', 'Maya religion',
    'I Ching', 'Hexagram (I Ching)', 'King Wen sequence',
    'Human Design', 'Gene Keys',
    'Planets in astrology', 'Astrological sign',
    'Kabbalah', 'Sefirot',
    'Medicine wheel', 'Numerology',
];

export const DEFAULT_PAGES = [
    'List_of_hexagrams_of_the_I_Ching',
    "Tzolk'in",
];

export async function harvestAll({ force = false } = {}) {
    const report = [];
    for (const t of DEFAULT_TOPICS) {
        report.push([`summary: ${t}`, await harvestWikiSummary(t, { force })]);
    }
    for (const p of DEFAULT_PAGES) {
        report.push([`page: ${p}`, await harvestWikiPage(p, { force })]);
    }
    report.push(['gutenberg: Legge I Ching', await harvestLeggeIChing({ force })]);
    return report;
}

/** Parse the cached hexagram-list page into { n: prose } for all 64. */
export function hexagramSections() {
    const file = cachePath('wikipage-list-of-hexagrams-of-the-i-ching');
    if (!fs.existsSync(file)) return {};
    const { text } = JSON.parse(fs.readFileSync(file, 'utf-8'));
    const out = {};
    const parts = text.split(/=+\s*Hexagram (\d+)\s*=+/);
    for (let i = 1; i < parts.length; i += 2) {
        const n = Number(parts[i]);
        const body = parts[i + 1].replace(/\s+/g, ' ').trim();
        if (n >= 1 && n <= 64 && body.length > 40) out[n] = body.slice(0, 1200);
    }
    return out;
}
