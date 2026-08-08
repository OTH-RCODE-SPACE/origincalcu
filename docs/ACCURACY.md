# Accuracy, conventions, and known limits

Everything below was verified against the actual code in this repository — either an existing test in `tests/`, or a live call made while writing this document. Where a claim in an earlier planning draft did not reproduce, it was corrected here rather than restated.

## Ephemeris basis

Planetary/lunar positions come from `natalengine` (`core/ephemeris.js`), which wraps `astronomy-engine` (VSOP87 theory). `tests/accuracy-anchors.test.js` cross-checks a real coordinate against independent authorities:

- **Sun** longitude within **0.02°** of JPL Horizons (Manila, 1987-03-03 06:00 +8)
- **Moon** longitude within **0.05°** of JPL Horizons (checked at two independent dates/places: Manila 1987-03-03, and London 2001-06-15)
- **Saturn** longitude within **0.02°** of JPL Horizons (Manila anchor)
- **Vedic Moon** (sidereal nakshatra + rashi) cross-checked against DrikPanchang, same Manila birth: Revati nakshatra, Pisces rashi
- **Tzolk'in kin** cross-checked against the GMT-584283 correlation for both anchor dates (kin 95 / kin 113 — see below)

These are the only cross-checked tolerances that exist in this repository today; there is no broader accuracy sweep.

## Temporal range

**There is no test in this repository asserting stability across a broad date range (e.g. 1800–2100).** The only dates with independently cross-checked accuracy are the two anchor births above: **1987-03-03** and **2001-06-15**. Dates far outside that neighborhood are computed by the same ephemeris but are not independently verified here. Don't rely on an unverified "verified stable 1800–2100" claim — it does not reflect this repository's test suite.

## Tzolk'in correlation

GMT correlation, `CORRELATION_JDN = 584283` (`systems/mayan-cross/logic.js`) — i.e. Julian Day Number 584283 is Long Count 0.0.0.0.0.

The day-sign name the engine actually returns for that epoch kin is **Ajpu** (K'iche' nomenclature), not the Yucatec "Ajaw" — verified by a live call: `calculateMayan('2012-12-21', ...)` returns `{ kin: 160, tone: 4, number: 4, nawal: "Ajpu" }`. "Ajaw"/"Ahau" (Yucatec) and "Ajpu" (K'iche') name the same day-sign in different Mayan languages, but this package's `nawal` field is always K'iche' — use "4 Ajpu" when citing this anchor, not "4 Ajaw" (an earlier planning draft, and a stale comment in `tests/accuracy-anchors.test.js`, both say "Ajaw"; the code's own output and its own defining comment in `systems/mayan-cross/logic.js` say "Ajpu").

Verified anchors: Manila 1987-03-03 06:00 +8 → kin 95, "4 Tz'ikin"; London 2001-06-15 10:00 +0 → kin 113.

## Ayanamsa

Lahiri, computed as a linear model (`lahiriAyanamsa()`, `systems/vedic/logic.js`): `23.853 + (year − 2000) × (50.2388475 / 3600)` — 23.853° at J2000, drifting 50.24″/yr.

## Houses

**Whole-sign only** (`wholeSignHouses()`, `core/coordinate.js:105`). The Ascendant's sign is the 1st house; each subsequent sign is the next house, in zodiacal order. **There is no Placidus or any other quadrant house system anywhere in this package.** Many chart tools default to Placidus — if you're expecting Placidus cusps, `astrology`'s house assignments will look different from what you're used to; that's whole-sign by design, not a bug.

## Timezone

Offsets resolve for the **birth date**, via the IANA timezone database (through `Intl.DateTimeFormat`), not today's current offset for that zone. Verified with live calls:

- **London, 1970-01-01** (British Standard Time was in effect year-round 1968–71): `utcOffsetHours('Europe/London', '1970-01-01', '12:00')` → **+1**, vs. `1965-01-01` → **0** (ordinary GMT winter).
- **Phoenix vs. Denver, both 2023-07-01:** Phoenix (`America/Phoenix`, no DST) → **−7**; Denver (`America/Denver`, DST) → **−6**.
- **Kathmandu:** `Asia/Kathmandu` → **+5.75** (the 45-minute offset resolves correctly, not rounded to a whole or half hour).

## DST edge conventions

`utcOffsetHours()` (`core/geocode.js`) resolves a wall-clock time to a UTC offset with a two-pass correction: it first treats the wall-clock numbers as if they were literally a UTC instant to get an approximate offset, then re-queries the zone's real offset at (that instant minus the approximate offset) to get the final answer. This is a single-correction approximation, not an iterative solve — and **which side of a DST transition it lands on is not a fixed rule; it depends on the zone**, verified across three zones with opposite-sign UTC offsets:

| Zone (offset sign) | Spring-forward gap (nonexistent local time) | Fall-back ambiguous hour |
|---|---|---|
| `America/New_York` (UTC−4/−5, **west**) | resolves to the **post**-transition offset (EDT, −4) | resolves to the **first/earlier** chronological occurrence (EDT, −4) |
| `Europe/Berlin` (UTC+1/+2, **east**) | resolves to the **pre**-transition offset (CET, +1) | resolves to the **second/later** chronological occurrence (CET, +1) |
| `Australia/Sydney` (UTC+10/+11, **east**) | resolves to the **pre**-transition offset (AEST, +10) | resolves to the **second/later** chronological occurrence (AEST, +10) |

Concretely (all verified with live calls):

```
utcOffsetHours('America/New_York', '2023-03-12', '02:30')  →  -4   (spring gap — far/post side)
utcOffsetHours('America/New_York', '2023-11-05', '01:30')  →  -4   (fall ambiguous — first/earlier occurrence)
utcOffsetHours('Europe/Berlin',    '2023-03-26', '02:30')  →   1   (spring gap — near/pre side)
utcOffsetHours('Europe/Berlin',    '2023-10-29', '02:30')  →   1   (fall ambiguous — second/later occurrence)
utcOffsetHours('Australia/Sydney', '2023-10-01', '02:30')  →  10   (spring gap — near/pre side)
utcOffsetHours('Australia/Sydney', '2023-04-02', '02:30')  →  10   (fall ambiguous — second/later occurrence)
```

**Do not assume a universal rule** ("always resolves pre-transition", or "always the far side") — an earlier planning draft claimed both edge cases always resolve to the pre-transition offset, and that does not match any of the six calls above. The two eastward zones (Berlin, Sydney) agree with each other and both disagree with the westward zone (New York) on which side of the transition they land on, in both the spring and fall case. A birth in a spring-forward gap or a fall-back ambiguous hour may be off by an hour from what you'd expect either way — **supply an explicit numeric `timezone` offset instead of relying on city+DST resolution whenever the birth certificate states the offset directly and unambiguously.**

## Unresolved places

An unrecognized city still returns a **complete** coordinate — every tradition computes normally using the caller-supplied numeric `timezone` as the offset — flagged by `moment.place.resolved === false` and `moment.place.source === "manual offset"`. **Always check `resolved` before trusting geographic precision** (Ascendant, houses, and anything else that depends on exact lat/lon).

Since Task 3 (the F1 fix), `astrology.bigThree` omits the Rising clause entirely when the place is unresolved, rather than assert a wrong Ascendant sign. Verified with a live call using an unresolvable city name:

```
cosmicCoordinate('1990-05-15', '14:00', 'Nowhereville', -5)
  → moment.place.resolved === false
  → astrology.bigThree === "♉ Taurus Sun, ♒ Aquarius Moon"   (no Rising clause)
```

All non-Ascendant-dependent values (Sun/Moon signs, Human Design, Tzolk'in, etc.) are still computed from the fallback offset and are as accurate as any birth time + numeric offset input.

## City naming

Diacritics are folded on both the query and the underlying `city-timezones` dataset (checking both the accented `city` field and the plain `city_ascii` field), so accented and unaccented spellings both resolve — verified live:

```
geocodeCity('Zurich')     → { city: "Zürich", ... }
geocodeCity('Zürich')     → { city: "Zürich", ... }
geocodeCity('Sao Paulo')  → { city: "Sao Paulo", ... }
geocodeCity('São Paulo')  → { city: "Sao Paulo", ... }   (same result, different spelling)
```

**English exonyms are not supported** — only diacritic folding, not a name-translation table:

```
geocodeCity('Göteborg')    → resolves
geocodeCity('Gothenburg')  → null   (the English exonym; not in the dataset)
```

## Retrograde

Shipped (Task 15) — not deferred. Every body in `bodies{}` carries `retrograde: boolean`, computed by comparing the body's ecliptic longitude at the birth moment against the same body 24 hours later, same clock time and place (`isRetrograde()`, `core/coordinate.js`). A negative day-over-day change in longitude (accounting for the 359.9°→0.1° wrap) is apparent retrograde motion.

- **Sun, Moon, ascendant, and midheaven are always `false`.** The Sun and Moon never appear to retrograde from Earth. Ascendant/midheaven aren't orbiting bodies — their day-over-day change reflects Earth's rotation/orbital position mapped onto the horizon, verified always increasing across a year of sample dates, so "retrograde" doesn't apply to them.
- **The lunar nodes are eligible for `true` or `false`, unlike a mean-node model.** This ephemeris computes the *true* node, which — unlike the always-retrograde mean node — measurably librates into direct (non-retrograde) motion for a few days several times a year. Verified live: `cosmicCoordinate('2001-06-15', ...)` → `northNode.retrograde === true` (its normal, near-continuous state); `cosmicCoordinate('1990-01-15', ...)` and several dates around `1990-08-28`–`1990-08-31` → `northNode.retrograde === false`, with the node's longitude measurably *increasing* day over day across that window (307.044° → 307.106°) — a real direct-motion libration, not a rounding artifact.

## `natalengine` version pin

`package.json` pins `natalengine` to exactly `"1.0.8"`, no caret. This is deliberate, not an oversight: the engine depends on two `natalengine` internals that are not part of its published/exported contract —

1. A hand-mirrored gate-wheel offset constant (`GATE_WHEEL_OFFSET = 358.25` in `core/spine.js`), reverse-engineered from `natalengine`'s own (unexported) internal wheel math, and pinned by a dedicated test (`tests/spine.test.js`) asserting agreement with `natalengine`'s own Human Design gate output.
2. A post-processed `bigThree` string format in `systems/astrology/logic.js` that depends on the exact shape `natalengine` returns.

A caret range (`^1.0.8`) would let an installer silently receive a `natalengine` version that changes either of those without warning — `bun install` with `node_modules` cleared resolves exactly `1.0.8` despite `1.6.0` being available on the registry, confirming the pin holds.
