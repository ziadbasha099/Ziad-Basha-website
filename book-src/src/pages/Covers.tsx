/** Front and back leather covers. */
import type { ReactElement } from 'react';
import { portfolio } from '../data/portfolio';

/** "ZB" monogram filled with a dot matrix. */
function DotMonogram(): ReactElement {
  return (
    <svg viewBox="0 0 200 140" className="w-[72%]" aria-hidden="true">
      <defs>
        <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="2.4" fill="#e9edff" />
        </pattern>
      </defs>
      <text x="100" y="118" textAnchor="middle" direction="ltr" fontSize="130" fontWeight="900" fill="url(#dots)">ZB</text>
    </svg>
  );
}

export function FrontCover(): ReactElement {
  return (
    <div className="leather flex h-full flex-col items-center justify-between p-[1.8em] text-[#f4f1e8]">
      <h1 className="text-[2.3em] leading-tight font-black">دفتر المطوّر</h1>
      <DotMonogram />
      <div className="text-center">
        <p className="text-[1.3em] font-bold">{portfolio.name}</p>
        <p className="text-[0.85em] opacity-80">اسحب أو اضغط لفتح الدفتر</p>
      </div>
    </div>
  );
}

export function BackCover(): ReactElement {
  return (
    <div className="leather flex h-full flex-col items-center justify-center gap-[0.5em] p-[1.8em] text-[#f4f1e8]">
      <p className="text-[1.6em] font-black">شكرًا لزيارتك</p>
      <p className="text-[0.95em] opacity-80">{portfolio.name}</p>
      <a className="mt-[1em] rounded-full border border-white/50 px-[1.2em] py-[0.4em] text-[0.9em]" href="../index.html">
        العودة إلى الموقع
      </a>
    </div>
  );
}
