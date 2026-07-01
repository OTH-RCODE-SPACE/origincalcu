/**
 * The claim atom — the unit of interpretation every lens emits.
 *   { axis, value, statement, source, weight, provenance }
 * provenance lists the raw measurements the claim was derived from; two
 * claims may only resonate or clash when their provenance is disjoint.
 */
export function claim(axis, value, statement, source, provenance, weight = 1) {
    return { axis, value, statement, source, weight, provenance };
}
