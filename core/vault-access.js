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
    setGroups as fsSetGroups,
    reweaveAllBonds,
    weaveProfile,
    remintPerson as fsRemintPerson,
    listBooks as fsListBooks,
    readBook as fsReadBook,
    readAttested as fsReadAttested,
    setAttested as fsSetAttested,
} from './profile.js';
import {
    readJournal as fsReadJournal,
    saveJournal as fsSaveJournal,
    journalHistory as fsJournalHistory,
    distillToLore as fsDistillToLore,
    stampFor,
    todayStr,
} from './journal.js';

function storeVault(accountId) {
    return {
        accountId,
        mode: 'account',
        listPeople: () => store.listPeople(accountId),
        getPerson: (name) => store.getPerson(accountId, name),
        upsertPerson: (input) => store.upsertPerson(accountId, input),
        remintPerson: (name) => store.remintPerson(accountId, name),
        setRelation: (name, rel) => store.setRelation(accountId, name, rel),
        setGroups: (name, groups) => store.setGroups(accountId, name, groups),
        deletePerson: (name) => store.deletePerson(accountId, name),
        reweave: () => store.reweaveBonds(accountId),
        getAttested: (name) => store.readAttested(accountId, name),
        setAttested: (name, key, value) => store.setAttested(accountId, name, key, value),
        // Every person in the account has a Book of Origin, generated on read
        // from their stored birth data (no files written server-side).
        listBooks: async () => (await store.listPeople(accountId)).map(p => p.name),
        readBook: async (name) => store.generateBook(accountId, name),
        // Per-account journal: stamp is recomputed, only the text is stored.
        getJournal: async (date) => {
            const d = date || todayStr();
            const text = await store.journalGet(accountId, d);
            return { ...stampFor(d), text, written: !!text };
        },
        saveJournal: async (date, text) => {
            const saved = await store.journalSet(accountId, date, text);
            return { ...stampFor(date), text: saved, written: !!saved };
        },
        journalHistory: async () => {
            const dates = await store.journalDates(accountId);
            return dates.map(d => { const s = stampFor(d); return { date: d, tone: s.tone, nawal: s.nawal }; });
        },
        // Distilling writes into the shared file-based lore vault, which is local
        // only — not yet modelled per cloud account.
        distill: async () => { throw new Error('Distilling to lore is available in the local vault; cloud-account distillations are coming soon.'); },
    };
}

function legacyVault() {
    return {
        accountId: null,
        mode: 'legacy',
        listPeople: async () => fsListPeople(),
        getPerson: async (name) => fsListPeople().find(p => p.name === name) || null,
        upsertPerson: async (input) => { const r = await weaveProfile(input, { ceremony: true }); reweaveAllBonds(); return r; },
        remintPerson: async (name) => { const named = await fsRemintPerson(name); reweaveAllBonds(); return named; },
        setRelation: async (name, rel) => { const r = fsSetRelation(name, rel); reweaveAllBonds(); return r; },
        setGroups: async (name, groups) => fsSetGroups(name, groups),
        deletePerson: async () => { throw new Error('Delete is not supported in legacy single-vault mode.'); },
        reweave: async () => reweaveAllBonds(),
        getAttested: async (name) => fsReadAttested(name),
        setAttested: async (name, key, value) => fsSetAttested(name, key, value),
        listBooks: async () => fsListBooks(),
        readBook: async (name) => fsReadBook(name),
        getJournal: async (date) => fsReadJournal(date),
        saveJournal: async (date, text) => fsSaveJournal(date, { text }),
        journalHistory: async () => fsJournalHistory(),
        distill: async (date) => fsDistillToLore(date),
    };
}

/** Pick the backend: an account id → that account's store; null → legacy vault. */
export function vaultFor(accountId) {
    return accountId ? storeVault(accountId) : legacyVault();
}
