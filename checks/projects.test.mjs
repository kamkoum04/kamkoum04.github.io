/**
 * The Projects window: what it holds, how it moves, and the page it builds.
 *
 * Three things can go wrong here without anyone looking at the screen, and
 * each one has its own block of checks:
 *
 * 1. The data in src/work.ts. A folder named in one language only, or a work
 *    that points at a picture that is not on disk, ships a hole.
 * 2. The decisions in src/finder.ts. Which state follows which click, and where
 *    each card sits, are pure functions, so they are asserted as numbers rather
 *    than by watching an animation.
 * 3. The built page. The folders are buttons that name the list they open; if
 *    the markup stops matching the data, the window is broken for a keyboard or
 *    a screen reader long before it looks broken.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ui, languages } from '../src/i18n/ui.ts';
import { folders, cardsFor, shownFolders, PLACES } from '../src/work.ts';
import { reduce, initial, fanPoses, handPoses, tuckedPoses } from '../src/finder.ts';

const locales = Object.keys(languages);

/* ---------------------------------------------------------------- the data */

test('every folder is named in every language', () => {
  assert.ok(folders.length > 0, 'the window has no folders');
  for (const folder of folders) {
    for (const code of locales) {
      assert.ok(folder.name?.[code]?.trim(), `folder "${folder.id}" has no ${code} name`);
    }
  }
});

test('folder ids are unique and safe to use as an id attribute', () => {
  const ids = folders.map((folder) => folder.id);
  assert.ok(ids.length > 0, 'the window has no folders');
  assert.equal(new Set(ids).size, ids.length, `a folder id is used twice: ${ids.join(', ')}`);
  for (const id of ids) assert.match(id, /^[a-z][a-z0-9-]*$/, `"${id}" is not a safe id`);
});

test('every folder says which shape its cards have', () => {
  assert.ok(folders.length > 0, 'the window has no folders');
  for (const folder of folders) {
    assert.ok(['wide', 'tall'].includes(folder.shape), `folder "${folder.id}" has shape "${folder.shape}"`);
  }
});

test('a work is written in every language or not at all', () => {
  for (const folder of folders) {
    folder.works.forEach((work, i) => {
      for (const field of ['title', 'text']) {
        if (work[field] === undefined) continue;
        for (const code of locales) {
          assert.ok(
            work[field][code]?.trim(),
            `${folder.id}, work ${i + 1}: ${field} has no ${code} text`,
          );
        }
      }
    });
  }
});

test('every picture a work names is on disk', () => {
  for (const folder of folders) {
    folder.works.forEach((work, i) => {
      if (work.image === undefined) return;
      assert.ok(
        existsSync(`src/assets/work/${work.image}`),
        `${folder.id}, work ${i + 1}: src/assets/work/${work.image} does not exist`,
      );
    });
  }
});

test('French work text keeps the French spacing rule', () => {
  // Same rule as checks/i18n.test.mjs, for the strings that live in work.ts.
  const offenders = [];
  const scan = (value, where) => {
    for (const [, ch] of String(value ?? '').matchAll(/ ([?!;:])/g)) {
      offenders.push(`${where} has a plain space before "${ch}"`);
    }
  };
  for (const folder of folders) {
    scan(folder.name?.fr, `folder "${folder.id}"`);
    folder.works.forEach((work, i) => {
      scan(work.title?.fr, `${folder.id}, work ${i + 1} title`);
      scan(work.text?.fr, `${folder.id}, work ${i + 1} text`);
    });
  }
  assert.deepEqual(offenders, []);
});

test('a folder with no works shows only empty places', () => {
  assert.deepEqual(cardsFor([], 3), [null, null, null]);
});

test('works come first and empty places fill the rest', () => {
  const a = { image: 'a.png' };
  const b = { image: 'b.png' };
  assert.deepEqual(cardsFor([a, b], 4), [a, b, null, null]);
});

test('a full folder shows every work and no empty place', () => {
  const works = [{ image: '1.png' }, { image: '2.png' }, { image: '3.png' }];
  assert.deepEqual(cardsFor(works, 2), works);
});

test('zero places means only real works are shown', () => {
  assert.deepEqual(cardsFor([], 0), []);
});

test('the default number of places is PLACES', () => {
  assert.ok(Number.isInteger(PLACES) && PLACES >= 0, `PLACES is ${PLACES}`);
  assert.equal(cardsFor([]).length, PLACES);
});

test('a folder with nothing to show is left out of the window', () => {
  const empty = { id: 'empty', name: { en: 'Empty', fr: 'Vide' }, shape: 'wide', works: [] };
  const filled = { id: 'filled', name: { en: 'Filled', fr: 'Rempli' }, shape: 'wide', works: [{ image: 'x.png' }] };
  const shown = shownFolders([empty, filled], 0);
  assert.deepEqual(shown.map((entry) => entry.folder.id), ['filled']);
});

test('a folder is shown with the cards it will hold', () => {
  const work = { image: 'x.png' };
  const folder = { id: 'one', name: { en: 'One', fr: 'Un' }, shape: 'tall', works: [work] };
  assert.deepEqual(shownFolders([folder], 3), [{ folder, cards: [work, null, null] }]);
});

test('folders keep the order they are written in', () => {
  const make = (id) => ({ id, name: { en: id, fr: id }, shape: 'wide', works: [] });
  const shown = shownFolders([make('b'), make('a'), make('c')], 1);
  assert.deepEqual(shown.map((entry) => entry.folder.id), ['b', 'a', 'c']);
});

/* --------------------------------------------------------------- the state */

const open = (folder) => ({ type: 'open', folder });
const pick = (work) => ({ type: 'pick', work });
const step = (by, count) => ({ type: 'step', by, count });
const run = (...actions) => actions.reduce(reduce, initial);

test('the window starts with every folder closed', () => {
  assert.deepEqual(initial, { folder: null, work: null, full: false });
});

test('opening a folder shows its works and opens none of them', () => {
  assert.deepEqual(run(open('dashboards')), { folder: 'dashboards', work: null, full: false });
});

test('opening another folder switches to it directly', () => {
  assert.deepEqual(
    run(open('dashboards'), pick(1), open('pipelines')),
    { folder: 'pipelines', work: null, full: false },
  );
});

test('opening the folder that is already open closes it', () => {
  assert.deepEqual(run(open('dashboards'), open('dashboards')), initial);
});

test('picking a work opens it', () => {
  assert.equal(run(open('dashboards'), pick(3)).work, 3);
});

test('picking the open work puts it back in the hand', () => {
  assert.equal(run(open('dashboards'), pick(3), pick(3)).work, null);
});

test('picking a work does nothing while every folder is closed', () => {
  assert.deepEqual(run(pick(2)), initial);
});

test('stepping forward from the last work goes to the first', () => {
  assert.equal(run(open('dashboards'), pick(4), step(1, 5)).work, 0);
});

test('stepping back from the first work goes to the last', () => {
  assert.equal(run(open('dashboards'), pick(0), step(-1, 5)).work, 4);
});

test('stepping does nothing when no work is open', () => {
  const fan = run(open('dashboards'));
  assert.deepEqual(reduce(fan, step(1, 5)), fan);
});

test('"back" puts the open work back and keeps the folder open', () => {
  assert.deepEqual(
    run(open('dashboards'), pick(2), { type: 'back' }),
    { folder: 'dashboards', work: null, full: false },
  );
});

test('"close" closes the folder from anywhere', () => {
  assert.deepEqual(run(open('dashboards'), pick(2), { type: 'close' }), initial);
});

test('"full" switches the full-screen window on and off', () => {
  assert.equal(run({ type: 'full' }).full, true);
  assert.equal(run({ type: 'full' }, { type: 'full' }).full, false);
});

test('closing a folder does not leave full screen', () => {
  assert.equal(run({ type: 'full' }, open('dashboards'), { type: 'close' }).full, true);
});

test('Escape goes back one step at a time', () => {
  const esc = { type: 'escape' };
  const deep = run(open('dashboards'), pick(2), { type: 'full' });
  const one = reduce(deep, esc);
  assert.deepEqual(one, { folder: 'dashboards', work: null, full: true }, 'first, the work goes back');
  const two = reduce(one, esc);
  assert.deepEqual(two, { folder: 'dashboards', work: null, full: false }, 'then full screen ends');
  const three = reduce(two, esc);
  assert.deepEqual(three, initial, 'then the folder closes');
  assert.deepEqual(reduce(three, esc), initial, 'then there is nothing left to undo');
});

test('an action that changes nothing returns the very same state', () => {
  // The controller compares by identity to decide whether to redraw.
  assert.equal(reduce(initial, { type: 'close' }), initial);
  assert.equal(reduce(initial, { type: 'escape' }), initial);
});

/* ------------------------------------------------------------ the geometry */

/* Real numbers, measured from the layout these functions serve: the stage of
   the window at desktop width and on a 375px phone, with the size the open
   card has in each. STRIP is the folder row along the bottom. */
const STRIP = 56;
const PEEK = 36;
const LAYOUTS = {
  'desktop, wide cards': { stage: { w: 926, h: 480 }, card: { w: 500, h: 312 } },
  'desktop, tall cards': { stage: { w: 926, h: 480 }, card: { w: 161, h: 348 } },
  'phone, wide cards': { stage: { w: 333, h: 440 }, card: { w: 301, h: 188 } },
  'phone, tall cards': { stage: { w: 333, h: 440 }, card: { w: 142, h: 308 } },
};
const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8];

/** The upright box that contains a card once it is scaled and turned. */
const extent = (pose, card) => {
  const a = (Math.abs(pose.rot) * Math.PI) / 180;
  const w = card.w * pose.scale;
  const h = card.h * pose.scale;
  const hx = (w * Math.cos(a) + h * Math.sin(a)) / 2;
  const hy = (w * Math.sin(a) + h * Math.cos(a)) / 2;
  return { left: pose.x - hx, right: pose.x + hx, top: pose.y - hy, bottom: pose.y + hy };
};

const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-6, `${what}: ${a} is not ${b}`);

/* Each helper asks for the poses and first makes sure there is one per card,
   so a function that returns too few cannot pass a check by having nothing to
   loop over. */
const fan = (n, { stage, card }) => {
  const poses = fanPoses(n, stage, card, STRIP);
  assert.equal(poses?.length, n, `fanPoses gave ${poses?.length} poses for ${n} cards`);
  return poses;
};
const hand = (n, { stage, card }) => {
  const poses = handPoses(n, stage, card, STRIP, PEEK);
  assert.equal(poses?.length, n, `handPoses gave ${poses?.length} poses for ${n} waiting cards`);
  return poses;
};
const tucked = (n, icon, { card }) => {
  const poses = tuckedPoses(n, icon, card);
  assert.equal(poses?.length, n, `tuckedPoses gave ${poses?.length} poses for ${n} cards`);
  return poses;
};

test('the fan has one pose for each card', () => {
  for (const layout of Object.values(LAYOUTS)) {
    for (const n of COUNTS) fan(n, layout);
    assert.deepEqual(fanPoses(0, layout.stage, layout.card, STRIP), []);
  }
});

test('one card alone stands upright in the middle', () => {
  const layout = LAYOUTS['desktop, wide cards'];
  const [only] = fan(1, layout);
  assert.equal(only.rot, 0);
  assert.equal(only.x, layout.stage.w / 2);
});

test('the fan is a mirror image of itself', () => {
  for (const [name, layout] of Object.entries(LAYOUTS)) {
    const { stage } = layout;
    for (const n of COUNTS) {
      const poses = fan(n, layout);
      poses.forEach((p, i) => {
        const q = poses[n - 1 - i];
        near(p.x - stage.w / 2, -(q.x - stage.w / 2), `${name}, ${n} cards, card ${i} x`);
        near(p.rot, -q.rot, `${name}, ${n} cards, card ${i} turn`);
        near(p.y, q.y, `${name}, ${n} cards, card ${i} y`);
      });
    }
  }
});

test('cards run left to right, each one turned a little more', () => {
  for (const [name, layout] of Object.entries(LAYOUTS)) {
    for (const n of COUNTS.filter((c) => c > 1)) {
      const poses = fan(n, layout);
      for (let i = 1; i < n; i++) {
        assert.ok(poses[i].x > poses[i - 1].x, `${name}, ${n} cards: card ${i} is not right of card ${i - 1}`);
        assert.ok(poses[i].rot > poses[i - 1].rot, `${name}, ${n} cards: card ${i} is not turned more`);
      }
    }
  }
});

test('the middle of the fan is its highest point', () => {
  for (const [name, layout] of Object.entries(LAYOUTS)) {
    for (const n of [3, 5, 7]) {
      const poses = fan(n, layout);
      const middle = poses[(n - 1) / 2];
      for (const p of poses) assert.ok(p.y >= middle.y, `${name}, ${n} cards: a card sits above the middle one`);
    }
  }
});

test('every card in the fan has the same size, smaller than the open card', () => {
  for (const [name, layout] of Object.entries(LAYOUTS)) {
    const poses = fan(5, layout);
    for (const p of poses) {
      assert.equal(p.scale, poses[0].scale, `${name}: cards differ in size`);
      assert.ok(p.scale > 0 && p.scale < 1, `${name}: scale is ${p.scale}`);
    }
  }
});

test('the fan stays inside the stage and above the folder row', () => {
  for (const [name, layout] of Object.entries(LAYOUTS)) {
    const { stage, card } = layout;
    for (const n of COUNTS) {
      for (const [i, pose] of fan(n, layout).entries()) {
        const box = extent(pose, card);
        const where = `${name}, ${n} cards, card ${i}`;
        assert.ok(box.left >= 0, `${where} leaves the stage on the left (${box.left.toFixed(1)})`);
        assert.ok(box.right <= stage.w, `${where} leaves the stage on the right (${box.right.toFixed(1)})`);
        assert.ok(box.top >= 0, `${where} leaves the stage at the top (${box.top.toFixed(1)})`);
        assert.ok(
          box.bottom <= stage.h - STRIP,
          `${where} covers the folder row (${box.bottom.toFixed(1)} > ${stage.h - STRIP})`,
        );
      }
    }
  }
});

test('a fanned card is big enough to recognise', () => {
  // Under about 64px on its long side a card is a smudge, not a picture.
  for (const [name, layout] of Object.entries(LAYOUTS)) {
    const { card } = layout;
    const [pose] = fan(8, layout);
    const long = Math.max(card.w, card.h) * pose.scale;
    assert.ok(long >= 64, `${name}: the long side of a fanned card is ${long.toFixed(1)}px`);
  }
});

test('waiting cards show above the folder row', () => {
  for (const [name, layout] of Object.entries(LAYOUTS)) {
    const { stage, card } = layout;
    for (const n of COUNTS) {
      for (const [i, pose] of hand(n, layout).entries()) {
        const box = extent(pose, card);
        const row = stage.h - STRIP;
        const where = `${name}, ${n} waiting, card ${i}`;
        assert.ok(box.top < row - 8, `${where} is hidden behind the folder row`);
        assert.ok(box.left >= 0 && box.right <= stage.w, `${where} leaves the stage sideways`);
      }
    }
  }
});

test('waiting cards do not climb onto the open card', () => {
  // The open card ends PEEK above the folder row, with a small gap. A waiting
  // card may show inside that band and nowhere higher (its turned corner is
  // allowed a few pixels).
  for (const [name, layout] of Object.entries(LAYOUTS)) {
    const { stage, card } = layout;
    for (const n of COUNTS) {
      for (const [i, pose] of hand(n, layout).entries()) {
        const box = extent(pose, card);
        const limit = stage.h - STRIP - PEEK - 6;
        assert.ok(box.top >= limit, `${name}, ${n} waiting, card ${i} rises to ${box.top.toFixed(1)}, limit ${limit}`);
      }
    }
  }
});

test('the hand of waiting cards is a mirror image of itself', () => {
  const layout = LAYOUTS['desktop, wide cards'];
  const { stage } = layout;
  for (const n of COUNTS) {
    const poses = hand(n, layout);
    poses.forEach((p, i) => {
      const q = poses[n - 1 - i];
      near(p.x - stage.w / 2, -(q.x - stage.w / 2), `${n} waiting, card ${i} x`);
      near(p.rot, -q.rot, `${n} waiting, card ${i} turn`);
    });
  }
});

test('tucked cards fit inside their folder', () => {
  const icons = {
    'in the window': { x: 120, y: 160, w: 76, h: 60 },
    'in the folder row': { x: 18, y: 436, w: 32, h: 25 },
  };
  for (const [place, icon] of Object.entries(icons)) {
    for (const [name, layout] of Object.entries(LAYOUTS)) {
      const { card } = layout;
      for (const n of COUNTS) {
        for (const [i, pose] of tucked(n, icon, layout).entries()) {
          const box = extent(pose, card);
          const where = `${place}, ${name}, ${n} cards, card ${i}`;
          assert.ok(box.left >= icon.x && box.right <= icon.x + icon.w, `${where} sticks out sideways`);
          assert.ok(box.bottom <= icon.y + icon.h, `${where} hangs below the folder`);
          assert.ok(box.top >= icon.y - icon.h * 0.35, `${where} stands too far out of the folder`);
        }
      }
    }
  }
});

/* ---------------------------------------------------------- the built page */

const PAGES = { en: 'dist/index.html', fr: 'dist/fr/index.html' };
const read = (page) => {
  assert.ok(existsSync(page), 'run `npm run build` first');
  return readFileSync(page, 'utf8');
};
const escaped = (text) => text.replace(/&/g, '&amp;').replace(/'/g, '&#39;');

test('every folder is a button that names a list on the page', () => {
  for (const page of Object.values(PAGES)) {
    const html = read(page);
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    const controls = [...html.matchAll(/aria-controls="([^"]+)"/g)].map((m) => m[1]);
    for (const { folder } of shownFolders()) {
      assert.ok(controls.includes(`works-${folder.id}`), `${page}: no button opens "${folder.id}"`);
    }
    const dead = controls.filter((target) => !ids.has(target));
    assert.deepEqual(dead, [], `${page}: aria-controls points at missing ids: ${dead.join(', ')}`);
  }
});

test('every folder is named in the language of its page', () => {
  for (const [code, page] of Object.entries(PAGES)) {
    const html = read(page);
    for (const { folder } of shownFolders()) {
      const name = folder.name[code];
      assert.ok(
        html.includes(`>${name}<`) || html.includes(`>${escaped(name)}<`),
        `${page} does not show the folder name "${name}"`,
      );
    }
  }
});

test('the page shows one card for every work and every empty place', () => {
  const expected = shownFolders().reduce((sum, entry) => sum + entry.cards.length, 0);
  assert.ok(expected > 0, 'there is nothing to show');
  for (const page of Object.values(PAGES)) {
    const found = (read(page).match(/\sdata-card(?=[\s>=])/g) ?? []).length;
    assert.equal(found, expected, `${page} shows ${found} cards, the data has ${expected}`);
  }
});

test('an empty place says so in the language of its page', () => {
  const empty = shownFolders().some((entry) => entry.cards.includes(null));
  if (!empty) return;
  for (const [code, page] of Object.entries(PAGES)) {
    const label = ui[code].projects.soon;
    assert.ok(label, `ui.${code}.projects.soon is missing`);
    assert.ok(read(page).includes(`>${label}<`), `${page} does not say "${label}" on its empty places`);
  }
});
