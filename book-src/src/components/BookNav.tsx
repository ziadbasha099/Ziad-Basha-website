/** Bookmark tabs, arrow buttons and keyboard arrows. */
import { useEffect, type ReactElement } from 'react';
import type { BookPage } from '../pages/bookPages';

interface BookNavProps {
  pages: readonly BookPage[];
  currentPage: number;
  onJump: (page: number) => void;
  onNext: () => void;
  onPrevious: () => void;
}

/** Right-to-left reading: the left arrow moves forward. */
function useArrowKeys(onNext: () => void, onPrevious: () => void): void {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent): void => {
      if (event.key === 'ArrowLeft') onNext();
      if (event.key === 'ArrowRight') onPrevious();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onNext, onPrevious]);
}

export function SectionTabs({ pages, currentPage, onJump }: Pick<BookNavProps, 'pages' | 'currentPage' | 'onJump'>): ReactElement {
  const activeTab = pages.slice(0, currentPage + 1).findLast((page) => page.tab)?.id;
  return (
    <nav className="flex flex-wrap justify-center gap-2" aria-label="أقسام الدفتر">
      {pages.map((page, index) => page.tab && (
        <button key={page.id} type="button" className="tab" aria-current={page.id === activeTab} onClick={() => onJump(index)}>
          {page.tab}
        </button>
      ))}
    </nav>
  );
}

export function ArrowButtons({ pages, currentPage, onNext, onPrevious }: Omit<BookNavProps, 'onJump'>): ReactElement {
  useArrowKeys(onNext, onPrevious);
  return (
    <div className="flex items-center justify-center gap-5">
      <button type="button" className="arrow" onClick={onPrevious} disabled={currentPage === 0} aria-label="الصفحة السابقة">→</button>
      <span className="min-w-16 rounded-full bg-black/40 px-3 py-1 text-center text-sm font-bold text-white" aria-live="polite">
        <bdi dir="ltr">{currentPage + 1} / {pages.length}</bdi>
      </span>
      <button type="button" className="arrow" onClick={onNext} disabled={currentPage >= pages.length - 1} aria-label="الصفحة التالية">←</button>
    </div>
  );
}
