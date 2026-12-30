/** Shared paper layout for the inner pages. Sizes inside are in `em`, relative to page width. */
import type { ReactElement, ReactNode } from 'react';

interface PageFrameProps { title: string; kicker: string; children: ReactNode }

export function PageFrame({ title, kicker, children }: PageFrameProps): ReactElement {
  return (
    <div className="paper flex h-full flex-col gap-[0.8em] p-[1.5em] text-[#1d2433]">
      <header className="border-b-2 border-dashed border-[#2f4a8f]/30 pb-[0.6em]">
        <p className="text-[0.75em] font-bold text-[#c2484c]">{kicker}</p>
        <h2 className="text-[1.6em] leading-tight font-black text-[#24397a]">{title}</h2>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-[0.7em]">{children}</div>
    </div>
  );
}
