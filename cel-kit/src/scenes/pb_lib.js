// pb_lib.js：v2《八音盒纸带》的道具——纸带、八音盒、打孔器、剪刀、伞、音符光点
const PB = {};

// ---------- 纸带上的孔：全片同一份 ----------
// 纸带分格，第 i 格有没有孔、在哪几行由这里决定；越往后空白越长（她冷落、她走了）
const STRIP_N = 420, STRIP_ROWS = 7;
function stripDensity(i) {
  if (i < 30) return .62;          // 春天：初见
  if (i < 52) return .08;          // 电车上她不理他
  if (i < 70) return .58;          // 伞
  if (i < 120) return .5 - (i - 70) * .006; // 夜里写
  if (i < 150) return .04;
  if (i < 175) return .32;
  if (i < 240) return .015;        // 她走以后
  if (i < 252) return .25;         // 一个人坐电车
  if (i < 330) return .01;
  if (i < 338) return .2;
  return .006;
}
function stripHoles(i) {
  const d = stripDensity(i), out = [];
  if (hash(i * 7.31 + 2) < d) { out.push(Math.floor(hash(i * 3.7) * STRIP_ROWS)); if (hash(i * 1.9) < d * .6) out.push(Math.floor(hash(i * 5.3 + 1) * STRIP_ROWS)); }
  return out;
}

// 折线采样：Catmull-Rom 加密成均匀的点
function densify(pts, step = 6) {
  const n = pts.length, P = i => pts[clamp(i, 0, n - 1)], out = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), m = Math.max(2, Math.ceil(L / step));
    for (let k = 0; k < m; k++) {
      const s = k / m, s2 = s * s, s3 = s2 * s;
      const f = (a, b, c, d) => .5 * (2 * b + (-a + c) * s + (2 * a - 5 * b + 4 * c - d) * s2 + (-a + 3 * b - 3 * c + d) * s3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[n - 1]); return out;
}
// 纸带：沿 pts 走的一条带子。w 宽；c0 = 起点是第几格；cell 每格多长（像素）；o.light 透光（光从孔里出来）
//   o.twist(k) 返回 0..1 表示这里纸翻过来看到的是边（越窄）；o.paper 颜色；o.until 只画到第几格（剪断）
function stripRibbon(pts, w, c0 = 0, cell = 10, o = {}) {
  const d = densify(pts, 5), n = d.length, acc = [0];
  for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
  const total = acc[n - 1], paper = o.paper || '#f4ead4', edge = o.edge || '#b8a67e', sh = o.shade || '#d9c9a2';
  // 先算两条边
  const Lft = [], Rgt = [], nm = [];
  for (let i = 0; i < n; i++) {
    const a = d[Math.max(0, i - 1)], b = d[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const tw = o.twist ? 1 - .85 * o.twist(acc[i] / total, acc[i]) : 1, hw = w * .5 * tw;
    nm.push([-dy, dx, tw]); Lft.push([d[i][0] - dy * hw, d[i][1] + dx * hw]); Rgt.push([d[i][0] + dy * hw, d[i][1] - dx * hw]);
  }
  const body = new Path2D(); body.moveTo(Lft[0][0], Lft[0][1]); for (const p of Lft) body.lineTo(p[0], p[1]); for (let i = n - 1; i >= 0; i--) body.lineTo(Rgt[i][0], Rgt[i][1]); body.closePath();
  if (!o.light) fill(body, '#000000', .0);
  X.fillStyle = paper; X.fill(body);
  // 翻面处的阴影：法线朝下的段暗一点
  X.save(); X.clip(body);
  for (let i = 0; i < n - 1; i += 2) { const tw = nm[i][2]; if (tw < .75) fill(polyP([Lft[i], Lft[Math.min(n - 1, i + 2)], Rgt[Math.min(n - 1, i + 2)], Rgt[i]]), sh, (1 - tw) * .9); }
  X.restore();
  line(body, Math.max(1, w * .05), edge, .9);
  // 孔
  const hc = o.hole || '#3a2c22', rw = Math.min(cell * .55, w / STRIP_ROWS * .6);
  const first = Math.max(0, Math.floor(c0)), last = Math.min(o.until ?? STRIP_N, Math.ceil(c0 + total / cell));
  let j = 0; const holes = [];
  for (let c = first; c < last; c++) {
    const s = (c - c0) * cell; if (s < 0 || s > total) continue;
    const hs = stripHoles(c); if (!hs.length) continue;
    while (j < n - 2 && acc[j + 1] < s) j++;
    const k = (s - acc[j]) / Math.max(1e-6, acc[j + 1] - acc[j]), px = lerp(d[j][0], d[j + 1][0], k), py = lerp(d[j][1], d[j + 1][1], k), [nx, ny, tw] = nm[j];
    if (tw < .35) continue;
    for (const r of hs) {
      const off = ((r + .5) / STRIP_ROWS - .5) * w * tw, hx = px + nx * off, hy = py + ny * off;
      holes.push([hx, hy, c]);
      if (o.light) { glow(hx, hy, rw * 4, o.light, .55); fill(circP(hx, hy, rw * .55), '#fffbe8'); }
      else fill(circP(hx, hy, rw * .5 * Math.max(.5, tw)), hc);
    }
  }
  return { total, holes, end: d[n - 1], start: d[0], at: s => { let i = 0; while (i < n - 2 && acc[i + 1] < s) i++; return d[i]; } };
}

// ---------- 她的蓝色八音盒（3/4 视角，正面朝右下） ----------
// (x, y) = 盒底前沿中点，s = 盒子宽度。o.lid 0 合 1 开；o.crank 摇柄角度；o.spin 小花转的角度；o.sound 0..1 音符；o.night
function blueBox(x, y, s, o = {}) {
  const nk = o.night || 0, c = k => nk ? mix(k, '#1a2240', nk * .45) : k;
  const w = s, h = s * .48, dp = s * .32; // 宽、高、进深（往右上斜）
  const ox = dp * .55, oy = -dp * .45;
  const bx = x - w / 2, by = y - h;
  X.save();
  fill(ellP(x + ox * .5, y + 4, w * .62, s * .06), '#000000', .2);
  // 侧面（右）
  cel(polyP([[bx + w, by], [bx + w + ox, by + oy], [bx + w + ox, y + oy], [bx + w, y]]), { base: c('#5c78ae'), line: c('#1e2a4a'), lw: s * .012 });
  // 正面
  const front = rrP(bx, by, w, h, s * .02);
  cel(front, { base: c(o.col || '#7b97cf'), shade: c('#5e7ab3'), L: [-s * .03, -s * .05], line: c('#1e2a4a'), lw: s * .014 });
  rect(bx, y - h * .18, w, h * .1, c('#e9c46a'), .9); // 金边
  fill(rrP(x - s * .06, by + h * .28, s * .12, h * .2, s * .02), c('#e9c46a')); // 锁扣
  // 摇柄（右侧面上）
  const kx = bx + w + ox * .5, ky = by + h * .5 + oy * .5, a = o.crank || 0;
  fill(circP(kx, ky, s * .025), c('#c9a24a'));
  const hx = kx + Math.cos(a) * s * .11, hy = ky + Math.sin(a) * s * .07;
  line(polyP([[kx, ky], [hx, hy]]), s * .022, c('#a8823a')); fill(rrP(hx - s * .015, hy - s * .05, s * .03, s * .06, s * .015), c('#7a4a2a'));
  const lid = o.lid || 0;
  if (lid < .5) {
    // 合着：顶面
    const top = polyP([[bx, by], [bx + w, by], [bx + w + ox, by + oy], [bx + ox, by + oy]]);
    cel(top, { base: c('#9ab2e0'), line: c('#1e2a4a'), lw: s * .012 });
    flowerMark(x + ox * .5, by + oy * .5, s * .08, c, .5);
  } else {
    // 开着：里面 + 竖起来的盖
    const inner = polyP([[bx + s * .03, by], [bx + w - s * .03, by], [bx + w + ox - s * .03, by + oy], [bx + ox + s * .03, by + oy]]);
    fill(inner, c('#2a2440'));
    // 机芯：铜梳 + 滚筒
    const mx = x + ox * .35, my = by + oy * .4;
    fill(rrP(mx - w * .3, my - s * .03, w * .38, s * .05, s * .01), c('#c9a24a'));
    const teeth = []; for (let i = 0; i < 9; i++) { const tx = mx - w * .28 + i * w * .035; teeth.push([tx + w * .01, my - s * .026]); if (i === o.gap) { rect(tx, my - s * .006, w * .02, s * .01, c('#8a6a2a')); continue; } rect(tx, my - s * .026, w * .02, s * .03, c('#e9cf7a')); }
    o._teeth = teeth;
    // 红丝绒和转台上的小花
    fill(ellP(mx + w * .22, my, w * .12, s * .035), c('#9a3a4a'));
    const sp = o.spin || 0;
    X.save(); X.translate(mx + w * .22, my - s * .05); X.scale(Math.cos(sp) * .5 + .5 > .5 ? 1 : 1, 1);
    for (let i = 0; i < 5; i++) { const aa = i / 5 * TAU + sp, p = ellP(Math.cos(aa) * s * .03, Math.sin(aa) * s * .012, s * .028, s * .02); fill(p, c('#fff6ec')); line(p, s * .005, c('#262d52'), .8); }
    fill(circP(0, 0, s * .015), c('#f2c44a')); X.restore();
    line(polyP([[mx + w * .22, my], [mx + w * .22, my - s * .05]]), s * .008, c('#c9a24a'));
    // 盖子：铰链在后沿，往后立
    const ang = (lid - .5) * 2, lh = dp * 1.25 * ang;
    const lidP = polyP([[bx + ox, by + oy], [bx + w + ox, by + oy], [bx + w + ox + dp * .1, by + oy - lh * 1.3], [bx + ox + dp * .1, by + oy - lh * 1.3]]);
    cel(lidP, { base: c('#6d88c0'), line: c('#1e2a4a'), lw: s * .012 });
    // 盖内的镜子
    fill(polyP([[bx + ox + s * .06, by + oy - s * .02], [bx + w + ox - s * .06, by + oy - s * .02], [bx + w + ox - s * .05, by + oy - lh * 1.2], [bx + ox + s * .07, by + oy - lh * 1.2]]), c('#cfe0f2'), .85 * ang);
    fill(polyP([[bx + ox + s * .2, by + oy - s * .02], [bx + ox + s * .3, by + oy - s * .02], [bx + ox + s * .2, by + oy - lh * 1.2], [bx + ox + s * .1, by + oy - lh * 1.2]]), '#ffffff', .4 * ang);
  }
  X.restore();
  if (o.sound) notes(T, x + ox * .5, by + oy - s * .2, s * .9, o.sound, o.seed || 3, nk);
  return { crank: [hx, hy], top: [x + ox * .5, by + oy], teeth: o._teeth, lidEdge: [x + ox * .5, by + oy], front: [bx, by] };
}
// 盖上的白花（也是她的发夹那朵）
function flowerMark(x, y, r, c = k => k, sy = 1) {
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .3, p = ellP(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55 * sy, r * .45, r * .45 * sy); fill(p, c('#fff6ec')); line(p, r * .08, c('#262d52'), .7); }
  fill(ellP(x, y, r * .3, r * .3 * sy), c('#f2c44a'));
}
// 音符光点：八音盒响的时候往上飘的小音符（画面里唯一的「声音」）
function notes(t, x, y, spread, k, seed = 3, nk = 0) {
  for (let i = 0; i < 9; i++) {
    const ph = (t * .45 + hash(seed + i)) % 1, a = (1 - ph) * Math.min(1, ph * 5) * k;
    if (a <= .01) continue;
    const nx = x + (hash(seed + i * 3) - .5) * spread + Math.sin(t * 1.5 + i) * spread * .08, ny = y - ph * spread * .9, r = spread * .028;
    const col = nk ? '#ffe7a8' : '#fff4d0';
    glow(nx, ny, r * 6, '#ffd27a', .35 * a);
    fill(ellP(nx, ny, r, r * .78, -.4), col, a); rect(nx + r * .75, ny - r * 3.2, r * .3, r * 3.2, col, a);
    if (i % 2) fill(polyP([[nx + r * 1.05, ny - r * 3.2], [nx + r * 2.2, ny - r * 2.2], [nx + r * 1.05, ny - r * 2.5]]), col, a);
  }
}

// ---------- 他做的小木盒（纸带从侧缝进出） ----------
function woodBox(x, y, s, o = {}) {
  const nk = o.night || 0, c = k => nk ? mix(k, '#1a2240', nk * .45) : k;
  const w = s, h = s * .42, dp = s * .3, ox = dp * .55, oy = -dp * .45, bx = x - w / 2, by = y - h;
  fill(ellP(x + ox * .5, y + 4, w * .62, s * .06), '#000000', .2);
  cel(polyP([[bx + w, by], [bx + w + ox, by + oy], [bx + w + ox, y + oy], [bx + w, y]]), { base: c('#8a5a34'), line: c('#3a2214'), lw: s * .012 });
  const front = rrP(bx, by, w, h, s * .015);
  cel(front, { base: c('#b9844e'), shade: c('#9a6a3c'), L: [-s * .03, -s * .05], line: c('#3a2214'), lw: s * .014 });
  for (let i = 0; i < 4; i++) curve([[bx + s * .04, by + h * (.25 + i * .18)], [x, by + h * (.22 + i * .18)], [bx + w - s * .04, by + h * (.26 + i * .18)]], s * .006, c('#8a5a34'), .6);
  // 侧缝 + 摇柄
  rect(bx + w + ox * .2, by + h * .3 + oy * .2, ox * .5, s * .015, c('#2a160c'));
  const kx = bx + w + ox * .5, ky = by + h * .62 + oy * .5, a = o.crank || 0, hx = kx + Math.cos(a) * s * .1, hy = ky + Math.sin(a) * s * .065;
  fill(circP(kx, ky, s * .022), c('#c9a24a')); line(polyP([[kx, ky], [hx, hy]]), s * .02, c('#a8823a')); fill(rrP(hx - s * .014, hy - s * .045, s * .028, s * .055, s * .014), c('#5a3420'));
  const lid = o.lid || 0;
  if (lid < .5) {
    cel(polyP([[bx, by], [bx + w, by], [bx + w + ox, by + oy], [bx + ox, by + oy]]), { base: c('#c9965e'), line: c('#3a2214'), lw: s * .012 });
    // 刻的花：凹下去的线
    X.save(); X.translate(x + ox * .5, by + oy * .5); X.scale(1, .5);
    for (let i = 0; i < 5; i++) { const aa = i / 5 * TAU - .3; line(ellP(Math.cos(aa) * s * .045, Math.sin(aa) * s * .045, s * .04, s * .04), s * .008, c('#6a4022'), o.carve ?? 1); }
    line(circP(0, 0, s * .025), s * .008, c('#6a4022'), o.carve ?? 1); X.restore();
  } else {
    fill(polyP([[bx + s * .03, by], [bx + w - s * .03, by], [bx + w + ox - s * .03, by + oy], [bx + ox + s * .03, by + oy]]), c('#3a2418'));
    // 卷着的纸带
    const rx = x + ox * .3, ry = by + oy * .5;
    fill(ellP(rx, ry, w * .2, s * .06), c('#f4ead4')); for (let i = 1; i < 5; i++) line(ellP(rx, ry, w * .2 * i / 5, s * .06 * i / 5), s * .004, c('#b8a67e'));
    fill(rrP(x + ox * .3 + w * .12, ry - s * .02, w * .3, s * .04, s * .01), c('#c9a24a'));
    const ang = (lid - .5) * 2, lh = dp * 1.2 * ang;
    cel(polyP([[bx + ox, by + oy], [bx + w + ox, by + oy], [bx + w + ox + dp * .1, by + oy - lh * 1.3], [bx + ox + dp * .1, by + oy - lh * 1.3]]), { base: c('#a87444'), line: c('#3a2214'), lw: s * .012 });
  }
  if (o.sound) notes(T, x + ox * .5, by + oy - s * .2, s * .9, o.sound, o.seed || 5, nk);
  return { crank: [hx, hy], slot: [bx + w + ox * .45, by + h * .3 + oy * .2] };
}

// ---------- 打孔器（钳子样，hook 里画：原点 = 手） ----------
function punchTool(u, k = 0, ang = 0) { // k 0 张 1 合
  X.save(); X.rotate(ang);
  const g = .35 * (1 - k);
  X.save(); X.rotate(-g); cel(rrP(-.2 * u, -.35 * u, 2.6 * u, .5 * u, .25 * u), { base: '#c0392b', line: '#3a1210', lw: u * .12 }); X.restore();
  X.save(); X.rotate(g); cel(rrP(-.2 * u, -.1 * u, 2.6 * u, .5 * u, .25 * u), { base: '#a93226', line: '#3a1210', lw: u * .12 }); X.restore();
  X.save(); X.translate(2.4 * u, 0); fill(rrP(0, -.5 * u, 1.2 * u, 1 * u, .2 * u), '#9aa4ae'); line(rrP(0, -.5 * u, 1.2 * u, 1 * u, .2 * u), u * .1, '#2a3038'); fill(circP(.6 * u, 0, .18 * u), '#2a3038'); X.restore();
  X.restore();
}
// 剪刀：原点 = 手，k 0 张 1 合
function scissors(u, k = 0, ang = 0) {
  X.save(); X.rotate(ang);
  const g = .32 * (1 - k);
  for (const s of [-1, 1]) {
    X.save(); X.rotate(s * g);
    fill(polyP([[1.2 * u, -.12 * u * s], [4.6 * u, -.02 * u * s], [1.2 * u, .22 * u * s]]), '#dfe5ea'); line(polyP([[1.2 * u, -.12 * u * s], [4.6 * u, -.02 * u * s], [1.2 * u, .22 * u * s]]), u * .08, '#38404a');
    const r = ellP(.4 * u, .5 * u * s, .55 * u, .4 * u); line(r, u * .28, '#2a2a30'); line(r, u * .16, '#e05a4a');
    X.restore();
  }
  fill(circP(1.2 * u, 0, .14 * u), '#38404a');
  X.restore();
}
// 伞：原点 = 握柄处（手），r 半径，ang 倾斜
function umbrella(u, r, ang = 0, col = '#e9eef6', wet = 0) {
  X.save(); X.rotate(ang);
  line(polyP([[0, 0], [0, -r * 1.05]]), u * .22, '#4a4a52');
  curve([[0, 0], [0, u * .35], [-u * .35, u * .5]], u * .22, '#4a4a52');
  const can = new Path2D(); can.moveTo(-r, -r * .55);
  for (let i = 0; i < 6; i++) { const x0 = -r + i * r / 3, x1 = x0 + r / 3; can.quadraticCurveTo((x0 + x1) / 2, -r * .45, x1, -r * .55); }
  can.quadraticCurveTo(r * .7, -r * 1.25, 0, -r * 1.25); can.quadraticCurveTo(-r * .7, -r * 1.25, -r, -r * .55); can.closePath();
  cel(can, { base: col, shade: mix(col, '#5a6a8a', .35), L: [-r * .05, -r * .12], line: '#3a4258', lw: u * .14 });
  for (let i = 1; i < 6; i++) curve([[0, -r * 1.25], [-r + i * r / 3, -r * .9], [-r + i * r / 3, -r * .55]], u * .07, '#3a4258', .5);
  if (wet) for (let i = 0; i < 6; i++) { const dx = -r + (i + .5) * r / 3, ph = (T * 1.4 + hash(i)) % 1; fill(circP(dx, -r * .5 + ph * r * .7, u * .12), '#cfe3f2', wet * (1 - ph)); }
  X.restore();
}
// 雨：斜线
function rain(t, n, box, a = .5, len = 40, seed = 1, slant = .18) {
  const [x0, y0, w, h] = box; X.save(); X.globalAlpha = a; X.strokeStyle = '#dbe8f2'; X.lineWidth = 2; X.beginPath();
  for (let i = 0; i < n; i++) { const z = .5 + hash(seed + i) * .5, sp = 1400 * z, x = x0 + ((hash(seed + i * 3) * w + t * sp * slant) % w), y = y0 + ((hash(seed + i * 7) * h + t * sp) % h), l = len * z; X.moveTo(x, y); X.lineTo(x - l * slant, y - l); }
  X.stroke(); X.restore();
}
// 水面上的雨点涟漪
function splashes(t, n, box, a = .5, seed = 5) {
  const [x0, y0, w, h] = box;
  for (let i = 0; i < n; i++) { const ph = (t * 1.6 + hash(seed + i)) % 1, x = x0 + hash(seed + i * 3 + Math.floor(t * 1.6 + hash(seed + i))) * w, y = y0 + hash(seed + i * 5 + Math.floor(t * 1.6 + hash(seed + i))) * h; line(ellP(x, y, 4 + ph * 22, (4 + ph * 22) * .3), 1.5, '#e6f0f8', a * (1 - ph)); }
}

// ---------- 手臂够东西：给定目标点，算角色站哪、手臂抬多少 ----------
// view 'front'|'q'|'side'；which 'L'|'R'；gy 地面 y；flip；返回 { x, a }（a 给 aL/aR）
function armFor(view, which, u, gy, target, flip = false) {
  const f = flip ? -1 : 1, [tx, ty] = target;
  if (view === 'side') { const b = Math.asin(clamp((ty - (gy - 4.2 * u)) / (2.2 * u), -1, 1)); return { x: tx - f * (1.2 * u + 2.2 * u * Math.cos(b)), a: .7 - b }; }
  const arm = CVIEW[view].arms.find(q => q[2] === which), [px, dir] = arm;
  const a = Math.asin(clamp(((gy - 4.5 * u) - ty) / (2.1 * u), -1, 1));
  return { x: tx - f * (px * u + dir * 2.1 * u * Math.cos(a)), a };
}
// 已知站位和手臂角度，手在哪
function handAt(view, which, x, gy, u, a, flip = false) {
  const f = flip ? -1 : 1;
  if (view === 'side') { const b = .7 - a; return [x + f * (1.2 * u + 2.2 * u * Math.cos(b)), gy - 4.2 * u + 2.2 * u * Math.sin(b)]; }
  const [px, dir] = CVIEW[view].arms.find(q => q[2] === which);
  return [x + f * (px * u + dir * 2.1 * u * Math.cos(a)), gy - 4.5 * u - 2.1 * u * Math.sin(a)];
}
// 手里的小工具（原点 = 手，ang 朝向）
function tweezers(x, y, len, ang, k = 0, tip = null) {
  X.save(); X.translate(x, y); X.rotate(ang); const g = len * .05 * (1 - k);
  line(polyP([[0, -len * .04], [len, -g * .3]]), len * .035, '#c8d0d8'); line(polyP([[0, len * .04], [len, g * .3]]), len * .035, '#a8b0b8');
  line(polyP([[0, -len * .04], [len, -g * .3]]), len * .01, '#3a4048', .6);
  X.restore();
}
function knife(x, y, len, ang) {
  X.save(); X.translate(x, y); X.rotate(ang);
  fill(rrP(-len * .1, -len * .07, len * .55, len * .14, len * .05), '#7a4a2a'); line(rrP(-len * .1, -len * .07, len * .55, len * .14, len * .05), len * .02, '#3a2010');
  fill(polyP([[len * .45, -len * .05], [len, 0], [len * .45, len * .05]]), '#d8e0e8'); line(polyP([[len * .45, -len * .05], [len, 0], [len * .45, len * .05]]), len * .015, '#3a4048');
  X.restore();
}
// 走路：按走过的距离推进步子，脚不打滑。stride 一整步走多远（单位 u）
const walkPh = (dist, u, stride = 2.6) => dist / (stride * u);
// 一段插值：在 [t0,t1] 内从 a 到 b（缓动）
const tw = (lt, t0, t1, a, b, e = ease) => lerp(a, b, e(seg(lt, t0, t1)));
// 节拍上的一下（敲击、打孔）：返回最近一次 lt 时刻之后过了多久
function hits(lt, list) { let last = -99; for (const h of list) if (lt >= h) last = h; return lt - last; }

// 一点暖光从「那个瞬间」飘进打孔器：k 0..1 走到哪；画在最上层
function mote(from, to, k, col = '#ffd890', size = 9) {
  if (k <= 0 || k >= 1.25) return;
  const kk = clamp(k), e = ease(kk), lift = Math.sin(kk * Math.PI) * 90;
  const P = q => [lerp(from[0], to[0], ease(q)), lerp(from[1], to[1], ease(q)) - Math.sin(q * Math.PI) * 90];
  for (let i = 8; i >= 0; i--) { const q = clamp(kk - i * .035); if (q <= 0) continue; const [x, y] = P(q); fill(circP(x, y, size * (1 - i / 10)), col, (1 - i / 9) * .5 * (k > 1 ? 1 - (k - 1) * 4 : 1)); }
  const [x, y] = k > 1 ? to : P(kk), a = k > 1 ? 1 - (k - 1) * 4 : 1;
  glow(x, y, size * 7, col, .7 * a); fill(circP(x, y, size * .7), '#fffbe8', a);
}
// 车票：一张小卡，画着火车（原点 = 手，s 宽）
function ticket(x, y, s, a = 1) {
  X.save(); X.globalAlpha = a; X.translate(x, y); X.rotate(-.12);
  fill(rrP(-s * .5 + 3, -s * .32 + 4, s, s * .64, s * .05), '#000000', .25);
  cel(rrP(-s * .5, -s * .32, s, s * .64, s * .05), { base: '#f4ead4', shade: '#d8c8a8', L: [-2, -2], line: '#3a2a20', lw: s * .025 });
  rect(-s * .5, s * .12, s, s * .07, '#c0503a');
  fill(rrP(-s * .36, -s * .2, s * .6, s * .2, s * .04), '#2f4a7a'); for (let i = 0; i < 3; i++) rect(-s * .3 + i * s * .17, -s * .16, s * .1, s * .08, '#ffe6a8');
  fill(circP(-s * .26, s * .02, s * .04), '#2a2a32'); fill(circP(s * .12, s * .02, s * .04), '#2a2a32'); rect(-s * .42, s * .055, s * .76, s * .015, '#2a2a32');
  for (let i = 0; i < 5; i++) fill(circP(s * .38, -s * .24 + i * s * .1, s * .025), '#3a2a20', .6);
  X.restore();
}
// 回忆泡泡：音梳弹响时浮上来的那个瞬间（kind 由纸带格号决定）
function memKind(c) { return c < 30 ? 'smile' : c < 52 ? null : c < 70 ? 'umbrella' : c < 150 ? 'lamp' : c < 175 ? 'firework' : c < 240 ? null : c < 252 ? 'seat' : c < 338 ? 'snow' : null; }
function memBubble(x, y, r, kind, a, t) {
  if (!kind || a <= 0) return;
  X.save(); X.globalAlpha = a;
  glow(x, y, r * 2.2, '#ffd890', .5);
  const b = circP(x, y, r); X.fillStyle = rad(x, y - r * .3, r * .1, r, [[0, '#fff6e2'], [1, '#e8d4b0']]); X.fill(b);
  X.save(); X.clip(b);
  if (kind === 'smile') { rect(x - r, y - r, r * 2, r * 2, '#cfe0f2'); clawdCel(x, y + r * .95, r * .2, { who: 'she', eyes: 'happy', mouth: 'smile', blush: .8, noArms: true, noLegs: true, shadow: false }); }
  else if (kind === 'umbrella') { rect(x - r, y - r, r * 2, r * 2, '#9aa8c8'); for (let i = 0; i < 14; i++) { const ph = (t * .8 + hash(i)) % 1; line(polyP([[x - r + hash(i * 3) * r * 2, y - r + ph * r * 2], [x - r + hash(i * 3) * r * 2 - 4, y - r + ph * r * 2 - 14]]), 2, '#e8f0f8', .7); } X.save(); X.translate(x + r * .1, y + r * .7); umbrella(r * .08, r * .75, -.25, '#e9a0a8'); X.restore(); }
  else if (kind === 'lamp') { rect(x - r, y - r, r * 2, r * 2, '#2a2236'); glow(x - r * .2, y - r * .1, r * 1.2, '#ffc070', .8); rect(x - r, y + r * .35, r * 2, r, '#6a4028'); fill(ellP(x + r * .25, y + r * .2, r * .3, r * .16), '#f4ead4'); }
  else if (kind === 'firework') { rect(x - r, y - r, r * 2, r * 2, '#2a2050'); firework(3, 1.0, x, y - r * .1, r * .6, '#ffb35c', 7); for (let i = 0; i < 5; i++) fill(ellP(x - r * .8 + i * r * .4, y + r * .7, r * .08, r * .1), ['#ff8a5a', '#ffd06a'][i % 2]); }
  else if (kind === 'seat') { rect(x - r, y - r, r * 2, r * 2, '#b8a0b8'); fill(rrP(x - r, y, r * 2, r * .5, 8), '#3f6a5a'); fill(rrP(x - r, y + r * .5, r * 2, r * .2, 6), '#5a8a76'); }
  else if (kind === 'snow') { rect(x - r, y - r, r * 2, r * 2, '#5a6a98'); for (let i = 0; i < 18; i++) fill(circP(x - r + hash(i) * r * 2, y - r + ((hash(i * 3) * r * 2 + t * 30) % (r * 2)), 3), '#ffffff', .9); }
  X.restore();
  line(b, 3, '#b8924a', .9);
  X.restore();
}
