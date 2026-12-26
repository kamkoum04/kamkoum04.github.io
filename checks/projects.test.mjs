/**
 * The Projects deck: its data and the markup it ships with.
 *
 * 1. Every design in src/designs.ts has its words in every language, and an
 *    app has exactly three screen names to match its three screens.
 * 2. The built page carries one design in the deck per design listed in
 *    `pictures`, in the library's order, so the deck's script never has to
 *    invent anything, and the first design is the one picked before any script
 *    runs. While the list is empty, the section has no design and no control,
 *    and links to Experience.
 * 3. The group counts on the switch match the designs, and AI agents is shown
 *    as "Soon", as words and not as a button, until it holds something.
 *
 * Run `npm run build` first: part 2 and 3 read dist/.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { ui } from '../src/i18n/ui.ts';

/* designs.ts imports pictures, which only Astro can load, so its list is read as text */
const source = readFileSync('src/designs.ts', 'utf8');
const library = [...source.matchAll(/\{ id: '([a-z]+)', name: '([A-Za-z]+)', group: '(dash|app)' \}/g)].map(
  ([, id, name, group]) => ({ id, name, group }),
);
const shown = [...source.match(/import\.meta\.glob<ImageMetadata>\(\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const designs = library.filter((d) => shown.includes(`./assets/designs/${d.id}*.webp`));

test('the design list is read in full', () => {
  assert.equal(library.length, (source.match(/\{ id: '/g) || []).length, 'a line in src/designs.ts no longer matches the shape this check reads');
  assert.ok(library.length > 0);
});

test('every line in pictures is one design', () => {
  assert.equal(designs.length, shown.length, 'a line in pictures is not ./assets/designs/<id>*.webp for a design in library');
});

test('every design has a picture on disk, and an app has three screens', () => {
  const files = new Set(readdirSync('src/assets/designs'));
  for (const d of library) {
    assert.ok(files.has(`${d.id}.webp`), `${d.id}.webp is missing`);
    if (d.group === 'app') {
      for (const k of [1, 2, 3]) assert.ok(files.has(`${d.id}-${k}.webp`), `${d.id}-${k}.webp is missing`);
    }
  }
});

test('every design has its words in every language, and no others', () => {
  const ids = library.map((d) => d.id).sort();
  for (const [code, dict] of Object.entries(ui)) {
    const items = dict.projects.items;
    assert.deepEqual(Object.keys(items).sort(), ids, `${code}: projects.items and src/designs.ts disagree`);
    for (const d of library) {
      const words = items[d.id];
      assert.ok(words.kind.trim() && words.desc.trim(), `${code}.${d.id} has an empty kind or text`);
      if (d.group === 'app') assert.equal(words.screens?.length, 3, `${code}.${d.id} needs three screen names`);
      else assert.equal(words.screens, undefined, `${code}.${d.id} is a dashboard and names no screens`);
    }
  }
});

for (const page of ['dist/index.html', 'dist/fr/index.html']) {
  const html = readFileSync(page, 'utf8');
  const section = html.slice(html.indexOf('id="projects"'), html.indexOf('</section>', html.indexOf('id="projects"')));

  if (!designs.length) {
    test(`${page}: with no design to show, the section has no design or control, and links to Experience`, () => {
      assert.match(section, /class="pj-view pj-blank"/);
      assert.match(section, /<a class="pj-open" href="#work"/);
      assert.doesNotMatch(section, /<button|data-id=|data-pj[=\s>]/);
      for (const d of library) assert.ok(!section.includes(d.name), `${d.name} is still in the section`);
    });
    continue;
  }

  test(`${page}: one design in the deck per design, in order`, () => {
    const cards = [...section.matchAll(/class="pj-card[^"]*"[^>]*data-id="([a-z]+)"/g)].map((m) => m[1]);
    assert.deepEqual(cards, designs.map((d) => d.id), 'designs are missing from the deck or out of order');
  });

  test(`${page}: the first design is picked before any script runs`, () => {
    assert.match(section, new RegExp(`class="pj-card is-${designs[0].group} is-on"[^>]*aria-pressed="true"[^>]*data-id="${designs[0].id}"`));
    assert.equal((section.match(/aria-pressed="true"[^>]*data-id=/g) || []).length, 1, 'exactly one design starts picked');
  });

  test(`${page}: the group counts match the designs, and AI agents is shown as Soon`, () => {
    const count = (g) => Number(section.match(new RegExp(`data-group="${g}"[^>]*>[^<]*<span class="pj-n"[^>]*>(\\d+)<`))?.[1]);
    assert.equal(count('all'), designs.length);
    assert.equal(count('dash'), designs.filter((d) => d.group === 'dash').length);
    assert.equal(count('app'), designs.filter((d) => d.group === 'app').length);
    assert.match(section, /<p class="pj-soon"[^>]*>[^<]+<span class="pj-tag"[^>]*>[^<]+<\/span><\/p>/);
  });

  test(`${page}: each app ships its three screens for the full view, hidden until opened`, () => {
    for (const d of designs.filter((x) => x.group === 'app')) {
      const at = section.indexOf(`data-screens="${d.id}"`);
      assert.ok(at > 0, `${d.id} has no screens block`);
      const open = section.lastIndexOf('<span', at);
      const ends = [section.indexOf('data-screens=', at + 1), section.indexOf('class="pj-cap"', at)].filter((i) => i > 0);
      const block = section.slice(open, Math.min(...ends));
      assert.match(block.slice(0, block.indexOf('>')), /\shidden(\s|$)/, `${d.id}'s screens are not hidden`);
      assert.equal((block.match(/<img /g) || []).length, 3, `${d.id} should ship three screens`);
    }
  });
}

test('the build ships no picture of a design that is not shown', () => {
  const shipped = existsSync('dist/_astro') ? readdirSync('dist/_astro') : [];
  for (const d of library.filter((x) => !designs.includes(x))) {
    const left = shipped.filter((f) => new RegExp(`^${d.id}(-\\d)?\\.`).test(f));
    assert.deepEqual(left, [], `${d.name} is not shown but its pictures are in the build`);
  }
});
