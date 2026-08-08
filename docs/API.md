# API

Every function below, its signature, and real sample output — generated from live calls, not transcribed by hand. Full coordinate shapes are in `docs/SYSTEMS.md`; this document is about the callable surface.

## `origincalcu` — `core/coordinate.js`

### `cosmicCoordinate(dateStr, time, city, timezone, gender, enneagramType, tarotCard, runeIndex, oghamIndex, figureIndex, nakshatraIndex, sephirahIndex, pathIndex, lenormandIndex, hymnIndex)`

The single entry point. Resolves a birth moment once through the ephemeris, then reads it through every tradition.

| Param | Type | Required | Notes |
|---|---|---|---|
| `dateStr` | `"YYYY-MM-DD"` | yes | |
| `time` | `"HH:MM"` / `"HH:MM:SS"` / decimal hour | yes | |
| `city` | string | yes | Passed to `geocodeCity()`. Unresolvable cities still produce a full coordinate — see below. |
| `timezone` | number | yes | UTC offset fallback, used only when `city` doesn't resolve. |
| `gender` | `"male"` / `"female"` | no | Feeds `bazi`'s Ten God calculation only. Defaults `"male"`. |
| `enneagramType` | 1–9 | no | No derivation exists — omitted means `enneagram: null`. |
| `tarotCard` | 0–21 | no | Derived from the birth date if omitted. |
| `runeIndex` | 0–23 | no | Derived from the birth date if omitted. |
| `oghamIndex` | int | no | Derived from the birth date if omitted. |
| `figureIndex` | int | no | Derived from the natal Sun sign if omitted. |
| `nakshatraIndex` | 0–26 | no | No derivation exists — omitted means `nakshatra: null`. Distinct from `vedic.moon.nakshatra`, which is always computed. |
| `sephirahIndex` | int | no | Derived from the birth date's life-path number if omitted. |
| `pathIndex` | int | no | Derived from the Tarot birth card if omitted. |
| `lenormandIndex` | 0–35 | no | No derivation exists — omitted means `lenormand: null`. |
| `hymnIndex` | int | no | Derived from the natal Sun sign's ruling planet if omitted. |

```js
import { cosmicCoordinate } from 'origincalcu';

cosmicCoordinate('1987-03-03', '06:00', 'Manila', 8);
// -> { schema, moment, bodies, humanDesign, geneKeys, astrology, tzolkin,
//      vedic, dasha, chinese, bazi, enneagram: null, tarot, runes, ogham,
//      geomancy, nakshatra: null, kabbalah, lenormand: null, orphic, moonPhase }
```

An unresolved city still returns a complete, real coordinate — every tradition computes from the caller-supplied numeric `timezone` — flagged by `moment.place.resolved === false`. See `docs/ACCURACY.md`.

## `origincalcu/compare` — `core/compare.js`

Every temporal or relational reading is the same operation: two coordinates held against each other. `coordinateNow()` builds the "now" side when you don't already have one.

### `coordinateNow(city = null, timezone = 0)`
A `cosmicCoordinate()` for the current UTC (or local, if `city` given) moment.

### `transits(natal, moment = coordinateNow())`
Where the sky right now touches a natal coordinate: gate activations, channel bridges, Tzolk'in resonance, lunar timing.

```js
import { transits } from 'origincalcu/compare';
transits(natal);
// -> { date, activations: [{ body, keyLine, name, theme, geneKey }],
//      bridges: [{ body, transitGate, natalGate, channel, theme }],
//      tzolkin: { natalKin, currentKin, current: { tone, nawal }, resonance },
//      lunar: { natal, current, progressed, nextReturn } }
```

### `synastry(a, b)`
Two natal coordinates interlocked: HD channel composite (`electromagnetic` / `companionship` / `dominance` / `compromise`), shared gates, Tzolk'in comparison, lunar phase compatibility.

```js
synastry(natalA, natalB);
// -> { channels: [{ kind, gates, channel, theme }], sharedGates: [{ gate, name, gift }],
//      tzolkin: { kins, nawals, sameNawal, sameTone, resonance },
//      humanDesign: { types, authorities }, lunarPhase }
```

### `lunarTiming(natal, moment = coordinateNow(), now = new Date())`
Bundles the transiting Moon phase, the secondary-progressed lunation, and the next lunar return.

### `progressedLunation(natal, now = new Date())`
The secondary-progressed lunation phase (one day after birth = one year of life).

### `lunarReturn(natal, from = new Date())`
The next date the transiting Moon returns to its natal longitude (~27.3-day cycle), found by mean-motion estimate refined against the ephemeris.

## `origincalcu/spine` — `core/spine.js`

The 64-gate wheel shared by Human Design, I Ching, and Gene Keys.

### `spineFromLongitude(longitude)`
```js
import { spineFromLongitude } from 'origincalcu/spine';
spineFromLongitude(341.78);
// -> { gate: 63, line: 1, keyLine: "63.1", name: "Doubt", center: "head", theme: "Doubt",
//      hexagram: { name: "After Completion", shadow: "Complacency", gift: "Eternal Vigilance" },
//      geneKey: { shadow: "Doubt", gift: "Discernment", siddhi: "Omniscience" } }
```

### `spineEntry(number)`
Same shape, looked up by gate/hexagram/Gene Key number (1–64) directly, no longitude involved.

### `gateFromLongitude(longitude)`
Just the `{ gate, line }` pair — the lookup `spineFromLongitude` builds on.

### `SPINE`
All 64 entries pre-computed, `{ [1..64]: spineEntry(n) }`.

### `WHEEL`
The wheel constants: `GATE_WHEEL_OFFSET` (358.25), `GATE_SPAN` (5.625°), `LINE_SPAN` (0.9375°), `GATE_ORDER`. `GATE_WHEEL_OFFSET` is hand-mirrored from `natalengine`'s internal (unexported) constant — pinned by a dedicated test (`tests/spine.test.js`) asserting agreement with `natalengine`'s own gate assignment. This is why `natalengine` is pinned to an exact version rather than a caret range; see `docs/ACCURACY.md`.

## `origincalcu/ephemeris` — `core/ephemeris.js`

### `birthMoment(dateStr, time, city, timezone)`
Resolves raw birth input into one canonical moment + place. Everything else in the package builds on this.

```js
import { birthMoment } from 'origincalcu/ephemeris';
birthMoment('1987-03-03', '06:00', 'Manila', 8);
// -> { date: "1987-03-03", decimalHour: 6, offsetHours: 8, lat: 14.604, lon: 120.982,
//      place: { resolved: true, city: "Manila", country: "Philippines", timezone: "Asia/Manila", source: "IANA timezone history", ... } }
```

### `positions(dateStr, time, city, timezone)`
`{ moment, positions }` — planetary longitudes for a birth moment, resolving the place first.

### `positionsAt(dateStr, decimalHour, offsetHours = 0, lat = 0, lon = 0)`
Raw positions for an already-resolved moment — no geocoding. Used internally for progressions/transits where the place is already known.

### `toDecimalHour(time, fallback = 12)`
`"06:30"` -> `6.5`. Accepts `"HH:MM"`, `"HH:MM:SS"`, or a number passthrough.

## `origincalcu/geocode` — `core/geocode.js`

### `geocodeCity(query)`
```js
import { geocodeCity } from 'origincalcu/geocode';
geocodeCity('Zurich');
// -> { city: "Zürich", country: "Switzerland", lat: 47.3667, lon: 8.55, timezone: "Europe/Zurich" }
geocodeCity('Gothenburg'); // -> null (English exonym; dataset has no exonym table)
geocodeCity('Göteborg');   // -> resolves
```
Diacritics are folded on both the query and the dataset (`city`/`city_ascii`), so accented and unaccented forms both resolve. English exonyms without a diacritic-only relationship to the local name (Gothenburg/Göteborg, not Zurich/Zürich) are not supported.

### `utcOffsetHours(timeZone, dateStr, timeStr = '12:00')`
The historically correct UTC offset for a wall-clock moment in an IANA zone, including DST. See `docs/ACCURACY.md` for the two-pass correction and how it resolves spring-forward gaps and fall-back ambiguous hours.

### `resolveBirthPlace(dateStr, timeStr, city, timezone)`
`geocodeCity()` plus the resolved offset, with the manual-offset fallback when the city doesn't resolve:
```js
resolveBirthPlace('1987-03-03', '06:00', 'Nowhereville', -5);
// -> { resolved: false, city: "Nowhereville", country: null, lat: null, lon: null,
//      timezone: null, offsetHours: -5, source: "manual offset" }
```

## `origincalcu/person-name` — `core/person-name.js`

### `nameFields(coord)`
A flat field set for name/ID generation — hard data only, no composed name. Missing systems leave their fields `undefined`.

```js
import { nameFields } from 'origincalcu/person-name';
nameFields(coord);
// -> { kin, tone, toneEssence, toneGift, nawal, nawalEnglish, nawalMedicine,
//      gate, keyLine, gateName, hexagram, shadow, gift, siddhi,
//      hdType, authority, profile, moonName, moonGlyph, moonArchetype, moonGift,
//      sunSign, element, nakshatra }
```

## `origincalcu/lore/*` — `lore/*.js`

Raw canon tables, importable directly for lore tooling or vault generation: `lore/iching-lore.js` (`ICHING_LORE`), `lore/gene-key-lore.js` (`GENE_KEY_LORE`), `lore/nawal-lore.js` (`NAWAL_LORE`), `lore/moon-phase-lore.js`, `lore/numerology-lore.js`, `lore/chinese-zodiac-lore.js`. These are the same tables `core/spine.js` and `core/person-name.js` read from — importing them directly gets you the full 64/8/20-entry tables rather than one birth's slice.
