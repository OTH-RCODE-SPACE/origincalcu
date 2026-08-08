# Changelog

## 0.2.1 — 2026-08-08

### Added
- `./systems/*` is now an exported subpath, so the per-tradition calculators
  can be imported directly:
  ```js
  import { calculateMayan, kinToTzolkin } from 'origincalcu/systems/mayan-cross/logic.js';
  import { ashtakuta } from 'origincalcu/systems/vedic/kuta.js';
  ```
  `0.2.0` exposed only the assembled `cosmicCoordinate()` and the six core
  subpaths, which meant a consumer wanting one tradition's calculation had to
  compute an entire coordinate — or vendor the file. Both are worse than
  exporting what was already shipping in the tarball.

## 0.2.0 — 2026-08-07

First release as a standalone package, extracted from ORIGIN Codex.

Version numbering restarts at 0.2.0. The predecessor, `origin-calculator`,
reached 0.6.5 inside the monorepo; `origincalcu` has a narrower surface and
its own version line. This is not a downgrade — see `docs/MIGRATING.md`.

### The boundary
- Returns hard data, canonical tradition names, and provenance only. All
  interpretive prose moved to ORIGIN Codex. Enforced by a dedicated test
  (`tests/no-prose.test.js`) that rejects any output field resembling a
  sentence.

### Fixed
- City lookup now folds diacritics, so `Zurich`/`Zürich` and
  `Sao Paulo`/`São Paulo` all resolve.
- `astrology.bigThree` no longer asserts a rising sign when the birth place
  could not be resolved.

### Added
- Apparent retrograde motion (`retrograde: boolean`) on every body in
  `bodies{}`, including the true lunar nodes.
- Gate wheel offset is pinned against `natalengine`'s own Human Design
  output, guarding a hand-mirrored internal constant against silent
  dependency drift.
- `natalengine` pinned to an exact version (no caret) for the same reason.
- Output guard test rejecting any prose field, anywhere in a coordinate.

### Removed
- Interpretive/prose fields: `hexagram.meaning`, `geneKey.meaning`,
  seven prose fields on `moonPhase`, `chinese.elementQuality`,
  `toneMeaning`, and `.note` fields on relational (transit/synastry)
  results. See `docs/MIGRATING.md` for the full list and where each moved.
- The reading/rendering/lenses/interpret/profile layer — stays in
  ORIGIN Codex, not part of this package.
