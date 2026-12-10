# Blush Blossom Garden Assets

The 13 garden assets are new local compositions combining public-domain painted botanical engravings with original architectural and stationery drawings. They are **not AI-generated images**: the image service was unavailable. They are also not a purchased or third-party PNG pack. The originals, isolated pigment motifs, layered source PNGs and delivery WebPs are included locally; nothing is hotlinked at runtime.

## Botanical sources and license

Both paintings are by **Pierre-Joseph Redouté (1759–1840)** and are public domain according to their Wikimedia Commons file descriptions (PD-old-100 / Public Domain Mark 1.0; PD-Art for the Inermis reproduction).

- **Rosa gallica flore giganteo**, 1824, from *Les Roses* (1817–1824), Library of Congress book scan. [Description and license](https://commons.wikimedia.org/wiki/File:Redoute_-_Rosa_gallica_flore_giganteo.jpg) · [Original JPEG](https://upload.wikimedia.org/wikipedia/commons/0/0a/Redoute_-_Rosa_gallica_flore_giganteo.jpg). Stored as `source/originals/redoute-gallica.jpg`.
- **Rosa Inermis / Thornless Rose**, circa 1817, painted by Redouté and etched by Charles Antoine Lemaire (1800–1871), scanned from a reprint by Commons contributor Jane023. [Description and license](https://commons.wikimedia.org/wiki/File:Redoute-rosa_inermis.jpg) · [Original JPEG](https://upload.wikimedia.org/wikipedia/commons/2/2a/Redoute-rosa_inermis.jpg). Stored as `source/originals/redoute-inermis.jpg`.

Public Domain Mark: <https://creativecommons.org/publicdomain/mark/1.0/>. Source/license pages inspected on 2026-12-10. Only hand-masked flower/leaf pigment is used: no inscriptions, signatures, logos, reference-video pixels, or photographs of couples are included. Rose, mauve, ivory and sage curves retain original petal/vein detail; they are not unchanged whole-plate reproductions. The cover's separate artworks and credits remain untouched.

Stone arches, gazebo joinery, pond, silk folds, wax seal, paper card and new arrangements are authored in `scripts/blush-garden-v4.mjs` specifically for this project. They are supplied for use and modification within this project; no third-party stock license is required for these original elements. Public-domain source works remain public domain. No claim of exclusive rights is made over them.

## Reproducible processing

`node scripts/blush-garden-v4.mjs` composes supersampled transparent PNGs offline. Botanical motion assets also have aligned `base`, `leaves`, `blooms` and `tips` source layers. `node scripts/process-blush-garden.mjs` processes the existing PNGs without regenerating artwork: it removes edge-connected white/transparent space, trims against the composite bounds, resizes to the listed ratios (at most 2× the intended maximum display size), adds saturation +10% and contrast +6%, lightly sharpens, and exports WebP at quality 84. Motion layers share the same trim/alignment. Base stems and structures remain stable while upper pigment layers move independently.

| Asset | Aspect ratio | Intended use |
| --- | ---: | --- |
| `floral-arch` | 3:4 | Akad, foyer, finale, thumbnail |
| `garden-gazebo` | 4:3 | Resepsi, distant couple backdrop, thumbnail |
| `climbing-roses` | 1:3 | Quote and finale vines |
| `hanging-branches` | 5:2 | Event canopy and streaming |
| `bouquet-mauve` | 1:1 | Couple portrait, left |
| `bouquet-ivory` | 6:5 | Couple portrait, right |
| `silk-ribbon` | 3:1 | Stationery, portrait, gallery, gift, thumbnail |
| `wax-seal` | 1:1 | Foyer and gift |
| `pressed-flowers` | 5:7 | Foyer, countdown, gallery and gift |
| `pond-garden` | 8:5 | Gallery empty state and finale |
| `garden-border` | 8:3 | Countdown, foyer and finale foreground |
| `window-relief` | 4:5 | Quote and streaming frame |
| `entrance-card` | 4:5 | Foyer and gift still life |

All assets are stored and served by this repository. The source PNGs and composition/processing scripts are included so the collection can be regenerated and adapted without an external service. The older v3 SVG generator and SVG studies remain legacy source history, not the current runtime artwork.
