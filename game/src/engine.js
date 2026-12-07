// 比赛逻辑：回合推进、动作判定、射门、胜负、确定性 PRNG（mulberry32）。
// 全程确定性：给定 seed 与动作序列，整场比赛的结果完全相同。
import { SCORERS, TEAMS, playerByNo } from './teams.js';
import {
  dribbleLines,
  fizzleLine,
  goalLines,
  passLines,
  roundStartLine,
  saveLines,
  tackleLines,
  throughLines,
  wideLines,
} from './story.js';

export const TOTAL_ROUNDS = 8;
export const MAX_ACTIONS_PER_ROUND = 5;
export const SHOOT_ZONE_X = 60;
export const KICKOFF_X = 35;

export const ACTION_DEFS = {
  pass: { id: 'pass', name: '短传', hint: '稳妥推进', key: '1', success: 0.9 },
  through: { id: 'through', name: '直塞', hint: '高风险大推进', key: '2', success: 0.65 },
  dribble: { id: 'dribble', name: '盘带', hint: '中等推进', key: '3', success: 0.8 },
  shoot: { id: 'shoot', name: '射门', hint: '前场专属', key: '4' },
};

// mulberry32：状态就是一个整数，存在 state.rngState 里，可完整重放。
export function mulberry32Step(s) {
  let a = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, state: a };
}

function nextRand(state) {
  const r = mulberry32Step(state.rngState);
  state.rngState = r.state;
  return r.value;
}

function pickLine(state, lines) {
  return lines[Math.floor(nextRand(state) * lines.length)];
}

export function shootChance(x) {
  if (x >= 88) return 0.5;
  if (x >= 78) return 0.4;
  return 0.32;
}

export function createMatch(seed = 1) {
  const state = {
    seed,
    rngState: seed >>> 0,
    phase: 'play',
    round: 0,
    actionInRound: 0,
    clock: 0,
    score: { home: 0, away: 0 },
    ball: { x: 20, y: 50 },
    attacking: 'home',
    log: [],
    scorers: [],
    stats: {
      home: { shots: 0, onTarget: 0, rounds: 0 },
      away: { shots: 0, onTarget: 0, rounds: 0 },
    },
    lastEvent: '',
  };
  startRound(state);
  return state;
}

function startRound(state) {
  state.ball = { x: KICKOFF_X, y: 50 };
  state.actionInRound = 0;
  state.stats[state.attacking].rounds += 1;
  const line = roundStartLine(state.clock, state.round + 1, TEAMS[state.attacking].name);
  state.log.push({ minute: state.clock, text: line });
  state.lastEvent = line;
}

function endRound(state, reason) {
  if (reason) {
    state.log.push({ minute: state.clock, text: reason });
    state.lastEvent = reason;
  }
  state.round += 1;
  if (state.round >= TOTAL_ROUNDS) {
    state.phase = 'over';
    state.clock = 90;
    const line = `90' 全场比赛结束！${TEAMS.home.name} ${state.score.home} - ${state.score.away} ${TEAMS.away.name}。`;
    state.log.push({ minute: 90, text: line });
    state.lastEvent = line;
    return;
  }
  state.attacking = state.attacking === 'home' ? 'away' : 'home';
  startRound(state);
}

export function availableActions(state) {
  if (state.phase !== 'play') return [];
  const acts = ['pass', 'through', 'dribble'];
  if (state.ball.x >= SHOOT_ZONE_X) acts.push('shoot');
  return acts;
}

function advanceClock(state) {
  state.clock += 2 + Math.floor(nextRand(state) * 2);
  if (state.clock > 89) state.clock = 89;
}

function driftY(state) {
  state.ball.y = Math.max(10, Math.min(90, state.ball.y + (nextRand(state) - 0.5) * 36));
}

function actorNo(state) {
  const list = SCORERS[state.attacking];
  return list[Math.floor(nextRand(state) * list.length)];
}

// 执行一个动作，返回本次新增的日志行（字符串数组）。
export function applyAction(state, actionId) {
  if (state.phase !== 'play') return [];
  const allowed = availableActions(state);
  if (!allowed.includes(actionId)) return [];
  advanceClock(state);
  const added = [];
  const team = TEAMS[state.attacking];
  const no = actorNo(state);
  const minute = state.clock;
  const push = (text) => {
    state.log.push({ minute, text });
    state.lastEvent = text;
    added.push(text);
  };

  if (actionId === 'shoot') {
    state.stats[state.attacking].shots += 1;
    const chance = shootChance(state.ball.x);
    if (nextRand(state) < chance) {
      state.stats[state.attacking].onTarget += 1;
      state.score[state.attacking] += 1;
      const player = playerByNo(state.attacking, no);
      state.scorers.push({ team: state.attacking, no, name: player.name, minute });
      push(pickLine(state, goalLines(minute, team.name, no, player.name)));
    } else if (nextRand(state) < 0.65) {
      state.stats[state.attacking].onTarget += 1;
      push(pickLine(state, saveLines(minute, team.name, no)));
    } else {
      push(pickLine(state, wideLines(minute, team.name, no)));
    }
    endRound(state);
    return added;
  }

  const def = ACTION_DEFS[actionId];
  if (nextRand(state) >= def.success) {
    push(pickLine(state, tackleLines(minute, team.name, no)));
    endRound(state);
    return added;
  }

  let gain = 0;
  if (actionId === 'pass') {
    gain = 12 + Math.floor(nextRand(state) * 7);
    push(pickLine(state, passLines(minute, team.name, no, gain)));
  } else if (actionId === 'through') {
    gain = 24 + Math.floor(nextRand(state) * 11);
    push(pickLine(state, throughLines(minute, team.name, no)));
  } else {
    gain = 14 + Math.floor(nextRand(state) * 9);
    push(pickLine(state, dribbleLines(minute, team.name, no)));
  }
  state.ball.x = Math.min(95, state.ball.x + gain);
  driftY(state);
  state.actionInRound += 1;
  if (state.actionInRound >= MAX_ACTIONS_PER_ROUND) {
    endRound(state, fizzleLine(state.clock, team.name));
  }
  return added;
}

export function resultOf(state) {
  if (state.score.home > state.score.away) return 'win';
  if (state.score.home === state.score.away) return 'draw';
  return 'lose';
}

export function isOver(state) {
  return state.phase === 'over';
}

// 按固定动作脚本重放一场比赛；stopAfter 为要执行的动作数（省略则打满全场）。
export function playScript(seed, script, stopAfter = Infinity) {
  const state = createMatch(seed);
  const steps = Math.min(script.length, stopAfter);
  for (let i = 0; i < steps && state.phase === 'play'; i += 1) {
    applyAction(state, script[i]);
  }
  return state;
}

// 确定性截图脚本（seed=1 离线搜索得到，真实引擎重放）：
// 前 25 个动作后为 63'、2-1、球在前场（第 7 回合进行中）；打满全场为 3-2 取胜。
export const SHOT_SCRIPT = [
  'through', 'dribble', 'shoot', 'dribble', 'pass', 'pass', 'pass',
  'through', 'dribble', 'pass', 'pass', 'shoot', 'pass', 'dribble',
  'pass', 'shoot', 'pass', 'pass', 'pass', 'shoot', 'pass', 'pass',
  'pass', 'shoot', 'through', 'shoot', 'pass', 'dribble', 'shoot',
];
export const SHOT_PLAY_STOP = 25;

// 截图状态构造：'play' → 63' 2-1 进行中；'end' → 终场 3-2；其他 → 新比赛。
export function buildShotState(kind, seed = 1) {
  if (kind === 'play') return playScript(seed, SHOT_SCRIPT, SHOT_PLAY_STOP);
  if (kind === 'end') return playScript(seed, SHOT_SCRIPT);
  return createMatch(seed);
}

