# Version & Deploy Log — ORIGIN Codex

The release history of the origin-calculator app, newest first. One entry per
deploy: the version, the date, what shipped, the commit it went out on, and
whether the deploy succeeded. Written by the `release` skill; do not hand-edit
past entries.

## Releases

## v0.6.5 — 2026-08-06 · Closing the gaps — auth and account-mode saves
- PR #2 (`close-fs-store-seam-and-auth-gate`, merged as `cd88347`, work commit
  `d1d8da9`) closes the two-brain divergence between the markdown vault
  (`core/profile.js`) and the Postgres/account vault (`core/store.js`): a
  shared, storage-agnostic composer (`core/language/compose.js`) so
  account-mode users get the ORIGIN Name ceremony, oracle-authored Book, and
  Part II circle chapters that were previously fs-only.
- Auth gate (`core/route-scope.js`) is now deny-by-default instead of
  allowlist-to-protect — closes four routes that were reachable
  unauthenticated on the live deployment.
- `/api/rename` and `/api/rename-all` now work in account mode (previously
  fs-only, silently broken for signed-in users).
Commit: `007002e` · Deploy: pending

## v0.6.4 — 2026-07-15 · The Center — the codex asks you
- Onboarding: PR #1 (`onboarding-center-interview`, merged as `d4cbb30`) folds
  the Weaver's Account interview into the Journey as a new fifth step, the
  Center, between West (the reading) and North (the name reveal). A Self
  journey weaves first, then turns inward: the codex asks its questions one
  per screen, each meeting the chart live as testimony. A third-party journey
  skips the Center and weaves straight to North.
- Expanded the interview from 6 to 10 axis-mapped questions (second
  element/tempo facets, a life-companion number, a season-direction), keyed by
  question key instead of axis so multiple questions can share one axis.
- Fixed account-mode persistence: `/api/attested` now routes through the vault
  façade instead of calling filesystem functions directly, so testimony
  actually saves on the shipped Supabase site (previously silently discarded —
  same divergence class as the v0.6.3 weave-failure bug). Stored in the
  existing `computed` jsonb column — no migration.
- The one-time onboarding threshold is now set the moment the Self is woven
  (entering the Center), not only at the old North step, so it can't
  re-trigger even if the interview is abandoned partway through.
Commit: `568ccef` · Deploy: ✅ origin-codex-kunwari.fly.dev, 2026-07-15

## v0.6.3 — 2026-07-14 · The mending — weaving restored
- Fixed a schema-drift bug where `store.upsertPerson` spread `computeBlueprint().fields`
  straight into the Supabase `profiles` insert. The Vedic-depth pass (`c9fe4fe`) added
  `nakshatra`/`moon_rashi`/`dasha_lord` to that fields object without a matching migration,
  so PostgREST 500'd on the unknown columns — every account-mode weave failed with
  "Weaving failed." `core/store.js` now drops those three keys before the insert (they were
  write-only: `rowToPerson` never mapped them back, and nothing else reads them).
- Added `tests/store-columns.test.js` — parses `supabase/migrations/*.sql` for the real
  `profiles` columns and asserts every `computeBlueprint().fields` key either has one or is
  explicitly in the dropped-list, so this drift class can't silently recur.
- Includes the birth-form dedup + Connect nav entry from `fb6478d` (committed/pushed
  previously, not yet released): Portal Single, Journey step 1, and Bond Two's cards now
  share one field renderer; Connect moved to its own sidebar view.
Commit: `0aaa9dc` · Deploy: ✅ origin-codex-kunwari.fly.dev, 2026-07-14

## v0.6.2 — 2026-07-12 · The Night Observatory
- Full visual retheme: styles.css tokens moved from the purple/glassmorphism
  palette to brass/star-blue/rubric; a `tailwind.config` remap in index.html
  retunes ~1,800 scattered Tailwind color-utility call sites in one place
  (purple/violet/indigo/cyan/blue → brass or star; amber/orange/yellow →
  brass; emerald/green/teal stay resonance-green; rose/red/pink stay tension-red).
- Sidebar restyled as a table of contents (eyebrow section labels, brass
  left-border active state, explicit Journey nav entry).
- Observatory (dashboard) restructured: the `<details>` "full readout" fold
  removed, panels regrouped under named sections, stat grid collapsed into one
  ledger card, Lore Health relocated to the Forge view (`loadLoreHealth()`
  moved from `loadDashboard()` to `loadForge()`).
- Portal's single/bond tabs unified onto the shared `.nav-active`/`.nav-inactive`
  convention (was inline `bg-purple-600`), matching Lore/Forge/Systems tabs.
- New constellation profile drawer: `openPersonDrawer()`/`renderPersonDrawer()`
  in `ui/js/05-people.js` replace the old inline `#nodeDetail` card and the old
  "open node → navigate to Books" flow; node click and roster-card click both
  open the same right-edge drawer without leaving the People view. Bond rows
  jump focus in place.
- Follow-up fix: several solid `bg-purple-600/bg-violet-600 text-white` buttons
  fell to ~2.3:1 contrast once purple remapped to bright brass. Added a
  targeted `.bg-purple-600/.bg-violet-600` → dark-ink override in styles.css
  and converted four leftover gradient CTAs to `.btn-primary`. Re-audited
  programmatically: 0 contrast failures across all views (was 3+ visible).
- BodyGraph (Human Design) SVG recolored: defined centres and undefined-gate
  fills moved off raw purple hex to the brass/neutral palette; Design (red) /
  Personality (white) convention kept.
- Tooling: added the `release` skill (`.claude/skills/release/`) and a
  `PreToolUse(Bash)` deploy guard (`.claude/hooks/guard-deploy.sh`, wired via
  `.claude/settings.json`) that blocks any raw `flyctl`/`fly … deploy` lacking
  the `# via:release-skill` sentinel — this is the first release cut through
  that pipeline.
Commit: `d09d3fe` · Deploy: ✅ origin-codex-kunwari.fly.dev, 2026-07-12 (badge confirmed v0.6.2, zero console errors)

## v0.6.1 — baseline
The starting point when this log was created. Release history before this log
lived only in the in-app changelog — see `ui/js/00-changelog.js` for the story
from v0.3.0 (The Codex Tongue) through v0.6.1 (The audit — locks and anchors).
Every deploy from here forward gets a full entry above.
