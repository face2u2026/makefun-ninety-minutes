// 中文解说词与文案：所有比赛日志、标题与终场文案都出自这里。
export const GAME_TITLE = 'NINETY MINUTES';
export const GAME_SUBTITLE = '九十分钟 · 回合制足球战术赛';

export const HOW_TO_PLAY = [
  '你执教琥珀联，对阵青锋队。比赛共 8 个进攻回合，双方轮流进攻。',
  '每回合从当前位置选择动作：短传稳妥推进，直塞高风险大推进，盘带中等推进。',
  '进入前场后可以射门，距离越近成功率越高。被抢断或拦截，回合立即结束并换边。',
  '鼠标点动作按钮，或按键盘 1 / 2 / 3 / 4 选动作，Enter 开球 / 重开。',
];

export function passLines(minute, team, no, gain) {
  return [
    `${minute}' 短传！${no} 号把球稳稳送出，推进 ${gain} 米。`,
    `${minute}' ${no} 号一脚短传，球队整体向前压上。`,
    `${minute}' 耐心的短传配合，${no} 号接应到位。`,
  ];
}

export function throughLines(minute, team, no) {
  return [
    `${minute}' 直塞！${no} 号送出一记穿透防线的直塞球！`,
    `${minute}' 精妙直塞！${no} 号撕开了对方防线！`,
    `${minute}' 直塞打身后！${no} 号的传球穿透了整条防线！`,
  ];
}

export function dribbleLines(minute, team, no) {
  return [
    `${minute}' 盘带！${no} 号连续变向，甩开一名防守队员。`,
    `${minute}' ${no} 号带球推进，防守队员被他晃在身后。`,
    `${minute}' 漂亮的盘带！${no} 号把球带向前场。`,
  ];
}

export function goalLines(minute, team, no, name) {
  return [
    `${minute}' 球进了！！${no} 号 ${name} 破门得分！`,
    `${minute}' GOAL！${no} 号 ${name} 一脚劲射，球应声入网！`,
    `${minute}' 进球了！${no} 号 ${name} 冷静推射远角得手！`,
  ];
}

export function saveLines(minute, team, no) {
  return [
    `${minute}' 射门！被门将扑出！${no} 号的射门被对方门将飞身化解。`,
    `${minute}' 打门！门将神勇扑救，球被托出横梁！`,
    `${minute}' ${no} 号起脚劲射，门将单掌把球扑出底线！`,
  ];
}

export function wideLines(minute, team, no) {
  return [
    `${minute}' 射门！${no} 号的打门稍稍偏出立柱！`,
    `${minute}' 打门偏出！${no} 号的射门擦着门柱飞出底线。`,
    `${minute}' ${no} 号起脚，球高出横梁，错失良机！`,
  ];
}

export function tackleLines(minute, team, no) {
  return [
    `${minute}' 抢断！${no} 号丢球了，对方断下球权。`,
    `${minute}' 被断了！${no} 号脚下的球被对手捅走。`,
    `${minute}' 拦截成功！${no} 号的传球线路被对方看穿。`,
  ];
}

export function fizzleLine(minute, team) {
  return `${minute}' 这波进攻无功而返，球权转换。`;
}

export function roundStartLine(minute, round, teamName) {
  return `${minute}' 第 ${round} 回合开始，${teamName}进攻。`;
}

export const RESULT_WIN = '取胜';
export const RESULT_DRAW = '握手言和';
export const RESULT_LOSE = '惜败';

export function resultText(homeScore, awayScore) {
  if (homeScore > awayScore) return RESULT_WIN;
  if (homeScore === awayScore) return RESULT_DRAW;
  return RESULT_LOSE;
}

export const REMATCH_LABEL = '再来一场';
export const KICKOFF_LABEL = 'Kick off';
