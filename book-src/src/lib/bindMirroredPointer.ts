/**
 * StPageFlip has no RTL mode. In Arabic the book is mirrored with CSS, so the library's own
 * pointer handling is switched off and coordinates are fed to it from here.
 */
import type { PageFlip } from 'page-flip';
import { swipeDirection, toBookPoint, type Point } from './geometry';

const INTERACTIVE_SELECTOR = 'a, button, input, textarea';
/** Elements that act on tap but still let a drag turn the page. */
const TAP_SELECTOR = '[data-tap]';
export const TAP_SLOP_PX = 8;

function pointFrom(book: PageFlip, event: PointerEvent): Point {
  const box = book.getUI().getDistElement().getBoundingClientRect();
  return toBookPoint(event.clientX, event.clientY, box, document.documentElement.dir === 'rtl');
}

interface Press { point: Point; time: number; isTapTarget: boolean }

/** A quick flick turns the page even if the finger did not reach the far edge. */
function finishPress(book: PageFlip, press: Press | null, end: Point): void {
  const direction = press ? swipeDirection(press.point, end, performance.now() - press.time) : null;
  if (direction === 'next') book.flipNext();
  if (direction === 'previous') book.flipPrev();
  const isTap = press?.isTapTarget && Math.hypot(end.x - press.point.x, end.y - press.point.y) < TAP_SLOP_PX;
  book.userStop(end, direction !== null || Boolean(isTap));
}

/** Wires drag, swipe and tap to the book. Returns a function that removes the listeners. */
export function bindMirroredPointer(host: HTMLElement, book: PageFlip): () => void {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let press: Press | null = null;

  host.addEventListener('pointerdown', (event) => {
    const target = event.target as Element;
    const isTapTarget = target.closest(TAP_SELECTOR) !== null;
    if (event.button !== 0 || (!isTapTarget && target.closest(INTERACTIVE_SELECTOR))) return;
    press = { point: pointFrom(book, event), time: performance.now(), isTapTarget };
    book.startUserTouch(press.point);
    event.preventDefault();
  }, options);

  window.addEventListener('pointermove', (event) => {
    book.userMove(pointFrom(book, event), event.pointerType === 'touch');
  }, options);

  const release = (event: PointerEvent): void => {
    finishPress(book, press, pointFrom(book, event));
    press = null;
  };
  window.addEventListener('pointerup', release, options);
  window.addEventListener('pointercancel', release, options);

  return () => listeners.abort();
}
