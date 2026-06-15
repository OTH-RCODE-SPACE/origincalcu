/**
 * Vault façade — one async interface over two backends:
 *
 *   - store-backed (multi-user): each signed-in account's Postgres vault, and
 *   - legacy filesystem (single global markdown vault) when Supabase isn't
 *     configured yet, so the app keeps working through the transition and in
 *     local single-user dev.
 *
 * The API layer calls `vaultFor(accountId)` and then the same methods either
 * way, so routes don't branch on which backend is live.
 */

import * as store from './store.js';
import {
    listPeople as fsListPeople,
    setRelation as fsSetRelation,
    reweaveAllBonds,
    weaveProfile,
    listBooks as fsListBooks,
    readBook as fsReadBook,
} from './profile.js';

function storeVault(accountId) {
    return {
        accountId,
        mode: 'account',
        listPeople: () => store.listPeople(accountId),
        getPerson: (name) => store.getPerson(accountId, name),
        upsertPerson: (input) => store.upsertPerson(accountId, input),
        setRelation: (name, rel) => store.setRelation(accountId, name, rel),
        deletePerson: (name) => store.deletePerson(accountId, name),
        reweave: () => store.reweaveBonds(accountId),
        // Books of Origin aren't persisted to the DB yet (Phase 6+); the per-
        // account narrative still renders on demand from the stored blueprint.
        listBooks: async () => [],
        readBook: async () => null,
    };
}

function legacyVault() {
    return {
        accountId: null,
        mode: 'legacy',
        listPeople: async () => fsListPeople(),
        getPerson: async (name) => fsListPeople().find(p => p.name === name) || null,
        upsertPerson: async (input) => { const r = weaveProfile(input); reweaveAllBonds(); return r; },
        setRelation: async (name, rel) => { const r = fsSetRelation(name, rel); reweaveAllBonds(); return r; },
        deletePerson: async () => { throw new Error('Delete is not supported in legacy single-vault mode.'); },
        reweave: async () => reweaveAllBonds(),
        listBooks: async () => fsListBooks(),
        readBook: async (name) => fsReadBook(name),
    };
}

/** Pick the backend: an account id → that account's store; null → legacy vault. */
export function vaultFor(accountId) {
    return accountId ? storeVault(accountId) : legacyVault();
}
