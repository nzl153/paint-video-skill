// 竖排歌词：每句按空格拆成几列，从右往左读；放在这一镜留空的那一侧上角
// 每镜放哪一侧（人物在另一侧）：'L' 左上，'R' 右上
const SUB_SIDE = {
  V1: 'R', V2: 'L', V3: 'L', V4: 'L', V5: 'L', V6: 'L', V7: 'L', V8: 'L',
  C1: 'R', C2: 'L', C3: 'L', C4: 'L', C5: 'L', C6: 'L', C7: 'R',
  V9: 'R', V10: 'R', V11: 'R', V12: 'L',
  D1: 'R', D2: 'L', D3: 'R', D4: 'L', D5: 'R',
  E1: 'L', E2: 'L', E3: 'R', E4: 'R', E5: 'L', E6: 'L',
};
const SUB_FONT = 'STFangsong, "华文仿宋", FangSong, "STKaiti", serif';
function shotAt(t) { let id = PB_LIST[0][0]; for (const [i, t0] of PB_LIST) if (t >= t0) id = i; return id; }
function drawSubs(t) {
  const cur = LYR.find(l => t >= l[0] - .4 && t < l[1] + .4); if (!cur) return;
  const ain = seg(t, cur[0] - .4, cur[0] + .35), aout = 1 - ease(seg(t, cur[1] - .1, cur[1] + .4));
  if (ain <= 0 || aout <= 0) return;
  const side = SUB_SIDE[shotAt(cur[0] + .3)] || 'R';
  // 每列写在一条竖着的纸带上（和片里八音盒的纸带同一种纸），边上一排打孔
  const cols = cur[2].split(/\s+/).filter(Boolean), fs = 62, lh = fs * 1.12, sw = fs * 1.5, gap = fs * .55;
  X.save(); X.setTransform(SC, 0, 0, SC, 0, 0);
  X.font = `${fs}px ${SUB_FONT}`; X.textAlign = 'center'; X.textBaseline = 'middle';
  const total = cols.length * sw + (cols.length - 1) * gap, xr = side === 'R' ? W - 90 : 90 + total, y0 = 80;
  cols.forEach((c, i) => {
    const chars = [...c], cx = xr - sw / 2 - i * (sw + gap), yy = y0 + i * fs * .8, h = chars.length * lh + fs * .9;
    const open = easeOut(clamp(ain * 1.15 - i * .15)), a = clamp(ain * 1.6 - i * .2) * aout;
    if (a <= 0) return;
    X.save(); X.globalAlpha = a; X.translate(cx, yy); X.rotate((hash(cur[0] * 7 + i) - .5) * .035);
    // 投影
    X.save(); X.shadowColor = 'rgba(20,10,30,.55)'; X.shadowBlur = 18 * SC; X.shadowOffsetY = 6 * SC;
    X.fillStyle = '#efe2c6'; X.fillRect(-sw / 2, 0, sw, h * open); X.restore();
    // 纸：上浅下暖的一点渐变 + 两边细的压痕线 + 左侧一排孔
    X.fillStyle = lin(0, 0, 0, h, [[0, '#f8eed8'], [1, '#ecdcbc']]); X.fillRect(-sw / 2, 0, sw, h * open);
    X.fillStyle = 'rgba(140,110,70,.35)'; X.fillRect(-sw / 2 + 5, 0, 1.2, h * open); X.fillRect(sw / 2 - 6, 0, 1.2, h * open);
    for (let k = 0; k < chars.length; k++) { const hy = fs * .45 + k * lh + lh * .5; if (hy > h * open) break; if (hash(cur[0] + i * 13 + k) > .45) { X.fillStyle = 'rgba(60,40,30,.75)'; X.beginPath(); X.arc(-sw / 2 + 12, hy - lh * .22, 3.4, 0, TAU); X.fill(); } }
    // 纸带头尾的锯齿口（像撕下来的一截）
    X.fillStyle = '#efe2c6'; X.beginPath(); X.moveTo(-sw / 2, h * open); for (let k = 0; k <= 8; k++) X.lineTo(-sw / 2 + k * sw / 8, h * open + (k % 2 ? 6 : 0)); X.lineTo(sw / 2, h * open - 1); X.closePath(); X.fill();
    // 字：深褐墨色
    X.save(); X.beginPath(); X.rect(-sw, 0, sw * 2, h * open); X.clip();
    X.fillStyle = '#3a2418'; chars.forEach((ch, k) => X.fillText(ch, 4, fs * .5 + k * lh + lh * .5));
    X.restore();
    X.restore();
  });
  X.restore();
}
