// world.js：灯里的四季。每季五层景 + 地面 + 前景，各有一套底光色和纸色。
// 每层是 draw(c, x0, x1, S)，在世界坐标里只画 [x0,x1] 这段；S.T 是这一季从远到近的纸色。

const GY = H * .8;      // 角色脚下的地面
const LK = [.08, .14, .26, .5, .78], LB = [0, 5, 4.5, 3.6, 2.6];
const cells = (x0, x1, step, fn) => { for (let i = Math.floor(x0 / step) - 1; i <= Math.ceil(x1 / step) + 1; i++) fn(i, i * step); };

// ---------- 零件 ----------
function ridge(c, x0, x1, o) {
  const st = o.st || 14, P = [[x0, H * 2]];
  for (let x = Math.floor(x0 / st) * st; x <= x1 + st; x += st) P.push([x, o.base - o.amp * (fbm(x / o.wl, o.seed) - .25) - (o.jag ? o.jag * (hash(Math.floor(x / (o.jw || 60)) + o.seed) - .5) : 0)]);
  P.push([x1 + st, H * 2]); poly(c, P, o.col);
}
function cloud(c, x, y, s, col) {
  c.fillStyle = col; for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 24], [-36, 8, 22], [66, 14, 15], [-64, 15, 14], [14, -18, 20]]) disc(c, x + dx * s, y + dy * s, r * s);
  c.beginPath(); c.rect(x - 80 * s, y + 10 * s, 162 * s, 22 * s); c.fill();
  hole(c, c => { c.lineWidth = 3.2 * s; c.lineCap = 'round'; for (const [dx, r, a0] of [[0, 15, 0], [38, 10, .6], [-38, 10, -.4]]) { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = a0 + i * .33, rr = r * s * (1 - i / 34); const px = x + dx * s + Math.cos(a) * rr, py = y + 2 * s + Math.sin(a) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); } });
}
function pavilion(c, x, y, s, col) {
  c.fillStyle = col;
  poly(c, [[x - 62 * s, y - 80 * s], [x - 40 * s, y - 92 * s], [x - 8 * s, y - 126 * s], [x, y - 150 * s], [x + 8 * s, y - 126 * s], [x + 40 * s, y - 92 * s], [x + 62 * s, y - 80 * s], [x + 44 * s, y - 84 * s], [x - 44 * s, y - 84 * s]]);
  for (const dx of [-34, -12, 12, 34]) c.fillRect(x + (dx - 3) * s, y - 86 * s, 6 * s, 90 * s);
  c.fillRect(x - 46 * s, y - 14 * s, 92 * s, 20 * s); c.fillRect(x - 38 * s, y - 34 * s, 76 * s, 4 * s);
  hole(c, c => { for (const dx of [-23, 0, 23]) disc(c, x + dx * s, y - 24 * s, 5 * s); });
}
// 塔：一层层往上收的檐
function pagoda(c, x, y, s, col, n = 5) {
  c.fillStyle = col; let w = 46 * s, yy = y;
  for (let i = 0; i < n; i++) { const h = 40 * s * (1 - i * .06); c.fillRect(x - w * .62, yy - h, w * 1.24, h); poly(c, [[x - w * 1.25, yy - h + 4 * s], [x - w * .7, yy - h - 9 * s], [x + w * .7, yy - h - 9 * s], [x + w * 1.25, yy - h + 4 * s], [x + w * .9, yy - h + 1 * s], [x - w * .9, yy - h + 1 * s]]); yy -= h + 8 * s; w *= .84; }
  poly(c, [[x - 5 * s, yy + 2], [x, yy - 46 * s], [x + 5 * s, yy + 2]]);
  hole(c, c => { let w2 = 46 * s, y2 = y; for (let i = 0; i < n; i++) { const h = 40 * s * (1 - i * .06); c.fillRect(x - 5 * s, y2 - h * .7, 10 * s, h * .5); y2 -= h + 8 * s; w2 *= .84; } });
}
function willow(c, x, y, s, col, seed = 0, wind = 1) {
  c.fillStyle = col;
  const top = [x + 40 * s, y - 330 * s], trunk = bez([x, y + 20], [x - 46 * s, y - 120 * s], [x + 60 * s, y - 210 * s], top, 16);
  taper(c, trunk, 24 * s, 9 * s); taper(c, bez([x - 8 * s, y + 20], [x - 60 * s, y + 6], [x - 80 * s, y + 16], [x - 96 * s, y + 24], 6), 9 * s, 2 * s);
  for (let b = 0; b < 5; b++) {
    const a = -2.5 + b * .48 + hash(seed + b) * .2, bl = (150 + 90 * hash(seed + b * 3 + 1)) * s, bx = top[0] + Math.cos(a) * bl, by = top[1] + Math.sin(a) * bl * .55 - 30 * s;
    const arm = bez(trunk[12 + (b % 3)], [lerp(top[0], bx, .3), top[1] - 70 * s], [lerp(top[0], bx, .7), by - 40 * s], [bx, by], 10); taper(c, arm, 7 * s, 2.2 * s);
    for (let j = 2; j <= 10; j += 1) {
      const p = arm[j], len = (190 + 150 * hash(seed + b * 17 + j)) * s, ph = T * 1.5 + p[0] * .004 + j, sw = (Math.sin(ph) * 16 + Math.sin(ph * 2.3) * 6 + 34) * s * wind;
      const st = bez(p, [p[0] + 6 * s, p[1] + len * .3], [p[0] - sw * .4, p[1] + len * .7], [p[0] - sw, p[1] + len], 9); taper(c, st, 1.6 * s, .7 * s);
      for (let q = 1; q <= 9; q++) { const [lx, ly] = st[q], side = q % 2 ? 1 : -1; blob(c, lx + side * 5 * s, ly + 3 * s, 2.3 * s, 8 * s, side * .5 - sw * .003); }
    }
  }
}
function swallow(c, x, y, s, flap, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; const f = Math.sin(flap) * .9;
  blob(c, 0, 0, 13, 4.5, -.12); disc(c, 12, -2, 4); poly(c, [[15, -3], [21, -1.5], [15, 0]]);
  poly(c, [[-10, -1], [-30, -7 + f * 2], [-17, 1.5]]); poly(c, [[-10, 1], [-31, 7 + f * 2], [-16, 2.5]]);
  poly(c, [[5, -2], [-4 - f * 4, -26 * Math.abs(f) - 7], [-9, -2]]); poly(c, [[3, 1], [-8 + f * 3, 14 * f + 7], [-7, 1]]);
  c.restore();
}
function tuft(c, x, y, s, seed, n = 7, wind = 1) {
  for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.5 + (hash(seed + i) - .5) * .3 + Math.sin(T * 2.4 + x * .01 + i) * .07 * wind - .18 * wind, l = (26 + 44 * hash(seed * 3 + i)) * s, w = (3 + 2 * hash(seed + i * 7)) * s; const tx = x + Math.sin(a) * l, ty = y - Math.cos(a) * l, mx = x + Math.sin(a * .5) * l * .5, my = y - l * .55; c.beginPath(); c.moveTo(x - w, y + 4); c.quadraticCurveTo(mx - w * .6, my, tx, ty); c.quadraticCurveTo(mx + w * .7, my, x + w, y + 4); c.fill(); }
}
// 一棵分杈的树：tips 收集枝梢。桃、枫、枯树都用它
function tree(c, x, y, s, col, seed, o = {}) {
  c.fillStyle = col; const tips = [], sp = o.spread ?? .42, sway = Math.sin(T * 1.3 + x * .003) * (o.sway ?? .02);
  const grow = (p, a, l, w, d) => { const q = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l], mid = [(p[0] + q[0]) / 2 + Math.sin(a) * l * .12, (p[1] + q[1]) / 2 - Math.cos(a) * l * .12]; taper(c, [p, mid, q], w, w * .62); if (d > 0) { grow(q, a - sp - hash(seed + d * 7 + tips.length) * .3 + sway, l * .74, w * .62, d - 1); grow(q, a + sp * .9 + hash(seed + d * 11 + tips.length) * .3 + sway, l * .72, w * .6, d - 1); if (o.three && d > 1) grow(q, a + (hash(seed + d) - .5) * .3, l * .6, w * .5, d - 2); } else tips.push(q); if (d < (o.depth ?? 3)) tips.push(mid); };
  grow([x, y + 12], -1.5 + (hash(seed) - .5) * .25, (o.len ?? 95) * s, (o.w ?? 11) * s, o.depth ?? 3);
  return tips;
}
function peach(c, x, y, s, col, seed) {
  const tips = tree(c, x, y, s, col, seed);
  c.fillStyle = '#f4607a'; tips.forEach(([px, py], i) => { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i; blob(c, px + Math.cos(a) * 6.5 * s, py + Math.sin(a) * 6.5 * s, 5.2 * s, 3.6 * s, a); } });
  hole(c, c => tips.forEach(([px, py]) => disc(c, px, py, 2.1 * s)));
}
// 枫：枝梢上一簇簇红黄的玻璃纸叶子
const LEAFCOL = ['#f0502a', '#f9a52e', '#d8301f', '#ffc63e', '#e8702a'];
function leaf(c, x, y, r, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? r * .42 : r * (i === 0 ? 1.15 : .95); i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.restore(); }
function maple(c, x, y, s, col, seed) {
  const tips = tree(c, x, y, s, col, seed, { len: 120, w: 15, three: true, spread: .5 });
  tips.forEach(([px, py], i) => { for (let k = 0; k < 5; k++) { c.fillStyle = LEAFCOL[(i + k + seed) % 5]; const a = hash(seed + i * 5 + k) * TAU, d = (8 + 22 * hash(seed + i * 9 + k)) * s; leaf(c, px + Math.cos(a) * d, py + Math.sin(a) * d * .8 - 4 * s, (11 + 6 * hash(i + k)) * s, a + Math.sin(T * 2 + i) * .15); } });
}
function pine(c, x, y, s, col, seed) {
  c.fillStyle = col; taper(c, bez([x, y + 10], [x + 8 * s, y - 50 * s], [x - 14 * s, y - 100 * s], [x + 6 * s, y - 170 * s], 8), 8 * s, 3 * s);
  for (let i = 0; i < 5; i++) { const yy = y - (60 + i * 28) * s, w = (70 - i * 9) * s, dx = (i % 2 ? 1 : -1) * (14 + 10 * hash(seed + i)) * s; blob(c, x + dx, yy, w, 9 * s, (i % 2 ? -1 : 1) * .08); blob(c, x + dx * 1.6, yy + 5 * s, w * .6, 6 * s); }
}
function lotus(c, x, y, s, col, seed) {
  c.fillStyle = col; const h = (70 + 90 * hash(seed)) * s, sw = Math.sin(T * 1.6 + seed) * 6 * s, tx = x + sw, ty = y - h;
  taper(c, [[x, y + 10], [x + sw * .3, y - h * .5], [tx, ty]], 2.6 * s, 1.8 * s);
  if (hash(seed + 5) < .62) { c.save(); c.translate(tx, ty); c.rotate(-.12 + sw * .004); blob(c, 0, 0, (58 + 34 * hash(seed + 2)) * s, 13 * s); hole(c, c => { c.lineWidth = 1.6 * s; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(i * 15 * s, (i % 2 ? -9 : 9) * s); c.stroke(); } }); c.restore(); }
  else { c.fillStyle = '#f77fa0'; for (let i = -2; i <= 2; i++) { c.save(); c.translate(tx, ty); c.rotate(i * .42); poly(c, [[-7 * s, 0], [0, -34 * s], [7 * s, 0], [0, 5 * s]]); c.restore(); } c.fillStyle = '#ffd35a'; disc(c, tx, ty - 4 * s, 4 * s); }
}
function bamboo(c, x, y, s, col, seed) {
  c.fillStyle = col;
  for (let k = 0; k < 4; k++) { const bx = x + (k - 1.5) * 34 * s + 20 * hash(seed + k), hgt = (330 + 220 * hash(seed + k * 3)) * s, lean = (hash(seed + k * 7) - .5) * 60 * s + Math.sin(T * 1.2 + k + seed) * 8 * s;
    for (let j = 0; j < 9; j++) { const a = j / 9, b = (j + .93) / 9; taper(c, [[bx + lean * a * a, y - hgt * a], [bx + lean * b * b, y - hgt * b]], (5.5 - 2.6 * a) * s, (5.2 - 2.6 * b) * s); if (j > 3) for (const sd of [-1, 1]) { const lx = bx + lean * b * b, ly = y - hgt * b; for (let q = 0; q < 3; q++) { c.save(); c.translate(lx, ly); c.rotate(sd * (.5 + q * .35) + .9 * sd + Math.sin(T * 2 + j + q) * .06); blob(c, sd * 26 * s, 0, 26 * s, 4.2 * s); c.restore(); } } } }
}
// 拱桥：三孔
function bridge(c, x, y, s, col) {
  c.fillStyle = col; const L = 560 * s, hgt = 150 * s, P = [];
  for (let i = 0; i <= 30; i++) { const k = i / 30; P.push([x + (k - .5) * L, y - hgt * Math.sin(Math.PI * k) - 16 * s]); }
  poly(c, [...P, [x + L / 2, y + 40], [x - L / 2, y + 40]]);
  for (let i = 1; i < 30; i += 2) { const [px, py] = P[i]; c.fillRect(px - 2.5 * s, py - 30 * s, 5 * s, 32 * s); }
  c.lineWidth = 5 * s; c.strokeStyle = col; c.beginPath(); P.forEach(([px, py], i) => i ? c.lineTo(px, py - 28 * s) : c.moveTo(px, py - 28 * s)); c.stroke();
  hole(c, c => { for (const [dx, r] of [[-150, 54], [0, 84], [150, 54]]) { c.beginPath(); c.arc(x + dx * s, y + 34, r * s, Math.PI, 0); c.fill(); } });
}
function geese(c, x, y, s, col) { c.fillStyle = col; for (let i = -4; i <= 4; i++) { const gx = x - Math.abs(i) * 46 * s, gy = y + i * 22 * s, f = Math.sin(T * 6 + i) * 9 * s; poly(c, [[gx + 14 * s, gy], [gx - 2 * s, gy - 3 * s], [gx - 12 * s, gy - 12 * s - f], [gx - 4 * s, gy + 1 * s], [gx - 13 * s, gy + 11 * s + f], [gx + 2 * s, gy + 3 * s]]); } }
// 随风飘的东西：每格 n 个，往左下飘。fn(c, x, y, i, 旋转)
function drift(c, x0, x1, step, n, vx, vy, seed, fn) {
  const dx = T * vx; cells(x0 + dx, x1 + dx, step, (ci, cx) => { for (let j = 0; j < n; j++) { const id = ci * 131 + j * 17 + seed, px = cx + hash(id) * step - dx + Math.sin(T * 1.7 + id) * 26, py = ((hash(id + 3) * H * 1.3 + T * vy * (.7 + .6 * hash(id + 5))) % (H * 1.3)) - H * .15; fn(c, px, py, id, T * (1.5 + 3 * hash(id + 9)) + id); } });
}

// ---------- 四季 ----------
const SEASON = {
  spring: {
    pal: ['#fffdf0', '#fff0c8', '#ffd596', '#f6a47a', '#b55c80', '#2a1024'], T: ['#f7e6c6', '#f3c9b0', '#b5cf96', '#7aa870', '#2f4426', '#10180e'], rim: '#ffd9a0',
    L: [
      (c, x0, x1, S) => cells(x0, x1, 620, (i, x) => cloud(c, x + 200 * hash(i), 150 + 190 * hash(i + 40), .8 + .7 * hash(i + 9), S.T[0])),
      (c, x0, x1, S) => ridge(c, x0, x1, { base: 640, amp: 420, wl: 520, seed: 3, col: S.T[0] }),
      (c, x0, x1, S) => { ridge(c, x0, x1, { base: 760, amp: 330, wl: 360, seed: 17, col: S.T[1] }); cells(x0, x1, 1500, (i, x) => pavilion(c, x + 300, 640 - 60 * hash(i), 1.1, S.T[1])); cells(x0, x1, 760, (i, x) => cloud(c, x + 300 * hash(i + 5), 300 + 120 * hash(i + 70), .55, S.T[1])); },
      (c, x0, x1, S) => {
        ridge(c, x0, x1, { base: 850, amp: 210, wl: 300, seed: 41, col: S.T[2] });
        cells(x0, x1, 560, (i, x) => peach(c, x + 240 * hash(i + 3), 800 - 30 * hash(i), 1.25 + .5 * hash(i + 1), S.T[3], i * 13));
        cells(x0, x1, 900, (i, x) => { for (let j = 0; j < 3; j++) swallow(c, x + 300 * hash(i * 5 + j) + 40 * Math.sin(T * .7 + j), 230 + 170 * hash(i * 7 + j) + 18 * Math.sin(T * 1.3 + j * 2 + i), 1.5 + .5 * hash(j + i), T * 11 + j * 2, S.T[4]); });
      },
      (c, x0, x1, S) => { cells(x0, x1, 1250, (i, x) => willow(c, x + 380 * hash(i + 2), GY - 6, 1.55 + .35 * hash(i), S.T[3], i * 31)); ridge(c, x0, x1, { base: GY + 18, amp: 34, wl: 420, seed: 77, col: S.T[3] }); },
    ],
    ground(c, x0, x1, S) { ridge(c, x0, x1, { base: GY + 12, amp: 16, wl: 260, seed: 5, col: S.T[4] }); c.fillStyle = S.T[4]; cells(x0, x1, 84, (i, x) => tuft(c, x + 60 * hash(i), GY + 4, .55 + .5 * hash(i + 8), i, 5)); },
    fg(c, x0, x1, S) { ridge(c, x0, x1, { base: H * .985, amp: 50, wl: 380, seed: 9, col: S.T[5] }); c.fillStyle = S.T[5]; cells(x0, x1, 150, (i, x) => tuft(c, x + 100 * hash(i + 4), H * .975, 1.5 + 1.3 * hash(i + 2), i + 300, 8)); },
    air(a) { layer(1.25, 0, (c, x0, x1) => { c.fillStyle = '#f7708a'; drift(c, x0, x1, 300, 3, 60, 70, 11, (c, x, y, id, r) => blob(c, x, y, 7, 4, r)); }, { a, fibre: .2 }); },
  },
  summer: {
    pal: ['#fffff2', '#f0ffd6', '#b4ecc0', '#52b8a8', '#1f7088', '#06202e'], T: ['#eaf6dc', '#b2dcc4', '#74bea6', '#3e9486', '#17454a', '#061a1e'], rim: '#d8ffd0',
    L: [
      (c, x0, x1, S) => cells(x0, x1, 760, (i, x) => cloud(c, x + 260 * hash(i + 1), 170 + 150 * hash(i + 44), 1.4 + 1 * hash(i + 19), S.T[0])),
      (c, x0, x1, S) => ridge(c, x0, x1, { base: 700, amp: 560, wl: 430, seed: 53, col: S.T[0] }),
      (c, x0, x1, S) => { ridge(c, x0, x1, { base: 770, amp: 300, wl: 330, seed: 67, col: S.T[1] }); cells(x0, x1, 1300, (i, x) => pagoda(c, x + 420, 660 - 50 * hash(i + 3), 1.25, S.T[1])); },
      (c, x0, x1, S) => { ridge(c, x0, x1, { base: 840, amp: 150, wl: 340, seed: 81, col: S.T[2] }); cells(x0, x1, 620, (i, x) => bamboo(c, x + 260 * hash(i + 6), 820, 1.25 + .3 * hash(i), S.T[2], i * 7)); },
      (c, x0, x1, S) => { cells(x0, x1, 1700, (i, x) => bridge(c, x + 500, GY + 4, 1.5, S.T[3])); c.fillStyle = S.T[3]; c.fillRect(x0, GY + 6, x1 - x0, H); cells(x0, x1, 150, (i, x) => lotus(c, x + 110 * hash(i + 9), GY + 12, 1.3 + .5 * hash(i + 2), S.T[3], i * 3 + 1)); },
    ],
    ground(c, x0, x1, S) { ridge(c, x0, x1, { base: GY + 12, amp: 12, wl: 300, seed: 15, col: S.T[4] }); c.fillStyle = S.T[4]; cells(x0, x1, 120, (i, x) => tuft(c, x + 80 * hash(i + 1), GY + 5, .7 + .8 * hash(i + 3), i + 50, 6)); },
    fg(c, x0, x1, S) { ridge(c, x0, x1, { base: H * .99, amp: 40, wl: 420, seed: 19, col: S.T[5] }); cells(x0, x1, 330, (i, x) => lotus(c, x + 200 * hash(i + 4), H * 1.16, 2 + .6 * hash(i + 2), S.T[5], i * 5 + 2)); c.fillStyle = S.T[5]; cells(x0, x1, 260, (i, x) => tuft(c, x + 100 * hash(i + 7), H * .98, 2 + 1.2 * hash(i + 1), i + 700, 6)); },
    air() {},
  },
  autumn: {
    pal: ['#fff8e0', '#ffe09a', '#ffa64c', '#e8552c', '#8c2244', '#280a1c'], T: ['#ffe4b4', '#f7b478', '#e37e40', '#b0482e', '#4e1a18', '#190707'], rim: '#ffc070',
    L: [
      (c, x0, x1, S) => { cells(x0, x1, 900, (i, x) => { c.fillStyle = S.T[0]; blob(c, x + 300 * hash(i), 160 + 140 * hash(i + 4), 260 + 120 * hash(i + 2), 16); blob(c, x + 300 * hash(i) + 140, 190 + 140 * hash(i + 4), 180, 11); }); cells(x0, x1, 1900, (i, x) => geese(c, x + 600, 260 + 60 * hash(i), .8, S.T[2])); },
      (c, x0, x1, S) => ridge(c, x0, x1, { base: 720, amp: 620, wl: 300, seed: 103, col: S.T[0], jag: 60, jw: 90 }),
      (c, x0, x1, S) => { ridge(c, x0, x1, { base: 780, amp: 380, wl: 260, seed: 117, col: S.T[1], jag: 50, jw: 70 }); cells(x0, x1, 520, (i, x) => pine(c, x + 200 * hash(i + 5), 700 - 240 * (fbm((x + 200 * hash(i + 5)) / 260, 117) - .25) * .9, 1.1 + .4 * hash(i), S.T[1], i)); },
      (c, x0, x1, S) => { ridge(c, x0, x1, { base: 850, amp: 190, wl: 320, seed: 131, col: S.T[2] }); cells(x0, x1, 430, (i, x) => maple(c, x + 200 * hash(i + 8), 800, 1.1 + .5 * hash(i + 1), S.T[2], i * 3)); },
      (c, x0, x1, S) => { cells(x0, x1, 980, (i, x) => maple(c, x + 380 * hash(i + 12), GY, 2 + .5 * hash(i), S.T[3], i * 5 + 1)); ridge(c, x0, x1, { base: GY + 18, amp: 40, wl: 300, seed: 141, col: S.T[3], jag: 14, jw: 40 }); },
    ],
    ground(c, x0, x1, S) { ridge(c, x0, x1, { base: GY + 12, amp: 18, wl: 200, seed: 25, col: S.T[4], jag: 8, jw: 30 }); c.fillStyle = S.T[4]; cells(x0, x1, 110, (i, x) => tuft(c, x + 70 * hash(i + 2), GY + 4, .5 + .5 * hash(i + 6), i + 90, 5, 2.2)); },
    fg(c, x0, x1, S) { ridge(c, x0, x1, { base: H * .985, amp: 60, wl: 300, seed: 29, col: S.T[5], jag: 20, jw: 50 }); c.fillStyle = S.T[5]; cells(x0, x1, 170, (i, x) => tuft(c, x + 100 * hash(i + 5), H * .975, 1.6 + 1.2 * hash(i + 3), i + 500, 7, 2.4)); },
    air(a) { layer(1.3, 0, (c, x0, x1) => drift(c, x0, x1, 260, 3, 420, 150, 21, (c, x, y, id, r) => { c.fillStyle = LEAFCOL[id % 5 < 0 ? 0 : Math.abs(id) % 5]; leaf(c, x, y, 13 + 8 * hash(id), r); }), { a, fibre: .2 }); },
  },
  winter: {
    pal: ['#f6faff', '#d6e4f6', '#98b6dc', '#5574b0', '#2c4078', '#0a1028'], T: ['#e9eff9', '#c3d1e8', '#97abd0', '#687ea6', '#8ea3c8', '#0d1224'], rim: '#e8f2ff',
    L: [
      (c, x0, x1, S) => cells(x0, x1, 1100, (i, x) => { c.fillStyle = S.T[0]; blob(c, x + 400 * hash(i + 3), 240 + 120 * hash(i), 320, 22); blob(c, x + 400 * hash(i + 3) - 160, 270 + 120 * hash(i), 200, 14); }),
      (c, x0, x1, S) => ridge(c, x0, x1, { base: 700, amp: 520, wl: 380, seed: 203, col: S.T[0], jag: 30, jw: 110 }),
      (c, x0, x1, S) => { ridge(c, x0, x1, { base: 790, amp: 280, wl: 400, seed: 217, col: S.T[1] }); cells(x0, x1, 1700, (i, x) => pagoda(c, x + 700, 690 - 40 * hash(i + 3), 1.05, S.T[1], 4)); },
      (c, x0, x1, S) => { ridge(c, x0, x1, { base: 850, amp: 150, wl: 420, seed: 231, col: S.T[2] }); cells(x0, x1, 380, (i, x) => tree(c, x + 220 * hash(i + 2), 815, 1.2 + .7 * hash(i + 4), S.T[2], i * 11, { depth: 4, len: 100, w: 9, three: true })); },
      (c, x0, x1, S) => { cells(x0, x1, 900, (i, x) => tree(c, x + 420 * hash(i + 9), GY, 2.3 + .6 * hash(i), S.T[3], i * 17 + 3, { depth: 4, len: 110, w: 13, three: true, spread: .5 })); ridge(c, x0, x1, { base: GY + 22, amp: 46, wl: 520, seed: 241, col: S.T[3] }); },
    ],
    ground(c, x0, x1, S) { ridge(c, x0, x1, { base: GY + 14, amp: 22, wl: 480, seed: 35, col: S.T[4] }); },
    fg(c, x0, x1, S) { ridge(c, x0, x1, { base: H * .975, amp: 70, wl: 600, seed: 39, col: S.T[5] }); cells(x0, x1, 520, (i, x) => tree(c, x + 300 * hash(i + 5), H * 1.0, 1.5 + .8 * hash(i), S.T[5], i * 7 + 2, { depth: 3, len: 80, w: 7, three: true })); },
    air(a) {
      const snow = (k, n, r, blur, al) => glow(k, (c, x0, x1) => { c.fillStyle = '#ffffff'; drift(c, x0, x1, 240, n, 26, 90 + 50 * k, 31 + k * 7, (c, x, y, id) => disc(c, x, y, r * (.6 + .8 * hash(id + 1)))); }, { a: a * al, add: true, blur, halo: .5, hb: 6 });
      snow(.6, 4, 3, 0, .7); snow(1.5, 2, 6.5, 1.6, .8);
    },
  },
};
// 雷雨：夏天的景，换一身颜色
SEASON.storm = Object.assign({}, SEASON.summer, { pal: ['#f2f4ff', '#c6d0f6', '#7f92d8', '#4552a4', '#222a66', '#070818'], T: ['#cfd6f0', '#9aa6d8', '#6c78b8', '#454e8e', '#1a1e48', '#06071a'], rim: '#d0d8ff',
  air(a) { glow(1.35, (c, x0, x1) => { c.strokeStyle = 'rgba(214,226,255,.55)'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); drift(c, x0, x1, 200, 9, 520, 1900, 41, (c, x, y) => { c.moveTo(x, y); c.lineTo(x - 22, y + 74); }); c.stroke(); }, { a, add: true }); } });
const GOLDPAL = ['#ffffff', '#fff6cc', '#ffd880', '#ffa060', '#d4548c', '#3c1040'];

// 断崖：地面上挖掉一段。gap = [xa, xb]（角色层坐标）
function chasm(c, k, gap, y0) { if (!gap) return; const [a, b] = [gap[0] * k, gap[1] * k]; hole(c, c => poly(c, [[a - 10, y0 - 60], [a + 26, y0 + 20], [a + 8, y0 + 90], [a + 60, y0 + 200], [a + 40, H * 2], [b - 50, H * 2], [b - 70, y0 + 210], [b - 16, y0 + 100], [b - 34, y0 + 30], [b + 8, y0 - 60]])); }

// 画一整幅灯里的景。A、B 两季按 k 化开；o.cast(c) 画角色层；o.far() 远景里的东西；o.light() 自己发光的东西；o.gap 断崖
function interior(A, B, k, o = {}) {
  backlight(); flameCore(FX, FLAME.x, FLAME.y, Math.sqrt(LAMP.cam.z));
  const two = k > .004 && B && B !== A, a0 = two ? 1 - k : 1;
  const each = (fn) => { fn(A, a0); if (two) fn(B, k); };
  for (let i = 0; i < 5; i++) { each((S, a) => layer(LK[i], a === a0 ? LB[i] : 0, (c, x0, x1) => S.L[i](c, x0, x1, S), { seed: i + 1, rim: i >= 3 ? .2 : 0, rimCol: S.rim, a })); if (i === 1 && o.far) o.far(); }
  each((S, a) => layer(1, a === a0 ? 2.2 : 0, (c, x0, x1) => { S.ground(c, x0, x1, S); chasm(c, 1, o.gap, GY); }, { seed: 7, rim: .3, rimCol: S.rim, fb: 3, a }));
  if (o.cast) layer(1, 0, o.cast, { seed: 9, fb: 3, fibre: .35 });
  if (o.light) o.light();
  each((S, a) => S.air(a * (o.air ?? 1)));
  if (o.airs) o.airs();
  each((S, a) => layer(1.7, a === a0 ? 1.4 : 0, (c, x0, x1) => { S.fg(c, x0, x1, S); chasm(c, 1.7, o.gap, H * .93); }, { seed: 8, fb: 9, a }));
  if (o.front) o.front();
}
