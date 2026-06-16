/**
 * Connect — the social layer between real accounts.
 *
 * People discover each other, send bond requests (the `connections` graph),
 * and once accepted each side gets a mirror profile of the other's Self woven
 * into their vault (so the cross-account bond shows up in the constellation).
 * Plus 1:1 chat (`messages`).
 *
 * Every function takes `accountId` first and is scoped to that account; the
 * service-role client is used and we enforce membership in code, with RLS as
 * the second line of defence.
 */

import { admin } from './supabase.js';
import { getSelf, getPerson, upsertPerson, birthInputFromPerson, reweaveBonds } from './store.js';

/** Public card for an account (no private data). */
async function accountCard(id) {
    const { data } = await admin().from('accounts').select('id, display_name, avatar_url').eq('id', id).maybeSingle();
    return data || { id, display_name: null, avatar_url: null };
}

/** Find accounts to connect with, by display name or email fragment (excludes self + existing links). */
export async function searchAccounts(accountId, q) {
    if (!q || q.trim().length < 2) return [];
    const term = `%${q.trim()}%`;
    const run = (withPrivacy) => {
        let query = admin().from('accounts').select('id, display_name, avatar_url')
            .neq('id', accountId).ilike('display_name', term).limit(10);
        if (withPrivacy) query = query.eq('discoverable', true);
        return query;
    };
    let { data, error } = await run(true);
    // Fall back gracefully if the discoverable column isn't present yet (pre-0002).
    if (error && /discoverable/.test(error.message)) ({ data, error } = await run(false));
    if (error) throw new Error(`connect.searchAccounts: ${error.message}`);
    // Annotate with any existing connection status so the UI can show the right action.
    const existing = await rawConnections(accountId);
    const statusOf = (otherId) => {
        const c = existing.find(c => c.requester_account === otherId || c.target_account === otherId);
        if (!c) return null;
        return { status: c.status, outgoing: c.requester_account === accountId, id: c.id };
    };
    return (data || []).map(a => ({ ...a, connection: statusOf(a.id) }));
}

async function rawConnections(accountId) {
    const { data, error } = await admin()
        .from('connections').select('*')
        .or(`requester_account.eq.${accountId},target_account.eq.${accountId}`);
    if (error) throw new Error(`connect.connections: ${error.message}`);
    return data || [];
}

/** All of an account's connections, split into accepted / incoming / outgoing, with cards. */
export async function listConnections(accountId) {
    const rows = await rawConnections(accountId);
    const decorate = async (c) => {
        const otherId = c.requester_account === accountId ? c.target_account : c.requester_account;
        return { id: c.id, status: c.status, other: await accountCard(otherId),
            outgoing: c.requester_account === accountId, createdAt: c.created_at };
    };
    const all = await Promise.all(rows.map(decorate));
    return {
        accepted: all.filter(c => c.status === 'accepted'),
        incoming: all.filter(c => c.status === 'pending' && !c.outgoing),
        outgoing: all.filter(c => c.status === 'pending' && c.outgoing),
    };
}

/** Send a bond request from `accountId` to `targetId`. Idempotent-ish. */
export async function sendRequest(accountId, targetId) {
    if (accountId === targetId) throw new Error('You cannot bond with yourself here.');
    const db = admin();
    // Already connected either direction?
    const existing = (await rawConnections(accountId))
        .find(c => c.requester_account === targetId || c.target_account === targetId);
    if (existing) {
        // If they already requested us, accepting is the natural move.
        if (existing.status === 'pending' && existing.target_account === accountId) {
            return respondToRequest(accountId, existing.id, 'accepted');
        }
        return existing;
    }
    const { data, error } = await db.from('connections')
        .insert({ requester_account: accountId, target_account: targetId, status: 'pending' })
        .select().single();
    if (error) throw new Error(`connect.sendRequest: ${error.message}`);
    return data;
}

/** Accept / block a pending request that targets `accountId`. */
export async function respondToRequest(accountId, connectionId, status) {
    if (!['accepted', 'blocked'].includes(status)) throw new Error('Invalid status.');
    const db = admin();
    const { data: conn, error: e1 } = await db.from('connections').select('*').eq('id', connectionId).maybeSingle();
    if (e1) throw new Error(e1.message);
    if (!conn) throw new Error('No such request.');
    if (![conn.requester_account, conn.target_account].includes(accountId)) throw new Error('Not your request.');

    const { error } = await db.from('connections')
        .update({ status, updated_at: new Date().toISOString() }).eq('id', connectionId);
    if (error) throw new Error(`connect.respond: ${error.message}`);

    if (status === 'accepted') {
        await weaveMutualProfiles(conn.requester_account, conn.target_account);
    }
    return { ...conn, status };
}

/**
 * On acceptance, mirror each account's Self into the other's vault as a linked
 * profile, so the bond computes and appears in both constellations. Skips a
 * side gracefully if that account hasn't set a Self yet.
 */
async function weaveMutualProfiles(aId, bId) {
    const [aSelf, bSelf] = await Promise.all([getSelf(aId), getSelf(bId)]);
    if (aSelf && !(await getPerson(bId, aSelf.name))) {
        await upsertPerson(bId, { ...birthInputFromPerson(aSelf), relation: 'Friend', linkedAccountId: aId });
    }
    if (bSelf && !(await getPerson(aId, bSelf.name))) {
        await upsertPerson(aId, { ...birthInputFromPerson(bSelf), relation: 'Friend', linkedAccountId: bId });
    }
}

/** Verify the account is a party to the connection (and it's accepted, for chat). */
async function assertMember(accountId, connectionId, requireAccepted = false) {
    const { data: c } = await admin().from('connections').select('*').eq('id', connectionId).maybeSingle();
    if (!c || ![c.requester_account, c.target_account].includes(accountId)) throw new Error('Not your conversation.');
    if (requireAccepted && c.status !== 'accepted') throw new Error('Bond not accepted yet.');
    return c;
}

/** Chat history for a connection, oldest first. */
export async function listMessages(accountId, connectionId) {
    await assertMember(accountId, connectionId);
    const { data, error } = await admin()
        .from('messages').select('*').eq('connection_id', connectionId).order('created_at', { ascending: true });
    if (error) throw new Error(`connect.listMessages: ${error.message}`);
    return data || [];
}

/** Send a chat message in a connection. */
export async function sendMessage(accountId, connectionId, body) {
    if (!body || !body.trim()) throw new Error('Empty message.');
    await assertMember(accountId, connectionId, true);
    const { data, error } = await admin()
        .from('messages').insert({ connection_id: connectionId, sender_account: accountId, body: body.trim() })
        .select().single();
    if (error) throw new Error(`connect.sendMessage: ${error.message}`);
    return data;
}
