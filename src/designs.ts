/**
 * The design work for Projects: eight dashboards and seven phone apps,
 * designed on the canvas. `library` holds all of them; `pictures` picks the
 * ones the site shows. Names are proper nouns and stay the same in every
 * language; what each one is, and the names of its screens, are in
 * src/i18n/ui.ts under projects.items, keyed by the same id.
 *
 * A dashboard has one picture (its desktop layout). A phone app has a picture
 * of three screens side by side, used as the background, and the three
 * screens on their own, shown in the full view.
 */
import type { ImageMetadata } from 'astro';

/* The designs on the site, one line each, for example
     './assets/designs/cartwell*.webp',
   Only these pictures are built, so a design that is not listed here is not on
   the site at all. While the list is empty, Projects shows `emptyWords`. */
const pictures = import.meta.glob<ImageMetadata>([], { eager: true, import: 'default' });

export type DesignGroup = 'dash' | 'app';

export interface Design {
  id: string;
  name: string;
  group: DesignGroup;
  img: ImageMetadata;
  screens: ImageMetadata[];
}

const library: Pick<Design, 'id' | 'name' | 'group'>[] = [
  { id: 'sagewell', name: 'Sagewell', group: 'dash' },
  { id: 'studiolo', name: 'Studiolo', group: 'dash' },
  { id: 'nebbia', name: 'Nebbia', group: 'dash' },
  { id: 'cartwell', name: 'Cartwell', group: 'dash' },
  { id: 'duskline', name: 'Duskline', group: 'dash' },
  { id: 'pinlist', name: 'Pinlist', group: 'dash' },
  { id: 'groveway', name: 'Groveway', group: 'dash' },
  { id: 'portline', name: 'Portline', group: 'dash' },
  { id: 'veyra', name: 'Veyra', group: 'app' },
  { id: 'margin', name: 'Margin', group: 'app' },
  { id: 'halve', name: 'Halve', group: 'app' },
  { id: 'kiosko', name: 'Kiosko', group: 'app' },
  { id: 'daybook', name: 'Daybook', group: 'app' },
  { id: 'fuelwise', name: 'Fuelwise', group: 'app' },
  { id: 'encore', name: 'Encore', group: 'app' },
];

const picture = (file: string) => pictures[`./assets/designs/${file}.webp`];

export const designs: Design[] = library
  .filter((d) => picture(d.id))
  .map((d) => ({
    ...d,
    img: picture(d.id),
    screens: d.group === 'app' ? [1, 2, 3].map((k) => picture(`${d.id}-${k}`)) : [],
  }));

export const emptyWords = {
  en: { text: 'New projects coming soon', action: 'See my experience' },
  fr: { text: 'De nouveaux projets arrivent bientôt', action: 'Voir mon parcours' },
};

/* The groups, in the order of the buttons. AI agents is shown as "Soon" and holds nothing yet. */
export const groups: DesignGroup[] = ['dash', 'app'];
