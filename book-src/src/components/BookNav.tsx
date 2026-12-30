/** Side bookmark tabs, arrow buttons, sound toggle and keyboard arrows. */
import { useEffect, type ReactElement } from 'react';
import { useLanguage } from '../lib/language';
import type { BookPage } from '../pages/bookPages';

interface SideTabsProps {
  pages: readonly BookPage[];
  shownPages: readonly number[];
  onJump: (page: number) => void;
}

export function SideTabs({ pages, shownPages, onJump }: SideTabsProps): ReactElement {
  const { ui } = useLanguage();
  const shownSections = new Set(shownPages.map((index) => pages[index]?.section));
  return (
    <nav className="side-tabs" aria-label={ui.sections}>
      {pages.map((page, index) => page.tab && (
        <button
          key={page.id}
          type="button"
          className={`side-tab side-tab--${page.section}`}
          aria-current={shownSections.has(page.section)}
          onClick={() => onJump(index)}
        >
          {ui.tabs[page.tab]}
        </button>
      ))}
    </nav>
  );
}

/** The arrow pointing in the reading direction goes back. Ignored while a dialog is open. */
function useArrowKeys(isRtl: boolean, onNext: () => void, onPrevious: () => void): void {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent): void => {
      if (document.querySelector('dialog[open]')) return;
      if (event.key === (isRtl ? 'ArrowLeft' : 'ArrowRight')) onNext();
      if (event.key === (isRtl ? 'ArrowRight' : 'ArrowLeft')) onPrevious();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isRtl, onNext, onPrevious]);
}

interface ControlsProps {
  currentPage: number;
  pageCount: number;
  isLastShown: boolean;
  isSoundOn: boolean;
  onToggleSound: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function Controls(props: ControlsProps): ReactElement {
  const { currentPage, pageCount, isLastShown, isSoundOn, onToggleSound, onNext, onPrevious } = props;
  const { ui, isRtl } = useLanguage();
  useArrowKeys(isRtl, onNext, onPrevious);
  return (
    <div className="flex items-center justify-center gap-4">
      <button type="button" className="arrow" onClick={onPrevious} disabled={currentPage === 0} aria-label={ui.previous}>{isRtl ? '→' : '←'}</button>
      <span className="min-w-16 rounded-full bg-black/40 px-3 py-1 text-center text-sm font-bold text-white" aria-live="polite">
        <bdi dir="ltr">{currentPage + 1} / {pageCount}</bdi>
      </span>
      <button type="button" className="arrow" onClick={onNext} disabled={isLastShown} aria-label={ui.next}>{isRtl ? '←' : '→'}</button>
      <button type="button" className="arrow" onClick={onToggleSound} aria-pressed={isSoundOn} aria-label={ui.sound}>
        {isSoundOn ? '🔊' : '🔇'}
      </button>
    </div>
  );
}
