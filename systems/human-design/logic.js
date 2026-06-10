import { calculateHumanDesign } from 'natalengine';
import { birthMoment } from '../../core/ephemeris.js';
import { computeVariables, CIRCUIT_LABELS, COGNITION_LABELS, DETERMINATION_LABELS, VAR_DIRECTIONS } from './enhance.js';

export function calculateHD(birthDate, birthTime, city, timezone) {
    try {
        // Resolve place/time through the ephemeris core so the design date
        // (88 degrees of solar arc before birth) uses the true UTC offset.
        const moment = birthMoment(birthDate, birthTime, city, timezone);
        const hd = calculateHumanDesign(birthDate, moment.decimalHour, moment.offsetHours);
        const enhanced = computeVariables({ fullData: hd });

        return {
            type: hd.type.name,
            strategy: hd.type.strategy,
            authority: hd.authority.name,
            // The personality Sun gate — the birth hexagram / primary Gene Key
            primaryKey: hd.gates?.personality?.sun?.gate || null,
            profile: hd.profile,
            definition: hd.definition,
            incarnationCross: hd.incarnationCross || null,
            variables: enhanced?.variables || null,
            cognition: enhanced?.cognition || null,
            determinationType: enhanced?.determinationType || null,
            environment: enhanced?.environment || null,
            circuitries: enhanced?.circuitries || [],
            fullData: hd
        };
    } catch (error) {
        throw new Error(`Human Design Calculation failed: ${error.message}`);
    }
}

export { computeVariables, CIRCUIT_LABELS, COGNITION_LABELS, DETERMINATION_LABELS, VAR_DIRECTIONS };
