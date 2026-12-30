/** Pure helpers shared by the grid, the book and the navigation. */

export interface Point { x: number; y: number }
export interface Box { left: number; top: number; width: number }

/**
 * Converts a screen position into StPageFlip coordinates; an RTL book is mirrored.
 * @example toBookPoint(110, 50, { left: 10, top: 20, width: 400 }, true) // { x: 300, y: 30 }
 */
export function toBookPoint(clientX: number, clientY: number, box: Box, isMirrored: boolean): Point {
  const x = clientX - box.left;
  return { x: isMirrored ? box.width - x : x, y: clientY - box.top };
}

/** Line offsets from `start` to `end` inclusive; empty for a non-positive step or empty range. */
export function gridOffsets(start: number, end: number, step: number): number[] {
  if (!(step > 0) || !(end >= start)) return [];
  const count = Math.floor((end - start) / step) + 1;
  return Array.from({ length: count }, (_, index) => start + index * step);
}

/** Keeps a page index inside the book; non-numbers fall back to the cover. */
export function clampPage(page: number, pageCount: number): number {
  if (!Number.isFinite(page) || pageCount <= 0) return 0;
  return Math.min(Math.max(Math.trunc(page), 0), pageCount - 1);
}

/** Splits a list into pages of at most `size` items. */
export function chunk<Item>(items: readonly Item[], size: number): Item[][] {
  if (!Number.isInteger(size) || size <= 0) throw new RangeError(`Chunk size must be a positive integer, got ${size}`);
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
}

const SWIPE_MIN_PX = 40;
const SWIPE_MAX_MS = 600;

export type SwipeDirection = 'next' | 'previous' | null;

/**
 * Recognises a quick horizontal flick, in the book's internal (un-mirrored) coordinates.
 * @example swipeDirection({ x: 300, y: 0 }, { x: 100, y: 10 }, 150) // 'next'
 */
export function swipeDirection(start: Point, end: Point, elapsedMs: number): SwipeDirection {
  const deltaX = end.x - start.x;
  const isFlick = elapsedMs <= SWIPE_MAX_MS && Math.abs(deltaX) >= SWIPE_MIN_PX;
  if (!isFlick || Math.abs(end.y - start.y) > Math.abs(deltaX)) return null;
  return deltaX < 0 ? 'next' : 'previous';
}

/** First page of the spread that contains `page` (one page per spread in portrait). */
export function spreadStart(page: number, isPortrait: boolean): number {
  if (isPortrait || page <= 0) return Math.max(page, 0);
  return page % 2 === 1 ? page : page - 1;
}

/** Pages on screen: the covers stand alone, inner pages come in pairs. */
export function visiblePages(page: number, isPortrait: boolean, pageCount: number): number[] {
  const first = spreadStart(page, isPortrait);
  const isAlone = isPortrait || first === 0 || first >= pageCount - 1;
  return isAlone ? [first] : [first, first + 1];
}
