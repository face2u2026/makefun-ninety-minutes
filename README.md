[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/face2u2026/makefun-ninety-minutes/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/face2u2026/makefun-ninety-minutes/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# NINETY MINUTES — 回合制足球战术赛

一场 90 分钟的战术对弈：你执教琥珀联（琥珀色），迎战青锋队（青色）。每一次进攻都由你做主——短传、直塞、盘带，还是起脚射门。

## 玩法

- 全场 8 个进攻回合，双方轮流进攻；每回合从当前位置选择一个动作推进。
- **短传**（键 1）：稳妥推进，不容易丢球；**直塞**（键 2）：高风险、大推进，一脚打穿防线；**盘带**（键 3）：中等推进，靠个人能力撕开缺口。
- 推进到前场后解锁**射门**（键 4）：离门越近成功率越高，进球、扑救、打偏全凭临门一脚。
- 被抢断或拦截，回合立即结束并换边。顶栏实时显示比分、比赛时钟与回合数，右侧比赛日志逐条解说每一次攻防。
- 90 分钟终场哨响：按比分定胜负，平局「握手言和」；终场屏列出进球者名单与全场数据（射门/射正/控球回合），点「再来一场」重开。

## 运行说明

纯静态文件，无需构建、不联网。在 `game/` 目录起一个静态服务器后用桌面浏览器打开 `index.html` 即可，例如：

    cd game && python3 -m http.server 8080

确定性截图状态：`?shot=start`（标题屏）、`?shot=play&seed=1`（63 分钟 2-1 进行中）、`?shot=end&seed=1`（终场 3-2）。

The make.fun hand-in program is `main.ts` (Node 22, standard library only): it copies `game/` and `screenshots/` to the output directory and writes the `dossier.json` the judges read.

    MAKEFUN_OUTPUT_DIR=out node main.ts

An entry for the make.fun bounty [Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600).
