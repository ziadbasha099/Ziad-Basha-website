/** Native modal dialog: focus trapping and Escape come from the browser. */
import { useLanguage } from '../lib/language';
import { useEffect, useRef, type ReactElement, type ReactNode } from 'react';

interface DialogProps { title: string; onClose: () => void; children: ReactNode }

export function Dialog({ title, onClose, children }: DialogProps): ReactElement {
  const ref = useRef<HTMLDialogElement>(null);
  const { ui } = useLanguage();
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onClose={onClose}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
    >
      <div className="p-5">
        <header className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-xl font-black text-[#24397a]">{title}</h2>
          <button type="button" className="arrow shrink-0" onClick={onClose} aria-label={ui.close}>✕</button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
