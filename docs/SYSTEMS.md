# Systems

`systems/` contains 17 tradition directories. A full `cosmicCoordinate()` call returns 21 top-level keys: 3 metadata (`schema`, `moment`, `bodies`) and 18 tradition outputs.

The 17-directories-to-18-keys mapping is not one uniform rule — it breaks down like this, verified against `core/coordinate.js` and a live call:

- **16 of the 17 directories are imported by `core/coordinate.js`.** Of those, 13 map straight to a single top-level key of the same or a renamed shape (`human-design` → `humanDesign`, `mayan-cross` → `tzolkin`, `lunar-phase` → `moonPhase`, etc). Two directories each feed *two* top-level keys: `vedic` → `vedic` + `dasha` (`systems/vedic/dasha.js` is a separate module inside the same directory), and `chinese-zodiac` → `chinese` + `bazi`. That's 13 + 2 + 2 = 17 keys from directories.
- **`sabian` is imported but produces no top-level key.** Its output surfaces as `bodies.<name>.sabian` — a sub-key on every planetary body — not as `cosmicCoordinate().sabian`. (Already counted as one of the 16 imported directories, contributing 0 keys.)
- **`geneKeys` has no directory of its own.** It's derived by `natalengine`'s own Gene Keys function from the Human Design data `systems/human-design/logic.js` already computed — a dependency, not a `systems/` module. This is the 18th key: 17 (from directories) + 1 (`geneKeys`) = 18.
- **`iching` is the one directory not imported by `core/coordinate.js` at all.** Its `calculateIChing()` (`systems/iching/logic.js`) is imported only by `tests/spine.test.js`, not by any production path. The I Ching content that *does* ship in a coordinate comes from `lore/iching-lore.js` via `core/spine.js` — every body in `bodies{}` carries a `spine` object built from that lore file, a different route than `systems/iching/`. So `iching` is the only directory that produces zero top-level output today, and even its disconnection isn't total — the tradition's content still ships, just not through its own directory.

Below, each tradition that *does* produce output states what it computes, what it takes as input, and its shape. Every sample was generated from a real call — `cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8, ...)` unless noted — not transcribed by hand.

---

## Human Design — `humanDesign`

**Input:** `dateStr, time, city, timezone` (same four as `cosmicCoordinate`). No extra params.
**Computes:** type, strategy, authority, profile, definition, incarnation cross, personality/design gates, active channels. Backed by `natalengine`'s HD engine plus `systems/human-design/enhance.js` for variables/circuitry (not currently surfaced at the top level — see the gap note above).

```json
{
  "type": "Projector",
  "strategy": "Wait for the Invitation",
  "authority": "Splenic Authority",
  "profile": { "numbers": "1/3", "name": "Investigator/Martyr", "theme": "Learning through trial and error" },
  "definition": "Split Definition",
  "incarnationCross": { "angle": "right", "angleName": "Right Angle", "name": "Consciousness", "fullName": "The Right Angle Cross of Consciousness", "gates": [63, 64, 5, 35], "gateNames": ["Doubt", "Confusion", "Fixed Rhythms", "Change"] },
  "gates": { "personality": { "sun": "63.1", "...": "..." }, "design": { "sun": "30.2", "...": "..." }, "all": [1, 7, 13, "..."] },
  "channels": [ { "gates": [13, 33], "name": "The Prodigal", "theme": "A witness" } ]
}
```

Labels (`type`, `authority`, `profile.name`, cross/gate/channel names) are canonical HD vocabulary. `gates.personality`/`gates.design` are raw `gate.line` strings; `gates.all` is the raw gate-number array.

## Gene Keys — `geneKeys`

**Input:** none beyond the birth moment. Derived from `humanDesign`'s underlying data via `natalengine`'s Gene Keys function — `null` if HD data isn't available.
**Computes:** the four-sphere Activation Sequence (Life's Work, Evolution, Radiance, Purpose), each with its Shadow/Gift/Siddhi.

```json
{
  "lifeWork": { "key": 63, "line": 1, "keyLine": "63.1", "name": "Doubt", "sphere": "Life's Work", "shadow": "Doubt", "gift": "Inquiry", "siddhi": "Truth", "spectrum": ["Doubt", "Inquiry", "Truth"] },
  "evolution": { "...": "same shape" }
}
```

Every field is a canonical name or number; `spectrum` is the raw shadow/gift/siddhi triad as an array.

## Western Astrology — `astrology`

**Input:** the birth moment. **Computes:** the Sun/Moon/Rising summary, midheaven, aspects between bodies, and element/modality balance. Houses are **whole-sign only** — the Ascendant's sign is the 1st house, each subsequent sign the next house in order (`wholeSignHouses()`, `core/coordinate.js:105`). No Placidus or other quadrant house system is implemented anywhere in this package.

```json
{
  "bigThree": "♓ Pisces Sun, ♈ Aries Moon, ♓ Pisces Rising",
  "midheaven": { "sign": "Sagittarius", "degree": "12°35'50\"", "longitude": 252.597 },
  "aspects": [ { "planet1": "mars", "planet2": "ascendant", "aspect": "sextile", "symbol": "⚹", "orb": 0.01, "nature": "major", "meaning": "Opportunity, harmony, ease" } ],
  "balance": { "elements": { "...": "counts" }, "modalities": { "...": "counts" }, "dominantElement": "...", "dominantModality": "..." }
}
```

`bigThree` is a joined string of three canonical labels (exempted from the no-prose guard for that reason — see `tests/no-prose.test.js`). `aspects[].meaning` is a short canonical phrase per aspect type (e.g. "Opportunity, harmony, ease" for every sextile), not per-chart interpretation. `orb` is a raw degree value.

When the birth place could not be resolved (`moment.place.resolved === false`), `bigThree` omits the Rising clause entirely rather than assert a wrong Ascendant — verified with an unresolved city (`'Nowhereville'`): `bigThree` came back `"♉ Taurus Sun, ♒ Aquarius Moon"`, no Rising segment.

## Vedic (Jyotish) — `vedic` + `dasha`

**Input:** the birth moment. **Computes:** sidereal grahas (Lahiri ayanamsa, linear model — see `docs/ACCURACY.md`), rashi (sidereal sign), nakshatra + pada for the Moon, panchanga (tithi, vara, yoga, karana), and — as a separate top-level key — the Vimshottari dasha timeline (`vedic/dasha.js`).

```json
{
  "ayanamsa": 23.674,
  "sun": { "sidereal": 318.11, "rashi": { "index": 10, "name": "Kumbha", "english": "Aquarius", "degree": 18.11 } },
  "moon": { "sidereal": 355.26, "rashi": { "name": "Meena", "english": "Pisces" }, "nakshatra": { "index": 26, "name": "Revati", "pada": 3, "degreeInto": 8.59 } },
  "birthNakshatra": { "name": "Revati", "pada": 3 },
  "panchanga": { "tithi": { "number": 4, "name": "Chaturthi", "paksha": "Shukla" }, "vara": { "name": "Mangalavara", "english": "Tuesday", "lord": "Mars" }, "yoga": { "name": "Shukla" }, "karana": { "name": "Vanija" } },
  "grahas": { "sun": { "sanskrit": "Surya", "sidereal": 318.1138, "rashi": { "...": "..." } } }
}
```

```json
// dasha
{
  "birthNakshatra": { "name": "Revati", "pada": 3, "lord": "Mercury" },
  "balanceAtBirth": { "lord": "Mercury", "yearsRemaining": 6.044, "totalYears": 17, "elapsedFraction": 0.6445 },
  "mahadashas": [ { "lord": "Mercury", "years": 6.044, "start": "1987-03-03", "end": "1993-03-18", "isBirthPeriod": true }, "..." ]
}
```

All numeric fields (`sidereal`, `ayanamsa`, `years`, `elapsedFraction`) are raw; `name`/`sanskrit`/`lord` fields are canonical Sanskrit/English labels.

Note: `vedic` also embeds a duplicate of the top-level `moment` object (`vedic.moment`) — same fields, redundant with `cosmicCoordinate().moment`.

The top-level `nakshatra` key (below) is a *different, user-supplied* system, not this Moon-derived one — see that section.

## Mayan Tzolk'in / Cholq'ij — `tzolkin`

**Input:** the birth moment. **Computes:** the natal kin (1–260), tone, nawal (day-sign), and the natal cross — the four directional kin (north/south/west/east) plus the center, per the classic Cholq'ij cross reading. GMT correlation, `CORRELATION_JDN = 584283` (`systems/mayan-cross/logic.js`).

```json
{
  "kin": 95, "tone": 4, "number": 4, "nawal": "Tz'ikin", "english": "Bird", "element": "Air",
  "cross": {
    "center": { "kin": 95, "tone": 4, "nawal": "Tz'ikin", "role": "Core Energy" },
    "north": { "kin": 87, "tone": 9, "nawal": "Kej", "role": "Conception" },
    "south": { "kin": 103, "tone": 12, "nawal": "Aq'ab'al", "role": "Destiny" },
    "west": { "kin": 89, "tone": 11, "nawal": "Toj", "role": "Water" }
  }
}
```

`kin`/`tone`/`number` are raw; `nawal`/`english`/`element`/`role` are canonical labels.

## Chinese Zodiac & BaZi — `chinese` + `bazi`

**Input:** `chinese` needs only the date; `bazi` needs date, time, and gender (for the Ten Gods calculation).
**Computes:** `chinese` — the year animal, element, polarity, and compatibility axis (secret friend, clash, trine). `bazi` — the Four Pillars (year/month/day/hour), each a stem-branch pair with its Ten God relationship.

```json
// chinese
{ "year": 1987, "animal": "Rabbit", "animalCn": "兔", "yearElement": "Fire", "polarity": "Yin", "sexagenary": "Yin Fire Rabbit", "secretFriend": "Dog", "clash": "Rooster", "trine": "Peacemaker", "trineMates": ["Goat", "Pig"] }
```

```json
// bazi
{ "year": { "stem": "Ding", "stemCn": "丁", "branch": "Mao", "branchCn": "卯", "animal": "Rabbit", "ganzhi": "Ding Mao", "stemGod": { "en": "Power", "cn": "七殺", "category": "officer" }, "branchGod": { "en": "Indirect Wealth", "cn": "偏財", "category": "wealth" } }, "month": { "...": "..." } }
```

All fields are canonical stem/branch/animal/god names in English and Chinese; no numeric values here except `year`.

## I Ching spine — embedded in `bodies.<name>.spine`

**Not a top-level key.** Every body in `bodies{}` carries a `spine` object (`core/spine.js`) locating its ecliptic longitude on the 64-gate wheel shared by Human Design, I Ching, and Gene Keys.

```json
{ "gate": 63, "line": 1, "keyLine": "63.1", "name": "Doubt", "center": "head", "theme": "Doubt", "hexagram": { "name": "After Completion", "shadow": "Complacency", "gift": "Eternal Vigilance" }, "geneKey": { "shadow": "Doubt", "gift": "Discernment", "siddhi": "Omniscience" } }
```

`gate`/`line` are raw; everything else is a canonical name/shadow/gift label.

## Enneagram — `enneagram`

**Input:** `enneagramType` (1–9), a required caller-supplied argument — never derived from the birth moment (typology is self-known, not computed). Returns `null` if omitted or invalid.
**Computes:** the full type profile — center, passion/virtue, integration/disintegration points, wings, hornevian/harmonic triads, instinctual variants.

```json
{ "type": 9, "name": "The Peacemaker", "center": "Gut", "passion": "Sloth", "virtue": "Action", "integrationType": 3, "integrationName": "The Achiever", "disintegrationType": 6, "disintegrationName": "The Loyalist", "wings": [{ "type": 8, "name": "The Challenger" }, { "type": 1, "name": "The Reformer" }], "hornevianTriad": "Withdrawn", "harmonicTriad": "Positive Outlook", "instinctualVariants": ["Self-Preservation", "Social", "Sexual"] }
```

`type`/`integrationType`/`disintegrationType` are raw numbers; everything else is a canonical Enneagram label.

## Tarot — `tarot`

**Input:** `tarotCard` (0–21, the Major Arcana index) — if omitted, derived from the birth date via digit-sum reduction (the traditional "birth card" method).
**Computes:** the birth card.

```json
{ "n": 4, "name": "The Emperor", "element": "Fire", "astro": "Aries", "hebrew": "Tzaddi", "keyword": "Authority, structure, dominion", "derivedBy": "the birth-card counting — date digits summed and reduced (22 → The Fool)" }
```

`n` is raw; `derivedBy` states the method, not an interpretation (exempted from the no-prose guard on that basis).

## Runes — `runes`

**Input:** `runeIndex` (0–23, Elder Futhark) — if omitted, derived from the Elder Futhark half-month calendar.

```json
{ "idx": 16, "glyph": "ᛏ", "name": "Tiwaz", "meaning": "Tyr, justice, the warrior", "element": "Fire", "aett": "Tyr's", "derivedBy": "the Elder Futhark half-month calendar — the rune whose half-month holds the birth date" }
```

## Ogham — `ogham`

**Input:** `oghamIndex` — if omitted, derived from the Beth-Luis-Nion tree calendar.

```json
{ "idx": 4, "letter": "N", "name": "Nion", "tree": "Ash", "meaning": "The world-tree, connection, passage", "element": "Earth", "colour": "Green", "aicme": "Beith", "derivedBy": "the Beth-Luis-Nion tree calendar — the few whose month holds the birth date" }
```

## Geomancy — `geomancy`

**Input:** `figureIndex` — if omitted, derived from the natal Sun sign's zodiacal attribution.

```json
{ "idx": 0, "name": "Via", "pattern": "****", "english": "The Way", "keywords": ["path", "journey", "transition"], "element": "Water", "planet": "Moon", "zodiac": "Pisces", "derivedBy": "the figure whose zodiacal attribution holds the natal Sun (Pisces)" }
```

## Nakshatra (oracular) — `nakshatra`

**Input:** `nakshatraIndex` (0–26), a required caller-supplied argument — like Enneagram and Lenormand, never derived from the birth moment. Returns `null` if omitted.
**Not the same thing as** `vedic.moon.nakshatra`, which is computed astronomically from the Moon's sidereal position at birth. This is a separate, user-selected 27-mansion system that happens to share the same names and element axis.

```json
{ "idx": 5, "name": "Ardra", "meaning": "Moist — storm, transformation, the tear", "lord": "Rahu", "deity": "Rudra", "symbol": "Teardrop", "element": "Earth" }
```

## Kabbalah — `kabbalah`

**Input:** `sephirahIndex` (falls back to a derivation from the birth date's life-path number) and `pathIndex` (falls back to a derivation from the Tarot birth card).
**Computes:** a sephirah (Tree of Life) and a path (connecting two sephiroth, tied to a Tarot trump).

```json
{
  "sephirah": { "idx": 3, "name": "Chesed", "number": 4, "english": "Mercy", "keywords": ["love", "expansion", "the right pillar"], "divineName": "El", "archangel": "Tzadkiel", "sphere": "Moral", "element": "Water", "derivedBy": "the sephirah of the life path (4)" },
  "path": { "idx": 4, "hebrew": "He", "letter": "ה", "number": 5, "name": "The Emperor", "tarot": 4, "connecting": "Chokmah–Tiphereth", "element": "Aries", "derivedBy": "the path of the birth card — the Golden Dawn letter↔trump correspondence" }
}
```

## Lenormand — `lenormand`

**Input:** `lenormandIndex` (0–35), required caller-supplied — never derived (cartomancy is drawn, like Enneagram is self-known). Returns `null` if omitted.

```json
{ "idx": 3, "card": 4, "name": "House", "meaning": "Home, family, security, foundation", "element": "Earth" }
```

## Orphic Hymns — `orphic`

**Input:** `hymnIndex` — if omitted, derived from the hymn of the natal Sun-sign's traditional ruler.

```json
{ "idx": 14, "name": "Zeus", "epithet": "King of the gods, the thunderer", "element": "Air", "planet": "Jupiter", "derivedBy": "the hymn of the Sun-sign's traditional ruler (Pisces → Jupiter)" }
```

## Lunar Phase — `moonPhase`

**Input:** the birth moment's Sun/Moon longitudes. **Computes:** the natal lunar phase (one of 8), illumination percentage, and waxing/waning.

```json
{ "key": "new", "name": "New Moon", "glyph": "🌑", "angle": 37.15, "illumination": 10, "hemisphere": "waxing", "waxing": true, "archetype": "The Seed", "gift": "Pure Beginnings", "shadow": "Subjectivity", "label": "🌑 New Moon (waxing · 10% lit)" }
```

`angle`/`illumination` are raw; `archetype`/`gift`/`shadow`/`label` are canonical phase labels.

---

## Not present in a coordinate today

`systems/iching` exists in the source tree and ships in the npm package, but it is not reachable from `cosmicCoordinate()`: `systems/iching/logic.js`'s `calculateIChing()` is imported only by `tests/spine.test.js`, not by any production path. The I Ching content that does ship comes from `lore/iching-lore.js` via `core/spine.js` instead — a different route into the same tradition, not a gap in coverage.

`systems/natural-rhythm/` and `systems/birthday-language/` used to live here too, but were removed: neither was ever imported by the engine (`core/`, `systems/`, or `index.ts`), and both contained full prose (Sabbat descriptions, "Secret Language" personality text) that would have failed `tests/no-prose.test.js` if they had ever been wired in. They were, however, live code in OriginCodex's `api/server.js` — narration-shaped glue included under `systems/` by directory convention rather than because it belonged in the pure-engine boundary. Deleted rather than left disconnected.
