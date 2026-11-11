// world.js：布景零件。全部按 1920×1080 的世界坐标画，镜头由调用方 cam() 决定。

// 天：vertical 渐变。tone 0 白天 → 1 黄昏 → 2 夜
const SKY = {
  day:   ['#3f86d6', '#6fb0ea', '#bfe3f7', '#eef8f6'],
  dusk:  ['#4b5f9c', '#9f86b0', '#f1b48c', '#fde3b6'],
  night: ['#0c1530', '#15254a', '#22406a', '#2f5878'],
};
function sky(tone, y0 = 0, y1 = H) {
  const pick = tone <= 1 ? [SKY.day, SKY.dusk, tone] : [SKY.dusk, SKY.night, tone - 1];
  const c = pick[0].map((a, i) => mix(a, pick[1][i], ease(pick[2])));
  X.fillStyle = lin(0, y0, 0, y1, [[0, c[0]], [.4, c[1]], [.8, c[2]], [1, c[3]]]);
  X.fillRect(-4000, -4000, 12000, 12000);
}
function stars(n, seed, a = 1, y1 = 700) {
  for (let i = 0; i < n; i++) {
    const x = hash(seed + i) * W * 1.4 - W * .2, y = hash(seed + i * 7.3) * y1, r = .8 + hash(i * 3.1) * 1.8;
    const tw = .55 + .45 * Math.sin(T * (1 + hash(i)) * 2 + i);
    fill(circP(x, y, r), '#eaf2ff', a * tw * (.4 + .6 * hash(i * 9)));
  }
}

// 积雨云：轮廓是一圈小鼓包（清楚的边），里面的体积靠模糊过的冷色阴影和受光面做（软的形）
function cloud(cx, by, w, h, seed, o = {}) {
  const lit = o.lit || '#ffffff', mid = o.mid || '#e9f0fa', sh = o.sh || '#b4c4e0', sh2 = o.sh2 || '#8ea3cc', L = o.L || [-.55, -.85];
  const towers = []; const m = o.towers || 3;
  for (let i = 0; i < m; i++) towers.push([cx + (hash(seed + i * 3.1) - .5) * w * .7, h * (.5 + .5 * hash(seed + i * 5.7)) * (i === 0 ? 1.2 : 1), w * (.17 + .14 * hash(seed + i * 2.3))]);
  const top = x => { let v = h * .12; for (const [c, hh, ww] of towers) v = Math.max(v, hh * Math.exp(-Math.pow((x - c) / ww, 2))); return by - v * (1 - Math.pow(Math.abs(x - cx) / (w * .5), 6)); };
  const edge = [], inner = [];
  let x = cx - w * .5, i = 0;
  while (x < cx + w * .5) {
    const ht = by - top(x), r = clamp(ht * .12, w * .012, w * .05) * (.7 + .6 * hash(seed + i * 1.3));
    edge.push([x, top(x) + r * .7, r]); x += r * (.75 + .35 * hash(seed + i * 7.7)); i++;
  }
  for (let j = 0; j < (o.inner || 40); j++) {
    const xx = cx + (hash(seed + 50 + j) - .5) * w * .92, ty = top(xx), d = hash(seed + 80 + j);
    const r = clamp((by - ty) * .16, w * .02, w * .08) * (.8 + .5 * hash(seed + j * 9)), yy = lerp(ty + r, by, d * .85);
    inner.push([xx, yy, r]);
  }
  const body = new Path2D();
  [...edge, ...inner].forEach(([x, y, r]) => circP(x, y, r, body));
  // 轮廓里面整块填实，避免鼓包之间漏天
  const poly = []; for (let k = 0; k <= 60; k++) { const xx = cx - w * .48 + w * .96 * k / 60; poly.push([xx, top(xx) + w * .03]); }
  poly.push([cx + w * .48, by + 2], [cx - w * .48, by + 2]); polyP(poly, body);
  const wx = Math.max(0, -1); // 占位
  X.save(); X.beginPath(); X.rect(cx - w, by - h * 3, w * 2, h * 3 + 1); X.clip();
  X.fillStyle = lin(0, by - h, 0, by, [[0, lit], [.5, mid], [1, sh]]); X.fill(body);
  X.save(); X.clip(body);
  // 背光的体积：每个鼓包往背光方向的一团冷色，模糊开
  soft(() => {
    for (const [x, y, r] of [...inner, ...edge]) { const dd = clamp((y - (by - h)) / h); fill(circP(x - L[0] * r * .5, y - L[1] * r * .5, r * .9), mix(sh, sh2, dd), .55 + .3 * dd); }
  }, w * .012);
  // 受光的鼓包顶：清楚一点
  soft(() => {
    for (const [x, y, r] of edge) fill(circP(x + L[0] * r * .35, y + L[1] * r * .35, r * .75), lit, .85);
    for (const [x, y, r] of inner) fill(circP(x + L[0] * r * .4, y + L[1] * r * .4, r * .7), lit, .35);
  }, w * .012);
  X.fillStyle = lin(cx - w * .5, 0, cx + w * .5, 0, [[0, rgba(sh2, 0)], [.6, rgba(sh2, .06)], [1, rgba(sh2, .3)]]); X.fill(body);
  X.fillStyle = lin(0, by - h * .3, 0, by, [[0, rgba(sh2, 0)], [1, rgba(sh2, .5)]]); X.fill(body);
  X.restore(); X.restore();
}
function cumulus(cx, cy, s, seed, o = {}) { cloud(cx, cy + s * .2, s * 3.2, s * 1.8, seed, o); }

// 一簇树叶：很多小叶团，按朝光的程度分三档，每团自带背光面
const LEAF = {
  day:   { dk: '#245a3a', md: '#3f8a45', lt: '#76b850', hl: '#c9ea7c', sh: '#1b4730' },
  dusk:  { dk: '#33363f', md: '#55534e', lt: '#9c7f4c', hl: '#f1b866', sh: '#262830' },
  night: { dk: '#0b1a24', md: '#122b37', lt: '#1d4252', hl: '#36677a', sh: '#08121a' },
};
function almond(p, x, y, len, wid, ang) {
  const c = Math.cos(ang), s = Math.sin(ang), P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const a = P(0, 0), b = P(len, 0), m1 = P(len * .45, -wid), m2 = P(len * .45, wid);
  p.moveTo(a[0], a[1]); p.quadraticCurveTo(m1[0], m1[1], b[0], b[1]); p.quadraticCurveTo(m2[0], m2[1], a[0], a[1]); p.closePath();
}
function bump(cx, cy, r, seed, n = 11) {
  const p = new Path2D();
  ellP(cx, cy, r * .62, r * .5, 0, p);
  for (let i = 0; i < n; i++) { const a = i / n * TAU + hash(seed + i) * .4, d = r * .35; almond(p, cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, r * (.55 + .2 * hash(seed + i * 3)), r * .2, a + (hash(seed + i * 7) - .5) * .5); }
  return p;
}
function clumpPath(cx, cy, r, seed, n = 22, sq = .8) {
  const p = new Path2D();
  for (let i = 0; i < n * 2; i++) { const a = i / n / 2 * TAU + hash(seed + i) * .2, rr = r * (.72 + .14 * hash(seed + i * 3)); almond(p, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * sq, r * (.26 + .1 * hash(seed + i * 5)), r * .08, a + (hash(seed + i * 7) - .5) * .6); }
  X.save(); ellP(cx, cy, r * .88, r * .88 * sq, 0, p); X.restore(); return p;
}
function clump(cx, cy, r, seed, pal = LEAF.day, L = [-.6, -.8], sway = 0) {
  cx += sway;
  const ln = Math.hypot(L[0], L[1]); const lx = L[0] / ln, ly = L[1] / ln;
  fill(clumpPath(cx, cy, r, seed), pal.dk);
  const subs = [];
  for (let i = 0; i < 26; i++) {
    const a = hash(seed + i * 1.9) * TAU, d = Math.sqrt(hash(seed + i * 2.9)) * r * .78;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .8, rs = r * (.2 + .14 * hash(seed + i * 4.3));
    const k = ((x - cx) * lx + (y - cy) * ly) / r; // -1 背光 … 1 受光
    subs.push([x, y, rs, k]);
  }
  subs.sort((p, q) => p[3] - q[3]);
  for (const [x, y, rs, k] of subs) {
    const base = k > .35 ? pal.lt : k > -.25 ? pal.md : pal.dk, shd = k > .35 ? pal.md : k > -.25 ? pal.dk : pal.sh;
    cel(bump(x, y, rs, seed + x), { base, shade: shd, L: [lx * rs * .28, ly * rs * .28] });
    if (k > .45) fill(ellP(x + lx * rs * .35, y + ly * rs * .35, rs * .22, rs * .1, Math.atan2(ly, lx) + 1.4), pal.hl, .85);
  }
}
// 叶片：单片尖叶（前景用，清晰的形）
function leaf(x, y, len, ang, col, vein, sh) {
  X.save(); X.translate(x, y); X.rotate(ang);
  const p = smooth([[0, 0], [len * .3, -len * .2], [len * .7, -len * .16], [len, 0], [len * .7, len * .17], [len * .3, len * .19]]);
  cel(p, { base: col, shade: sh || mix(col, '#103020', .35), L: [0, -len * .07] });
  if (vein) curve([[len * .05, 0], [len * .5, -len * .02], [len * .92, 0]], Math.max(1.2, len * .025), vein, .8);
  X.restore();
}
// 树枝：两头不一样粗的树皮，上沿受光
function branch(pts, w0, w1, o = {}) {
  const col = o.col || '#6b4a35', sh = o.sh || '#4a3226', lt = o.lt || '#9a7254', n = pts.length;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n - 1, i + 1)];
    let dx = p1[0] - p0[0], dy = p1[1] - p0[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = lerp(w0, w1, i / (n - 1)) / 2;
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.unshift([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  const p = smooth(L.concat(R));
  cel(p, { base: col, shade: sh, L: [0, -(w0 + w1) * .18], line: o.line, lw: o.lw || 2.5 });
  if (o.dapple) { X.save(); X.clip(p); dapple(...o.dapple); X.restore(); }
  // 上沿高光
  const hi = R.slice().reverse().map(([x, y]) => [x, y + 3]);
  curve(hi, Math.max(2, w1 * .18), lt, .8);
  // 树皮纹
  for (let i = 1; i < n - 1; i++) if (hash(i * 13 + (o.seed || 0)) < .6) {
    const [x, y] = pts[i], w = lerp(w0, w1, i / (n - 1));
    curve([[x - w * .2, y - w * .15], [x + w * .3, y], [x + w * .6, y + w * .12]], 1.6, sh, .6);
  }
}
// 草/芦苇：一根尖叶草
function blade(x, y, h, bend, w, col, a = 1) {
  const pts = []; for (let i = 0; i <= 6; i++) { const k = i / 6; pts.push([x + bend * k * k, y - h * k]); }
  taper(pts, w, col, a);
}

// 楼和窗：不变构图里那扇亮台灯的窗。nightK 0 白天 → 1 夜
function studyWindow(x, y, w, h, nightK, o = {}) {
  const wall = mix('#efe6d6', '#1a2640', nightK), wallSh = mix('#d7cbb6', '#121b30', nightK);
  X.fillStyle = lin(x - w * 1.4, 0, x + w * 2.4, 0, [[0, wall], [1, wallSh]]); X.fillRect(x - w * 1.4, y - h * .9, w * 3.8, h * 3.2);
  rect(x - w * 1.5, y - h * .95, w * 4, h * .1, mix('#c9bba4', '#0e1626', nightK));
  rect(x - w * 1.4, y - h * .85, w * 3.8, h * .06, wallSh, .6);
  rect(x - w * 1.4, y + h * 1.15, w * 3.8, h * .12, wallSh);
  if (o.building) { // 楼的其他窗（暗着）和楼顶
    const dk = mix('#9fb3bf', '#0e1628', nightK);
    for (let r = -1; r <= 2; r++) for (let c = -1; c <= 2; c++) if (r || c) { if (r === 0 && c === 0) continue; const wx = x + c * w * 1.25, wy = y + r * h * 1.35; if (wy > y + h * 2.3 || wx > x + w * 2.4 || wx < x - w * 1.4) continue; rect(wx, wy, w * .9, h * .85, dk); rect(wx - 6, wy + h * .85, w * .9 + 12, 8, mix('#f7f3ea', '#26324c', nightK)); }
  }
  if (!o.noAC) { const ax = x - w * 1.1, ay = y + h * .3; rect(ax, ay, w * .62, h * .42, mix('#e9e6df', '#232c40', nightK)); rect(ax + w * .05, ay + h * .06, w * .32, h * .3, mix('#bdb7ab', '#161d2c', nightK)); X.save(); X.beginPath(); X.arc(ax + w * .21, ay + h * .21, h * .12, 0, TAU); X.strokeStyle = mix('#8c8578', '#0c111c', nightK); X.lineWidth = 3; X.stroke(); X.restore(); }
  // 窗洞
  const inner = mix('#cfe2ee', '#ffc46e', nightK);
  X.fillStyle = lin(x, y, x, y + h, [[0, mix('#e8f2f8', '#ffe2a0', nightK)], [1, mix('#aac7da', '#f29a46', nightK)]]);
  X.fillRect(x, y, w, h);
  // 屋里：台灯和桌沿的剪影
  const inn = mix('#8fa9b8', '#7a4a2a', nightK);
  rect(x, y + h * .78, w, h * .22, inn, .85);
  fill(polyP([[x + w * .62, y + h * .78], [x + w * .66, y + h * .5], [x + w * .6, y + h * .44], [x + w * .78, y + h * .38], [x + w * .82, y + h * .46], [x + w * .69, y + h * .52], [x + w * .66, y + h * .78]]), inn, .9);
  // 窗帘
  fill(smooth([[x + 4, y + 2], [x + w * .2, y + 2], [x + w * .16, y + h * .5], [x + w * .22, y + h * .98], [x + 4, y + h * .98]]), mix('#f4efe2', '#e7b37a', nightK), .92);
  // 窗框
  const fr = mix('#f7f3ea', '#26324c', nightK), frSh = mix('#bdb3a2', '#0d1424', nightK);
  rect(x - 10, y - 10, w + 20, 10, fr); rect(x - 10, y + h, w + 20, 14, fr); rect(x - 10, y, 10, h, fr); rect(x + w, y, 10, h, fr);
  rect(x + w / 2 - 4, y, 8, h, fr); rect(x, y + h * .42 - 4, w, 8, fr);
  rect(x - 10, y + h + 14, w + 20, 5, frSh);
  if (nightK > .2) {
    glow(x + w * .72, y + h * .45, w * .9, '#ffb35c', .55 * nightK);
    glow(x + w * .5, y + h * .5, w * 1.6, '#ff9a4a', .22 * nightK);
  } else {
    // 玻璃反光
    fill(polyP([[x + w * .08, y + h * .05], [x + w * .22, y + h * .05], [x + w * .04, y + h * .38], [x, y + h * .38]]), '#ffffff', .35 * (1 - nightK));
  }
}

// 远处的树线（剪影 + 一档受光），dusk/night 时压暗
function treeline(y, seed, col, colLt, amp = 60, step = 70) {
  const p = new Path2D();
  for (let x = -600, i = 0; x < W + 600; x += step, i++) circP(x, y - hash(seed + i) * amp, step * (.6 + .5 * hash(seed + i * 3)), p);
  p.rect(-600, y, W + 1200, 2000);
  cel(p, { base: col, shade: colLt ? null : null });
  if (colLt) { X.save(); X.clip(p); fill(p, col); X.translate(-14, -10); X.globalCompositeOperation = 'source-atop'; X.restore(); }
}

// 调色板往某个颜色靠（远景的空气透视）
function palTo(pal, c, k) { const o = {}; for (const key in pal) o[key] = pal[key] ? mix(pal[key], c, k) : pal[key]; return o; }
// 一排树：clump 排起来，远的往天色靠
function trees(y, x0, x1, r, seed, pal, haze, hazeK, L) {
  const P = palTo(pal, haze, hazeK);
  for (let x = x0, i = 0; x < x1; x += r * (1.1 + .5 * hash(seed + i)), i++) clump(x, y - hash(seed + i * 3) * r * .5, r * (.8 + .5 * hash(seed + i * 5)), seed + i * 17, P, L);
  rect(x0 - r, y, x1 - x0 + r * 2, 2000, P.dk);
}
// 电线杆和电线（夏天的城郊）
function pole(x, y0, y1, col, wires) {
  taper([[x, y1], [x, y0]], 16, col); rect(x - 60, y0 + 30, 120, 9, col); rect(x - 44, y0 + 70, 88, 7, col);
  for (const [tx, ty, sag] of wires) for (const dx of [-55, 55]) curve([[x + dx, y0 + 34], [(x + dx + tx) / 2, (y0 + 34 + ty) / 2 + sag], [tx, ty]], 2.2, col, .8);
}
// 叶影光斑：落在物体上的一块块透光
function dapple(cx, cy, w, h, seed, col = '#fff4c0', a = .5, n = 14) {
  soft(() => { for (let i = 0; i < n; i++) { const x = cx + (hash(seed + i) - .5) * w, y = cy + (hash(seed + i * 3) - .5) * h, r = 10 + hash(seed + i * 5) * 30; fill(ellP(x, y, r * 1.5, r, .3), col, a); } }, 3, 1, 'screen');
}
