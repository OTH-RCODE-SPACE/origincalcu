/**
 * Direction lens — the four-fold horizon, spoken by two independent traditions
 * so it can honestly resonate.
 *
 *  · Season (astrology): the Sun's seasonal quadrant at birth. Spring rises in
 *    the East, Summer stands in the South, Autumn sets in the West, Winter
 *    keeps the North — the correspondence authored in language/direction.md.
 *    Provenance: the Sun's longitude.
 *  · Nawal (Cholq'ij): the birth day-sign's cardinal direction. The twenty
 *    day-signs cycle East → North → West → South, the canonical Maya year-
 *    bearer order. Provenance: the day count.
 *
 * The two are disjoint measurements, so a Winter-born whose day-sign also holds
 * the North is a real doubling. Sources are deliberately distinct from the
 * founding four ('season', 'mayan-direction'), so this new voice never disturbs
 * the original astrology/cholqij claims.
 */
import { ZODIAC_SIGNS } from 'natalengine/astrology';
import { loadAxes } from '../../vault.js';
import { claim } from '../claim.js';

const SIGN_ORDER = Object.fromEntries(ZODIAC_SIGNS.map((s, i) => [s.name, i]));
const SEASON_BY_QUADRANT = ['Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Autumn', 'Autumn', 'Autumn', 'Winter', 'Winter', 'Winter'];

// The canonical 20 day-signs in order; each carries a direction on the
// East→North→West→South cycle.
const NAWAL_ORDER = ['Imox', "Iq'", "Aq'ab'al", "K'at", 'Kan', 'Kame', 'Kej', "Q'anil", 'Toj', "Tz'i'", "B'atz'", 'E', 'Aj', 'Ix', "Tz'ikin", 'Ajmaq', "No'j", 'Tijax', 'Kawoq', 'Ajpu'];
const DIR_CYCLE = ['East', 'North', 'West', 'South'];

// direction → season, authored in the vault; the inverse gives season → direction.
function directionForSeason(season) {
    const map = loadAxes().direction?.map?.season || { East: 'Spring', South: 'Summer', West: 'Autumn', North: 'Winter' };
    return Object.keys(map).find(dir => map[dir] === season) || null;
}

export function claims(coord) {
    const out = [];

    const sign = coord.bodies?.sun?.sign;
    if (sign && SIGN_ORDER[sign] != null) {
        const season = SEASON_BY_QUADRANT[SIGN_ORDER[sign]];
        const dir = directionForSeason(season);
        if (dir) out.push(claim('direction', dir, `${season}-born — Sun in ${sign}`, 'season', ['sun.longitude'], 0.6));
    }

    const nawal = coord.tzolkin?.nawal;
    const idx = NAWAL_ORDER.indexOf(nawal);
    if (idx >= 0) {
        const dir = DIR_CYCLE[idx % 4];
        out.push(claim('direction', dir, `Day-sign ${nawal} keeps the ${dir}`, 'mayan-direction', ['birth.daycount'], 0.6));
    }

    return out;
}
