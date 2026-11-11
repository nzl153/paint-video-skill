// 把 LRC 歌词转成字幕数据：node tools/lrc.mjs 歌词.lrc
// 每句显示到下一句开始前 0.25 秒，最长 5.6 秒（长间奏里不一直挂着字）
import { readFileSync, writeFileSync } from 'node:fs';
const src = process.argv[2];
if (!src) { console.error('用法：node tools/lrc.mjs 歌词.lrc'); process.exit(1); }
const lines = readFileSync(src, 'utf8').split(/\r?\n/).map(l => l.match(/^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/)).filter(Boolean)
  .map(m => [+m[1] * 60 + +m[2], m[3].trim()]);
const out = [];
lines.forEach(([t, txt], i) => {
  if (!txt) return;
  const next = i + 1 < lines.length ? lines[i + 1][0] : t + 6;
  out.push([+t.toFixed(2), +Math.min(next - .25, t + 5.6).toFixed(2), txt]);
});
writeFileSync('src/scenes/pb_lyrics.js', '// 字幕数据（由 tools/lrc.mjs 生成）：[开始, 结束, 文本]\nconst LYR = ' + JSON.stringify(out) + ';\n');
console.log(`写好 ${out.length} 句 → src/scenes/pb_lyrics.js`);
