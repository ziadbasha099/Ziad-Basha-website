/** Green measuring mat with slowly swaying leaf shadows. */
import { useEffect, useRef, type CSSProperties, type ReactElement } from 'react';
import { drawGrid } from '../lib/drawGrid';
import { logger } from '../lib/logger';

const MAX_PIXEL_RATIO = 2;
const LEAF_ANGLES = [-62, -18, 24, 71, 128] as const;

interface Cluster { x: number; y: number; size: number; duration: number; delay: number }

/** Positions are percentages of the screen; size is in vmax. */
const CLUSTERS: readonly Cluster[] = [
  { x: 4, y: 6, size: 34, duration: 26, delay: 0 },
  { x: 62, y: -4, size: 30, duration: 32, delay: -5 },
  { x: 96, y: 46, size: 26, duration: 28, delay: -2 },
  { x: -6, y: 62, size: 32, duration: 34, delay: -8 },
  { x: 58, y: 94, size: 28, duration: 30, delay: -3 },
];

function LeafCluster({ x, y, size, duration, delay }: Cluster): ReactElement {
  const style: CSSProperties = {
    left: `${x}%`, top: `${y}%`, width: `${size}vmax`, height: `${size}vmax`,
    animationDuration: `${duration}s`, animationDelay: `${delay}s`,
  };
  return (
    <div className="leaf-cluster" style={style}>
      {LEAF_ANGLES.map((angle) => (
        <span key={angle} className="leaf" style={{ '--angle': `${angle}deg` } as CSSProperties} />
      ))}
    </div>
  );
}

/** Keeps the canvas grid in sync with the window size. */
function useGridCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const repaint = (): void => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      try {
        const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
        drawGrid(canvas, canvas.clientWidth, canvas.clientHeight, ratio);
      } catch (error) {
        logger.error('Could not draw the background grid', error);
      }
    };
    repaint();
    window.addEventListener('resize', repaint);
    return () => window.removeEventListener('resize', repaint);
  }, []);
  return canvasRef;
}

export function Background(): ReactElement {
  const canvasRef = useGridCanvas();
  return (
    <div className="mat fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {CLUSTERS.map((cluster) => <LeafCluster key={`${cluster.x}-${cluster.y}`} {...cluster} />)}
    </div>
  );
}
