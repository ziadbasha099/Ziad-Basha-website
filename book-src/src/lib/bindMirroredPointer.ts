/**
 * StPageFlip has no RTL mode. The book is mirrored with CSS, so the library's own pointer
 * handling is switched off and mirrored coordinates are fed to it from here.
 */
import type { PageFlip } from 'page-flip';
import { swipeDirection, toMirroredPoint, type Point } from './geometry';

const INTERACTIVE_SELECTOR = 'a, button';

function pointFrom(book: PageFlip, event: PointerEvent): Point {
  const box = book.getUI().getDistElement().getBoundingClientRect();
  return toMirroredPoint(event.clientX, event.clientY, box);
}

interface Press { point: Point; time: number }

/** A quick flick turns the page even if the finger did not reach the far edge. */
function finishPress(book: PageFlip, press: Press | null, end: Point): void {
  const direction = press ? swipeDirection(press.point, end, performance.now() - press.time) : null;
  if (direction === 'next') book.flipNext();
  if (direction === 'previous') book.flipPrev();
  book.userStop(end, direction !== null);
}

/** Wires drag, swipe and tap to the book. Returns a function that removes the listeners. */
export function bindMirroredPointer(host: HTMLElement, book: PageFlip): () => void {
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let press: Press | null = null;

  host.addEventListener('pointerdown', (event) => {
    const isOnControl = (event.target as Element).closest(INTERACTIVE_SELECTOR);
    if (event.button !== 0 || isOnControl) return;
    press = { point: pointFrom(book, event), time: performance.now() };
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
