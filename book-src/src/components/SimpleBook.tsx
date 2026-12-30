/** One page at a time with a CSS turn (or none), for weak devices and reduced motion. */
import { useRef, type PointerEvent, type ReactElement } from 'react';
import { swipeDirection, type Point } from '../lib/geometry';
import { useLanguage } from '../lib/language';
import type { BookPage } from '../pages/bookPages';

interface SimpleBookProps { page: BookPage; onNext: () => void; onPrevious: () => void }

export function SimpleBook({ page, onNext, onPrevious }: SimpleBookProps): ReactElement {
  const press = useRef<{ point: Point; time: number } | null>(null);
  const { isRtl } = useLanguage();
  /** Mirrored x in Arabic, so a left-to-right swipe means "next" as in the full book. */
  const pointOf = (event: PointerEvent): Point => ({ x: isRtl ? -event.clientX : event.clientX, y: event.clientY });

  const release = (event: PointerEvent): void => {
    if (!press.current) return;
    const direction = swipeDirection(press.current.point, pointOf(event), performance.now() - press.current.time);
    press.current = null;
    if (direction === 'next') onNext();
    if (direction === 'previous') onPrevious();
  };

  return (
    <div
      key={page.id}
      className="page simple-page"
      onPointerDown={(event) => { press.current = { point: pointOf(event), time: performance.now() }; }}
      onPointerUp={release}
    >
      <div className="page__content">{page.content}</div>
    </div>
  );
}
