/**
 * Simple mode replaces StPageFlip only when the visitor asked for reduced motion.
 * Weak devices keep the 3D page turn and lose the moving decorations instead (see styles.css).
 * `?lite=1` / `?lite=0` force it on or off for review.
 */
import { useEffect, useState } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function decideSimpleMode(search: string, prefersReducedMotion: boolean): boolean {
  const forced = new URLSearchParams(search).get('lite');
  if (forced === '1' || forced === '0') return forced === '1';
  return prefersReducedMotion;
}

export function useSimpleMode(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const update = (): void => setPrefersReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const isSimple = decideSimpleMode(window.location.search, prefersReduced);
  useEffect(() => {
    document.documentElement.dataset.simple = String(isSimple);
  }, [isSimple]);
  return isSimple;
}
