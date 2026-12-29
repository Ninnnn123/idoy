// Everything that paints on the canvas
import { board } from './board.js';

export const $ = id => document.getElementById(id);
export const canvas = $('board-canvas');
export const ctx = canvas.getContext('2d');

function draw(s, g = ctx) {
  g.save();
  g.strokeStyle = g.fillStyle = s.color;
  g.lineCap = g.lineJoin = 'round';
  g.lineWidth = s.size;
  if (s.tool === 'eraser') { g.globalCompositeOperation = 'destination-out'; g.lineWidth = s.size * 2.5; }
  if (s.tool === 'highlighter') { g.globalAlpha = 0.35; g.lineWidth = s.size * 3; }

  if (s.tool === 'text') {
    g.font = '700 20px Nunito, sans-serif';
    g.textBaseline = 'top';
    s.text.split('\n').forEach((line, i) => g.fillText(line, s.x, s.y + 2 + i * 24));
  } else {
    const [x1, y1] = s.points[0];
    const [x2, y2] = s.points[s.points.length - 1];
    g.beginPath();
    if (s.tool !== 'shapes') {
      g.moveTo(x1, y1);
      s.points.forEach(p => g.lineTo(...p));
    } else if (s.shape === 'rectangle') {
      g.rect(x1, y1, x2 - x1, y2 - y1);
    } else if (s.shape === 'circle') {
      g.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, Math.PI * 2);
    } else {
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      if (s.shape === 'arrow') {
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const head = Math.max(12, s.size * 2.5);
        for (const side of [-1, 1]) {
          g.moveTo(x2, y2);
          g.lineTo(x2 - head * Math.cos(angle + side * Math.PI / 6), y2 - head * Math.sin(angle + side * Math.PI / 6));
        }
      }
    }
    g.stroke();
  }
  g.restore();
}

export function redraw() {
  const { items, current, editing, past, future } = board;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // text is drawn last so it stays on top
  items.filter(s => s.tool !== 'text').forEach(s => draw(s));
  if (current) draw(current);
  items.filter(s => s.tool === 'text' && s !== editing).forEach(s => draw(s));
  $('empty-state').hidden = items.length > 0 || current !== null;
  $('undo-btn').disabled = !past.length;
  $('redo-btn').disabled = !future.length;
}

export function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = canvas.clientHeight * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  redraw();
}