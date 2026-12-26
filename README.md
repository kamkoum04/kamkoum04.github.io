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

`checks/projects.test.mjs` covers the Projects slider: the list in
`src/designs.ts`, its words in every language, and the built markup.

## Showing designs in Projects

Everything the slider shows comes from `src/designs.ts`. `library` holds every
design, and `pictures` lists the ones the site shows. While that list is empty,
the section says that new projects are coming soon.

To bring a design back, add its line to `pictures`, for example
`'./assets/designs/cartwell*.webp'`. To add a new one:

1. Put the picture in `src/assets/designs/`, named after the design's id, for
   example `src/assets/designs/sales.webp`. A phone app also needs its three
   screens, `sales-1.webp` to `sales-3.webp`.
2. Add a line for it in `library`, in the shape of the others, and in
   `pictures`.
3. Add its kind and text, in every language, under `projects.items` in
   `src/i18n/ui.ts`; a phone app also names its three screens.

Built products are not in Projects: they are the buoys on the Experience chart.
Their words are under `experience.jobs` in `src/i18n/ui.ts`; where each buoy
sits on the chart, on a computer and on a phone, is in
`src/components/Experience.astro`.

## Layout

```
src/components/   the sections
src/wordmark.ts   where the mark goes in the name: Hamza [K]amkoum
src/designs.ts    the designs in the Projects slider
src/logos.ts      the technology logos beside the section headings
src/assets/designs/  the pictures of those designs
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

- The contact form endpoint is not set. It is set in `src/site.ts` and the form
  is visibly marked as not connected in the page.
