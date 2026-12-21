/**
 * The design work shown in Projects: eight dashboards and seven phone apps,
 * designed on the canvas. Names are proper nouns and stay the same in every
 * language; what each one is, and the names of its screens, are in
 * src/i18n/ui.ts under projects.items, keyed by the same id.
 *
 * A dashboard has one picture (its desktop layout). A phone app has a picture
 * of three screens side by side, used as the background, and the three
 * screens on their own, shown in the full view.
 */
import type { ImageMetadata } from 'astro';
import sagewell from './assets/designs/sagewell.webp';
import studiolo from './assets/designs/studiolo.webp';
import nebbia from './assets/designs/nebbia.webp';
import cartwell from './assets/designs/cartwell.webp';
import duskline from './assets/designs/duskline.webp';
import pinlist from './assets/designs/pinlist.webp';
import groveway from './assets/designs/groveway.webp';
import portline from './assets/designs/portline.webp';
import veyra from './assets/designs/veyra.webp';
import veyra1 from './assets/designs/veyra-1.webp';
import veyra2 from './assets/designs/veyra-2.webp';
import veyra3 from './assets/designs/veyra-3.webp';
import margin from './assets/designs/margin.webp';
import margin1 from './assets/designs/margin-1.webp';
import margin2 from './assets/designs/margin-2.webp';
import margin3 from './assets/designs/margin-3.webp';
import halve from './assets/designs/halve.webp';
import halve1 from './assets/designs/halve-1.webp';
import halve2 from './assets/designs/halve-2.webp';
import halve3 from './assets/designs/halve-3.webp';
import kiosko from './assets/designs/kiosko.webp';
import kiosko1 from './assets/designs/kiosko-1.webp';
import kiosko2 from './assets/designs/kiosko-2.webp';
import kiosko3 from './assets/designs/kiosko-3.webp';
import daybook from './assets/designs/daybook.webp';
import daybook1 from './assets/designs/daybook-1.webp';
import daybook2 from './assets/designs/daybook-2.webp';
import daybook3 from './assets/designs/daybook-3.webp';
import fuelwise from './assets/designs/fuelwise.webp';
import fuelwise1 from './assets/designs/fuelwise-1.webp';
import fuelwise2 from './assets/designs/fuelwise-2.webp';
import fuelwise3 from './assets/designs/fuelwise-3.webp';
import encore from './assets/designs/encore.webp';
import encore1 from './assets/designs/encore-1.webp';
import encore2 from './assets/designs/encore-2.webp';
import encore3 from './assets/designs/encore-3.webp';

export type DesignGroup = 'dash' | 'app';

export interface Design {
  id: string;
  name: string;
  group: DesignGroup;
  img: ImageMetadata;
  screens: ImageMetadata[];
}

export const designs: Design[] = [
  { id: 'sagewell', name: 'Sagewell', group: 'dash', img: sagewell, screens: [] },
  { id: 'studiolo', name: 'Studiolo', group: 'dash', img: studiolo, screens: [] },
  { id: 'nebbia', name: 'Nebbia', group: 'dash', img: nebbia, screens: [] },
  { id: 'cartwell', name: 'Cartwell', group: 'dash', img: cartwell, screens: [] },
  { id: 'duskline', name: 'Duskline', group: 'dash', img: duskline, screens: [] },
  { id: 'pinlist', name: 'Pinlist', group: 'dash', img: pinlist, screens: [] },
  { id: 'groveway', name: 'Groveway', group: 'dash', img: groveway, screens: [] },
  { id: 'portline', name: 'Portline', group: 'dash', img: portline, screens: [] },
  { id: 'veyra', name: 'Veyra', group: 'app', img: veyra, screens: [veyra1, veyra2, veyra3] },
  { id: 'margin', name: 'Margin', group: 'app', img: margin, screens: [margin1, margin2, margin3] },
  { id: 'halve', name: 'Halve', group: 'app', img: halve, screens: [halve1, halve2, halve3] },
  { id: 'kiosko', name: 'Kiosko', group: 'app', img: kiosko, screens: [kiosko1, kiosko2, kiosko3] },
  { id: 'daybook', name: 'Daybook', group: 'app', img: daybook, screens: [daybook1, daybook2, daybook3] },
  { id: 'fuelwise', name: 'Fuelwise', group: 'app', img: fuelwise, screens: [fuelwise1, fuelwise2, fuelwise3] },
  { id: 'encore', name: 'Encore', group: 'app', img: encore, screens: [encore1, encore2, encore3] },
];

/* The groups, in the order of the buttons. AI agents is shown as "Soon" and holds nothing yet. */
export const groups: DesignGroup[] = ['dash', 'app'];
