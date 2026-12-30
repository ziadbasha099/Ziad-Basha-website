/** Draws the measuring-mat grid (minor/major lines and numbered rulers) on a canvas. */
import { gridOffsets } from './geometry';

const CELL_PX = 44;
const SUBDIVISIONS = 4;
const MARGIN_RATIO = 0.07;
const MIN_MARGIN_PX = 26;
const MAX_MARGIN_PX = 90;
const MINOR_STROKE = 'rgba(235, 255, 240, 0.09)';
const MAJOR_STROKE = 'rgba(235, 255, 240, 0.24)';
const LABEL_FILL = 'rgba(240, 255, 244, 0.62)';
const LABEL_FONT = '11px system-ui, sans-serif';
const LABEL_GAP_PX = 13;
const DIAGONAL_STROKE = 'rgba(235, 255, 240, 0.1)';

interface Area { left: number; top: number; right: number; bottom: number }

function strokeLines(context: CanvasRenderingContext2D, area: Area, step: number, color: string): void {
  context.beginPath();
  for (const x of gridOffsets(area.left, area.right, step)) {
    context.moveTo(x + 0.5, area.top);
    context.lineTo(x + 0.5, area.bottom);
  }
  for (const y of gridOffsets(area.top, area.bottom, step)) {
    context.moveTo(area.left, y + 0.5);
    context.lineTo(area.right, y + 0.5);
  }
  context.strokeStyle = color;
  context.stroke();
}

function drawLabels(context: CanvasRenderingContext2D, area: Area): void {
  context.fillStyle = LABEL_FILL;
  context.font = LABEL_FONT;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  gridOffsets(area.left, area.right, CELL_PX).slice(1).forEach((x, index) => {
    context.fillText(String(index + 1), x, area.top - LABEL_GAP_PX);
    context.fillText(String(index + 1), x, area.bottom + LABEL_GAP_PX);
  });
  gridOffsets(area.top, area.bottom, CELL_PX).slice(1).forEach((y, index) => {
    context.fillText(String(index + 1), area.left - LABEL_GAP_PX, y);
    context.fillText(String(index + 1), area.right + LABEL_GAP_PX, y);
  });
}

function drawDiagonals(context: CanvasRenderingContext2D, area: Area): void {
  context.beginPath();
  context.moveTo(area.left, area.top);
  context.lineTo(area.right, area.bottom);
  context.moveTo(area.right, area.top);
  context.lineTo(area.left, area.bottom);
  context.strokeStyle = DIAGONAL_STROKE;
  context.stroke();
}

/** Repaints the whole grid for the given CSS size, sharp on high-density screens. */
export function drawGrid(canvas: HTMLCanvasElement, width: number, height: number, pixelRatio: number): void {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not supported by this browser');
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const margin = Math.min(Math.max(width * MARGIN_RATIO, MIN_MARGIN_PX), MAX_MARGIN_PX);
  const area: Area = { left: margin, top: margin, right: width - margin, bottom: height - margin };
  strokeLines(context, area, CELL_PX / SUBDIVISIONS, MINOR_STROKE);
  strokeLines(context, area, CELL_PX, MAJOR_STROKE);
  drawDiagonals(context, area);
  drawLabels(context, area);
}
