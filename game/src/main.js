// 启动、截图状态解析、UI 接线。
import { applyAction, availableActions, buildShotState, createMatch } from './engine.js';
import { render } from './render.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;

const root = document.getElementById('app');
const statusEl = document.getElementById('status');

let state;
let screen;

if (shot === 'play') {
  state = buildShotState('play', seed);
  screen = 'play';
} else if (shot === 'end') {
  state = buildShotState('end', seed);
  screen = 'end';
} else {
  // ?shot=start 或无参数：标题屏，球场在背景后。
  state = createMatch(seed);
  screen = 'title';
}

function draw() {
  render(root, state, screen);
  const last = state.log[state.log.length - 1];
  statusEl.textContent = last ? last.text : '';
  wire();
}

function wire() {
  root.querySelectorAll('.action').forEach((btn) => {
    btn.addEventListener('click', () => doAction(btn.dataset.action));
  });
  const kickoff = document.getElementById('kickoff');
  if (kickoff) kickoff.addEventListener('click', startMatch);
  const rematch = document.getElementById('rematch');
  if (rematch) rematch.addEventListener('click', startMatch);
}

function doAction(actionId) {
  if (screen !== 'play' || state.phase !== 'play') return;
  if (!availableActions(state).includes(actionId)) return;
  applyAction(state, actionId);
  if (state.phase === 'over') screen = 'end';
  draw();
}

function startMatch() {
  state = createMatch(seed);
  screen = 'play';
  draw();
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (screen === 'title' || screen === 'end')) {
    startMatch();
    return;
  }
  if (screen !== 'play' || state.phase !== 'play') return;
  const byKey = { 1: 'pass', 2: 'through', 3: 'dribble', 4: 'shoot' };
  const actionId = byKey[event.key];
  if (actionId) doAction(actionId);
});

draw();
