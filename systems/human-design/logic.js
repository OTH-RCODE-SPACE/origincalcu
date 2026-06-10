import { calculateHumanDesign } from 'natalengine';
import { computeVariables, CIRCUIT_LABELS, COGNITION_LABELS, DETERMINATION_LABELS, VAR_DIRECTIONS } from './enhance.js';

export function calculateHD(birthDate, birthTime, city, timezone) {
    try {
        // Handle timezone as numeric offset (if sent by UI)
        const tz = typeof timezone === 'number' ? timezone : 0;
        // natalengine expects a decimal hour, not an "HH:MM" string
        let decimalHour = 12;
        if (typeof birthTime === 'number') {
            decimalHour = birthTime;
        } else if (typeof birthTime === 'string' && birthTime.includes(':')) {
            const [hour, minute] = birthTime.split(':').map(Number);
            decimalHour = hour + (minute || 0) / 60;
        }
        const hd = calculateHumanDesign(birthDate, decimalHour, tz);
        const enhanced = computeVariables({ fullData: hd });

        return {
            type: hd.type.name,
            strategy: hd.type.strategy,
            authority: hd.authority.name,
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
