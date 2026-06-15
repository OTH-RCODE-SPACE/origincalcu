/**
 * Relation Lore Codex for the ORIGIN Calculator.
 *
 * The Void Bond computes the same mechanics for everyone — electromagnetic
 * channels, shared gates, kin resonance, the Ashtakuta. What those mechanics
 * *mean* depends on the relationship: an electromagnetic channel is charge for
 * a Lover, imprinting for a parent, creative friction for a colleague. This
 * codex is the single source of that re-framing.
 *
 * Each relation carries:
 *  - group        Blood · Heart · Road (how the bond was formed)
 *  - archetype    a short title
 *  - essence      the poetic keynote (the "To All Our Relations" voice)
 *  - frame        how to read the whole bond
 *  - reads        what this relationship is read FOR (its emphasis)
 *  - directional  true when one shapes the other (lineage, not symmetry)
 *  - vedic        how much of the Ashtakuta (a marriage score) applies:
 *                 full · partial · minimal
 *  - lens         how each mechanic reads through this relationship:
 *                 em · comp · dominance · compromise · sharedGate · kin
 *  - thriving     what a healthy version of this bond looks like
 *  - strained     the shadow version, and what it asks for
 *
 * Relations are always relative to Self (the keeper). Leaf module — imports
 * nothing — so both reading.js and interpret.js can source it without cycles.
 */

export const RELATION_PROFILES = {
    Lover: {
        group: 'Heart',
        archetype: 'The Mirror-Fire',
        essence: 'the mirror-fire — the bond that shows you what you cannot see alone',
        frame: 'A bond of charge and union — read for attraction, polarity, and the friction that keeps it alive.',
        reads: ['attraction', 'polarity', 'union', 'the friction that keeps it alive'],
        directional: false,
        vedic: 'full',
        lens: {
            em: 'electric attraction — the magnetism that pulls you together',
            comp: 'easy companionship — energy that flows without effort',
            dominance: 'one of you runs this current whole; the other is lit up by it — magnetic, but watch for one always leading the dance',
            compromise: 'one carries the whole circuit, the other half — a pull to do it their way; name whose energy is whose so the charge stays mutual',
            sharedGate: 'a gate you both carry — a theme you light in each other, doubled and amplified',
            kin: 'the day-signs your union is woven from — the emotional weather you make together',
        },
        thriving: 'charge that renews itself — difference held close enough to spark, far enough to stay two people.',
        strained: 'the same poles fused or at war; the work is to keep the gap that lets attraction breathe.',
    },
    Friend: {
        group: 'Road',
        archetype: 'Chosen Kin',
        essence: 'chosen kin — the family the road gives you, owed nothing, given everything',
        frame: 'A chosen companionship — read for ease, loyalty, and shared rhythm.',
        reads: ['ease', 'loyalty', 'shared rhythm', 'freedom'],
        directional: false,
        vedic: 'partial',
        lens: {
            em: 'a companionable charge — a spark that makes time together effortless',
            comp: 'natural rapport — you move at the same pace',
            dominance: 'one of you leads here, the other visits — a definition to enjoy, not to envy',
            compromise: 'one runs the whole, the other half — easy when you let each lead where they are whole',
            sharedGate: 'common ground — a gate you both carry, the shorthand that makes the friendship easy',
            kin: 'the rhythm you keep together — whether your days fall into step',
        },
        thriving: 'loyalty without obligation — you choose each other again and again, and leave room to be apart.',
        strained: 'unspoken scorekeeping or drift; the medicine is honesty about what is freely given.',
    },
    Colleague: {
        group: 'Road',
        archetype: 'The Shared Forge',
        essence: 'the shared forge — bonded not by blood but by the work your hands make together',
        frame: 'A working bond — read for output, drive, and creative friction rather than intimacy.',
        reads: ['output', 'drive', 'creative friction', 'complementary skill'],
        directional: false,
        vedic: 'minimal',
        lens: {
            em: 'creative friction — the charge that fuels the work, not romance',
            comp: 'an easy working rhythm — you cover each other’s gaps',
            dominance: 'one owns this capacity; the other defers to it — assign it to them and move on',
            compromise: 'one is whole here, the other half — divide the task along the seam rather than both reaching for it',
            sharedGate: 'a shared strength — useful, but watch for two of you reaching for the same job',
            kin: 'the working tempo between you — whether the days you push together pull the same way',
        },
        thriving: 'a division of labour that plays to each one’s definition — the work is bigger than either of you.',
        strained: 'territory and credit disputes; the fix is clear ownership of who runs what.',
    },
    Mother: {
        group: 'Blood',
        archetype: 'The First Earth',
        essence: 'the first earth — the holding that taught your body what safety feels like',
        frame: 'An imprinting bond — one shapes the other. Read it as lineage, not symmetry.',
        reads: ['imprinting', 'lineage', 'safety', 'the holding'],
        directional: true,
        vedic: 'minimal',
        lens: {
            em: 'imprinting — the mother’s definition stamps the child’s open centers',
            comp: 'a steady holding — presence that conditions and protects',
            dominance: 'the mother runs this current whole; the child grows up open to it, formed by its constant pressure — the deepest conditioning to make conscious',
            compromise: 'the mother is whole here, the child half — a way of being the child half-inherits and must learn to claim as their own',
            sharedGate: 'a gate passed down — a theme that runs in the line, lived by both',
            kin: 'the ancestral weather you were held inside before you had words for it',
        },
        thriving: 'a holding that becomes a launch-pad — safety given, then freedom to outgrow it.',
        strained: 'conditioning mistaken for self; the work is to feel where the mother ends and you begin.',
    },
    Father: {
        group: 'Blood',
        archetype: 'The First Sky',
        essence: 'the first sky — the authority you learned, and then outgrew into your own',
        frame: 'An imprinting bond — one shapes the other. Read it as lineage, not symmetry.',
        reads: ['imprinting', 'lineage', 'authority', 'the example'],
        directional: true,
        vedic: 'minimal',
        lens: {
            em: 'imprinting — the father’s definition stamps the child’s open centers',
            comp: 'a steady example — presence that conditions and sets the measure',
            dominance: 'the father runs this current whole; the child grows up open to it, measured against it — an authority to internalise, then revise',
            compromise: 'the father is whole here, the child half — a standard the child half-inherits and must make their own terms with',
            sharedGate: 'a gate passed down — a theme that runs in the line, lived by both',
            kin: 'the inherited sky you were measured under before you set your own horizon',
        },
        thriving: 'an authority that hands itself over — the example given, then the child trusted to differ.',
        strained: 'a standard that never releases; the work is to outgrow it into your own.',
    },
    Sister: {
        group: 'Blood',
        archetype: 'The Parallel Road',
        essence: 'the parallel road — one origin, two weathers, walking within shouting distance',
        frame: 'A bond of shared origin — read for mirrored conditioning and parallel paths.',
        reads: ['mirrored conditioning', 'parallel paths', 'shared origin', 'witness'],
        directional: false,
        vedic: 'minimal',
        lens: {
            em: 'mirrored circuitry — the same wiring run side by side',
            comp: 'a shared rhythm from the same hearth',
            dominance: 'one of you carries this whole, the other open to it — the elder-younger tilt that siblings know in their bones',
            compromise: 'one whole, one half — the same conditioning, taken up differently by each',
            sharedGate: 'a gate from the same hearth — the family theme you both inherited and live out your own way',
            kin: 'the shared weather of one origin, lived as two separate climates',
        },
        thriving: 'two who came from one place and let each other become different — witnesses, not rivals.',
        strained: 'comparison and old roles; the medicine is to let the parallel paths diverge.',
    },
    Brother: {
        group: 'Blood',
        archetype: 'The Parallel Road',
        essence: 'the parallel road — one origin, two weathers, walking within shouting distance',
        frame: 'A bond of shared origin — read for mirrored conditioning and parallel paths.',
        reads: ['mirrored conditioning', 'parallel paths', 'shared origin', 'witness'],
        directional: false,
        vedic: 'minimal',
        lens: {
            em: 'mirrored circuitry — the same wiring run side by side',
            comp: 'a shared rhythm from the same hearth',
            dominance: 'one of you carries this whole, the other open to it — the elder-younger tilt that siblings know in their bones',
            compromise: 'one whole, one half — the same conditioning, taken up differently by each',
            sharedGate: 'a gate from the same hearth — the family theme you both inherited and live out your own way',
            kin: 'the shared weather of one origin, lived as two separate climates',
        },
        thriving: 'two who came from one place and let each other become different — witnesses, not rivals.',
        strained: 'comparison and old roles; the medicine is to let the parallel paths diverge.',
    },
    Self: {
        group: 'Heart',
        archetype: 'The Center',
        essence: 'the still point — the coordinate around which the circle is read',
        frame: 'A reflection upon the self — the keeper around whom every other bond is measured.',
        reads: ['self-recognition', 'the center'],
        directional: false,
        vedic: 'minimal',
        lens: {
            em: 'self-recognition',
            comp: 'self-recognition',
            dominance: 'self-recognition',
            compromise: 'self-recognition',
            sharedGate: 'self-recognition',
            kin: 'self-recognition',
        },
        thriving: 'the center that can hold a whole circle without losing itself.',
        strained: 'a center that disappears into its relations; the work is to return to the still point.',
    },
};

/** The default lens for an unnamed bond. */
export const DEFAULT_RELATION = {
    group: null,
    archetype: 'An Unnamed Bond',
    essence: 'a bond not yet named — the mechanics are computed; the meaning awaits its name',
    frame: 'An unspecified bond — name the relationship to read its meaning, not just its mechanics.',
    reads: ['the raw mechanics'],
    directional: false,
    vedic: 'full',
    lens: {
        em: 'a charge between you',
        comp: 'an easy flow between you',
        dominance: 'one of you carries this whole, the other is open to it',
        compromise: 'one carries the whole circuit, the other only half',
        sharedGate: 'a gate you both carry',
        kin: 'the day-signs your bond is woven from',
    },
    thriving: 'name the bond to know what thriving looks like.',
    strained: 'name the bond to know what it asks of you.',
};

/** Resolve a relation name to its profile (or the default). */
export const relationProfile = (relation) => RELATION_PROFILES[relation] || DEFAULT_RELATION;

/**
 * Numeric emphasis — how much each axis of the reading weighs for a
 * relationship. A finding's strength is multiplied by its axis weight, so the
 * ranking leans toward what the bond is actually about: channels (the work)
 * for colleagues, lineage (shared gates) and kin for family, charge and the
 * lunation for lovers. 1 = neutral. Kept beside the profiles so the codex
 * stays the single source for everything a relationship changes.
 */
const NEUTRAL_EMPHASIS = { channel: 1, kin: 1, archetype: 1, lunation: 1 };
export const RELATION_EMPHASIS = {
    Lover:     { channel: 1.2, kin: 1.0, archetype: 1.0, lunation: 1.3 },
    Friend:    { channel: 1.0, kin: 1.2, archetype: 1.0, lunation: 1.1 },
    Colleague: { channel: 1.4, kin: 0.7, archetype: 1.1, lunation: 0.5 },
    Mother:    { channel: 1.0, kin: 1.3, archetype: 1.4, lunation: 0.8 },
    Father:    { channel: 1.0, kin: 1.3, archetype: 1.4, lunation: 0.8 },
    Sister:    { channel: 1.0, kin: 1.2, archetype: 1.3, lunation: 0.9 },
    Brother:   { channel: 1.0, kin: 1.2, archetype: 1.3, lunation: 0.9 },
    Self:      { ...NEUTRAL_EMPHASIS },
};

/** The axis-weight map for a relation (neutral for unknown / unnamed bonds). */
export const relationEmphasis = (relation) => RELATION_EMPHASIS[relation] || NEUTRAL_EMPHASIS;

/** The one-line essence per relation — the "To All Our Relations" voice. */
export const RELATION_LORE = Object.fromEntries(
    Object.entries(RELATION_PROFILES)
        .filter(([k]) => k !== 'Self')
        .map(([k, v]) => [k, v.essence])
);

/** Relations grouped by how the bond is formed: Blood · Heart · Road. */
export const RELATION_GROUPS = [
    ['Blood', ['Father', 'Mother', 'Sister', 'Brother']],
    ['Heart', ['Lover']],
    ['Road', ['Friend', 'Colleague']],
];
