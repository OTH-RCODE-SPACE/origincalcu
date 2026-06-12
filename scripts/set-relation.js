/**
 * Assign a person's relation to Self in the vault.
 *
 *   bun scripts/set-relation.js <name> <relation|none>
 *
 * Relations: Self, Father, Mother, Sister, Brother, Lover, Friend, Colleague.
 * Setting Self demotes any previous Self. "none" clears the relation.
 * Bonds and every book's To All Our Relations chapter are rewoven after.
 */

import { setRelation, reweaveAllBonds, RELATIONS } from '../core/profile.js';

const [name, relation] = process.argv.slice(2);
if (!name || !relation) {
    console.log(`Usage: bun scripts/set-relation.js <name> <relation|none>\nRelations: ${RELATIONS.join(', ')}`);
    process.exit(1);
}

const map = setRelation(name, relation === 'none' ? null : relation);
const updated = reweaveAllBonds();
console.log(`Relations now:`);
for (const p of map) console.log(`  ${p.name}: ${p.relation || '—'}`);
console.log(`Rewoven across ${updated} profiles.`);
