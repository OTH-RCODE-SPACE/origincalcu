/**
 * Enneagram — the Nine Ways. A psychologically-derived typology
 * (not astronomical), accepted as user input (type 1–9), then
 * resolved into wings, center, integration/disintegration lines,
 * instinctual variants, and the Hornevian/Harmonic triads.
 *
 * Provenance is always ['enneagram'], disjoint from every
 * sky-based measurement, so its resonances with astronomy are
 * genuine cross-system convergence.
 */

const TYPES = {
    1: { name: 'The Reformer', center: 'Gut', passion: 'Resentment', virtue: 'Serenity', integratesTo: 7, disintegratesTo: 4, wings: [9, 2], hornevian: 'Compliant', harmonic: 'Competency' },
    2: { name: 'The Helper', center: 'Heart', passion: 'Pride', virtue: 'Humility', integratesTo: 4, disintegratesTo: 8, wings: [1, 3], hornevian: 'Compliant', harmonic: 'Positive Outlook' },
    3: { name: 'The Achiever', center: 'Heart', passion: 'Deceit', virtue: 'Authenticity', integratesTo: 6, disintegratesTo: 9, wings: [2, 4], hornevian: 'Assertive', harmonic: 'Competency' },
    4: { name: 'The Individualist', center: 'Heart', passion: 'Envy', virtue: 'Equanimity', integratesTo: 1, disintegratesTo: 2, wings: [3, 5], hornevian: 'Withdrawn', harmonic: 'Reactive' },
    5: { name: 'The Investigator', center: 'Head', passion: 'Avarice', virtue: 'Generosity', integratesTo: 8, disintegratesTo: 7, wings: [4, 6], hornevian: 'Withdrawn', harmonic: 'Competency' },
    6: { name: 'The Loyalist', center: 'Head', passion: 'Fear', virtue: 'Courage', integratesTo: 9, disintegratesTo: 3, wings: [5, 7], hornevian: 'Compliant', harmonic: 'Reactive' },
    7: { name: 'The Enthusiast', center: 'Head', passion: 'Gluttony', virtue: 'Sobriety', integratesTo: 5, disintegratesTo: 1, wings: [6, 8], hornevian: 'Assertive', harmonic: 'Positive Outlook' },
    8: { name: 'The Challenger', center: 'Gut', passion: 'Lust', virtue: 'Magnanimity', integratesTo: 2, disintegratesTo: 5, wings: [7, 9], hornevian: 'Assertive', harmonic: 'Reactive' },
    9: { name: 'The Peacemaker', center: 'Gut', passion: 'Sloth', virtue: 'Action', integratesTo: 3, disintegratesTo: 6, wings: [8, 1], hornevian: 'Withdrawn', harmonic: 'Positive Outlook' },
};

const CENTERS = { Gut: 'Gut', Heart: 'Heart', Head: 'Head' };

const INSTINCTUAL_VARIANTS = ['Self-Preservation', 'Social', 'Sexual'];

const HORNEVIAN_TRIADS = { Assertive: [3, 7, 8], Compliant: [1, 2, 6], Withdrawn: [4, 5, 9] };

const HARMONIC_TRIADS = { Competency: [1, 3, 5], 'Positive Outlook': [2, 7, 9], Reactive: [4, 6, 8] };

const CENTER_TYPES = { Gut: [8, 9, 1], Heart: [2, 3, 4], Head: [5, 6, 7] };

export function isValidType(n) {
    return Number.isInteger(n) && n >= 1 && n <= 9;
}

export function calculateEnneagram(enneagramType) {
    if (!isValidType(enneagramType)) return null;
    const t = TYPES[enneagramType];
    const integration = TYPES[t.integratesTo];
    const disintegration = TYPES[t.disintegratesTo];
    const wings = t.wings.map(w => ({ type: w, name: TYPES[w].name }));
    const centerTypes = CENTER_TYPES[t.center].map(ct => ({ type: ct, name: TYPES[ct].name }));
    return {
        type: enneagramType,
        name: t.name,
        center: t.center,
        passion: t.passion,
        virtue: t.virtue,
        integrationType: t.integratesTo,
        integrationName: integration.name,
        disintegrationType: t.disintegratesTo,
        disintegrationName: disintegration.name,
        wings,
        hornevianTriad: t.hornevian,
        harmonicTriad: t.harmonic,
        instinctualVariants: INSTINCTUAL_VARIANTS,
        centerTypes,
    };
}

export function enneagramSummary(enneagramType) {
    const e = calculateEnneagram(enneagramType);
    if (!e) return null;
    return {
        type: e.type,
        name: e.name,
        center: e.center,
        integrationName: e.integrationName,
        disintegrationName: e.disintegrationName,
    };
}
