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
 * The interview — plain questions, each mapped to one existing axis so no new
 * detector logic is needed: the resonance/dissonance machinery does the rest
 * the moment testimony and a computed claim share an axis and value.
 *
 * Answers are stored and read by each question's unique `key`, not by axis, so
 * more than one question may probe the same axis from a different angle (your
 * inner "home" element vs. the element others first feel). Where two answers
 * agree with the chart, the resonance deepens; where they diverge, the reading
 * surfaces the honest tension.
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
    {
        // Enneagram enters as testimony, not computation — typology is
        // self-known. Mapped to the number axis, so a claimed type resonates
        // with the numerology life-path, tarot, and the other number voices.
        // ponytail: number axis reuses the whole attested pipeline; center/
        // tempo stay unclaimed until someone asks for the richer type.
        axis: 'number',
        key: 'attested-enneagram',
        question: 'Which of the nine faces do you know as your own?',
        options: [
            { value: '1', label: '1 — the Reformer (principled, self-controlled)' },
            { value: '2', label: '2 — the Helper (giving, needing to be needed)' },
            { value: '3', label: '3 — the Achiever (driven, image-aware)' },
            { value: '4', label: '4 — the Individualist (sensitive, set apart)' },
            { value: '5', label: '5 — the Investigator (perceptive, withdrawn)' },
            { value: '6', label: '6 — the Loyalist (committed, wary)' },
            { value: '7', label: '7 — the Enthusiast (versatile, scattered)' },
            { value: '8', label: '8 — the Challenger (forceful, protective)' },
            { value: '9', label: '9 — the Peacemaker (easy, self-forgetting)' },
        ],
    },
    {
        // A second element facet — not the state that feels like home (above),
        // but the one others meet first. Same axis, different angle.
        axis: 'element',
        key: 'attested-element-seen',
        question: 'When someone first meets you, which element do they feel?',
        options: [
            { value: 'Fire', label: 'Fire — heat, drive, a spark' },
            { value: 'Earth', label: 'Earth — solidity, calm, presence' },
            { value: 'Air', label: 'Air — quickness, wit, ideas' },
            { value: 'Water', label: 'Water — warmth, depth, feeling' },
        ],
    },
    {
        // A second tempo facet — not what you do when something matters, but
        // your first move when a plan breaks. Reveals default-under-pressure.
        axis: 'tempo',
        key: 'attested-tempo-broken',
        question: 'When a plan falls apart, what is your first move?',
        options: [
            { value: 'initiating', label: 'Force a new way through' },
            { value: 'sustaining', label: 'Hold steady and keep going' },
            { value: 'adapting', label: 'Bend, and find the opening' },
        ],
    },
    {
        // Numerology / tarot / life-path all claim the number axis; a single
        // "companion number" meets them the way the Enneagram type does.
        axis: 'number',
        key: 'attested-number-life',
        question: 'Is there a single number that has quietly followed you through your life?',
        options: [
            { value: '1', label: '1' }, { value: '2', label: '2' }, { value: '3', label: '3' },
            { value: '4', label: '4' }, { value: '5', label: '5' }, { value: '6', label: '6' },
            { value: '7', label: '7' }, { value: '8', label: '8' }, { value: '9', label: '9' },
        ],
    },
    {
        // A second direction facet — Q4 asks what you face now; this asks where
        // you are walking this season. Meets the season/day-sign direction claim.
        axis: 'direction',
        key: 'attested-direction-walking',
        question: 'Which way are you walking this season of your life?',
        options: [
            { value: 'East', label: 'Toward a dawn — something new' },
            { value: 'South', label: 'Into the noon — being fully seen' },
            { value: 'West', label: 'Toward the dusk — gathering the harvest' },
            { value: 'North', label: 'Into the dark — quiet and rest' },
        ],
    },
];

/** Look up a question by its unique key. */
export const questionByKey = (key) => ATTESTED_QUESTIONS.find(q => q.key === key) || null;

/** Claims from a person's answered questions: { key: value } → claim atoms. */
export function attestedClaims(answers = {}) {
    const out = [];
    for (const q of ATTESTED_QUESTIONS) {
        const value = answers[q.key];
        if (!value) continue;
        const opt = q.options.find(o => o.value === value);
        if (!opt) continue;
        out.push(claim(q.axis, value, `You say: ${opt.label}`, 'weaver', [`attested.${q.axis}`], WEIGHT));
    }
    return out;
}
