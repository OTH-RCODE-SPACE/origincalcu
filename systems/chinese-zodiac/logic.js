/**
 * Chinese Zodiac (生肖) for the ORIGIN Codex.
 *
 * Resolves a birth date to its sexagenary year designation — the Earthly-Branch
 * animal and the Heavenly-Stem element/polarity that together cycle over 60
 * years (e.g. "Yang Wood Dragon", 2024). The year boundary is Lìchūn (立春,
 * "start of spring", ~Feb 4), the solar boundary used in Four-Pillars practice,
 * so births in January/early February fall to the prior year correctly.
 */

import { ANIMAL_LORE, ELEMENT_LORE, TRINES } from '../../lore/chinese-zodiac-lore.js';

const ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const STEM_ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

const trineOf = (animal) => Object.keys(TRINES).find(t => TRINES[t].includes(animal)) || null;

/** Lìchūn (~Feb 4) solar-year boundary: before it, the year belongs to the prior cycle. */
function solarYear(y, m, d) {
    return (m < 2 || (m === 2 && d < 4)) ? y - 1 : y;
}

/** Resolve a YYYY-MM-DD birth date to its Chinese-zodiac year designation. */
export function calculateChinese(dateStr) {
    const [y, m, d] = String(dateStr).split('-').map(Number);
    const year = solarYear(y, m, d);
    const animalIdx = (((year - 4) % 12) + 12) % 12;
    const stemIdx = (((year - 4) % 10) + 10) % 10;
    const animal = ANIMALS[animalIdx];
    const yearElement = STEM_ELEMENTS[Math.floor(stemIdx / 2)];
    const polarity = stemIdx % 2 === 0 ? 'Yang' : 'Yin';
    const lore = ANIMAL_LORE[animal] || {};
    const trine = trineOf(animal);
    return {
        year,
        animal,
        animalCn: lore.cn || '',
        yearElement,
        elementCn: ELEMENT_LORE[yearElement]?.cn || '',
        elementQuality: ELEMENT_LORE[yearElement]?.quality || '',
        polarity,
        sexagenary: `${polarity} ${yearElement} ${animal}`,
        fixedElement: lore.element || null,
        traits: lore.traits || '',
        strength: lore.strength || '',
        shadow: lore.shadow || '',
        secretFriend: lore.secretFriend || null,
        clash: lore.clash || null,
        trine,
        trineMates: (TRINES[trine] || []).filter(a => a !== animal),
    };
}

// ── Four Pillars of Destiny (八字 BaZi) ─────────────────────────────────────
// The Ten Heavenly Stems (天干) and Twelve Earthly Branches (地支).
const STEMS = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
const STEM_CN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];
const BRANCH_CN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const BRANCH_ANIMAL = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
const BRANCH_ELEMENT = ['Water', 'Earth', 'Wood', 'Wood', 'Earth', 'Fire', 'Fire', 'Earth', 'Metal', 'Metal', 'Earth', 'Water'];

// Gregorian → Julian Day Number (noon). The day pillar is a continuous
// 60-day cycle anchored at 2019-01-27 = 甲子 (verified against 1949-10-01 = 甲子).
function jdn(y, m, d) {
    const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
const DAY_ANCHOR = jdn(2019, 1, 27);

// The twelve month-beginning major solar terms (節): [month, day, branchIdx].
// Fixed boundary dates (±1–2 days vs the true astronomical term).
const SOLAR_TERMS = [[1, 6, 1], [2, 4, 2], [3, 6, 3], [4, 5, 4], [5, 6, 5], [6, 6, 6], [7, 7, 7], [8, 8, 8], [9, 8, 9], [10, 8, 10], [11, 7, 11], [12, 7, 0]];

// The month branch is set by the solar terms, not calendar months.
function monthBranchIdx(m, d) {
    let branch = 0; // before 小寒 (~Jan 6) the date is still in the prior 大雪 (子) month
    for (const [bm, bd, br] of SOLAR_TERMS) if (m > bm || (m === bm && d >= bd)) branch = br;
    return branch;
}

// Days from birth to the nearest month-beginning solar term — forward to the
// next term, or back to the previous one. The basis for the luck-pillar age.
function daysToTerm(y, m, d, forward) {
    const birth = jdn(y, m, d);
    const terms = [];
    for (const yy of [y - 1, y, y + 1]) for (const [bm, bd] of SOLAR_TERMS) terms.push(jdn(yy, bm, bd));
    terms.sort((a, b) => a - b);
    if (forward) return terms.find(j => j > birth) - birth;
    return birth - [...terms].reverse().find(j => j <= birth);
}

const stemElement = (s) => STEM_ELEMENTS[Math.floor(s / 2)];
const pillarFrom = (s, b) => ({
    stem: STEMS[s], stemCn: STEM_CN[s], branch: BRANCHES[b], branchCn: BRANCH_CN[b],
    animal: BRANCH_ANIMAL[b], stemElement: stemElement(s), branchElement: BRANCH_ELEMENT[b],
    stemPolarity: s % 2 === 0 ? 'Yang' : 'Yin', branchPolarity: b % 2 === 0 ? 'Yang' : 'Yin',
    polarity: s % 2 === 0 ? 'Yang' : 'Yin', ganzhi: `${STEMS[s]} ${BRANCHES[b]}`, ganzhiCn: `${STEM_CN[s]}${BRANCH_CN[b]}`,
});

// The five-element production (生) and control (剋) cycles, and their inverses.
const GENERATES = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' };
const CONTROLS = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' };
const GENERATED_BY = Object.fromEntries(Object.entries(GENERATES).map(([k, v]) => [v, k])); // resource
const CONTROLLED_BY = Object.fromEntries(Object.entries(CONTROLS).map(([k, v]) => [v, k]));   // officer

/** Where another element stands relative to the Day Master element. */
function relationTo(dmEl, el) {
    if (el === dmEl) return 'parallel';            // 比劫 — same element (self/peer)
    if (GENERATES[dmEl] === el) return 'output';   // 食傷 — DM produces it
    if (CONTROLS[dmEl] === el) return 'wealth';    // 財   — DM controls it
    if (CONTROLLED_BY[dmEl] === el) return 'officer'; // 官殺 — it controls DM
    return 'resource';                             // 印   — it produces DM
}

// The Ten Gods (十神): each relationship split by matching/opposing polarity.
const TEN_GODS = {
    parallel: [{ en: 'Companion', cn: '比肩' }, { en: 'Rival', cn: '劫財' }],
    output:   [{ en: 'Expression', cn: '食神' }, { en: 'Performance', cn: '傷官' }],
    wealth:   [{ en: 'Indirect Wealth', cn: '偏財' }, { en: 'Direct Wealth', cn: '正財' }],
    officer:  [{ en: 'Power', cn: '七殺' }, { en: 'Authority', cn: '正官' }],
    resource: [{ en: 'Indirect Resource', cn: '偏印' }, { en: 'Direct Resource', cn: '正印' }],
};
function tenGodOf(dmEl, dmPol, el, pol) {
    const r = relationTo(dmEl, el);
    const g = TEN_GODS[r][dmPol === pol ? 0 : 1];
    return { ...g, category: r };
}

/**
 * The Four Pillars (Year · Month · Day · Hour), the Day Master, and the
 * distribution of the five elements across the eight characters. Month stem
 * follows the Five Tigers rule (五虎遁); hour stem the Five Rats rule (五鼠遁).
 */
export function calculateBazi(dateStr, timeStr, gender) {
    const [y, m, d] = String(dateStr).split('-').map(Number);
    const hasTime = /^\d{1,2}:\d{2}/.test(String(timeStr || ''));
    const hour = hasTime ? Number(String(timeStr).split(':')[0]) : 12;

    const yr = solarYear(y, m, d);
    const yStem = (((yr - 4) % 10) + 10) % 10, yBranch = (((yr - 4) % 12) + 12) % 12;

    const mBranch = monthBranchIdx(m, d);
    const month1Stem = ((yStem % 5) * 2 + 2) % 10;          // Five Tigers: stem of the 寅 month
    const mStem = (month1Stem + (((mBranch - 2) % 12) + 12) % 12) % 10;

    const dIdx = (((jdn(y, m, d) - DAY_ANCHOR) % 60) + 60) % 60;
    const dStem = dIdx % 10, dBranch = dIdx % 12;

    const hBranch = Math.floor(((hour + 1) % 24) / 2);
    const ziHourStem = ((dStem % 5) * 2) % 10;              // Five Rats: stem of the 子 hour
    const hStem = (ziHourStem + hBranch) % 10;

    const year = pillarFrom(yStem, yBranch);
    const month = pillarFrom(mStem, mBranch);
    const day = pillarFrom(dStem, dBranch);
    const hourP = pillarFrom(hStem, hBranch);

    const elementCounts = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
    const pillars = hasTime ? [year, month, day, hourP] : [year, month, day];
    for (const p of pillars) { elementCounts[p.stemElement]++; elementCounts[p.branchElement]++; }
    const ranked = Object.entries(elementCounts).sort((a, b) => b[1] - a[1]);

    const dmEl = day.stemElement, dmPol = day.polarity;

    // Ten Gods: each non-day stem (and the day branch) named relative to the
    // Day Master. The day stem itself is the DM and carries no god.
    const godStem = (p) => tenGodOf(dmEl, dmPol, p.stemElement, p.stemPolarity);
    const godBranch = (p) => tenGodOf(dmEl, dmPol, p.branchElement, p.branchPolarity);
    year.stemGod = godStem(year); month.stemGod = godStem(month); hourP.stemGod = godStem(hourP);
    year.branchGod = godBranch(year); month.branchGod = godBranch(month);
    day.branchGod = godBranch(day); hourP.branchGod = godBranch(hourP);

    // Day Master strength (扶抑): tally every character (bar the DM stem) as
    // supporting (same element 比劫 or resource 印) vs draining (output/wealth/
    // officer). The month branch — the seasonal command 月令 — weighs heaviest.
    let support = 0, drain = 0;
    const tally = (el, weight) => {
        const r = relationTo(dmEl, el);
        if (r === 'parallel' || r === 'resource') support += weight; else drain += weight;
    };
    tally(year.stemElement, 1); tally(year.branchElement, 1);
    tally(month.stemElement, 1); tally(month.branchElement, 3);     // 月令 ×3
    tally(day.branchElement, 1.5);                                  // the seat the DM sits on
    if (hasTime) { tally(hourP.stemElement, 1); tally(hourP.branchElement, 1); }
    const ratio = support / (support + drain);
    const strength = ratio >= 0.55 ? 'Strong' : ratio <= 0.38 ? 'Weak' : 'Balanced';

    // Favorable elements (用神 direction) by support-or-restrain: a strong DM
    // wants draining (output/wealth/officer); a weak DM wants feeding (resource
    // + peers). A balanced chart leans gently toward whatever it has least of.
    const outputEl = GENERATES[dmEl], wealthEl = CONTROLS[dmEl];
    const officerEl = CONTROLLED_BY[dmEl], resourceEl = GENERATED_BY[dmEl];
    let favorable, unfavorable;
    if (strength === 'Strong') { favorable = [outputEl, wealthEl, officerEl]; unfavorable = [dmEl, resourceEl]; }
    else if (strength === 'Weak') { favorable = [resourceEl, dmEl]; unfavorable = [outputEl, wealthEl, officerEl]; }
    else { favorable = [ranked[ranked.length - 1][0]]; unfavorable = [ranked[0][0]]; }
    favorable = [...new Set(favorable)]; unfavorable = [...new Set(unfavorable)];

    // Luck Pillars (大運): decade cycles stepping from the Month pillar, forward
    // for Yang-year males / Yin-year females, else reverse. Start age = days to
    // the nearest solar term ÷ 3. Each pillar is tagged against the 用神.
    const g = gender === 'female' ? 'female' : 'male';
    const forward = (yStem % 2 === 0) === (g === 'male');
    const startAge = Math.max(0, Math.round(daysToTerm(y, m, d, forward) / 3));
    const luckPillars = [];
    for (let i = 1; i <= 8; i++) {
        const step = forward ? i : -i;
        const s = (((mStem + step) % 10) + 10) % 10, b = (((mBranch + step) % 12) + 12) % 12;
        const p = pillarFrom(s, b);
        p.stemGod = tenGodOf(dmEl, dmPol, p.stemElement, p.stemPolarity);
        p.fromAge = startAge + (i - 1) * 10;
        p.toAge = p.fromAge + 9;
        p.favor = favorable.includes(p.stemElement) ? 'favor' : (unfavorable.includes(p.stemElement) ? 'temper' : 'neutral');
        luckPillars.push(p);
    }

    return {
        year, month, day, hour: hourP, hasTime,
        luck: { gender: g, assumedGender: gender !== 'male' && gender !== 'female', direction: forward ? 'forward' : 'reverse', startAge, pillars: luckPillars },
        dayMaster: {
            stem: day.stem, stemCn: day.stemCn, element: dmEl, polarity: dmPol, label: `${dmPol} ${dmEl}`,
            strength, ratio: Math.round(ratio * 100),
            favorable, unfavorable,
        },
        elementCounts,
        dominant: ranked[0][0],
        weakest: ranked[ranked.length - 1][0],
        missing: Object.keys(elementCounts).filter(e => elementCounts[e] === 0),
    };
}


/**
 * Chinese compatibility between two resolved charts: the branch (animal)
 * relationship — secret friend, trine, clash — and the Wu Xing relationship
 * between their year elements, combined into an overall quality.
 */
export function chineseCompatibility(cA, cB) {
    let animal;
    if (cA.animal === cB.animal) animal = { kind: 'Same sign', tone: 'mirror', note: 'the same branch — instinctive understanding, and the same blind spots doubled' };
    else if (cA.secretFriend === cB.animal) animal = { kind: 'Secret friends · 六合', tone: 'harmonious', note: 'the most auspicious branch pair — a quiet, loyal alliance' };
    else if (cA.trine && cA.trine === cB.trine) animal = { kind: 'Same trine · 三合', tone: 'harmonious', note: `both ${cA.trine}s — allies of like temperament, an easy current` };
    else if (cA.clash === cB.animal) animal = { kind: 'Clash · 冲', tone: 'challenging', note: 'opposite branches — magnetic friction that asks for conscious work' };
    else animal = { kind: 'Neutral', tone: 'neutral', note: 'no fixed branch tie — the bond is written in the other systems' };

    const ea = cA.yearElement, eb = cB.yearElement;
    let element;
    if (ea === eb) element = { kind: `Both ${ea}`, tone: 'harmonious', note: 'a shared element — resonance and rhythm' };
    else if (GENERATES[ea] === eb) element = { kind: `${ea} feeds ${eb}`, tone: 'generative', note: `${ea} nourishes ${eb} — one naturally supports the other` };
    else if (GENERATES[eb] === ea) element = { kind: `${eb} feeds ${ea}`, tone: 'generative', note: `${eb} nourishes ${ea} — one naturally supports the other` };
    else if (CONTROLS[ea] === eb) element = { kind: `${ea} controls ${eb}`, tone: 'regulating', note: `${ea} checks ${eb} — a regulating tension` };
    else if (CONTROLS[eb] === ea) element = { kind: `${eb} controls ${ea}`, tone: 'regulating', note: `${eb} checks ${ea} — a regulating tension` };
    else element = { kind: 'Neutral elements', tone: 'neutral', note: 'elements that neither feed nor check each other' };

    const score = { harmonious: 2, mirror: 1, generative: 1, neutral: 0, regulating: -1, challenging: -2 };
    const total = (score[animal.tone] || 0) + (score[element.tone] || 0);
    const quality = total >= 2 ? 'Harmonious' : total <= -2 ? 'Challenging' : total < 0 ? 'Tensile' : 'Workable';

    return {
        a: { animal: cA.animal, sexagenary: cA.sexagenary },
        b: { animal: cB.animal, sexagenary: cB.sexagenary },
        animal,
        element,
        quality,
    };
}

// What B's Day Master is TO person A (B as a Ten God relative to A's DM).
const GOD_GLOSS = {
    resource: 'nourishes and steadies you — a feeding, parental support',
    output:   'draws out your expression — you pour energy toward them',
    wealth:   'is yours to provide for and direct — you hold the reins',
    officer:  'disciplines and pressures you — growth through challenge',
    parallel: 'meets you as an equal — kin, ally, or rival',
};

// Relationship between two day branches (日支, the spouse palace) by animal.
function branchRelation(animA, animB) {
    if (animA === animB) return { kind: 'Same · 日支', tone: 'mirror', note: 'the same spouse seat — deep familiarity' };
    const la = ANIMAL_LORE[animA] || {};
    if (la.secretFriend === animB) return { kind: 'Six Harmony · 六合', tone: 'harmonious', note: 'the spouse palaces bind — a natural closeness' };
    if (la.clash === animB) return { kind: 'Clash · 六冲', tone: 'challenging', note: 'opposing spouse seats — restlessness that asks for work' };
    const ta = Object.keys(TRINES).find(t => TRINES[t].includes(animA));
    if (ta && TRINES[ta].includes(animB)) return { kind: 'Trine · 三合', tone: 'harmonious', note: 'allied spouse seats — easy, like-minded current' };
    return { kind: 'Neutral · 日支', tone: 'neutral', note: 'no fixed tie between the spouse palaces' };
}

/**
 * BaZi compatibility between two charts: whether each person's chart supplies
 * the other's favorable elements (用神), how the two Day Masters relate as Ten
 * Gods, and the bond between their day branches (the spouse palace 日支).
 */
export function baziCompatibility(A, B) {
    const sumFor = (counts, els) => els.reduce((n, e) => n + (counts[e] || 0), 0);
    const helpAfromB = sumFor(B.elementCounts, A.dayMaster.favorable) - sumFor(B.elementCounts, A.dayMaster.unfavorable);
    const helpBfromA = sumFor(A.elementCounts, B.dayMaster.favorable) - sumFor(A.elementCounts, B.dayMaster.unfavorable);

    const bToA = tenGodOf(A.dayMaster.element, A.dayMaster.polarity, B.dayMaster.element, B.dayMaster.polarity);
    const aToB = tenGodOf(B.dayMaster.element, B.dayMaster.polarity, A.dayMaster.element, A.dayMaster.polarity);
    const branch = branchRelation(A.day.animal, B.day.animal);

    const clamp = (n) => Math.max(-2, Math.min(2, Math.round(n / 2)));
    const branchScore = { harmonious: 2, mirror: 1, neutral: 0, challenging: -2 }[branch.tone] || 0;
    const total = clamp(helpAfromB) + clamp(helpBfromA) + branchScore;
    const quality = total >= 3 ? 'Harmonious' : total <= -2 ? 'Challenging' : total < 0 ? 'Tensile' : 'Workable';

    return {
        a: { dayMaster: A.dayMaster.label, favorable: A.dayMaster.favorable, helpFromOther: helpAfromB, theirGod: { ...bToA, gloss: GOD_GLOSS[bToA.category] } },
        b: { dayMaster: B.dayMaster.label, favorable: B.dayMaster.favorable, helpFromOther: helpBfromA, theirGod: { ...aToB, gloss: GOD_GLOSS[aToB.category] } },
        branch,
        quality,
        mutual: helpAfromB > 0 && helpBfromA > 0,
    };
}
