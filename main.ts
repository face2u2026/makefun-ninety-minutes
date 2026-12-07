// NINETY MINUTES —— 回合制足球战术赛（make.fun best-soccer-game-20261207-1600 条目）。
// 把本目录的 game/ 与 screenshots/ 复制到输出目录，用 vendored 的 make.fun 库写
// /output/dossier.json（评委读的摘要）。Node 22+ 标准库 only。
// 本地演练：MAKEFUN_OUTPUT_DIR=out node main.ts
// 无截图时干净拒绝：打印原因、exit 1，不写 dossier.json。

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// 与评分方一致的 caps：正文上限 163840 字节；截图最多 4 张、每张 ≤256 KiB；
// game/ 最多 993 个文件、共 ≤48 MiB；game/ 内路径 ≤1000 字节。
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
