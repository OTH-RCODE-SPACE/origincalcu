/**
 * One-off: import the legacy single markdown vault into one account's Postgres
 * vault, so an existing user keeps Alex / Robin / Jordan / … after the move to
 * multi-user. Idempotent (upserts by account_id + name). The markdown vault is
 * left untouched as a backup.
 *
 * Usage (after you've signed in once so your account row exists):
 *   OWNER_EMAIL=you@example.com   bun scripts/migrate-vault-to-db.js
 *   # or
 *   OWNER_ACCOUNT_ID=<uuid>       bun scripts/migrate-vault-to-db.js
 *
 * Requires SUPABASE_URL + SUPABASE_SERVICE_KEY in .env.
 */

import { isConfigured, admin } from '../core/supabase.js';
import { listPeople } from '../core/profile.js';
import { upsertPerson, setRelation, ensureAccount } from '../core/store.js';

async function resolveOwner() {
    if (process.env.OWNER_ACCOUNT_ID) return process.env.OWNER_ACCOUNT_ID;
    const email = process.env.OWNER_EMAIL;
    if (!email) throw new Error('Set OWNER_EMAIL or OWNER_ACCOUNT_ID.');
    // Find the auth user by email (service role).
    const { data, error } = await admin().auth.admin.listUsers();
    if (error) throw new Error(`listUsers: ${error.message}`);
    const user = data.users.find(u => (u.email || '').toLowerCase() === email.toLowerCase());
    if (!user) throw new Error(`No signed-in user with email ${email}. Sign in once first.`);
    await ensureAccount(user);
    return user.id;
}

async function main() {
    if (!isConfigured()) {
        console.error('Supabase not configured — set SUPABASE_URL and SUPABASE_SERVICE_KEY in .env.');
        process.exit(1);
    }
    const accountId = await resolveOwner();
    const people = listPeople();           // from the legacy filesystem vault
    if (!people.length) {
        console.log('No people in the legacy vault — nothing to migrate.');
        return;
    }

    console.log(`Migrating ${people.length} profiles into account ${accountId} …`);
    let selfName = null;
    for (const p of people) {
        // Map the stored person back to birth-data input for recomputation.
        await upsertPerson(accountId, {
            name: p.name,
            title: p.title || null,
            date: p.date,
            time: p.time,
            city: p.birthplace,
            near: p.anchorCity,            // anchor fallback, mirrors weaveProfile
            timezone: p.anchorTz,
            systems: p.systems,
            relation: p.relation === 'Self' ? null : p.relation, // set Self last
        });
        if (p.relation === 'Self') selfName = p.name;
        console.log(`  · ${p.name}${p.relation ? ` (${p.relation})` : ''}`);
    }

    if (selfName) {
        await setRelation(accountId, selfName, 'Self');
        console.log(`Marked ${selfName} as your Self.`);
    }
    console.log('Done. Bonds were rewoven across the vault.');
}

main().catch(e => { console.error(e.message); process.exit(1); });
