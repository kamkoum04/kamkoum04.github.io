/**
 * What the Projects window holds: the folders, and the works inside them.
 *
 * This file is the only place to touch when a work is ready to show.
 *
 * To add a work:
 *   1. Put its picture under src/assets/work/, in a directory named after the
 *      folder id. For example: src/assets/work/dashboards/sales.png
 *   2. Add an entry to that folder's `works` list below:
 *
 *        {
 *          image: 'dashboards/sales.png',
 *          title: { en: 'Sales dashboard', fr: 'Tableau de bord des ventes' },
 *          text: { en: 'One or two sentences.', fr: 'Une ou deux phrases.' },
 *          tools: ['Figma', 'Next.js'],
 *          link: 'https://example.com', // optional
 *        },
 *
 * Text is written in both languages or left out. `checks/projects.test.mjs`
 * fails on a work with one language only, on a picture that is not on disk,
 * and on a folder id that is used twice.
 *
 * No runtime import on purpose: the checks load this file straight into Node,
 * which cannot import a picture. That is why a work names its picture as a
 * path instead of importing it; Projects.astro turns the path into an image.
 */
import type { Lang } from './i18n/ui';

/** The same sentence in every language of the site. */
export type Localised = Record<Lang, string>;

/** Wide is a screen or a diagram (16:10). Tall is a phone screen (9:19.5). */
export type Shape = 'wide' | 'tall';

export interface Work {
  /** Path under src/assets/work/. */
  image: string;
  title?: Localised;
  text?: Localised;
  /** Proper nouns, so they are not translated. */
  tools?: string[];
  /** A live address, when the work can be visited. */
  link?: string;
}

export interface Folder {
  /** Lower case, digits and hyphens. It becomes an id on the page. */
  id: string;
  name: Localised;
  shape: Shape;
  works: Work[];
}

/**
 * How many places a folder shows while it is being filled.
 *
 * A folder with fewer works than this shows a "Coming soon" card for each
 * missing one, so the window and its movement can be judged before the work
 * exists. Every work that is added takes the place of one of those cards.
 *
 * Set this to 0 before the site is published if some places are still empty:
 * a folder then shows its real works and nothing else.
 */
export const PLACES = 5;

export const folders: Folder[] = [
  {
    id: 'phone-apps',
    name: { en: 'Phone apps', fr: 'Applications mobiles' },
    shape: 'tall',
    works: [],
  },
  {
    id: 'dashboards',
    name: { en: 'Dashboards', fr: 'Tableaux de bord' },
    shape: 'wide',
    works: [],
  },
  {
    // "Landing page" is what French product teams say; the official
    // "page d'atterrissage" reads as a translation.
    id: 'landing-pages',
    name: { en: 'Landing pages', fr: 'Landing pages' },
    shape: 'wide',
    works: [],
  },
  {
    id: 'cloud-architecture',
    name: { en: 'Cloud architecture', fr: 'Architecture cloud' },
    shape: 'wide',
    works: [],
  },
  {
    id: 'ai-agents',
    name: { en: 'AI agents', fr: 'Agents IA' },
    shape: 'wide',
    works: [],
  },
  {
    id: 'pipelines',
    name: { en: 'Pipelines', fr: 'Pipelines' },
    shape: 'wide',
    works: [],
  },
];

/**
 * The cards a folder shows: its works in order, then `null` for each place
 * that is still empty. A folder that already holds more works than there are
 * places shows all of them; a work is never dropped to fit.
 */
export function cardsFor(works: Work[], places: number = PLACES): (Work | null)[] {
  const empty = Math.max(0, places - works.length);
  return [...works, ...Array<null>(empty).fill(null)];
}

/**
 * The folders the window shows, each with the cards it holds.
 *
 * A folder with nothing to show is left out rather than drawn empty. With
 * PLACES at 0, that is every folder that has no work yet.
 */
export function shownFolders(
  list: Folder[] = folders,
  places: number = PLACES,
): { folder: Folder; cards: (Work | null)[] }[] {
  return list
    .map((folder) => ({ folder, cards: cardsFor(folder.works, places) }))
    .filter((entry) => entry.cards.length > 0);
}
