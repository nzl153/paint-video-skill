// tempo.js：全片唯一的时间表，配乐和画面共用。3/4 拍，一小节三拍。
// 每段：[名字, 小节数, 起始速度, 结束速度]，段内速度按拍线性变化（火大转得快，火小转得慢）。
const SEC = [
  ['intro', 8, 84, 132],     // 点灯，轮子慢慢转起来
  ['shade', 4, 132, 138],    // 灯壁上的影子
  ['spring', 16, 138, 138],
  ['summer', 16, 144, 144],
  ['autumn', 14, 152, 152],
  ['rit', 2, 152, 110],      // 火矮下去
  ['winter', 8, 108, 56],
  ['still', 2, 56, 56],      // 停住
  ['ret', 6, 72, 104],       // 鹿回来
  ['climax', 16, 150, 150],
  ['coda', 8, 120, 76],
];
const BAR = {}, _SEG = [];
let SONG_LEN = 0;
{ let b = 0, t = 0; for (const [n, bars, b0, b1] of SEC) { const L = bars * 3, dur = b0 === b1 ? 60 * L / b0 : 60 * L * Math.log(b1 / b0) / (b1 - b0); BAR[n] = b; _SEG.push({ n, bar: b, L, b0, b1, t, dur }); b += bars; t += dur; } BAR.end = b; SONG_LEN = t; }
// 第 B 拍（从头数）在第几秒
function beatT(B) {
  let s = _SEG[0]; for (const q of _SEG) if (B >= q.bar * 3) s = q;
  const x = B - s.bar * 3;
  if (x >= s.L) return s.t + s.dur + (x - s.L) * 60 / s.b1;
  if (s.b0 === s.b1) return s.t + 60 * x / s.b0;
  return s.t + 60 * s.L / (s.b1 - s.b0) * Math.log((s.b0 + (s.b1 - s.b0) * x / s.L) / s.b0);
}
const barT = (bar, beat = 0) => beatT(bar * 3 + beat);
// 第 t 秒是第几小节（带小数）
function barAt(t) { let lo = 0, hi = (BAR.end + 8) * 3; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; beatT(m) < t ? lo = m : hi = m; } return lo / 3; }
// 段内进度：secP('spring', t) 在这段里 0..1
const secT = n => barT(BAR[n]);
if (typeof module !== 'undefined') module.exports = { SEC, BAR, beatT, barT, barAt, secT, get SONG_LEN() { return SONG_LEN; } };
