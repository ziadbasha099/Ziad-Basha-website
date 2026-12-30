/** The blue book with its side tabs, stickers, controls and dialogs. */
import { useMemo, useState, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import type { Project } from '../data/types';
import { clampPage, visiblePages } from '../lib/geometry';
import { bookPages } from '../pages/bookPages';
import { BookActionsContext, type BookActions } from './bookActions';
import { Controls, SideTabs } from './BookNav';
import { ContactForm } from './ContactForm';
import { ProjectPreview } from './ProjectPreview';
import { SimpleBook } from './SimpleBook';
import { Stickers } from './Stickers';
import { useFlipSound } from './useFlipSound';
import { usePageFlip } from './usePageFlip';
import { useSimpleMode } from './useSimpleMode';

/** In a two-page view, a closed book is slid so that the single cover sits in the middle. */
function closedSide(currentPage: number, isSinglePage: boolean): 'front' | 'back' | 'open' {
  if (isSinglePage) return 'open';
  if (currentPage === 0) return 'front';
  return currentPage === bookPages.length - 1 ? 'back' : 'open';
}

function useDialogs() {
  const [project, setProject] = useState<Project | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const actions = useMemo<BookActions>(() => ({ openProject: setProject, openContact: () => setIsContactOpen(true) }), []);
  const dialogs = (
    <>
      {project && <ProjectPreview project={project} onClose={() => setProject(null)} />}
      {isContactOpen && <ContactForm onClose={() => setIsContactOpen(false)} />}
    </>
  );
  return { actions, dialogs };
}

/** Chooses between the flipping book and the simple one, behind a single interface. */
function useBook(onTurnStart: () => void) {
  const isSimpleRequested = useSimpleMode();
  const flip = usePageFlip(bookPages, !isSimpleRequested, onTurnStart);
  const isSimple = isSimpleRequested || flip.hasFailed;
  const step = (offset: number): void => flip.goTo(flip.currentPage + offset);
  return {
    ...flip,
    isSimple,
    isSinglePage: isSimple || flip.isPortrait,
    next: isSimple ? () => step(1) : flip.next,
    previous: isSimple ? () => step(-1) : flip.previous,
  };
}

export function Book(): ReactElement {
  const sound = useFlipSound();
  const book = useBook(sound.play);
  const { actions, dialogs } = useDialogs();
  const shownPages = visiblePages(book.currentPage, book.isSinglePage, bookPages.length);
  const side = closedSide(book.currentPage, book.isSinglePage);

  return (
    <BookActionsContext value={actions}>
      <main className="flex min-h-dvh flex-col items-center justify-center gap-10 overflow-x-clip py-16 ps-3 pe-9">
        <div className="book-stage relative w-full">
          <div className={`book-frame book-frame--${side}`}>
            <Stickers />
            <SideTabs pages={bookPages} shownPages={shownPages} onJump={book.goTo} />
          </div>
          {book.isSimple ? (
            <SimpleBook page={bookPages[clampPage(book.currentPage, bookPages.length)]} onNext={book.next} onPrevious={book.previous} />
          ) : (
            <div ref={book.containerRef} className={`book-mirror book-mirror--${side}`} />
          )}
        </div>
        {!book.isSimple && bookPages.map((page, index) => createPortal(
          <div className="page__inner"><div className="page__content">{page.content}</div></div>,
          book.nodes[index],
          page.id,
        ))}
        <Controls
          currentPage={book.currentPage}
          pageCount={bookPages.length}
          isLastShown={shownPages.includes(bookPages.length - 1)}
          isSoundOn={sound.isOn}
          onToggleSound={sound.toggle}
          onNext={book.next}
          onPrevious={book.previous}
        />
      </main>
      {dialogs}
    </BookActionsContext>
  );
}
