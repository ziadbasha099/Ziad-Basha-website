/**
 * Simple mode replaces StPageFlip on weak devices or when motion is reduced.
 * `?lite=1` / `?lite=0` force it on or off for review.
 */
import { useEffect, useState } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function decideSimpleMode(search: string, isLowEnd: boolean, prefersReducedMotion: boolean): boolean {
  const forced = new URLSearchParams(search).get('lite');
  if (forced === '1' || forced === '0') return forced === '1';
  return isLowEnd || prefersReducedMotion;
}

export function useSimpleMode(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const update = (): void => setPrefersReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  // data-perf is set by the site's performance.js, loaded in index.html.
  const isLowEnd = document.documentElement.dataset.perf === 'lite';
  const isSimple = decideSimpleMode(window.location.search, isLowEnd, prefersReduced);
  useEffect(() => {
    document.documentElement.dataset.simple = String(isSimple);
  }, [isSimple]);
  return isSimple;
}
