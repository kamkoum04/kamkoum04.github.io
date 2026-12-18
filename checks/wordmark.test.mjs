/**
 * The name with the mark standing in for the K of the last name.
 *
 * The mark replaces a letter, so the risk is a name that LOOKS right and
 * READS wrong: "Hamza amkoum" to a screen reader, a search engine, or anyone
 * who copies it. The image carries alt="K" and these checks hold the built
 * markup to that, in every place the name is drawn.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { splitName } from '../src/wordmark.ts';
import { site } from '../src/site.ts';

test('the name splits around the first letter of the last name', () => {
  assert.deepEqual(splitName('Hamza Kamkoum'), { before: 'Hamza ', after: 'amkoum' });
});

test('the pieces and the K put back together are the name', () => {
  const { before, after } = splitName(site.name);
  assert.equal(`${before}K${after}`, site.name);
});

test('a last name that does not start with K is refused', () => {
  // The mark is a K. Drawn in place of any other letter it would misspell
  // the name, so this has to stop the build rather than ship.
  assert.throws(() => splitName('Hamza Smith'), /K/);
});

test('a single name is split at its own first letter', () => {
  assert.deepEqual(splitName('Kamkoum'), { before: '', after: 'amkoum' });
});

/* ------------------------------------------------------------ the built page */

const PAGES = ['dist/index.html', 'dist/fr/index.html'];

/** The inner HTML of the first element whose class list contains `cls`. */
function inner(html, tag, cls) {
  const open = new RegExp(`<${tag}\\b[^>]*class="[^"]*\\b${cls}\\b[^"]*"[^>]*>`);
  const m = html.match(open);
  assert.ok(m, `no <${tag} class="${cls}"> on the page`);
  const start = m.index + m[0].length;
  return html.slice(start, html.indexOf(`</${tag}>`, start));
}

/** What the markup says aloud and on copy: text, with each image's alt. */
const read = (fragment) =>
  fragment
    .replace(/<img\b[^>]*\balt="([^"]*)"[^>]*>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;| /g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const places = [
  ['the header', 'a', 'mark'],
  ['the footer', 'a', 'foot__mark'],
];

for (const [where, tag, cls] of places) {
  test(`${where} spells the name in full, with the mark as its K`, () => {
    for (const page of PAGES) {
      assert.ok(existsSync(page), 'run `npm run build` first');
      const fragment = inner(readFileSync(page, 'utf8'), tag, cls);
      assert.equal(read(fragment), site.name, `${page}: ${where} reads "${read(fragment)}"`);
      const images = fragment.match(/<img\b/g) ?? [];
      assert.equal(images.length, 1, `${page}: ${where} draws the mark ${images.length} times`);
      assert.match(fragment, /<img\b[^>]*\bmark\.webp/, `${page}: ${where} does not use the mark`);
      // and the mark stands IN the name, where its K is, not beside it
      const [left, right] = fragment.split(/<img\b[^>]*>/);
      const { before, after } = splitName(site.name);
      assert.equal(read(left), before.trim(), `${page}: ${where} has "${read(left)}" before the mark`);
      assert.equal(read(right), after, `${page}: ${where} has "${read(right)}" after the mark`);
    }
  });
}
