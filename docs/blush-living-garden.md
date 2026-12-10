# Blush Blossom — Romantic Living Garden v3

## Garden rooms

The established layered cover, articulated trees, opening garden and satin choreography are retained. Later chapters now have their own compositions, instead of sharing the same corner vines and floating card.

1. **Garden Window:** stone-relief arch, climbing roses, hanging branch, framed cover photo or an illustrated gazebo/monogram. The verse remains on a quiet ivory reading field.
2. **Portrait Pavilion:** left/right portraits, different arch/mirror silhouettes, pedestal, two bouquet variants and silk. Long names wrap; the photo-free state is a designed initial portrait.
3. **Save the Date:** a calendar leaf on layered paper with ribbon, botanical study, thin-framed countdown cells and a low garden bed. Only the initial entrance animates, not each digit update.
4. **Celebration Garden:** the ceremony uses a rose arch; the reception a separate gazebo. Paper/stone information blocks sit beneath the artwork. The map follows both events.
5. **Streaming & prayer:** illuminated window, hanging flowers and sheer side curtains. Prayer is an uncluttered, generously spaced ivory interlude.
6. **Memory Album:** large lead photo, editorial companion prints, paper corners, ribbon and pressed flowers. Images use their natural ratios to avoid arbitrary face crops; the original image order and lightbox remain. No-photo mode uses the illustrated pond, not stock couples.
7. **Growing Vine:** scroll-progress stem, buds and small milestone studies. Only supplied stories/dates are displayed; missing content is described as not yet shared.
8. **Letters of Love:** separate envelope back, flap, letter, pocket, ribbon and monogram wax seal. Bank/address details stay in user-operated `details`; copy controls are unchanged.
9. **Correspondence:** a textured letter card with decoration outside the input area. RSVP/wishes actions, validation and keyboard interactions are untouched; the parent entrance runs once, never scrubs while typing.
10. **Garden Finale:** a distinct floral arch, central monogram/names, climbing edge, pond/swans and foreground flowers, without repeating the cover trees or curtain.

The color sequence flows from ivory into dusty rose, mauve and back to ivory, with gradients joining the rooms. Illustrative scenes alternate with breathing space.

## Assets and motion

`scripts/blush-garden-assets.mjs` creates 12 original, deterministic local SVG studies and optimized transparent WebP variants (approximately 0.55 MB total WebP). No image-generation service is used. Source and delivery art live in `public/auto-flex/blush/garden/`.

Object reveals vary by frame/portrait/paper/album. Background illustrations travel less than foreground branches. Selected leaves, bouquets, ribbons, curtains and garden beds have different slow periods and negative phases. Only transform/opacity are used for entrances and ambient animation; no pinning, mandatory snapping, scroll hijacking or continuous scroll RAF loop is introduced.

`use-chapter-motion.ts` uses the common `scroll-root.ts` for both the public document and admin preview dialog. Observers pause offscreen ornaments; `visibilitychange` pauses hidden tabs. Saved motion/speed/intensity settings and OS reduced motion are respected; without motion, content stays visible. Text, inputs and controls do not move after their one-shot reveal.

The picker, sidebar and Studio design library all use the v3 thumbnail, composed from the same local garden art without distorting portrait cover layers.

## Canvas support

Auto-Flex is the responsive, code-composed renderer. Its full garden motion is edited through the invitation form, not through absolute-positioned Canvas layers.

Studio **Desain → Tema Auto-Flex → Blush Blossom · Versi Canvas** now explicitly offers a separate 10-page editable adaptation built from current event data (`lib/canvas/blush-garden.ts`). Text, photos, functional widgets and the 12 watercolor assets can be positioned independently; the watercolor pigment itself is fixed. It is not an identical conversion of Auto-Flex layout/motion. Merely opening Studio does not publish it or replace an existing draft. Applying a design prompts for confirmation, supports undo, and only Publish changes the public renderer.

## Admin mobile and deployment

- Keep the existing mobile bottom navigation; desktop sidebar remains desktop-only.
- Project breadcrumb/title/status/date/venue wrap without min-content overflow. Mobile actions stack or form two columns; the public link is primary and deactivation is separated.
- Project tabs scroll only inside their container and center the active tab.
- Theme choices use two columns, falling to one in very narrow containers; four columns return when content width permits.
- Form controls are single-column on phones, have 16 px input text, constrained upload fields and 44 px touch actions. Repeating story/account rows inherit the same constraints.
- Native preview dialog owns the only scroll root, adapts to the viewport, traps focus, restores opener focus and keeps its close button visible.

Deployment uses a pushed Git commit archive and the existing release script with `--skip-migrations`. Build checks remain enabled; no schema/data/upload/account/configuration changes or disk/backup cleanup are part of this design release. Production activation happens only after build success, with the existing health-check rollback.

Per the requested delivery workflow, no suite tests, standalone lint/typecheck, browser/visual audit, screenshot matrix, recording or benchmark are run. Required production build and a short operational service/HTTP verification are the only deployment checks. This document does not assert visual QA results.
