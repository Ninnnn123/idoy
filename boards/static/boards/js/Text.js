// Typing, editing, moving and erasing text
import { state, board, add, remember, store } from './board.js';
import { canvas, ctx, redraw } from './draw.js';

let editor = null;

export const isEditing = () => editor !== null;

export function textAt(x, y) {
  ctx.font = '700 20px Nunito, sans-serif';
  return board.items.findLast(s => {
    if (s.tool !== 'text') return false;
    const lines = s.text.split('\n');
    const width = Math.max(...lines.map(line => ctx.measureText(line).width));
    return x >= s.x && x <= s.x + width && y >= s.y && y <= s.y + lines.length * 24;
  });
}

// the eraser removes a whole text block when it touches it
export function eraseText(x, y) {
  let item;
  while ((item = textAt(x, y))) board.items.splice(board.items.indexOf(item), 1);
}

export function openEditor(x, y, item = null) {
  const box = document.createElement('textarea');
  box.value = item ? item.text : '';
  box.wrap = 'off';
  box.setAttribute('aria-label', 'Board text');
  box.style.cssText = `position:absolute; left:${x}px; top:${y}px; min-width:160px; margin:0; padding:0; border:0; outline:1px dashed #00454D; box-shadow:none; background:transparent; resize:none; overflow:hidden; font:700 20px/24px Nunito, sans-serif; color:${item ? item.color : state.color}`;
  canvas.parentElement.append(box);
  editor = { box, item, x, y };
  board.editing = item;
  const fit = () => {
    box.rows = box.value.split('\n').length;
    box.style.width = '0';
    box.style.width = `${box.scrollWidth + 20}px`;
  };
  box.addEventListener('input', fit);
  box.addEventListener('keydown', e => { if (e.key === 'Escape') closeEditor(); });
  box.addEventListener('blur', closeEditor);
  fit();
  box.focus();
  redraw();
}

export function closeEditor() {
  if (!editor) return;
  const { box, item, x, y } = editor;
  editor = null;
  board.editing = null;
  const text = box.value.trimEnd();
  box.remove();
  if (!item) {
    if (text.trim()) add({ tool: 'text', text, x, y, color: state.color });
  } else if (text !== item.text) {
    remember();
    if (text.trim()) item.text = text;
    else board.items.splice(board.items.indexOf(item), 1);
    store();
  }
  redraw();
}