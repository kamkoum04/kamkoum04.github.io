# Hamza Kamkoum brand assets

Everything here is served from the site root. A file at `public/brand/mark.png`
is reachable at `/brand/mark.png` in dev and in the build — no import needed.

## Where these come from

One script writes every file in this folder:

```bash
python3 scripts/brand/build.py
```

It needs Python 3 with `numpy` and `Pillow`, and `npm install` to have run, since
the wordmark is set in the site's own Manrope from `node_modules`. The name and
the role are read from `src/site.ts`, so the kit cannot spell them differently
from the page.

Nothing is traced or painted. The mark is a K built from three round-ended
bars — a stem, an arm and a leg — described as distance fields and shaded by
formula. The stem and the arm are merged into one piece, which is why the blue
face runs through the join with no seam; the leg is a separate, darker bar that
comes out from under the arm. To change the letter, edit the geometry numbers
near the top of the script and run it again. Do not edit the images by hand:
the next run overwrites them.

The ground and the inks are the tokens in `src/styles/global.css`. The blues of
the mark were sampled from the mark this one replaced, so the family holds:

| part | value |
|---|---|
| ground (`--void`) | `#02081c` |
| face, top to bottom | `#1877c4` → `#145f9c` |
| light wall, top to bottom | `#60dfea` → `#4aaed2` |
| leg | `#0f4a80` → `#1466a8` |

## The name

The mark is also the K of the name: **Hamza [K]amkoum**. Every file below that
carries the name draws it that way, and so do the header, the footer and the
intro on the page.

The type is Manrope 700 at `-0.038em` tracking — the same setting
`Footer.astro` uses for `.foot__mark`. The mark inside it follows the same
numbers as `.name-k` in `src/styles/global.css`:

- 0.95em tall, which is 1.32 times the cap height: a step taller than the
  capitals, so it reads as the mark.
- standing on the baseline with the letters, so the word still reads
  "Kamkoum".
- 0.07em before it (the letter K's own side bearing) and 0.03em more after it
  than the letter would take, because its strokes are heavier than the type's.

On the page the image carries `alt="K"` and the link carries the full name, so
the name is read and announced as "Hamza Kamkoum".

## The mark alone

| file | size | use |
|---|---|---|
| `mark.png` / `.webp` | 1300×1600 | The transparent master. The page uses the `.webp`. |
| `mark-750.png` | 609×750 | Same, smaller. |
| `mark-tile-1024.png` | 1024² | Dark square, generous padding. Slide corners, video bugs, watermarks. |
| `mark-tile-tight-1024.png` | 1024² | Same, less padding. When the container is already small. |
| `mark-tile-512.png` | 512² | Pre-sized. |
| `mark-tile-256.png` | 256² | Pre-sized. |
| `avatar-round-1024.png` | 1024² | Circle-cropped. LinkedIn, GitHub, X, Slack, Discord. |
| `avatar-round-400.png` | 400² | Same, upload-sized. |
| `app-icon-1024.png` | 1024² | Rounded dark tile, transparent corners. |

The mark is 13:16, taller than it is wide. Anything that sizes it by width
(`.tile__glyph` in `StackGrid.astro`) has to allow for that. On square tiles it
is nudged slightly right: the stem is the heavy side, and centring the box
rather than the weight makes it look off-centre.

## With the name

| file | size | use |
|---|---|---|
| `lockup-horizontal-black.png` | 1700×480 | The name on one line, on its own dark panel. The primary lockup. |
| `lockup-horizontal.png` / `.webp` | 1666×204 | Cut out, **white** letters — for dark surfaces. |
| `lockup-horizontal-darktext.png` / `.webp` | 1666×204 | Cut out, **navy** letters — for white paper and light decks. |
| `lockup-stacked-black.png` | 1100×900 | The name on two lines, dark panel. Narrow columns, phones. The mark leads "Kamkoum", its stem in line with the H above. |
| `lockup-stacked.png` | 1028×410 | Same, cut out. |

Pick by background, not by taste: white text vanishes on white paper.

## Long containers

| file | size | use |
|---|---|---|
| `banner-2400x600.png` / `.webp` | 2400×600 | 4:1. GitHub header, README top, LinkedIn cover, email header. |
| `og-card.png` | 1200×630 | Open Graph / link previews. The name on one line, the role under it. |
| `og-card.jpg` | 1200×630 | Same card as JPEG — some scrapers still prefer it. |

## Platform icons

| file | size | use |
|---|---|---|
| `apple-touch-icon.png` | 180² | iOS home screen. The shaded mark. |
| `icon-192.png`, `icon-512.png` | 192², 512² | PWA manifest, Android. The shaded mark. |
| `favicon-mark.svg` | vector | The flat K, for the browser tab. See below. |
| `favicon-32.png`, `favicon-16.png` | 32², 16² | The same flat K, for browsers that do not take the SVG. |

## One caveat about the tab

The mark has real 3D shading. At 16×16 that shading has nowhere to go: the
light wall is under a pixel wide and the face turns to one blur of blue.

So the tab icon is the same K drawn flat, as three round-capped strokes on the
dark tile: stem and arm in `#caf0f8`, leg in `#0096c7`. The SVG and the two
small PNGs are written from the same numbers, so they cannot disagree.

## What the page uses

`src/layouts/Base.astro` links the tab icons, the touch icon and `og-card.png`
(as an absolute URL — every scraper ignores a relative one). `Nav.astro`,
`Intro.astro` and `Footer.astro` draw the name as live text with `mark.webp`
as its K (`src/wordmark.ts` splits the name). `StackGrid.astro` shows the mark
alone.

## Using one in a component

```astro
<img src={`${import.meta.env.BASE_URL}brand/lockup-horizontal.webp`} alt="Hamza Kamkoum" width="1666" height="204" />
```

The base path matters: on GitHub Pages the site is served under a sub-path, and
a bare `/brand/…` would point at the domain root. Files under `public/` are
copied verbatim and are not optimised by Astro, so prefer the `.webp` where one
exists.
