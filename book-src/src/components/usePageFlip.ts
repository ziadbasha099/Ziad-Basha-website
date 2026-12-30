/** Owns the StPageFlip instance. Page nodes are created here and filled by React portals. */
import { PageFlip, type SizeType } from 'page-flip';
import { useCallback, useEffect, useRef, useState } from 'react';
import { bindMirroredPointer } from '../lib/bindMirroredPointer';
import { clampPage } from '../lib/geometry';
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

export function usePageFlip(pages: readonly BookPage[]) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<PageFlip | null>(null);
  const [nodes] = useState(() => pages.map(createPageNode));
  const [currentPage, setCurrentPage] = useState(0);
  const [isPortrait, setIsPortrait] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const host = document.createElement('div');
    let unbind = (): void => {};
    try {
      containerRef.current?.append(host);
      host.append(...nodes);
      const book = createBook(host, nodes, 0);
      book.on('flip', (event) => setCurrentPage(Number(event.data)));
      book.on('changeOrientation', (event) => setIsPortrait(event.data === 'portrait'));
      book.on('init', () => setIsPortrait(book.getOrientation() === 'portrait'));
      unbind = bindMirroredPointer(host, book);
      bookRef.current = book;
    } catch (error) {
      logger.error('StPageFlip failed to start; switching to the CSS fallback', error);
      setHasFailed(true);
    }
    return () => {
      unbind();
      bookRef.current?.destroy();
      bookRef.current = null;
      host.remove();
    };
  }, [nodes]);

  const next = useCallback(() => bookRef.current?.flipNext(), []);
  const previous = useCallback(() => bookRef.current?.flipPrev(), []);
  const goTo = useCallback((page: number) => {
    const target = clampPage(page, pages.length);
    // Jumping uses no animation so a tab always lands on the right spread.
    bookRef.current?.turnToPage(target);
    if (bookRef.current) setCurrentPage(bookRef.current.getCurrentPageIndex());
    else setCurrentPage(target);
  }, [pages.length]);

  return { containerRef, nodes, currentPage, isPortrait, hasFailed, next, previous, goTo };
}
