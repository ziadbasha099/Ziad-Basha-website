import type { ReactElement } from 'react';
import { Background } from './components/Background';
import { Book } from './components/Book';

export function App(): ReactElement {
  return (
    <>
      <Background />
      <a className="arrow fixed top-3 right-3 z-20" href="../index.html" aria-label="العودة إلى الموقع">→</a>
      <a className="tab fixed top-3 left-3 z-20" href="../nstyle/cinematic.html">التجربة الأولى</a>
      <Book />
    </>
  );
}
