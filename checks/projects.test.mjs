/**
 * The Projects slider: its data and the markup it ships with.
 *
 * 1. Every design in src/designs.ts has its words in every language, and an
 *    app has exactly three screen names to match its three screens.
 * 2. The built page carries one card and one background per design, in the
 *    same order, so the slider's script never has to invent anything, and the
 *    first design is the one shown before any script runs.
 * 3. The group counts on the buttons match the cards, and the AI agents group
 *    is shown as disabled until it holds something.
 *
 * Run `npm run build` first: part 2 and 3 read dist/.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ui } from '../src/i18n/ui.ts';

/* designs.ts imports pictures, which only Astro can load, so its list is read as text */
const source = readFileSync('src/designs.ts', 'utf8');
const designs = [...source.matchAll(/\{ id: '([a-z]+)', name: '([A-Za-z]+)', group: '(dash|app)', img: (\w+), screens: \[([^\]]*)\] \}/g)].map(
  ([, id, name, group, img, screens]) => ({ id, name, group, img, screens: screens ? screens.split(', ') : [] }),
);

test('the design list is read in full', () => {
  assert.equal(designs.length, (source.match(/\{ id: '/g) || []).length, 'a line in src/designs.ts no longer matches the shape this check reads');
  assert.ok(designs.length > 0);
});

test('every design has a picture on disk, and an app has three screens', () => {
  const files = new Set(readdirSync('src/assets/designs'));
  for (const d of designs) {
    assert.ok(files.has(`${d.id}.webp`), `${d.id}.webp is missing`);
    if (d.group === 'app') {
      assert.equal(d.screens.length, 3, `${d.id} should have three screens`);
      for (const k of [1, 2, 3]) assert.ok(files.has(`${d.id}-${k}.webp`), `${d.id}-${k}.webp is missing`);
    } else {
      assert.equal(d.screens.length, 0, `${d.id} is a dashboard and has no screens`);
    }
  }
});

test('every design has its words in every language, and no others', () => {
  const ids = designs.map((d) => d.id).sort();
  for (const [code, dict] of Object.entries(ui)) {
    const items = dict.projects.items;
    assert.deepEqual(Object.keys(items).sort(), ids, `${code}: projects.items and src/designs.ts disagree`);
    for (const d of designs) {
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

  test(`${page}: one card and one background per design, in order`, () => {
    const cards = [...section.matchAll(/class="pj-card[^"]*"[^>]*data-id="([a-z]+)"/g)].map((m) => m[1]);
    const bgs = [...section.matchAll(/class="pj-bg[^"]*"[^>]*data-id="([a-z]+)"/g)].map((m) => m[1]);
    const order = designs.map((d) => d.id);
    assert.deepEqual(cards, order, 'cards are missing or out of order');
    assert.deepEqual(bgs, order, 'backgrounds are missing or out of order');
  });

  test(`${page}: the first design is shown before any script runs`, () => {
    assert.match(section, new RegExp(`class="pj-bg is-on"[^>]*data-id="${designs[0].id}"`));
    assert.match(section, new RegExp(`class="pj-card is-${designs[0].group} is-active"[^>]*aria-pressed="true"[^>]*data-id="${designs[0].id}"`));
    assert.equal((section.match(/aria-pressed="true"[^>]*data-id=/g) || []).length, 1, 'exactly one card starts pressed');
  });

  test(`${page}: the group counts match the cards, and AI agents is disabled`, () => {
    const count = (g) => Number(section.match(new RegExp(`data-group="${g}"[^>]*>[^<]*<span class="pj-gcount"[^>]*>(\\d+)<`))?.[1]);
    assert.equal(count('all'), designs.length);
    assert.equal(count('dash'), designs.filter((d) => d.group === 'dash').length);
    assert.equal(count('app'), designs.filter((d) => d.group === 'app').length);
    assert.match(section, /class="pj-group is-soon"[^>]*disabled/);
  });

  test(`${page}: each app ships its three screens, hidden until opened`, () => {
    for (const d of designs.filter((x) => x.group === 'app')) {
      const at = section.indexOf(`data-screens="${d.id}"`);
      assert.ok(at > 0, `${d.id} has no screens block`);
      const open = section.lastIndexOf('<div', at);
      const ends = [section.indexOf('data-screens=', at + 1), section.indexOf('class="pj-cap"', at)].filter((i) => i > 0);
      const block = section.slice(open, Math.min(...ends));
      assert.match(block.slice(0, block.indexOf('>')), /\shidden(\s|$)/, `${d.id}'s screens are not hidden`);
      assert.equal((block.match(/<img /g) || []).length, 3, `${d.id} should ship three screens`);
    }
  });
}
