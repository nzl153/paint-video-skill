// 把 LRC 歌词转成逐字字幕数据：node tools/lrc.mjs 歌词.lrc
// 每句的字在「这句开始 → 下一句开始前 0.4 秒」里均匀排开（最多每字 0.35 秒）；空格表示换一列
import { readFileSync, writeFileSync } from 'node:fs';
const src = process.argv[2];
if (!src) { console.error('用法：node tools/lrc.mjs 歌词.lrc'); process.exit(1); }
const lines = readFileSync(src, 'utf8').split(/\r?\n/).map(l => l.match(/^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/)).filter(Boolean)
  .map(m => [+m[1] * 60 + +m[2], m[3].trim()]).filter(([, s]) => s);
const out = lines.map(([t, txt], i) => {
  const next = i + 1 < lines.length ? lines[i + 1][0] : t + 4.5, cs = [...txt];
  const step = Math.min(.35, (next - .4 - t) / cs.length);
  return { t: +t.toFixed(2), end: +(t + step * cs.length).toFixed(3), chars: cs.map((c, k) => [c, +(t + step * k).toFixed(3)]) };
});
writeFileSync('src/lyrics.js', '// 逐字字幕数据（由 tools/lrc.mjs 从 lyrics.lrc 生成）\nconst LYRICS = ' + JSON.stringify(out) + ';\n');
console.log(`写好 ${out.length} 句 → src/lyrics.js`);
