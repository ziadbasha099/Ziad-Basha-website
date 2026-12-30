/** Copies text to the clipboard and reports the outcome for a short while. */
import { useEffect, useRef, useState } from 'react';
import { logger } from '../lib/logger';

const FEEDBACK_MS = 1800;

export type CopyStatus = 'idle' | 'copied' | 'failed';

export function useCopy() {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (value: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch (error) {
      logger.error('Could not copy to the clipboard', error);
      setStatus('failed');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus('idle'), FEEDBACK_MS);
  };
  return { status, copy };
}
