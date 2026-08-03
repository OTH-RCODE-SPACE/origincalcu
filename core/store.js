/**
 * Account-scoped data store — the Postgres backing for a user's vault.
 *
 * Replaces the single global markdown vault (core/profile.js's filesystem
 * functions) with per-account rows in Supabase. The astrology *compute* still
 * lives in core/profile.js (computeBlueprint, pairBond, formatBondSummary) — we
 * only change where the structured profile/bond data is stored.
 *
 * Every function takes `accountId` first and only ever touches that account's
 * rows; RLS in the database is the second line of defence.
 */

import { admin } from './supabase.js';
import { computeBlueprint, pairBond, formatBondSummary, normalizeGroups } from './profile.js';
import { questionByKey } from './language/attested.js';
import { mintOriginName, composeBookNarrative, buildRelationsPartII } from './language/compose.js';
import { skeletonNarrative } from './language/book.js';
import { cosmicCoordinate } from './coordinate.js';
import { buildBookMarkdown } from './weave.js';
import { renderRelationsChapter } from '../api/interpret.js';

const TABLE = 'profiles';

/** Map a DB row to the exact object shape the UI + compute expect (listPeople). */
function rowToPerson(row) {
    return {
        id: row.id,
        name: row.name,
        title: row.title || null,
        date: row.birth_date,
        time: row.birth_time,
        birthplace: row.birthplace,
        anchorCity: row.anchor_city || row.birthplace || null,
        anchorTz: Number(row.anchor_tz ?? 0),
        anchored: row.anchored || null,
        kin: Number(row.kin),
        tone: Number(row.tone),
        nawal: row.nawal,
        hdType: row.hd_type,
        authority: row.authority,
        sunGate: Number(row.sun_gate),
        moonPhase: row.moon_phase || null,
        // The ORIGIN Name ceremony's result, composed at weave time by
        // upsertPerson and kept in computed.book.named — flat fields here,
        // matching the markdown vault's listPeople() shape (see rowToPerson's
        // sibling in profile.js). null until the first weave completes.
        originName: row.computed?.book?.named?.title || null,
        originEpithet: row.computed?.book?.named?.epithet || null,
        originEssence: row.computed?.book?.named?.essence || null,
        namedBy: row.computed?.book?.named?.namedBy || null,
        relation: row.relation || null,
        groups: Array.isArray(row.groups) ? row.groups : [],
        isSelf: !!row.is_self,
        linkedAccountId: row.linked_account_id || null,
        systems: Array.isArray(row.systems) ? row.systems : [],
        resonances: Number(row.resonances),
        dissonances: Number(row.dissonances),
        bonds: row.computed?.bonds || [],
    };
}

/** Recompute a coordinate from the stored birth data (cheap; avoids jsonb bloat). */
function coordOf(row) {
    return cosmicCoordinate(row.birth_date, row.birth_time, row.anchor_city || row.birthplace, Number(row.anchor_tz ?? 0));
}

async function rawRows(accountId) {
    const { data, error } = await admin().from(TABLE).select('*').eq('account_id', accountId);
    if (error) throw new Error(`store.listPeople: ${error.message}`);
    return data || [];
}

/** Every profile in this account's vault, in the listPeople() shape. */
export async function listPeople(accountId) {
    const rows = await rawRows(accountId);
    return rows.map(rowToPerson).sort((a, b) => a.name.localeCompare(b.name));
}

/** One profile by name (case-sensitive, as stored). */
export async function getPerson(accountId, name) {
    const { data, error } = await admin()
        .from(TABLE).select('*').eq('account_id', accountId).eq('name', name).maybeSingle();
    if (error) throw new Error(`store.getPerson: ${error.message}`);
    return data ? rowToPerson(data) : null;
}

/**
 * Generate a person's Book of Origin markdown on the fly from stored birth
 * data — the per-account equivalent of the filesystem weave, with no files
 * written. Recomputes the coordinate, reading, and Part II circle chapters
 * fresh (bonds change), but reads the ORIGIN Name and narrative as cloth from
 * computed.book — composed once at upsertPerson time, same as the markdown
 * vault's authored-fence doctrine.
 */
export async function generateBook(accountId, name) {
    const rows = await rawRows(accountId);
    const me = rows.find(r => r.name === name);
    if (!me) return null;
    const { coord, reading } = computeBlueprint(birthInputFromPerson(rowToPerson(me)));
    const coords = new Map(rows.map(r => [r.id, r.id === me.id ? coord : coordOf(r)]));
    // ponytail: account-mode journals don't record per-person mentions yet
    // (the fs vault's bondMemory reads that off disk), so lived-memory clauses
    // stay silent here — same visible behaviour as a keeper with no journal.
    const circle = rows.filter(r => r.id !== me.id).map(r => ({
        name: r.name, relation: r.relation, coord: coords.get(r.id), memory: null,
    }));
    const book = me.computed?.book || null;
    const relationsChapter = buildRelationsPartII(coord, circle)
        || renderRelationsChapter({ isSelf: !!me.is_self, rows: circle.map(o => ({ name: o.name, relation: o.relation, ...pairBond(coord, o.coord) })) });
    // A row written before this composer existed has no computed.book yet;
    // fall back to a bare skeleton rather than a blank book.
    const narrative = book?.narrative || skeletonNarrative(reading);
    return buildBookMarkdown({ name, narrative, relations: relationsChapter, coordinate: coord, reading, authoredBy: book?.authoredBy || 'skeleton', authoredModel: book?.model || null });
}

/** The account's Self profile (the centre of their circle), or null. */
export async function getSelf(accountId) {
    const { data, error } = await admin()
        .from(TABLE).select('*').eq('account_id', accountId).eq('is_self', true).maybeSingle();
    if (error) throw new Error(`store.getSelf: ${error.message}`);
    return data ? rowToPerson(data) : null;
}

/** The birth-data input that recreates a stored person (for mirroring across vaults). */
export function birthInputFromPerson(p) {
    return {
        name: p.name, title: p.title || null,
        date: p.date, time: p.time, city: p.birthplace,
        near: p.anchorCity, timezone: p.anchorTz, systems: p.systems,
    };
}

/**
 * Add or update a person from birth data, computing their blueprint, then
 * reweave bonds across the vault. `input` mirrors weaveProfile's args.
 *
 * The ORIGIN Name and Book narrative are composed here too (core/language/
 * compose.js — the same composer the markdown vault uses) and kept in
 * computed.book as cloth: an existing oracle-authored name/narrative is read
 * back verbatim, never re-minted or re-authored, exactly like a filesystem
 * reweave. `ceremony` is always offered, same as the markdown vault's own
 * façade (core/vault-access.js legacyVault) — cloth is what actually gates
 * whether the oracle is consulted, not this flag. `remint: true` (the naming
 * ceremony held again — see remintPerson below) forces both past that cloth:
 * the oracle speaks again for the name and a fresh book is authored, mirroring
 * weaveProfile's own `remint` flag exactly.
 */
export async function upsertPerson(accountId, input, { remint = false } = {}) {
    const { name, title, relation = null } = input;
    if (!name) throw new Error('A name is required.');
    const { isoDate, anchor, anchored, fields, coord, reading } = computeBlueprint(input);

    // computeBlueprint also emits nakshatra/moon_rashi/dasha_lord, but the
    // profiles table has no columns for them — PostgREST 500s on an unknown
    // column, which is what blocked every account-mode weave. Nothing reads
    // them back (rowToPerson ignores them), so drop them here.
    // ponytail: if listing ever needs to filter on these, add a migration for
    // the three columns and map them in rowToPerson — until then they're dead weight.
    const { nakshatra, moon_rashi, dasha_lord, ...columns } = fields;

    const rows = await rawRows(accountId);
    const existing = rows.find(r => r.name === name) || null;
    const priorBook = remint ? null : (existing?.computed?.book || null);
    const forbiddenTitles = rows
        .filter(r => r.name !== name)
        .map(r => r.computed?.book?.named?.title)
        .filter(Boolean);

    const named = priorBook?.named
        || await mintOriginName({ name, coord, forbiddenTitles, ceremony: true, remint });
    const priorNarrative = priorBook?.authoredBy === 'oracle'
        ? { narrative: priorBook.narrative, authoredBy: priorBook.authoredBy, model: priorBook.model }
        : null;
    const { narrative, authoredBy, model } = await composeBookNarrative({ reading, ceremony: true, remint, priorNarrative });

    const row = {
        account_id: accountId,
        name,
        title: title || null,
        birth_date: isoDate,
        birth_time: input.time || null,
        birthplace: input.city || null,
        anchor_city: anchor || null,
        anchored: anchored ? anchor : null,
        ...columns,                // kin, tone, nawal, hd_type, authority, sun_gate, moon_phase, anchor_tz, systems, resonances, dissonances
        relation: relation || null,
        linked_account_id: input.linkedAccountId || null,
        computed: { ...(existing?.computed || {}), book: { named, narrative, authoredBy, model } },
        updated_at: new Date().toISOString(),
    };

    // Update the existing person of this name in the account, or insert a new
    // one — an explicit upsert so we don't depend on a DB-level (account,name)
    // constraint being present.
    const db = admin();
    const { error } = existing
        ? await db.from(TABLE).update(row).eq('id', existing.id)
        : await db.from(TABLE).insert(row);
    if (error) throw new Error(`store.upsertPerson: ${error.message}`);

    if (relation === 'Self') await setRelation(accountId, name, 'Self');
    await reweaveBonds(accountId);
    const person = await getPerson(accountId, name);
    // The ceremony reveal (the Journey's North step) needs the full named
    // object ({title, epithet, essence, ...}), not the flat title string
    // listPeople()/getPerson() report elsewhere — same dual shape the
    // markdown vault's weaveProfile already returns.
    return { ...person, originName: named };
}

/**
 * Hold the naming ceremony again for one already-woven person — the
 * account-mode twin of core/profile.js's remintPerson. Rebuilds their weave
 * input from their own stored birth data (the caller only needs a name) and
 * upserts with `remint: true`.
 */
export async function remintPerson(accountId, name) {
    const person = await getPerson(accountId, name);
    if (!person) throw new Error('No such person to rename.');
    // birthInputFromPerson omits relation and linkedAccountId (it's for
    // coordinate mirroring, not a full round-trip) — carry both explicitly so
    // a remint can't silently demote the account's Self, clear a
    // Lover/Sister/etc. relation, or sever a connected-account link.
    const input = { ...birthInputFromPerson(person), relation: person.relation, linkedAccountId: person.linkedAccountId };
    const result = await upsertPerson(accountId, input, { remint: true });
    return result.originName;
}

/**
 * Assign (or clear) a person's relation. Setting Self demotes any previous Self
 * — there is one centre per account. Returns the relation map.
 */
export async function setRelation(accountId, name, relation) {
    const db = admin();
    if (relation === 'Self') {
        // demote the current Self, if any
        await db.from(TABLE).update({ is_self: false, relation: null })
            .eq('account_id', accountId).eq('is_self', true);
        const { error } = await db.from(TABLE)
            .update({ is_self: true, relation: 'Self' })
            .eq('account_id', accountId).eq('name', name);
        if (error) throw new Error(`store.setRelation: ${error.message}`);
    } else {
        const { error } = await db.from(TABLE)
            .update({ is_self: false, relation: relation || null })
            .eq('account_id', accountId).eq('name', name);
        if (error) throw new Error(`store.setRelation: ${error.message}`);
    }
    const rows = await rawRows(accountId);
    return rows.map(r => ({ name: r.name, relation: r.relation }));
}

/**
 * The Weaver's Account testimony, stored under the profile's `computed` jsonb
 * (survives reweave, which preserves existing computed keys). Keyed by each
 * question's unique key, mirroring the filesystem frontmatter path.
 */
export async function readAttested(accountId, name) {
    const { data } = await admin().from(TABLE)
        .select('computed').eq('account_id', accountId).eq('name', name).maybeSingle();
    return data?.computed?.attested || {};
}

export async function setAttested(accountId, name, key, value) {
    const q = questionByKey(key);
    if (!q) throw new Error(`Unknown attested question "${key}"`);
    if (value != null && !q.options.some(o => o.value === value)) {
        throw new Error(`Unknown value "${value}" for question "${key}"`);
    }
    const db = admin();
    const { data, error: selErr } = await db.from(TABLE)
        .select('id, computed').eq('account_id', accountId).eq('name', name).maybeSingle();
    if (selErr) throw new Error(`store.setAttested(lookup): ${selErr.message}`);
    if (!data) throw new Error(`No profile named "${name}" in the vault`);
    const attested = { ...(data.computed?.attested || {}) };
    if (value == null) delete attested[key];
    else attested[key] = value;
    const computed = { ...(data.computed || {}), attested };
    const { error } = await db.from(TABLE).update({ computed }).eq('id', data.id);
    if (error) throw new Error(`store.setAttested: ${error.message}`);
    return attested;
}

/** Set a person's custom groups (arbitrary tags). Returns the cleaned groups. */
export async function setGroups(accountId, name, groups) {
    const clean = normalizeGroups(groups);
    const { error } = await admin().from(TABLE)
        .update({ groups: clean }).eq('account_id', accountId).eq('name', name);
    if (error) throw new Error(`store.setGroups: ${error.message}`);
    return clean;
}

/** Remove a person and their bonds from the vault. */
export async function deletePerson(accountId, name) {
    const { error } = await admin().from(TABLE)
        .delete().eq('account_id', accountId).eq('name', name);
    if (error) throw new Error(`store.deletePerson: ${error.message}`);
    await reweaveBonds(accountId);
}

/**
 * Recompute every pairwise Void Bond in the account's vault and persist:
 *   - each profile's display bonds list (computed.bonds → listPeople shape), and
 *   - the bonds table rows that weight the constellation graph.
 */
export async function reweaveBonds(accountId) {
    const db = admin();
    const rows = await rawRows(accountId);
    if (!rows.length) return 0;

    // recompute coordinates once each
    const coords = new Map(rows.map(r => [r.id, coordOf(r)]));
    const byId = new Map(rows.map(r => [r.id, r]));

    // refresh each profile's display bonds list
    for (const r of rows) {
        const me = coords.get(r.id);
        const bonds = rows
            .filter(o => o.id !== r.id)
            .map(o => {
                const b = pairBond(me, coords.get(o.id));
                return { with: o.name, summary: formatBondSummary({ ...b, name: o.name, relation: o.relation }) };
            });
        const computed = { ...(r.computed || {}), bonds };
        await db.from(TABLE).update({ computed }).eq('id', r.id);
    }

    // rebuild the bonds table (graph edges), de-duped by unordered pair
    await db.from('bonds').delete().eq('account_id', accountId);
    const edges = [];
    const seen = new Set();
    for (const a of rows) {
        for (const b of rows) {
            if (a.id === b.id) continue;
            const key = [a.id, b.id].sort().join('|');
            if (seen.has(key)) continue;
            seen.add(key);
            const pb = pairBond(coords.get(a.id), coords.get(b.id));
            edges.push({
                account_id: accountId,
                profile_a: a.id,
                profile_b: b.id,
                bond_group: bondGroup(byId.get(a.id), byId.get(b.id)),
                score: pb.shared,
                summary: formatBondSummary({ ...pb, name: b.name }),
            });
        }
    }
    if (edges.length) {
        const { error } = await db.from('bonds').insert(edges);
        if (error) throw new Error(`store.reweaveBonds(bonds): ${error.message}`);
    }
    return rows.length;
}

/**
 * Classify a bond into the constellation's three groups, mirroring the UI's
 * Blood / Heart / Road colouring derived from relation kinship.
 */
function bondGroup(a, b) {
    const kin = new Set(['Father', 'Mother', 'Sister', 'Brother']);
    const heart = new Set(['Lover']);
    const rels = [a.relation, b.relation];
    if (rels.some(r => kin.has(r))) return 'Blood';
    if (rels.some(r => heart.has(r))) return 'Heart';
    return 'Road';
}

/**
 * Ensure an accounts row exists (the auth trigger normally handles this).
 * Uses ignoreDuplicates so it only seeds defaults on first insert — it must
 * never overwrite an account's later-edited display_name/avatar.
 */
export async function ensureAccount(user) {
    const { error } = await admin().from('accounts').upsert({
        id: user.id,
        display_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email || null,
        avatar_url: user.user_metadata?.avatar_url || null,
        provider: user.app_metadata?.provider || null,
    }, { onConflict: 'id', ignoreDuplicates: true });
    if (error) throw new Error(`store.ensureAccount: ${error.message}`);
}

/** Read an account's row. select('*') is tolerant of the discoverable column
 *  not existing yet (before the 0002 migration); it defaults to discoverable. */
export async function getAccount(accountId) {
    const { data, error } = await admin()
        .from('accounts').select('*').eq('id', accountId).maybeSingle();
    if (error) throw new Error(`store.getAccount: ${error.message}`);
    if (!data) return null;
    return {
        id: data.id, display_name: data.display_name, avatar_url: data.avatar_url,
        provider: data.provider, discoverable: data.discoverable ?? true,
    };
}

/** Update editable account fields: display name, avatar, discoverability. */
export async function updateAccount(accountId, { displayName, avatarUrl, discoverable }) {
    const patch = {};
    if (displayName !== undefined) patch.display_name = String(displayName).trim() || null;
    if (avatarUrl !== undefined) patch.avatar_url = String(avatarUrl).trim() || null;
    if (discoverable !== undefined) patch.discoverable = !!discoverable;
    if (!Object.keys(patch).length) return getAccount(accountId);
    const { error } = await admin().from('accounts').update(patch).eq('id', accountId);
    if (error) throw new Error(`store.updateAccount: ${error.message}`);
    return getAccount(accountId);
}

/** Permanently delete the account and everything it owns (cascades from auth.users). */
export async function deleteAccount(accountId) {
    const { error } = await admin().auth.admin.deleteUser(accountId);
    if (error) throw new Error(`store.deleteAccount: ${error.message}`);
}

// ── Per-account journal (only the authored text; the stamp is recomputed) ────
export async function journalGet(accountId, date) {
    const { data, error } = await admin()
        .from('journals').select('text').eq('account_id', accountId).eq('date', date).maybeSingle();
    if (error) throw new Error(`store.journalGet: ${error.message}`);
    return data?.text || '';
}

export async function journalSet(accountId, date, text) {
    const db = admin();
    const trimmed = String(text || '').trim();
    if (!trimmed) {
        const { error } = await db.from('journals').delete().eq('account_id', accountId).eq('date', date);
        if (error) throw new Error(`store.journalSet(delete): ${error.message}`);
        return '';
    }
    const { error } = await db.from('journals')
        .upsert({ account_id: accountId, date, text: trimmed, updated_at: new Date().toISOString() }, { onConflict: 'account_id,date' });
    if (error) throw new Error(`store.journalSet: ${error.message}`);
    return trimmed;
}

/** The dates this account has written, newest first. */
export async function journalDates(accountId) {
    const { data, error } = await admin()
        .from('journals').select('date').eq('account_id', accountId).order('date', { ascending: false });
    if (error) throw new Error(`store.journalDates: ${error.message}`);
    return (data || []).map(r => r.date);
}
