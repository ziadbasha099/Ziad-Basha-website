/** Decorative stickers peeking from behind the book. */
import type { ReactElement } from 'react';
import { useLanguage } from '../lib/language';

export function Stickers(): ReactElement {
  const { ui, content } = useLanguage();
  const firstName = content.name.split(' ')[0];
  return (
    <div aria-hidden="true">
      <span className="sticker sticker--postcard">{ui.postcard}</span>
      <span className="sticker sticker--hello"><b>{ui.hello}</b><span>{firstName}</span></span>
      <span className="sticker sticker--code" dir="ltr">&lt;/&gt;</span>
    </div>
  );
}
