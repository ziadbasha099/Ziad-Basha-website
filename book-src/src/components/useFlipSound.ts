/** Optional paper sound and a tiny vibration. Off until the visitor turns it on. */
import { useCallback, useRef, useState } from 'react';
import { logger } from '../lib/logger';

const SOUND_SECONDS = 0.28;
const PEAK_GAIN = 0.18;
const FILTER_HZ = 2600;
const VIBRATION_MS = 12;

/** Filtered noise that swells and fades, like a page brushing past. */
function playRustle(context: AudioContext): void {
  const length = Math.floor(context.sampleRate * SOUND_SECONDS);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    samples[index] = (Math.random() * 2 - 1) * Math.sin((Math.PI * index) / length) ** 2;
  }
  const source = new AudioBufferSourceNode(context, { buffer });
  const filter = new BiquadFilterNode(context, { type: 'bandpass', frequency: FILTER_HZ, Q: 0.7 });
  const gain = new GainNode(context, { gain: PEAK_GAIN });
  source.connect(filter).connect(gain).connect(context.destination);
  source.start();
}

export function useFlipSound() {
  const [isOn, setIsOn] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);

  const toggle = useCallback(() => {
    try {
      // Created inside the click so that browsers allow audio.
      contextRef.current ??= new AudioContext();
      void contextRef.current.resume();
      setIsOn((wasOn) => !wasOn);
    } catch (error) {
      logger.error('Sound is not available on this device', error);
    }
  }, []);

  const play = useCallback(() => {
    if (!isOn || !contextRef.current) return;
    playRustle(contextRef.current);
    navigator.vibrate?.(VIBRATION_MS);
  }, [isOn]);

  return { isOn, toggle, play };
}
