/** Owns the StPageFlip instance. Page nodes are created here and filled by React portals. */
import { PageFlip, type SizeType } from 'page-flip';
import { useCallback, useEffect, useRef, useState } from 'react';
import { bindMirroredPointer } from '../lib/bindMirroredPointer';
import { clampPage, spreadStart } from '../lib/geometry';
import { logger } from '../lib/logger';
import type { BookPage } from '../pages/bookPages';

const PAGE_SIZE = { width: 340, height: 490, minWidth: 260, maxWidth: 460, minHeight: 370, maxHeight: 660 };
const FLIP_DURATION_MS = 800;
const SHADOW_OPACITY = 0.45;

function createPageNode(page: BookPage): HTMLDivElement {
  const node = document.createElement('div');
  node.className = 'page';
  node.dataset.density = page.isCover ? 'hard' : 'soft';
  return node;
}

function createBook(host: HTMLElement, nodes: HTMLElement[], startPage: number): PageFlip {
  const book = new PageFlip(host, {
    ...PAGE_SIZE,
    size: 'stretch' as SizeType,
    startPage,
    showCover: true,
    usePortrait: true,
    useMouseEvents: false,
    flippingTime: FLIP_DURATION_MS,
    maxShadowOpacity: SHADOW_OPACITY,
  });
  book.loadFromHTML(nodes);
  return book;
}

/**
 * Finishes a running animation before another navigation starts. Without this the
 * library computes the next flip from a half-updated page index and jumps.
 */
function settle(book: PageFlip): void {
  if (book.getState() !== 'read') book.getRender().finishAnimation();
}

interface BookEvents {
  onPage: (page: number) => void;
  onPortrait: (isPortrait: boolean) => void;
  onTurnStart: () => void;
}

function listen(book: PageFlip, events: BookEvents): void {
  book.on('flip', (event) => events.onPage(Number(event.data)));
  book.on('changeOrientation', (event) => events.onPortrait(event.data === 'portrait'));
  book.on('init', () => events.onPortrait(book.getOrientation() === 'portrait'));
  book.on('changeState', (event) => { if (event.data === 'flipping') events.onTurnStart(); });
}

export function usePageFlip(pages: readonly BookPage[], isEnabled: boolean, onTurnStart: () => void) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<PageFlip | null>(null);
  const turnStartRef = useRef(onTurnStart);
  turnStartRef.current = onTurnStart;
  const [nodes] = useState(() => pages.map(createPageNode));
  const [currentPage, setCurrentPage] = useState(0);
  const [isPortrait, setIsPortrait] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const pageRef = useRef(currentPage);
  pageRef.current = currentPage;

  useEffect(() => {
    if (!isEnabled) return;
    const host = document.createElement('div');
    let unbind = (): void => {};
    try {
      containerRef.current?.append(host);
      host.append(...nodes);
      const book = createBook(host, nodes, pageRef.current);
      listen(book, { onPage: setCurrentPage, onPortrait: setIsPortrait, onTurnStart: () => turnStartRef.current() });
      unbind = bindMirroredPointer(host, book);
      bookRef.current = book;
    } catch (error) {
      logger.error('StPageFlip failed to start; switching to the simple book', error);
      setHasFailed(true);
    }
    return () => {
      unbind();
      bookRef.current?.destroy();
      bookRef.current = null;
      host.remove();
    };
  }, [nodes, isEnabled]);

  const turn = useCallback((action: (book: PageFlip) => void) => {
    if (!bookRef.current) return;
    settle(bookRef.current);
    action(bookRef.current);
  }, []);
  const next = useCallback(() => turn((book) => book.flipNext()), [turn]);
  const previous = useCallback(() => turn((book) => book.flipPrev()), [turn]);
  const goTo = useCallback((page: number) => {
    const target = clampPage(page, pages.length);
    if (!bookRef.current) {
      setCurrentPage(target);
      turnStartRef.current();
      return;
    }
    turn((book) => {
      const isPortraitNow = book.getOrientation() === 'portrait';
      const isShown = spreadStart(target, isPortraitNow) === spreadStart(book.getCurrentPageIndex(), isPortraitNow);
      if (!isShown) book.flip(target);
    });
  }, [pages.length, turn]);

  return { containerRef, nodes, currentPage, isPortrait, hasFailed, next, previous, goTo };
}
