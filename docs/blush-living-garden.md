# Blush Blossom — Living Garden

## Visual changes

- Near trees use deeper rose/mauve pigment, a gentler alpha curve and build-time sharpening. Distant trees remain lighter; the central ivory reading area is unchanged.
- Trunks stay restrained while boughs, crowns and tips follow a shared wind clock with staggered response. Visible gardens continue moving after opening; offscreen gardens and hidden tabs pause.
- Satin starts as curved lower drapes, rises, then gathers into the two upper corners. The shared shell owns the only opening timer, including motion speed and reduced-motion handling.
- The picker/sidebar thumbnail uses the actual, versioned WebP artwork in a separately composed landscape scene. Portrait artwork is never stretched to fit.

## Chapter motion

1. Cover: layered arrival, articulated canopy and gathered satin.
2. Intro: garden depth, restrained parallax and arriving names.
3. Quote: framed photo reveal and subtle monogram drift.
4. Couple: alternating left/right portraits and delayed bouquets.
5. Countdown: centered reveal and staggered time units; live digits are never scrambled.
6. Events: perspective stationery unfold, with the map below both cards.
7. Streaming/prayer: frame illumination followed by a quieter text reveal.
8. Gallery/story: alternating photo tiles and a scroll-linked vine.
9. Gifts: subtle letter-like unfold; account details and copy controls stay functional.
10. Finale: monogram settle, names, then closing ornaments. RSVP is not scrubbed or pinned.

Section backgrounds connect through ivory/rose gradients. Motion respects the saved settings and OS reduced-motion preference; no scroll hijacking or permanent animation-frame loop is added.

## Preview and safety

`scroll-root.ts` resolves both the public document and the admin preview dialog. Reveal observers, parallax and chapter ornaments use that same root. No event data, database schema, publishing status or public form actions are changed.

Generate an offline interactive preview (synthetic data; no form submissions):

```powershell
$env:BLUSH_REVIEW_STATIC='1'
node scripts/serve-blush-invitation-review.mjs
```

Output: `docs/ref-images/frames/blush-living-garden/interactive-preview.html`.
The bundled Pinyon cover script is real; local QA uses Georgia for secondary typography to avoid a dependency on Google Fonts delivery. Add `remoteFonts=1` to the HTTP review to exercise remote fonts.

Browser QA and an optional real-browser video:

```powershell
$env:BLUSH_VIDEO='1'
node scripts/blush-living-audit.mjs
```

The audit checks 320/390/430 px with and without photos, actual changing canopy transforms, natural reveal states, overflow, image loading, map order, gallery lightbox, dialog scrolling and live reduced-motion changes. It writes per-case JSON checkpoints and only writes the final `report.json` after every assertion passes. The video, if requested, is `blush-walkthrough.mp4` in the same output directory.

For a read-only comparison against the last committed source/assets:

```powershell
$env:BLUSH_BEFORE='1'
node scripts/blush-living-audit.mjs
```

No push or production deployment is performed by these scripts.
