// 球队与球员数据：五人制，双方各 5 名场上球员。
export const HOME_TEAM = {
  id: 'home',
  name: '琥珀联',
  shortName: '琥珀',
  color: '#f5a623',
  darkColor: '#b97a0e',
  players: [
    { no: 1, name: '陈默', pos: '门将' },
    { no: 4, name: '李岩', pos: '后卫' },
    { no: 7, name: '赵磊', pos: '中场' },
    { no: 10, name: '林锋', pos: '前腰' },
    { no: 9, name: '苏锐', pos: '前锋' },
  ],
};

export const AWAY_TEAM = {
  id: 'away',
  name: '青锋队',
  shortName: '青锋',
  color: '#22b8cf',
  darkColor: '#0e7d90',
  players: [
    { no: 1, name: '高远', pos: '门将' },
    { no: 2, name: '吴桐', pos: '后卫' },
    { no: 6, name: '郑浩', pos: '中场' },
    { no: 8, name: '何劲', pos: '前腰' },
    { no: 11, name: '沈翔', pos: '前锋' },
  ],
};

export const TEAMS = { home: HOME_TEAM, away: AWAY_TEAM };

export function teamOf(id) {
  return TEAMS[id];
}

export function playerByNo(teamId, no) {
  return TEAMS[teamId].players.find((p) => p.no === no);
}

// 进攻球员（可能进球的人），按号码排序。
export const SCORERS = {
  home: [9, 10, 7],
  away: [11, 8, 6],
};
