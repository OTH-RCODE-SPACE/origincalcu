/**
 * Aspects — the geometry between two planets, measured as the angle along the
 * zodiac. The aspect tells you HOW two archetypes talk to each other: in ease
 * (trine, sextile), in tension (square, opposition), in fusion (conjunction),
 * or in awkward adjustment (quincunx). "Orb" is the allowance from exactness.
 */

export const ASPECT_LORE = {
    conjunction: { name: 'Conjunction', symbol: '☌', angle: 0, orb: 8, nature: 'Fusion', tone: 'neutral', keywords: ['blending', 'intensity', 'unity'], meaning: 'Two planets in the same degree — their energies fuse into one. The most powerful aspect: a concentrated blend whose flavour depends entirely on the planets involved.' },
    sextile: { name: 'Sextile', symbol: '⚹', angle: 60, orb: 4, nature: 'Opportunity', tone: 'harmonious', keywords: ['ease', 'talent', 'opportunity'], meaning: 'A 60° angle of easy cooperation — a talent or opportunity that flows when you reach for it. Gentle, supportive, but it asks to be used.' },
    square: { name: 'Square', symbol: '□', angle: 90, orb: 7, nature: 'Tension', tone: 'challenging', keywords: ['friction', 'drive', 'growth'], meaning: 'A 90° angle of friction — two forces at cross-purposes. The engine of growth: the tension is uncomfortable but it builds strength and gets things done.' },
    trine: { name: 'Trine', symbol: '△', angle: 120, orb: 8, nature: 'Flow', tone: 'harmonious', keywords: ['harmony', 'gift', 'flow'], meaning: 'A 120° angle of natural harmony — energies that flow together effortlessly. An innate gift or grace, so easy it can be taken for granted.' },
    opposition: { name: 'Opposition', symbol: '☍', angle: 180, orb: 8, nature: 'Polarity', tone: 'challenging', keywords: ['awareness', 'balance', 'projection'], meaning: 'A 180° face-off — two forces pulling opposite ways. Awareness through the other: what you cannot see in yourself you meet in relationship, seeking balance.' },
    quincunx: { name: 'Quincunx', symbol: '⚻', angle: 150, orb: 3, nature: 'Adjustment', tone: 'minor', keywords: ['adjustment', 'incongruity', 'health'], meaning: 'A 150° angle of mismatch — two planets that share no sign quality and must constantly adjust to each other. Subtle, irritating, asking for ongoing recalibration.' },
    semisextile: { name: 'Semisextile', symbol: '⚺', angle: 30, orb: 2, nature: 'Emergence', tone: 'minor', keywords: ['growth', 'subtle tension', 'transition'], meaning: 'A 30° angle between neighbouring signs — a quiet, slightly awkward growth, like one note rubbing against the next. Subtle development through mild friction.' },
};

export const ASPECT_NOTE = 'Conjunction, sextile, square, trine, and opposition are the five "Ptolemaic" major aspects. Harmonious aspects (trine, sextile) give ease; hard aspects (square, opposition) give drive — a chart needs both.';
