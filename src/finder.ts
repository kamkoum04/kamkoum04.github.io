/**
 * The Projects window without the page: which state follows which action, and
 * where each card sits in that state.
 *
 * Everything here is a pure function of its arguments. That is the point: the
 * part of an animated component that can be wrong in ways nobody notices on
 * screen — a card that leaves the window at 8 cards on a phone, an Escape that
 * skips a step — is asserted as numbers in checks/projects.test.mjs, and the
 * script in Projects.astro is left with nothing to decide. It measures the
 * page, asks these functions, and writes the answers into `transform`.
 */

/* ==========================================================================
   state
   ========================================================================== */

export interface FinderState {
  /** The id of the open folder, or null while every folder is closed. */
  folder: string | null;
  /** The index of the open work in that folder, or null. */
  work: number | null;
  /** Whether the window fills the screen. */
  full: boolean;
}

export type FinderAction =
  /** A folder was chosen. Choosing the open folder closes it. */
  | { type: 'open'; folder: string }
  /** The red light: back to all folders. */
  | { type: 'close' }
  /** A card was chosen. Choosing the open card puts it back. */
  | { type: 'pick'; work: number }
  /** The yellow light: the open work goes back into the hand. */
  | { type: 'back' }
  /** The next or previous work. `count` is how many cards the folder has. */
  | { type: 'step'; by: 1 | -1; count: number }
  /** The green light: fill the screen, or stop filling it. */
  | { type: 'full' }
  | { type: 'escape' };

export const initial: FinderState = { folder: null, work: null, full: false };

/* Every branch that changes nothing returns the state it was given, not a
   copy. The controller compares by identity to decide whether to redraw, so a
   fresh-but-equal object would restart animations for no reason. */

const closed = (state: FinderState): FinderState =>
  state.folder === null ? state : { ...state, folder: null, work: null };

const put = (state: FinderState, work: number | null): FinderState =>
  state.work === work ? state : { ...state, work };

export function reduce(state: FinderState, action: FinderAction): FinderState {
  switch (action.type) {
    case 'open':
      return state.folder === action.folder
        ? closed(state)
        : { ...state, folder: action.folder, work: null };

    case 'close':
      return closed(state);

    case 'pick':
      if (state.folder === null) return state;
      return put(state, state.work === action.work ? null : action.work);

    case 'back':
      return put(state, null);

    case 'step':
      if (state.work === null || action.count < 1) return state;
      return put(state, (state.work + action.by + action.count) % action.count);

    case 'full':
      return { ...state, full: !state.full };

    /* One step back per press, innermost first: the work, then full screen,
       then the folder. Full screen sits in the middle so that Escape from an
       open work never throws the reader out of the view they chose. */
    case 'escape':
      if (state.work !== null) return put(state, null);
      if (state.full) return { ...state, full: false };
      return closed(state);

    default:
      return state;
  }
}

/* ==========================================================================
   geometry

   Coordinates are in pixels inside the stage: x to the right, y down, with the
   origin at the stage's top left corner. A pose is where the CENTRE of a card
   goes, how far it is turned, and its size as a fraction of the card's own
   layout size (the size it has when it is the open work).
   ========================================================================== */

export interface Size {
  w: number;
  h: number;
}

export interface Box extends Size {
  x: number;
  y: number;
}

export interface Pose {
  x: number;
  y: number;
  /** Degrees, clockwise. */
  rot: number;
  scale: number;
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const clamp = (lo: number, value: number, hi: number) => Math.min(hi, Math.max(lo, value));

/** Half the width and height of the upright box around a card turned by `deg`. */
function half(card: Size, deg: number) {
  const a = rad(Math.abs(deg));
  return {
    x: (card.w * Math.cos(a) + card.h * Math.sin(a)) / 2,
    y: (card.w * Math.sin(a) + card.h * Math.cos(a)) / 2,
  };
}

/**
 * Cards held in a hand.
 *
 * Every card is turned about one point far below the hand, which is what a
 * real hand of cards does: neighbours differ by a constant angle, and the
 * middle card stands highest. Returned as offsets from the middle of the hand.
 *
 * `room` is the width the whole hand may take. The step between neighbours is
 * `overlap` card widths when there is room for that, and shrinks otherwise, so
 * the hand closes up rather than leaving its container. The room is measured
 * against the turned outermost card, not its upright width: a turned card is
 * wider than an upright one, and ignoring that put the corner of the eighth
 * card a few pixels outside a phone-width stage.
 */
function hand(
  count: number,
  card: Size,
  room: number,
  overlap: number,
  turnDeg: number,
  totalDeg: number,
): { dx: number; dy: number; rot: number }[] {
  if (count <= 0) return [];
  if (count === 1) return [{ dx: 0, dy: 0, rot: 0 }];

  const gaps = count - 1;
  const turn = Math.min(turnDeg, totalDeg / gaps);
  const edge = half(card, (gaps / 2) * turn);
  const step = Math.max(0, Math.min(card.w * overlap, (room - 2 * edge.x) / gaps));
  const radius = step / Math.sin(rad(turn));

  return Array.from({ length: count }, (_, i) => {
    const m = i - gaps / 2;
    const a = rad(m * turn);
    return { dx: radius * Math.sin(a), dy: radius * (1 - Math.cos(a)), rot: m * turn };
  });
}

/**
 * The fan: every card of an open folder, spread across the stage.
 *
 * `strip` is the height of the folder row along the bottom of the stage. The
 * fan is centred in what is left above it.
 */
export function fanPoses(count: number, stage: Size, card: Size, strip: number): Pose[] {
  const room = { w: stage.w, h: stage.h - strip };

  /* One fanned card fits a box about a quarter of the stage wide and under
     half of it tall. The 110px floor is what keeps a card readable on a phone,
     where a quarter of the stage is 80px; the 40% cap stops that floor from
     taking over a very narrow stage. Fitting a box, rather than fixing a
     width, is what lets a tall phone screen and a wide dashboard share the
     same rule. */
  const boxW = Math.min(clamp(110, room.w * 0.24, 230), room.w * 0.4);
  const boxH = room.h * 0.46;
  const scale = Math.min(boxW / card.w, boxH / card.h, 1);
  const small = { w: card.w * scale, h: card.h * scale };

  const cards = hand(count, small, room.w * 0.96, 0.62, 7, 30);
  /* the ends hang lower than the middle; split that drop so the hand as a
     whole is centred, not its middle card */
  const drop = cards.length > 0 ? cards[0].dy : 0;
  const top = (room.h - drop) / 2;

  return cards.map((c) => ({ x: stage.w / 2 + c.dx, y: top + c.dy, rot: c.rot, scale }));
}

/**
 * The waiting cards while one work is open: a small, tight hand whose top
 * shows above the folder row.
 *
 * `count` is the number of WAITING cards, so one less than the folder holds.
 * `peek` is how much of the middle card shows above the row. The rest of each
 * card is behind the row, which is painted over it.
 */
export function handPoses(count: number, stage: Size, card: Size, strip: number, peek: number): Pose[] {
  const row = stage.h - strip;
  const boxW = clamp(56, stage.w * 0.1, 104);
  const boxH = stage.h * 0.24;
  const scale = Math.min(boxW / card.w, boxH / card.h, 1);
  const small = { w: card.w * scale, h: card.h * scale };

  const cards = hand(count, small, stage.w * 0.6, 0.82, 4, 14);

  return cards.map((c) => ({
    x: stage.w / 2 + c.dx,
    y: row - peek + small.h / 2 + c.dy,
    rot: c.rot,
    scale,
  }));
}

/**
 * The cards of a folder that is not open: stacked inside the folder's icon.
 *
 * This is where the cards start from when the folder opens and where they go
 * back to when it closes. `icon` is the folder drawing's box in the stage.
 */
export function tuckedPoses(count: number, icon: Box, card: Size): Pose[] {
  /* half the folder's width, unless the card is tall: then its height is what
     has to fit */
  const scale = Math.min((icon.w * 0.5) / card.w, (icon.h * 0.62) / card.h);
  const reach = (count - 1) / 2;

  return Array.from({ length: Math.max(0, count) }, (_, i) => {
    const m = reach > 0 ? (i - reach) / reach : 0; // -1 on the left … 1 on the right
    return {
      x: icon.x + icon.w / 2 + m * icon.w * 0.09,
      y: icon.y + icon.h * 0.4,
      rot: m * 5,
      scale,
    };
  });
}
