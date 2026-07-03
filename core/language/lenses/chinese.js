/**
 * Chinese lens — the sexagenary year element/polarity AND the BaZi
 * Day Master's Wu Xing phase and yin/yang charge, plus the Earthly
 * Branch direction. Each is an independent measurement:
 *
 *  · Year (birth year)   — provenance ['birth.year']
 *  · Day Master (birth day) — provenance ['bazi.dayMaster']
 *  · Direction (year branch) — provenance ['bazi.year.branch']
 *
 * The Day Master is derived from the Chinese solar calendar (the day
 * pillar), which is independent of the Sun's ecliptic longitude, the
 * Mayan day count, and the Vedic nakshatra system. When it agrees
 * with those traditions on element or polarity, it is a genuine
 * convergence of independent measurements — the honesty rule's
 * most powerful move.
 */
import { claim } from '../claim.js';

const ANIMAL_DIRECTION = {
    Rat: 'North', Ox: 'Northeast', Tiger: 'Northeast', Rabbit: 'East',
    Dragon: 'East', Snake: 'Southeast', Horse: 'South', Goat: 'Southwest',
    Monkey: 'Southwest', Rooster: 'West', Dog: 'West', Pig: 'Northwest',
};

export function claims(coord) {
    const out = [];
    const c = coord.chinese;
    if (!c) return out;

    // Year pillar — sexagenary element + polarity.
    if (c.yearElement) {
        out.push(claim('element', c.yearElement, `${c.sexagenary} — ${c.animal}`, 'chinese', ['birth.year'], 0.6));
    }
    if (c.polarity) {
        out.push(claim('polarity', c.polarity, `${c.polarity} ${c.animal}`, 'chinese', ['birth.year'], 0.6));
    }

    // BaZi Day Master — independently derived from the day pillar.
    const b = coord.bazi;
    if (b?.dayMaster) {
        const dm = b.dayMaster;
        out.push(claim('element', dm.element, `Day Master — ${dm.label}`, 'chinese', ['bazi.dayMaster'], 0.7));
        out.push(claim('polarity', dm.polarity, `Day Master — ${dm.label}`, 'chinese', ['bazi.dayMaster'], 0.7));
    }

    // Earthly Branch direction — year branch's compass position.
    if (b?.year?.animal) {
        const dir = ANIMAL_DIRECTION[b.year.animal];
        if (dir) {
            out.push(claim('direction', dir, `${b.year.animal} (${b.year.branchCn}) keeps the ${dir}`, 'chinese', ['bazi.year.branch'], 0.5));
        }
    }

    return out;
}
