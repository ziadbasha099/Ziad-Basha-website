/** The blue book: StPageFlip when possible, a CSS 3D page turn otherwise. */
import type { ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { clampPage } from '../lib/geometry';
import { bookPages } from '../pages/bookPages';
import { ArrowButtons, SectionTabs } from './BookNav';
import { Stickers } from './Stickers';
import { usePageFlip } from './usePageFlip';

/** In a two-page view, slides a closed book so the single cover sits in the middle. */
function centeringClass(currentPage: number, isPortrait: boolean): string {
  if (isPortrait) return '';
  if (currentPage === 0) return 'book-closed-front';
  return currentPage === bookPages.length - 1 ? 'book-closed-back' : '';
}

export function Book(): ReactElement {
  const { containerRef, nodes, currentPage, isPortrait, hasFailed, next, previous, goTo } = usePageFlip(bookPages);
  const step = (offset: number): void => goTo(currentPage + offset);
  const onNext = hasFailed ? () => step(1) : next;
  const onPrevious = hasFailed ? () => step(-1) : previous;
  const fallbackPage = bookPages[clampPage(currentPage, bookPages.length)];

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 overflow-x-clip px-3 py-14">
      <SectionTabs pages={bookPages} currentPage={currentPage} onJump={goTo} />
      <div className="book-stage relative w-full">
        <Stickers />
        {hasFailed ? (
          <div key={fallbackPage.id} className="page fallback-page">
            <div className="page__content">{fallbackPage.content}</div>
          </div>
        ) : (
          <div ref={containerRef} className={`book-mirror ${centeringClass(currentPage, isPortrait)}`} />
        )}
      </div>
      {!hasFailed && bookPages.map((page, index) =>
        createPortal(<div className="page__inner"><div className="page__content">{page.content}</div></div>, nodes[index], page.id),
      )}
      <ArrowButtons pages={bookPages} currentPage={currentPage} onNext={onNext} onPrevious={onPrevious} />
    </main>
  );
}
