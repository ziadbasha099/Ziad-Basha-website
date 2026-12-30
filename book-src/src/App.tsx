import type { ReactElement } from 'react';
import { Background } from './components/Background';
import { Book } from './components/Book';
import { LanguageContext, useLanguageState } from './lib/language';

export function App(): ReactElement {
  const localised = useLanguageState();
  const { ui, isRtl, toggle } = localised;
  return (
    <LanguageContext value={localised}>
      <Background />
      <a className="arrow fixed top-3 start-3 z-20" href="../index.html" aria-label={ui.backToSite}>{isRtl ? '→' : '←'}</a>
      <div className="fixed top-3 end-3 z-20 flex items-center gap-2">
        <button type="button" className="arrow text-sm" onClick={toggle} aria-label={ui.switchLabel}>{ui.switchTo}</button>
        <a className="tab" href="../nstyle/cinematic.html">{ui.firstExperience}</a>
      </div>
      <Book />
    </LanguageContext>
  );
}
