/**
 * Chinese Zodiac (生肖 Shēngxiào) lore — the twelve Earthly-Branch animals and
 * the five Heavenly-Stem elements that cycle over sixty years. `element` here
 * is each animal's *fixed* branch nature; the year's element (from the stem)
 * is computed in systems/chinese-zodiac/logic.js.
 */

export const ANIMAL_LORE = {
    Rat:     { cn: '鼠', element: 'Water', polarity: 'Yang', traits: 'Quick-witted, resourceful, charming', strength: 'Adaptable intelligence', shadow: 'Opportunism, restlessness', secretFriend: 'Ox', clash: 'Horse' },
    Ox:      { cn: '牛', element: 'Earth', polarity: 'Yin',  traits: 'Diligent, dependable, grounded', strength: 'Patient endurance', shadow: 'Stubbornness, rigidity', secretFriend: 'Rat', clash: 'Goat' },
    Tiger:   { cn: '虎', element: 'Wood',  polarity: 'Yang', traits: 'Brave, confident, magnetic', strength: 'Bold leadership', shadow: 'Recklessness, impatience', secretFriend: 'Pig', clash: 'Monkey' },
    Rabbit:  { cn: '兔', element: 'Wood',  polarity: 'Yin',  traits: 'Gentle, elegant, perceptive', strength: 'Diplomatic grace', shadow: 'Avoidance, timidity', secretFriend: 'Dog', clash: 'Rooster' },
    Dragon:  { cn: '龙', element: 'Earth', polarity: 'Yang', traits: 'Visionary, ambitious, charismatic', strength: 'Creative power', shadow: 'Arrogance, intolerance', secretFriend: 'Rooster', clash: 'Dog' },
    Snake:   { cn: '蛇', element: 'Fire',  polarity: 'Yin',  traits: 'Wise, enigmatic, intuitive', strength: 'Penetrating insight', shadow: 'Possessiveness, suspicion', secretFriend: 'Monkey', clash: 'Pig' },
    Horse:   { cn: '马', element: 'Fire',  polarity: 'Yang', traits: 'Energetic, free-spirited, warm', strength: 'Vital momentum', shadow: 'Restlessness, impulsiveness', secretFriend: 'Goat', clash: 'Rat' },
    Goat:    { cn: '羊', element: 'Earth', polarity: 'Yin',  traits: 'Gentle, artistic, compassionate', strength: 'Tender creativity', shadow: 'Indecision, worry', secretFriend: 'Horse', clash: 'Ox' },
    Monkey:  { cn: '猴', element: 'Metal', polarity: 'Yang', traits: 'Clever, curious, playful', strength: 'Inventive wit', shadow: 'Trickery, restlessness', secretFriend: 'Snake', clash: 'Tiger' },
    Rooster: { cn: '鸡', element: 'Metal', polarity: 'Yin',  traits: 'Observant, candid, hardworking', strength: 'Precise discernment', shadow: 'Criticism, vanity', secretFriend: 'Dragon', clash: 'Rabbit' },
    Dog:     { cn: '狗', element: 'Earth', polarity: 'Yang', traits: 'Loyal, honest, protective', strength: 'Faithful justice', shadow: 'Anxiety, cynicism', secretFriend: 'Rabbit', clash: 'Dragon' },
    Pig:     { cn: '猪', element: 'Water', polarity: 'Yin',  traits: 'Generous, sincere, easygoing', strength: 'Open-hearted abundance', shadow: 'Naivety, indulgence', secretFriend: 'Tiger', clash: 'Snake' },
};

export const ELEMENT_LORE = {
    Wood:  { cn: '木', quality: 'Growth, vision, the upward reach — the green push of spring.', season: 'Spring', color: 'Green' },
    Fire:  { cn: '火', quality: 'Passion, dynamism, illumination — the blaze of high summer.', season: 'Summer', color: 'Red' },
    Earth: { cn: '土', quality: 'Stability, nourishment, centering — the balance that holds.', season: 'Late summer', color: 'Yellow' },
    Metal: { cn: '金', quality: 'Clarity, structure, refinement — the harvest blade of autumn.', season: 'Autumn', color: 'White' },
    Water: { cn: '水', quality: 'Wisdom, depth, flow — the still dark pool of winter.', season: 'Winter', color: 'Black' },
};

// The four trines (三合) — compatibility triangles of like temperament.
export const TRINES = {
    Scholar:    ['Rat', 'Dragon', 'Monkey'],
    Diplomat:   ['Ox', 'Snake', 'Rooster'],
    Idealist:   ['Tiger', 'Horse', 'Dog'],
    Peacemaker: ['Rabbit', 'Goat', 'Pig'],
};
