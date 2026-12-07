// 球场与界面绘制：SVG 球场、球员圆点、比分栏、时钟、日志、动作按钮。
import { TEAMS } from './teams.js';
import { ACTION_DEFS, SHOOT_ZONE_X, TOTAL_ROUNDS, shootChance } from './engine.js';
import { GAME_SUBTITLE, GAME_TITLE, HOW_TO_PLAY, KICKOFF_LABEL, REMATCH_LABEL, resultText } from './story.js';

// 每名球员相对球的站位偏移（x 为进攻方向，y 为横向），分进攻方 / 防守方。
const SPOTS = {
  attacking: {
    1: [-30, 0],
    4: [-16, -22],
    7: [-6, 18],
    10: [7, -14],
    9: [10, 12],
    2: [-16, 22],
    6: [-6, -18],
    8: [7, 14],
    11: [10, -12],
  },
  defending: {
    1: [-30, 0],
    4: [-12, -20],
    7: [-8, 20],
    10: [-3, -12],
    9: [-2, 14],
    2: [-12, 20],
    6: [-8, -20],
    8: [-3, 12],
    11: [-2, -14],
  },
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function playerXY(state, teamId, no) {
  const role = state.attacking === teamId ? 'attacking' : 'defending';
  const spot = SPOTS[role][no] || [0, 0];
  const x = clamp(state.ball.x + spot[0], 4, 96);
  const y = clamp(state.ball.y + spot[1], 7, 93);
  return { x, y };
}

function pitchSVG(state) {
  const W = 1000;
  const H = 640;
  const X = (v) => (v / 100) * W;
  const Y = (v) => (v / 100) * H;
  let players = '';
  for (const teamId of ['home', 'away']) {
    const team = TEAMS[teamId];
    for (const p of team.players) {
      const pos = playerXY(state, teamId, p.no);
      players += `<g><circle cx="${X(pos.x)}" cy="${Y(pos.y)}" r="20" fill="${team.color}" stroke="#0b1520" stroke-width="3"/>`
        + `<text x="${X(pos.x)}" y="${Y(pos.y) + 6}" text-anchor="middle" font-size="19" font-weight="bold" fill="#0b1520">${p.no}</text></g>`;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="pitch" role="img" aria-label="足球场">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#2f8f4e"/>
    <rect x="0" y="0" width="${W / 2}" height="${H}" fill="#2a8347"/>
    <rect x="0" y="0" width="${W / 2}" height="${H / 5}" fill="#2a8347"/>
    <rect x="0" y="${(H * 4) / 5}" width="${W / 2}" height="${H / 5}" fill="#2a8347"/>
    <rect x="${W / 2}" y="${(H * 2) / 5}" width="${W / 2}" height="${H / 5}" fill="#2a8347"/>
    <rect x="${W / 2}" y="${(H * 3) / 5}" width="${W / 2}" height="${H / 5}" fill="#2a8347"/>
    <rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="none" stroke="#e8f5ec" stroke-width="3"/>
    <line x1="${W / 2}" y1="30" x2="${W / 2}" y2="${H - 30}" stroke="#e8f5ec" stroke-width="3"/>
    <circle cx="${W / 2}" cy="${H / 2}" r="80" fill="none" stroke="#e8f5ec" stroke-width="3"/>
    <circle cx="${W / 2}" cy="${H / 2}" r="6" fill="#e8f5ec"/>
    <rect x="30" y="170" width="130" height="300" fill="none" stroke="#e8f5ec" stroke-width="3"/>
    <rect x="30" y="250" width="55" height="140" fill="none" stroke="#e8f5ec" stroke-width="3"/>
    <rect x="${W - 160}" y="170" width="130" height="300" fill="none" stroke="#e8f5ec" stroke-width="3"/>
    <rect x="${W - 85}" y="250" width="55" height="140" fill="none" stroke="#e8f5ec" stroke-width="3"/>
    <rect x="8" y="270" width="22" height="100" fill="none" stroke="#ffd94d" stroke-width="4"/>
    <rect x="${W - 30}" y="270" width="22" height="100" fill="none" stroke="#ffd94d" stroke-width="4"/>
    ${players}
    <circle cx="${X(state.ball.x)}" cy="${Y(state.ball.y)}" r="10" fill="#ffffff" stroke="#0b1520" stroke-width="3"/>
  </svg>`;
}

function scoreboardHTML(state) {
  const home = TEAMS.home;
  const away = TEAMS.away;
  const roundLabel = state.phase === 'over'
    ? '全场结束'
    : `第 ${state.round + 1} / ${TOTAL_ROUNDS} 回合`;
  const attackLabel = state.phase === 'play' ? `${TEAMS[state.attacking].name}进攻` : '';
  return `<div class="scoreboard">
    <span class="team home-team">${home.name}</span>
    <span class="score">${state.score.home} - ${state.score.away}</span>
    <span class="team away-team">${away.name}</span>
    <span class="clock">${state.clock}'</span>
    <span class="round">${roundLabel}</span>
    <span class="attack">${attackLabel}</span>
  </div>`;
}

function logHTML(state) {
  const items = state.log.map((e) => `<li>${e.text}</li>`).join('');
  return `<div class="log-panel"><h2>比赛日志</h2><ul class="log">${items}</ul></div>`;
}

function actionsHTML(state) {
  if (state.phase !== 'play') return '<div class="actions"></div>';
  const buttons = ['pass', 'through', 'dribble', 'shoot']
    .filter((id) => (id === 'shoot' ? state.ball.x >= SHOOT_ZONE_X : true))
    .map((id) => {
      const def = ACTION_DEFS[id];
      const chance = id === 'shoot'
        ? `成功率约 ${Math.round(shootChance(state.ball.x) * 100)}%`
        : def.hint;
      return `<button class="action" data-action="${id}"><b>${def.name}</b><span>${chance}</span><i>键 ${def.key}</i></button>`;
    })
    .join('');
  return `<div class="actions">${buttons}</div>`;
}

function titleOverlayHTML() {
  const rules = HOW_TO_PLAY.map((r) => `<li>${r}</li>`).join('');
  return `<div class="overlay"><div class="panel">
    <h1>${GAME_TITLE}</h1>
    <p class="subtitle">${GAME_SUBTITLE}</p>
    <p class="versus"><span class="home-team">${TEAMS.home.name}</span> vs <span class="away-team">${TEAMS.away.name}</span></p>
    <ul class="rules">${rules}</ul>
    <button class="big" id="kickoff">${KICKOFF_LABEL}</button>
  </div></div>`;
}

function endOverlayHTML(state) {
  const result = resultText(state.score.home, state.score.away);
  const scorers = state.scorers.length === 0
    ? '<li>本场无人进球</li>'
    : state.scorers.map((s) => `<li>${s.minute}' ${TEAMS[s.team].name} ${s.no} 号 ${s.name}</li>`).join('');
  const h = state.stats.home;
  const a = state.stats.away;
  return `<div class="overlay"><div class="panel">
    <h1>全场比赛结束</h1>
    <p class="final-score">${TEAMS.home.name} ${state.score.home} - ${state.score.away} ${TEAMS.away.name}</p>
    <p class="result">${result === '取胜' ? '琥珀联取胜！' : result === '握手言和' ? '双方握手言和。' : '琥珀联惜败。'}</p>
    <h2>进球者</h2>
    <ul class="scorers">${scorers}</ul>
    <h2>数据统计</h2>
    <table class="stats">
      <tr><th></th><th>${TEAMS.home.name}</th><th>${TEAMS.away.name}</th></tr>
      <tr><td>射门</td><td>${h.shots}</td><td>${a.shots}</td></tr>
      <tr><td>射正</td><td>${h.onTarget}</td><td>${a.onTarget}</td></tr>
      <tr><td>控球回合</td><td>${h.rounds}</td><td>${a.rounds}</td></tr>
    </table>
    <button class="big" id="rematch">${REMATCH_LABEL}</button>
  </div></div>`;
}

// 整屏重绘：root 内部结构固定，main.js 只负责接线。
export function render(root, state, screen) {
  root.innerHTML = `${scoreboardHTML(state)}
    <div class="main">
      <div class="pitch-wrap">${pitchSVG(state)}</div>
      <div class="side">${logHTML(state)}${actionsHTML(state)}</div>
    </div>
    ${screen === 'title' ? titleOverlayHTML() : ''}
    ${screen === 'end' ? endOverlayHTML(state) : ''}`;
  const logEl = root.querySelector('.log');
  if (logEl) logEl.scrollTop = logEl.scrollHeight;
}

