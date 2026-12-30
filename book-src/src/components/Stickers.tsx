/** Decorative stickers peeking from behind the book. */
import type { ReactElement } from 'react';
import { portfolio } from '../data/portfolio';

export function Stickers(): ReactElement {
  const firstName = portfolio.name.split(' ')[0];
  return (
    <div aria-hidden="true">
      <span className="sticker sticker--postcard">تحيات من مصر ✈</span>
      <span className="sticker sticker--hello"><b>مرحبًا، أنا</b><span>{firstName}</span></span>
      <span className="sticker sticker--code" dir="ltr">&lt;/&gt;</span>
    </div>
  );
}
