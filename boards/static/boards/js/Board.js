// The board's data: what is on it, undo/redo and autosave
export const state = { tool: 'marker', shape: 'rectangle', color: '#115E67', size: 6 };

export const board = {
  items: [],
  past: [],
  future: [],
  current: null,   // the stroke being drawn
  editing: null,   // the text item being edited
};

try { board.items = JSON.parse(localStorage.getItem('dotdesk')) || []; } catch {}

export function store() {
  try { localStorage.setItem('dotdesk', JSON.stringify(board.items)); } catch {}
}

export const snapshot = () => JSON.stringify(board.items);

// call this before any change to the board
export function remember(before = snapshot()) {
  board.past.push(before);
  if (board.past.length > 100) board.past.shift();
  board.future = [];
}

export function add(item) {
  remember();
  board.items.push(item);
  store();
}

function step(from, to) {
  if (!from.length) return;
  to.push(snapshot());
  board.items = JSON.parse(from.pop());
  store();
}
export const undo = () => step(board.past, board.future);
export const redo = () => step(board.future, board.past);