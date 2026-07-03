/**
 * The lens registry — every tradition that speaks the claim language,
 * collected in one place. `allClaims` gathers what all lenses say about a
 * single cosmic coordinate. Order is preserved: the four founding lenses
 * (astrology, cholq'ij, human-design, spine) come first, so their output is
 * byte-stable against readings that predate the registry.
 */
import * as astrology from './lenses/astrology.js';
import * as cholqij from './lenses/cholqij.js';
import * as humanDesign from './lenses/human-design.js';
import * as spine from './lenses/spine.js';
import * as vedic from './lenses/vedic.js';
import * as chinese from './lenses/chinese.js';
import * as geneKeys from './lenses/gene-keys.js';
import * as moonPhase from './lenses/moon-phase.js';
import * as numerology from './lenses/numerology.js';
import * as direction from './lenses/direction.js';
import * as center from './lenses/center.js';
import * as enneagram from './lenses/enneagram.js';
import * as tarot from './lenses/tarot.js';
import * as runes from './lenses/runes.js';
import * as ogham from './lenses/ogham.js';
import * as geomancy from './lenses/geomancy.js';
import * as nakshatra from './lenses/nakshatra.js';
import * as kabbalah from './lenses/kabbalah.js';
import * as lenormand from './lenses/lenormand.js';
import * as orphic from './lenses/orphic.js';

export const LENSES = {
    astrology,
    cholqij,
    'human-design': humanDesign,
    spine,
    vedic,
    chinese,
    'gene-keys': geneKeys,
    'moon-phase': moonPhase,
    numerology,
    direction,
    center,
    enneagram,
    tarot,
    runes,
    ogham,
    geomancy,
    nakshatra,
    kabbalah,
    lenormand,
    orphic,
};

/** All claims a single natal coordinate makes about a person. */
export function allClaims(coord) {
    return Object.values(LENSES).flatMap(l => l.claims(coord));
}
