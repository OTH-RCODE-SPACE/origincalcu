/**
 * ORIGIN-LORE vault bridge — the read-back half of the weave.
 * The Obsidian vault is the authorable source of lore: at startup the
 * engine loads frontmatter overrides from spine notes, so editing
 * "12 Standstill.md" changes what the next Book of Origin says.
 */

import fs from 'fs';
import path from 'path';
import os from 'os';

/**
 * Resolve where the lore vault lives. In a dev checkout it's the in-repo
 * ORIGIN-LORE beside the calculator. In a packaged .app (read-only bundle)
 * that path doesn't exist, so fall back to a per-user writable location.
 * ORIGIN_LORE_DIR overrides writes (see writeRoot) but not where authored
 * lore is read from, so tests can redirect writes to a temp vault.
 */
function resolveVaultDir() {
    const inRepo = path.join(import.meta.dir, '..', '..', 'ORIGIN-LORE');
    if (fs.existsSync(inRepo)) return inRepo;
    const base = process.platform === 'darwin'
        ? path.join(os.homedir(), 'Library', 'Application Support', 'ORIGIN-CODEX')
        : path.join(os.homedir(), '.origin-codex');
    const dir = path.join(base, 'ORIGIN-LORE');
    fs.mkdirSync(dir, { recursive: true });
    return dir;
}

export const VAULT_DIR = resolveVaultDir();

// Where generated notes (people, weavings, journal, habits) are written.
// Honors ORIGIN_LORE_DIR at call time so tests can redirect to a temp vault
// without disturbing where the engine reads lore from.
export const writeRoot = () => process.env.ORIGIN_LORE_DIR || VAULT_DIR;

/** Minimal flat-frontmatter parser (key: value lines between --- fences). */
export function parseFrontmatter(text) {
    const m = String(text).match(/^---\n([\s\S]*?)\n---/);
    if (!m) return {};
    const out = {};
    let listKey = null;
    for (const line of m[1].split('\n')) {
        const item = line.match(/^\s+-\s+(.*)$/);
        if (item && listKey) {
            out[listKey].push(item[1].trim());
            continue;
        }
        const kv = line.match(/^([\w-]+):\s*(.*)$/);
        if (!kv) continue;
        const [, key, value] = kv;
        if (value === '') {
            out[key] = [];
            listKey = key;
        } else {
            out[key] = value.trim();
            listKey = null;
        }
    }
    return out;
}

/**
 * Axis definitions from the vault's language/ room: { axis -> { axis, values,
 * map, tension } }. The correspondence tables and tension prose that used to
 * be hardcoded in the lenses and detectors live here as authorable notes, so
 * the language of the codex is itself lore. `map`, `tension` and `values` are
 * JSON-encoded in the note frontmatter (the flat parser leaves them as
 * strings; we parse them here). Missing room = empty map; every consumer keeps
 * a built-in fallback, so the codex works with no vault at all.
 */
let _axesCache = null;
export function loadAxes(dir) {
    const isDefault = dir === undefined;
    if (isDefault && _axesCache) return _axesCache;
    const root = dir || path.join(VAULT_DIR, 'language');
    const axes = {};
    if (fs.existsSync(root)) {
        const json = (s) => {
            if (s === undefined || s === null) return undefined;
            if (typeof s !== 'string') return s;
            try { return JSON.parse(s); } catch { return undefined; }
        };
        for (const file of fs.readdirSync(root)) {
            if (!file.endsWith('.md')) continue;
            const f = parseFrontmatter(fs.readFileSync(path.join(root, file), 'utf-8'));
            if (!f.axis) continue;
            axes[f.axis] = {
                axis: f.axis,
                values: json(f.values),
                map: json(f.map),
                tension: json(f.tension),
            };
        }
    }
    if (isDefault) _axesCache = axes;
    return axes;
}

/**
 * Spine overrides from the vault: { number -> { gateName, theme, hexagram,
 * shadow, gift, siddhi, rudd: {...} } }. Missing vault = empty map; the
 * engine falls back to its built-in lore.
 */
export function loadSpineOverrides(dir = path.join(VAULT_DIR, 'spine')) {
    const overrides = {};
    if (!fs.existsSync(dir)) return overrides;
    for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith('.md')) continue;
        const f = parseFrontmatter(fs.readFileSync(path.join(dir, file), 'utf-8'));
        const n = Number(f.number);
        if (!Number.isInteger(n) || n < 1 || n > 64) continue;
        overrides[n] = {
            gateName: f['gate-name'],
            theme: f.theme,
            hexagram: f.hexagram,
            shadow: f.shadow,
            gift: f.gift,
            siddhi: f.siddhi,
            rudd: { shadow: f['rudd-shadow'], gift: f['rudd-gift'], siddhi: f['rudd-siddhi'] },
        };
    }
    return overrides;
}
