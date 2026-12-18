# Hamza Kamkoum

Portfolio of Hamza Kamkoum, software engineer. Astro, static output,
English and French.

**Live site:** https://kamkoum04.github.io/

## Running it

```bash
npm install
npm run dev        # dev server
npm run build      # static build into dist/
npm run preview    # serve the build
```

## Checks

There are no test dependencies. Checks run on Node's built-in test runner.

```bash
npm test           # 70 assertions: contrast, i18n parity, anchors, honesty, the Projects window, the name
npm run check:render   # needs a browser: hero geometry at 6 viewport/locale pairs
```

`npm test` asserts the things that used to live only in comments — WCAG contrast
ratios computed from the tokens in `src/styles/global.css`, key parity between
locales, French spacing rules, that every `href="#…"` resolves, and that the
shipped page loads no third-party scripts (the footer tells visitors it doesn't).

`checks/projects.test.mjs` covers the Projects window: the data in `src/work.ts`,
the state and the card positions in `src/finder.ts`, and the built markup.

## Adding a work to the Projects window

Everything the window shows comes from `src/work.ts`.

1. Put the picture in `src/assets/work/<folder id>/`, for example
   `src/assets/work/dashboards/sales.png`.
2. Add an entry to that folder's `works` list in `src/work.ts`. The comment at
   the top of the file shows the shape.

A folder with fewer works than `PLACES` shows a "Coming soon" card for each
missing one. Set `PLACES` to `0` to show real works only; a folder with nothing
to show then leaves the window.

## Layout

```
src/components/   the sections
src/wordmark.ts   where the mark goes in the name: Hamza [K]amkoum
src/work.ts       the folders and works of the Projects window
src/finder.ts     how that window moves: its states and its card positions
src/assets/work/  the pictures of those works
src/i18n/         every string, both locales
src/styles/       design tokens
checks/           the assertions
scripts/brand/    draws the logo and writes every file in public/brand/
docs/adr/         architecture decisions
.wayfinder/       the map for the current refactor effort
DESIGN.md         the design system
PRODUCT.md        who this is for and what it must not do
```

## Known issues

- `npm run check:render` fails at 1440×700 and 390×780: the hero exceeds one
  viewport, so the photograph re-crops. Pre-existing, tracked in
  `.wayfinder/tickets/012-hero-overflows-short-viewports.md`.
- The contact form endpoint is not set. It is set in `src/site.ts` and the form
  is visibly marked as not connected in the page.
