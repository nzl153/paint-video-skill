// shots([[t0, fn], ...])：fn(t, lt, dur) 画整帧，必须是 t 的纯函数
const SHOTS = [];
function shots(list) { SHOTS.push(...list); SHOTS.sort((a, b) => a[0] - b[0]); }
// LOOPS.x = t => {...}; LOOPS.x.len = 秒   （测试、人设、风格样张）
const LOOPS = {};
function drawWorld(t) {
  if (window.LOOP) return window.LOOP(t);
  if (!SHOTS.length) { rect(0, 0, W, H, '#333'); return; }
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const t0 = SHOTS[i][0], end = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR, fn = SHOTS[i][1];
  const tr = typeof TRANS !== 'undefined' && SHOTS[i][2] ? TRANS[SHOTS[i][2]] : null;
  if (tr && i > 0 && t - t0 < tr[0]) {
    const [pt0, pfn] = SHOTS[i - 1];
    X.save(); pfn(t, t - pt0, t0 - pt0); X.restore();
    const bl = BLOOM; drawShotInto(fn, t, t - t0, end - t0); BLOOM = Math.max(bl, BLOOM);
    composeTrans(tr[1], (t - t0) / tr[0]);
    X.setTransform(SC, 0, 0, SC, 0, 0);
    return;
  }
  X.save(); fn(t, t - t0, end - t0); X.restore();
}
window.addEventListener('load', () => { if (typeof drawShotInto === 'undefined') return; TRC = document.createElement('canvas'); TRC.width = OW; TRC.height = OH; TRX = TRC.getContext('2d'); });
