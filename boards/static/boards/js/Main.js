// Starting point: connects the mouse, buttons and keyboard
import { state, board, add, remember, store, snapshot, undo, redo } from './board/board.js';
import { $, canvas, redraw, resize } from './board/draw.js';
import { textAt, eraseText, openEditor, closeEditor, isEditing } from './board/text.js';
import { savePNG } from './board/export.js';

let drag = null;
let beforeErase = null;

canvas.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  e.preventDefault();
  const x = e.offsetX, y = e.offsetY;
  if (isEditing()) return closeEditor();   // clicking outside saves the text
  if (state.tool === 'text') {
    const item = textAt(x, y);
    if (!item) return openEditor(x, y);
    canvas.setPointerCapture(e.pointerId);
    drag = { item, dx: x - item.x, dy: y - item.y, before: snapshot(), moved: false };
    return;
  }
  canvas.setPointerCapture(e.pointerId);
  board.current = { ...state, points: [[x, y]] };
  if (state.tool === 'eraser') {
    beforeErase = snapshot();
    eraseText(x, y);
  }
  redraw();
});

canvas.addEventListener('pointermove', e => {
  if (!e.isPrimary) return;
  if (drag) {
    const x = e.offsetX - drag.dx, y = e.offsetY - drag.dy;
    // ignore tiny movements, so a double-click doesn't move the text
    if (!drag.moved && Math.hypot(x - drag.item.x, y - drag.item.y) < 4) return;
    drag.moved = true;
    drag.item.x = x;
    drag.item.y = y;
    redraw();
    return;
  }
  if (!board.current) return;
  board.current.points.push([e.offsetX, e.offsetY]);
  if (board.current.tool === 'eraser') eraseText(e.offsetX, e.offsetY);
  redraw();
});

function finish() {
  if (drag) {
    if (drag.moved) { remember(drag.before); store(); redraw(); }
    drag = null;
    return;
  }
  if (!board.current) return;
  const item = board.current;
  board.current = null;
  if (item.tool === 'eraser') {
    // one undo step brings back both the erased text and the drawing
    remember(beforeErase);
    board.items.push(item);
    store();
    redraw();
    return;
  }
  add(item);
  redraw();
}
canvas.addEventListener('pointerup', finish);
canvas.addEventListener('pointercancel', finish);
canvas.addEventListener('dblclick', e => {
  if (state.tool !== 'text' || isEditing()) return;
  const item = textAt(e.offsetX, e.offsetY);
  if (item) openEditor(item.x, item.y, item);
});

// One handler for tools, shapes, colors and sizes
for (const key of ['tool', 'shape', 'color', 'size']) {
  const buttons = document.querySelectorAll(`[data-${key}]`);
  buttons.forEach(button => button.addEventListener('click', () => {
    state[key] = key === 'size' ? Number(button.dataset[key]) : button.dataset[key];
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    // tint the tip of the selected pen with the chosen color
    if (key === 'color') $(`${state.tool}-nib-tint`)?.setAttribute('fill', state.color);
    // move the options tray beside the selected tool
    placeTray();
    $('shapes-row').hidden = state.tool !== 'shapes';
    $('color-row').hidden = state.tool === 'eraser';
    $('size-row').hidden = state.tool === 'text';
  }));
}

$('undo-btn').onclick = () => { undo(); redraw(); };
$('redo-btn').onclick = () => { redo(); redraw(); };
$('save-board-btn').onclick = savePNG;

window.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea')) return;  // don't steal typing
  const key = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) {
    if (key === 'z') $(e.shiftKey ? 'redo-btn' : 'undo-btn').click();
    else if (key === 'y') $('redo-btn').click();
    else if (key === 's') $('save-board-btn').click();
    else return;
    e.preventDefault();
    return;
  }
  if (e.altKey) return;
  const tools = { p: 'marker', h: 'highlighter', e: 'eraser', t: 'text', s: 'shapes' };
  if (tools[key]) document.querySelector(`[data-tool="${tools[key]}"]`).click();
});

window.addEventListener('resize', resize);
resize();
// on desktop the tray sits beside the selected tool; on phones CSS places it
function placeTray() {
  const index = ['marker', 'highlighter', 'eraser', 'text', 'shapes'].indexOf(state.tool);
  const desktop = window.matchMedia('(min-width: 768px)').matches;
  $('tray').style.transform = desktop ? `translateY(${(index - 2) * 56}px)` : '';
}
window.addEventListener('resize', placeTray);
placeTray();