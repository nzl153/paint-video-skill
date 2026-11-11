// 分轨导出：六组干声依次渲到 out/music/stems/，之后 npm run mix 混成 out/music/yiquan.wav
import { spawnSync } from 'node:child_process';
const groups = ['strings', 'solo', 'winds', 'keys', 'pizz', 'perc'];
for (const g of groups) {
  const r = spawnSync(process.execPath, ['render-audio.mjs', `--stem=${g}`, `--out=../out/music/stems/${g}.wav`, ...process.argv.slice(2)], { cwd: new URL('../music/', import.meta.url), stdio: 'inherit' });
  if (r.status) process.exit(r.status);
}
