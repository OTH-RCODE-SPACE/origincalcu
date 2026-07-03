/**
 * Attested claims — testimony, the fourth pillar of the claim language.
 *
 * Every other claim comes from a measurement: a longitude, a day count, a
 * bodygraph. An attested claim comes from the person themselves — an answer
 * to a plain question, chosen from an enumerated set so it stays a claim, not
 * free prose. Its provenance is `attested.<axis>`, a category no measurement
 * ever produces, so testimony can only ever meet a computed claim — never
 * itself, and never another rephrasing of the same question.
 *
 * Weight is fixed at 0.4: testimony is one voice, worth hearing, never worth
 * more than what the sky itself measured.
 */

import { claim } from './claim.js';

const WEIGHT = 0.4;

/**
 * Five questions, each mapped to one existing axis so no new detector logic
 * is needed — the existing resonance/dissonance machinery does the rest the
 * moment testimony and a computed claim share an axis and value.
 */
export const ATTESTED_QUESTIONS = [
    {
        axis: 'tempo',
        key: 'attested-tempo',
        question: 'When something matters, what do you do?',
        options: [
            { value: 'initiating', label: 'Strike first' },
            { value: 'sustaining', label: 'Carry it all the way through' },
            { value: 'adapting', label: 'Wait for the right moment' },
        ],
    },
    {
        axis: 'element',
        key: 'attested-element',
        question: 'Which state feels most like home?',
        options: [
            { value: 'Fire', label: 'Heat and momentum — wanting to move' },
            { value: 'Earth', label: 'Steadiness — the body, what can be touched' },
            { value: 'Air', label: 'Ideas and conversation — a clear view' },
            { value: 'Water', label: 'Feeling and depth — what runs underneath' },
        ],
    },
    {
        axis: 'rhythm',
        key: 'attested-rhythm',
        question: 'Right now, are you starting something, tending something, or letting something go?',
        // Mapped onto the moon-phase axis's three clearest stations — beginning,
        // fullness, release — rather than all eight; a plain question shouldn't
        // force a choice among Crescent vs. Gibbous vs. Disseminating.
        options: [
            { value: 'new', label: 'Starting something' },
            { value: 'full', label: 'Tending something' },
            { value: 'balsamic', label: 'Letting something go' },
        ],
    },
    {
        axis: 'direction',
        key: 'attested-direction',
        question: 'What are you facing right now?',
        options: [
            { value: 'East', label: 'A beginning' },
            { value: 'South', label: 'Being seen' },
            { value: 'West', label: 'A harvest' },
            { value: 'North', label: 'Rest' },
        ],
    },
    {
        axis: 'polarity',
        key: 'attested-polarity',
        question: 'Do you refill alone, or with people?',
        options: [
            { value: 'Yin', label: 'Alone' },
            { value: 'Yang', label: 'With people' },
        ],
    },
];

/** Claims from a person's answered questions: { axis: value } → claim atoms. */
export function attestedClaims(answers = {}) {
    const out = [];
    for (const q of ATTESTED_QUESTIONS) {
        const value = answers[q.axis];
        if (!value) continue;
        const opt = q.options.find(o => o.value === value);
        if (!opt) continue;
        out.push(claim(q.axis, value, `You say: ${opt.label}`, 'weaver', [`attested.${q.axis}`], WEIGHT));
    }
    return out;
}
