# Pictures for the Projects window

One directory per folder of the window, named after the folder's `id` in
`src/work.ts`:

```
src/assets/work/phone-apps/
src/assets/work/dashboards/
src/assets/work/landing-pages/
src/assets/work/cloud-architecture/
src/assets/work/ai-agents/
src/assets/work/pipelines/
```

Put a picture here, then name it in `src/work.ts`:

```ts
{ image: 'dashboards/sales.png', title: { en: '…', fr: '…' } }
```

PNG, JPEG, WebP and AVIF are picked up. Astro resizes and converts them at
build time, so export at full size: about 1600px wide for a screen or a
diagram, about 900px wide for a phone screen.

Shapes: `wide` folders show their pictures at 16:10, `tall` folders
(phone apps) at 9:19.5. A picture with another ratio is cropped from the top.

A path that is named in `src/work.ts` but missing here stops the build and
fails `npm test`.
