import { describe, test, expect } from 'bun:test';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { computeBlueprint } from '../core/profile.js';

// Guards the schema-drift class of bug that once broke every account-mode
// weave: computeBlueprint().fields grew nakshatra/moon_rashi/dasha_lord keys
// (Vedic depth), but the profiles table had no columns for them, so PostgREST
// 500'd the insert. store.upsertPerson now strips those three before writing.
// This test fails if a new blueprint field appears without either a matching
// column (in a migration) or an entry in DROPPED below.

const here = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(here, '..', 'supabase', 'migrations');

// Blueprint keys upsertPerson intentionally does NOT persist (no column, unread).
const DROPPED = new Set(['nakshatra', 'moon_rashi', 'dasha_lord']);

/** Column names on public.profiles, gathered from the CREATE TABLE + ALTERs. */
function profilesColumns() {
    const cols = new Set();
    const sql = fs.readdirSync(migrationsDir)
        .filter(f => f.endsWith('.sql'))
        .map(f => fs.readFileSync(path.join(migrationsDir, f), 'utf-8'))
        .join('\n');

    // CREATE TABLE ... profiles ( ... ) — take the first identifier of each line.
    const create = sql.match(/create table[^(]*\bprofiles\b[^(]*\(([\s\S]*?)\n\);/i);
    if (create) {
        for (const line of create[1].split('\n')) {
            const m = line.trim().match(/^([a-z_]+)\s/);
            if (m && !['create', 'unique', 'primary', 'constraint'].includes(m[1])) cols.add(m[1]);
        }
    }
    // alter table public.profiles add column [if not exists] <name>
    for (const m of sql.matchAll(/alter table[^;]*\bprofiles\b[\s\S]*?add column(?:\s+if not exists)?\s+([a-z_]+)/gi)) {
        cols.add(m[1]);
    }
    return cols;
}

describe('store column contract', () => {
    test('every persisted blueprint field has a profiles column', () => {
        const cols = profilesColumns();
        expect(cols.has('kin')).toBe(true);      // sanity: parser found real columns
        expect(cols.has('groups')).toBe(true);   // sanity: ALTERs are picked up

        const { fields } = computeBlueprint({
            date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8,
        });
        const missing = Object.keys(fields).filter(k => !cols.has(k) && !DROPPED.has(k));
        expect(missing).toEqual([]);
    });

    test('the dropped fields are still emitted (so the strip stays necessary)', () => {
        const { fields } = computeBlueprint({
            date: '1987-03-03', time: '06:00', city: 'Manila', timezone: 8,
        });
        for (const k of DROPPED) expect(k in fields).toBe(true);
    });
});
