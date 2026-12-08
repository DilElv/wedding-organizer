# Blush — implementation checkpoint, 8 December 2026

## Scope and preserved work

Continued the existing dirty working tree; no reset, deploy, database operation,
migration, public form submission or edit to another invitation theme. The
pre-existing `next-env.d.ts`, `tsconfig.json`, QA helpers and theme changes were
not reverted. Synthetic preview adapter only; fixture has no music.

## Changes implemented this session

- Split the far grove into left, right and horizon layers. Near trees have
  separate base, bough, crown, tips and understory assets; complementary soft
  masks partition the actual engraving instead of duplicating a complete tree.
  Base rotation is almost stationary; canopy periods and delayed tip response
  differ across sides. The garden now has 22 scene layers.
- Original dimensional arch drawing: front/rear members, connectors, fixed
  uprights, joints, restrained lit/shaded edges. No elastic ambient arch motion.
- Very slow localized light; small far-layer motion and differing opening
  perspective. Existing shared shell still owns duration, opening and audio.
- More legible serif ampersand, lighter long recipient name, date tracking,
  coordinated spacing and stationery button; minimum 44px preserved.
- Both mirrored swans share the corrected head contour, overlapping bill socket
  and one short mouth line, rather than a disconnected triangular bill.
- Section-specific finishing: open-book quote, offset oval portraits with grounded
  bouquets, quiet countdown band, date/time-led event cards, unboxed streaming,
  one leading gallery photo, open editorial story, calmer gift/RSVP and closing.
- Removed continuous button sheen. Intro arrival follows motion context/speed;
  ambient art stops offscreen, after opening, or in a hidden tab.
- Alpha-bound asset cropping was generated to avoid decoding/compositing
  full-screen transparent images. Scene coordinates and branch pivots are kept.

## Evidence and validation state (not final acceptance)

- `docs/ref-images/frames/blush-stage5/before-source.html` is the embedded-asset
  baseline saved **before** this session's design edits. Do not reconstruct it
  from current source.
- `before-390.png` is an actual 390 × 844 viewport capture of that baseline.
  The first runner did not wait for observer activation: entrance settlement is
  not certified. The runner now requires a `*-ready.json` before retaining it.
  Baseline 430 is not yet captured.
- An intermediate `after-390.png` showed text but missing garden paint despite
  loaded image metadata. It is **not accepted after evidence**. Cropping and
  render diagnosis follow this discovery; do not use that screenshot as PASS.
  A subsequent `after-390.png` shows the garden again after cropping, but final
  observer activation/settlement still requires its ready marker.
- `npm run test:auto-flex` printed all PASS checks and completed on the first
  section/tree revision. Later crop/source edits still require the final rerun.
- Full typecheck and targeted lint attempts were timed out/cancelled by restarts;
  they are **not PASS** on the final source.
- Browser and evidence jobs have repeatedly been cancelled by host restarts.
  No complete matrix report, timestamped final sequence, Next SSR/hydration
  verification or final visual acceptance exists yet.

## Resume without repeating completed work

1. Cropping completed with exit 0 using `--branches-only`. All 22 nonempty
   bounds were saved. The first partition put one bough off-canvas; the masks
   now partition the inner canopy and the generator rejects empty layers.
   Windows file locking was resolved by reading source bytes before Sharp decode.
2. Inspect real render and saved `*-geometry.json`; fix missing image paint
   before calling any visual gate passed. Read a partial write before retrying.
3. The evidence runner skips only baselines with ready markers. Use
   `BLUSH_QA_WIDTH=430 node scripts/blush-stage5-evidence.mjs --before` for the
   remaining baseline. `BLUSH_QA_COVER_ONLY=1` bounds a cover-only diagnostic.
4. `scripts/blush-stage4-audit.mjs` now targets stage5 by default, expects 22
   layers, and fingerprints source/assets. `BLUSH_QA_CASE` runs one case.
   `BLUSH_QA_URL` can target the local Next review route; offline is not SSR.
5. Complete actual 390/430 matrix, motion/reduced/live preferences, keyboard,
   visibility pause, gallery, natural reveals, return cover, full sections and
   closing. Never send RSVP/wishes. Never claim music tested with this fixture.

All important release gates remain open. This checkpoint is not a release claim.
