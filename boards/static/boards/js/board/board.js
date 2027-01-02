export const state = { tool: 'marker', shape: 'rectangle', color: '#115E67', size: 6 };

export const board = {
  items: [],
  past: [],
  future: [],
  current: null,
  editing: null,
};

const dataTag = document.getElementById('board-data');
const account = dataTag ? JSON.parse(dataTag.textContent) : null;
const titleInput = document.getElementById('board-title');
const statusText = document.getElementById('save-status');

let boardId = account?.board?.id ?? null;
let timer = null;
let saving = false;
let dirty = false;

function readLocal() {
  try { return JSON.parse(localStorage.getItem('dotdesk')) || []; } catch { return []; }
}

if (account?.board) {
  board.items = account.board.items;
  titleInput.value = account.board.title;
} else {
  board.items = readLocal();
}

function setStatus(text) {
  if (statusText) statusText.textContent = text;
}

function scheduleSave(delay = 1000) {
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(saveToServer, delay);
}

async function post(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]').value,
    },
    body: JSON.stringify(body),
  });
  if (!response.ok || response.redirected) throw new Error('Save failed');
  return response.json();
}

async function saveToServer() {
  if (saving) return;
  saving = true;
  dirty = false;
  setStatus('Saving…');
  try {
    const firstSave = boardId === null;
    if (firstSave) boardId = (await post('/api/boards/', {})).id;
    await post(`/api/boards/${boardId}/`, { title: titleInput.value, items: board.items });
    if (!account.board) {
      try { localStorage.removeItem('dotdesk'); } catch {}
    }
    setStatus('Saved');
    saving = false;
    if (dirty) scheduleSave();
  } catch {
    setStatus('Not saved');
    saving = false;
    scheduleSave(5000);
  }
}

export function store() {
  if (account) return scheduleSave();
  try { localStorage.setItem('dotdesk', JSON.stringify(board.items)); } catch {}
}

if (account) {
  titleInput.addEventListener('input', () => scheduleSave());
  window.addEventListener('beforeunload', e => {
    if (dirty || saving) e.preventDefault();
  });
  if (!account.board && board.items.length) scheduleSave();
}

export const snapshot = () => JSON.stringify(board.items);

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