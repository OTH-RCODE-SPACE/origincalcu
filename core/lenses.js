/**
 * Lenses — each tradition reads a cosmic coordinate and emits typed claims.
 *
 * A claim is the atom of interpretation:
 *   { axis, value, statement, source, weight, provenance }
 *
 * provenance lists the raw measurements the claim was derived from.
 * Claims may only resonate or clash when their provenance is disjoint —
 * that rule is what separates real cross-system agreement from one fact
 * wearing several hats.
 *
 * The per-tradition emitters now live in core/language/lenses/, gathered by
 * the registry. This module preserves the original entry point so nothing
 * upstream has to change.
 */
export { allClaims as claimsFromCoordinate } from './language/registry.js';
