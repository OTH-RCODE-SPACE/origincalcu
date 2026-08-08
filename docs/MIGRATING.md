# Migrating from `origin-calculator`

`origincalcu` is the standalone extraction of `origin-calculator`'s hard-data engine. `0.2.0` is a **deliberate renumber**, not a downgrade — the predecessor reached `0.6.5` inside the ORIGIN Codex monorepo (confirmed via the pre-extraction `package.json` and the monorepo's own release history); `origincalcu` has a narrower surface (no reading/interpretation layer) and starts its own version line at `0.2.0`. See `CHANGELOG.md`.

## Import paths

| Old (`origin-calculator`) | New |
|---|---|
| `origin-calculator` | `origincalcu` |
| `origin-calculator/compare` | `origincalcu/compare` |
| `origin-calculator/reading` | *stays in ORIGIN Codex* |
| `origin-calculator/lenses` | *stays in ORIGIN Codex* |
| `origin-calculator/interpret` | *stays in ORIGIN Codex* |
| `origin-calculator/profile` | *stays in ORIGIN Codex* |

The four "stays in ORIGIN Codex" paths (`reading`, `lenses`, `interpret`, `profile`) built prose readings on top of the hard-data engine. That interpretive layer moved to ORIGIN Codex rather than shipping here — it's not gone, it's just not in this package. If you were importing from those paths, keep depending on ORIGIN Codex for them and depend on `origincalcu` only for the coordinate/comparison data those readings were built from.

## Removed output fields

These fields existed on `origin-calculator`'s output and do not exist on `origincalcu`'s. They moved to ORIGIN Codex's interpretation layer along with the rest of the prose — the underlying computation (which hexagram, which Gene Key, which moon phase) is all still here; only the authored English text is gone.

| Field(s) | Where |
|---|---|
| `hexagram.meaning` | every body's `spine.hexagram` |
| `geneKey.meaning` | every body's `spine.geneKey`, and `geneKeys.*` |
| `moonPhase.essence`, `.meaning`, `.image`, `.keynote`, `.purpose`, `.relationship`, `.commentary` | `moonPhase` (7 fields; `archetype`/`gift`/`shadow`/`label` remain) |
| `chinese.elementQuality` | `chinese` |
| `toneMeaning` | `core/day-name.js` / `core/person-name.js` output (that module no longer even ships — see below) |
| `.note` on relational results | `synastry().lunarPhase.note`, `transits().lunar.current.relation.note`, `transits().lunar.progressed.movement.note` |

**Verified against this repo's own extraction history**, not transcribed from the plan: `hexagram.meaning`/`geneKey.meaning` were removed in the task that also updated `tests/spine.test.js` to assert `hexagram.shadow`/`hexagram.gift` instead; `moonPhase`'s seven fields were removed together from `lore/moon-phase-lore.js` and `systems/lunar-phase/logic.js` (the `essence`/`keynote`/`image`/`meaning`/`purpose`/`relationship`/`commentary` list above is the exact set, confirmed against `lore/moon-phase-lore.js`'s current field list); `chinese.elementQuality` was dropped from `systems/chinese-zodiac/logic.js`; `toneMeaning` was dropped from both `core/day-name.js` and `core/person-name.js`; and the `.note` fields were the last prose fields found by `tests/no-prose.test.js`'s guard and stripped from `PHASE_RELATION` in `systems/lunar-phase/logic.js`.

**One correction to an earlier planning draft:** an earlier draft of this document also listed "the description halves of the HD circuit/cognition labels" as removed. That's not accurate — `humanDesign.cognition` and `humanDesign.circuitries` (backed by `CIRCUIT_LABELS`/`COGNITION_LABELS` in `systems/human-design/enhance.js`) never appeared in `cosmicCoordinate()`'s output in the first place, in either the old or new engine, so there is nothing to migrate away from here. Verified live: `Object.keys(cosmicCoordinate(...).humanDesign)` is `['type', 'strategy', 'authority', 'profile', 'definition', 'incarnationCross', 'gates', 'channels']` — no `cognition` or `circuitries` key.

## Other removed surface

- `core/day-name.js` and `core/lenses.js` and `core/profile.js` no longer exist in this repo at all (their exports were dropped from `package.json` when the manifest was rewritten for `origincalcu@0.2.0`) — if you imported from `origin-calculator/day-name` or similar internal paths directly rather than through the public export map, those paths are gone.

## What didn't change

Every raw/computed value — gate numbers, longitudes, kin, sidereal positions, dasha timelines, aspects, canonical tradition names — is unchanged in shape and computation. Only authored interpretive prose was removed. If your code only reads numeric/canonical fields (which is what `origin-calculator` always recommended for anything beyond display), the upgrade is an import-path change and nothing else.
