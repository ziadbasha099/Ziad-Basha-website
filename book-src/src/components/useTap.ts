/** A click that is ignored when the pointer was dragged (the drag turns the page instead). */
import { useRef, type MouseEvent, type PointerEvent } from 'react';
import { TAP_SLOP_PX } from '../lib/bindMirroredPointer';

export function useTap(onTap: () => void) {
  const start = useRef({ x: 0, y: 0 });
  return {
    onPointerDown: (event: PointerEvent): void => {
      start.current = { x: event.clientX, y: event.clientY };
    },
    onClick: (event: MouseEvent): void => {
      const isKeyboard = event.detail === 0;
      const moved = Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y);
      if (isKeyboard || moved < TAP_SLOP_PX) onTap();
    },
  };
}
