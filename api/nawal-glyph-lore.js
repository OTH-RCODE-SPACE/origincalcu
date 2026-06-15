/**
 * Nawal glyph lore — the hieroglyphic reading of the 20 day-signs.
 *
 * Each entry pairs the K'iche' nawal with its Classic-Maya / Yucatec name, an
 * emoji stand-in, and a "glyphReading": what the carved hieroglyph actually
 * DEPICTS and how it is recognized. Maya day-signs are not Unicode text, so the
 * reading is the iconography of the sign itself.
 *
 * Glyph descriptions are drawn from Mark Pitts, *The Maya Days* (FAMSI), with
 * cross-reference to Cyrus Thomas, *Day Symbols of the Maya Year* — both cited
 * in NAWAL_GLYPH_SOURCES below.
 */

export const NAWAL_GLYPH = {
    Imox:      { glyph: '🐊', yucatec: 'Imix',     glyphReading: 'A water-lily blossom, turned downward — the dark spot is the flower\'s ovary, the lines below its petals and stamens. The Water Lily Monster of the primordial waters; in modern Maya tradition, darkness.' },
    "Iq'":     { glyph: '🌬️', yucatec: "Ik'",      glyphReading: 'The "T" at the centre is the wind-sign itself — the breath of the world. Reads as wind, the human voice, life, and air. Sometimes shown as a youth with the T on the ear.' },
    "Aq'ab'al": { glyph: '🌅', yucatec: "Ak'bal",   glyphReading: 'Patterns of a snake\'s body above, its scales below — a sign of the snake and of darkness, and equally the symbol of the dawn, the turning from night to first light.' },
    "K'at":    { glyph: '🕸️', yucatec: "K'an",      glyphReading: 'The sign of the corn-seed and the Corn God; k\'an means "yellow," the colour of ripe maize. Also read as a net — the lattice that gathers and binds.' },
    Kan:       { glyph: '🐍', yucatec: 'Chikchan',  glyphReading: 'A simple sign for the Plumed (Celestial) Serpent — the rising life-force. In Maya tradition it carries justice, peace, and truth.' },
    Kame:      { glyph: '💀', yucatec: 'Kimi',      glyphReading: 'Death — the Lord of Death and the Lords of Xibalba (the underworld). The "%" mark at its centre was the Maya sign of death; often a fleshless skull in profile.' },
    Kej:       { glyph: '🦌', yucatec: "Manik'",    glyphReading: 'A grasping hand at the centre — the hand that signifies the deer. Reads as the deer, the four-footed strength that bears the world.' },
    "Q'anil":  { glyph: '🐇', yucatec: 'Lamat',     glyphReading: 'A star — Venus, the "great star" so watched by the Maya. The paired "eyes" of the sign always mark Lamat. Seed, fertility, and the morning star.' },
    Toj:       { glyph: '🔥', yucatec: 'Muluk',     glyphReading: 'A simple sign for water and the creatures that live in it — jade, the precious offering, and the rain. The day of payment and reciprocity.' },
    "Tz'i'":   { glyph: '🐕', yucatec: 'Ok',        glyphReading: 'A dog\'s head at the centre — the dog: the guide who leads the dead through the underworld, and the keeper of friendship, fidelity, and law.' },
    "B'atz'":  { glyph: '🐒', yucatec: 'Chuwen',    glyphReading: 'A monkey — and also thread, the spinner of time. The Sacred Year (Tzolk\'in) is said to begin on 8 Chuwen; the monkey-twins are the artisan patrons.' },
    E:         { glyph: '🛤️', yucatec: 'Eb',        glyphReading: 'The head of the Lord of Death — the Road of Destiny, the path of life walked toward its end. Distinguished from Kimi by the "grapes" on the back of the head; can also mean teeth.' },
    Aj:        { glyph: '🎋', yucatec: 'Ben',       glyphReading: 'A simple sign for maize — and for reeds and trees. The upright cane, the green backbone of the growing world and the household.' },
    Ix:        { glyph: '🐆', yucatec: 'Hix',       glyphReading: 'The jaguar — the three circles are read as the jaguar\'s spots. In Maya tradition Hix carries womanhood and the power of mother earth.' },
    "Tz'ikin": { glyph: '🦅', yucatec: 'Men',       glyphReading: 'The head of a supernatural being at the centre — the bird, the eagle: vision, the messenger that flies between the worlds.' },
    Ajmaq:     { glyph: '🦉', yucatec: 'Kib',       glyphReading: 'A sea-shell — the sign of Kib. The shell of the ancestors and the night; forgiveness, sin, and the wisdom carried up from the dark.' },
    "No'j":    { glyph: '🧠', yucatec: 'Kaban',     glyphReading: 'The Earth itself — and equally thought, knowledge, and the sciences. The moving earth and the moving mind, read in one sign.' },
    Tijax:     { glyph: '🔪', yucatec: "Etz'nab",   glyphReading: 'A stone — the obsidian blade. The flint knife that cuts clean: truth, severance, and the healing made by the cut.' },
    Kawoq:     { glyph: '⛈️', yucatec: 'Kawak',     glyphReading: 'The sign of rain and storms — the design at the upper left may be clouds. Outside its cartouche the central part can mean the year, stone, or a stela. Community and the gathering tempest.' },
    Ajpu:      { glyph: '☀️', yucatec: 'Ajaw',      glyphReading: 'A god or a lord — marked by the spot on the cheek and the royal headband. The Sun, the Hero Twin, the marksman: mastery and the light that completes the count.' },
};

// The carved glyph images (Wikimedia, CJLL Wright, CC-BY-SA 3.0), bundled
// locally under /assets/glyphs/. Keyed in Tzolk'in order so each nawal maps to
// its day-number plate (D01–D20). See NAWAL_GLYPH_SOURCES for attribution.
const GLYPH_FILE = ['D01-Imix', 'D02-Ik', 'D03-Akbal', 'D04-Kan', 'D05-Chikchan', 'D06-Kimi', 'D07-Manik', 'D08-Lamat', 'D09-Muluk', 'D10-Ok', 'D11-Chuwen', 'D12-Eb', 'D13-Ben', 'D14-Ix', 'D15-Men', 'D16-Kib', 'D17-Kaban', 'D18-Etznab', 'D19-Kawak', 'D20-Ajaw'];
Object.keys(NAWAL_GLYPH).forEach((nawal, i) => { NAWAL_GLYPH[nawal].img = `/assets/glyphs/${GLYPH_FILE[i]}.png`; });

export const NAWAL_GLYPH_SOURCES = [
    { title: 'The Maya Days (English–Yucatec)', author: 'Mark Pitts', publisher: 'FAMSI / The Aid and Education Project', url: 'https://www.famsi.org/research/pitts/LosDiasMayasEnglish.pdf', note: 'Per-day-sign glyph descriptions and flash cards.' },
    { title: 'Day Symbols of the Maya Year', author: 'Cyrus Thomas (1897)', publisher: 'Bureau of American Ethnology / Project Gutenberg', url: 'https://www.gutenberg.org/files/18973/18973-h/18973-h.htm', note: 'Classic study of each day-sign glyph and its variants.' },
    { title: 'Maya Decipherment — Day Sign Notes', author: 'David Stuart et al.', publisher: 'mayadecipherment.com', url: 'https://mayadecipherment.com/tag/imix/', note: 'Current academic epigraphy on the day signs.' },
    { title: 'Aids to the Study of the Maya Codices', author: 'Cyrus Thomas (1888)', publisher: 'in the ORIGIN-LORE corpus', url: null, note: 'Ingested source — woven into the nawal & trecena commentary.' },
    { title: 'Maya day-sign glyph plates (D01–D20)', author: 'CJLL Wright', publisher: 'Wikimedia Commons · CC-BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/Category:Maya_civilization_day_glyphs', note: 'The carved glyph images shown here, bundled locally.' },
];
