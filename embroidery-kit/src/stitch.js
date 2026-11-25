// 刺绣引擎：布纹和绷子（静态大图）、丝线针脚、针和线、平针/梗针/打籽的生成
const W = 1920, H = 1080;
let X, outC;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function n1(s, x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(s * 91.7 + i), hash(s * 91.7 + i + 1), u); }
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const mix = (c, d, t) => [lerp(c[0], d[0], t), lerp(c[1], d[1], t), lerp(c[2], d[2], t)];
const WHITE = [255, 250, 240];

// ---------- 曲线 ----------
function cr(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [0, 1].map(k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
}
function crClosed(pts, seg = 8) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) out.push(cr(pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n], k / seg));
  return out;
}
function crOpen(pts, seg = 10) {
  const out = [], n = pts.length, P = i => pts[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) out.push(cr(P(i - 1), P(i), P(i + 1), P(i + 2), k / seg));
  out.push(pts[n - 1]); return out;
}
// 按弧长取点：返回 {len, at(s) → [x, y, nx, ny]}
function arcPath(pts) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1];
  return {
    len, at(s) {
      s = clamp(s, 0, len); let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
      const a = pts[i - 1], b = pts[i], f = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), -dy / d, dx / d];
    }
  };
}
function ellipsePoly(cx, cy, rx, ry, rot = 0, n = 28) {
  const c = Math.cos(rot), s = Math.sin(rot), out = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; out.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return out;
}

// ---------- 针法生成 ----------
const pick = (arr, v, r, spread = .9) => arr[clamp(Math.round(v * (arr.length - 1) + (r - .5) * spread), 0, arr.length - 1)];

// 平针（缎面）+ 长短针：多边形内按角度 ang 排平行的线，长线按 maxLen 切开，相邻行错半格
function satin(poly, ang, o) {
  const { gap = 2.6, maxLen = 22, w = 3.1, seed = 1, tag = '', col } = o;
  const c = Math.cos(ang), s = Math.sin(ang), rp = poly.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
  const ys = rp.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), out = [];
  let row = 0, cnt = 0;
  for (let y = y0 + gap * .5; y < y1; y += gap, row++) {
    const yy = y + (hash(seed + row * .37) - .5) * gap * .25, xs = [];
    for (let i = 0; i < rp.length; i++) {
      const a = rp[i], b = rp[(i + 1) % rp.length];
      if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const x0 = xs[k] + (hash(seed * 3 + row) - .5) * .9, x1 = xs[k + 1] + (hash(seed * 5 + row) - .5) * .9, L = x1 - x0;
      if (L < 1.5) continue;
      const n = Math.max(1, Math.ceil(L / maxLen)), sl = L / n, shift = (row % 2 ? .5 : 0) + (hash(seed * 7 + row) - .5) * .3, cuts = [x0];
      for (let j = 1; j <= n; j++) { const q = (j - shift) * sl; if (q > 3 && q < L - 3) cuts.push(x0 + q); }
      cuts.push(x1);
      for (let j = 0; j + 1 < cuts.length; j++) {
        const xa = cuts[j] - .7, xb = cuts[j + 1] + .7, mx = (xa + xb) / 2;
        const back = (x, y) => [x * c - y * s, x * s + y * c], A = back(xa, yy), B = back(xb, yy), M = back(mx, yy);
        const r1 = hash(seed * 11.3 + cnt * 1.37), r2 = hash(seed * 13.1 + cnt * 2.11); cnt++;
        out.push({ kind: 'satin', a: A, b: B, w, ang, tag, col: rgb(col(M[0], M[1], r1, r2)), r: r1 });
      }
    }
  }
  return out;
}
// 梗针：沿路径一针压半针，几行并排出粗细
function stem(pts, o) {
  const { len = 12, w = 3.2, rows = [0], taper = () => 1, seed = 1, tag = '', col } = o, P = arcPath(pts), out = [];
  rows.forEach((off, ri) => {
    let k = 0;
    for (let s = 0; s < P.len - len * .4; s += len * .5, k++) {
      const s1 = Math.min(P.len, s + len), p0 = P.at(s), p1 = P.at(s1), pm = P.at((s + s1) / 2), tp = taper((s + s1) / 2 / P.len), oo = off * tp;
      const A = [p0[0] + pm[2] * (oo + w * .35 * tp), p0[1] + pm[3] * (oo + w * .35 * tp)], B = [p1[0] + pm[2] * (oo - w * .35 * tp), p1[1] + pm[3] * (oo - w * .35 * tp)];
      const r1 = hash(seed * 17.7 + ri * 31 + k * 1.91), r2 = hash(seed * 19.3 + ri * 7 + k * 2.7);
      out.push({ kind: 'stem', a: A, b: B, w: w * (.75 + .25 * tp), ang: Math.atan2(B[1] - A[1], B[0] - A[0]), tag, col: rgb(col(s / P.len, ri, r1, r2)), r: r1 });
    }
  });
  return out;
}
function knot(x, y, rad, col, tag = '', seed = 1) { return { kind: 'knot', a: [x, y], b: [x, y], w: rad, ang: 0, tag, col: rgb(col), r: hash(seed) }; }

// ---------- 画针脚 ----------
const LIGHT = -2.3;   // 光从左上来
function strokeLine(c, a, b) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
// A、B 是变换后的两端，k 是缩放
function drawStitch(c, s, A, B, k = 1) {
  const w = s.w * k, col = s.col;
  if (s.kind === 'knot') {
    const [x, y] = A, r = w;
    c.fillStyle = 'rgba(60,40,25,.35)'; c.beginPath(); c.arc(x + r * .25, y + r * .35, r * 1.05, 0, 7); c.fill();
    const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.05);
    g.addColorStop(0, css(mix(col, WHITE, .45))); g.addColorStop(.55, css(col)); g.addColorStop(1, css(mul(col, .62)));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.strokeStyle = css(mix(col, WHITE, .35), .5); c.lineWidth = r * .22;
    c.beginPath(); c.arc(x, y, r * .55, s.r * 6, s.r * 6 + 2.2); c.stroke();
    c.beginPath(); c.arc(x, y, r * .8, s.r * 6 + 3, s.r * 6 + 4.6); c.stroke();
    return;
  }
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const sheen = .5 + .5 * Math.cos(2 * (Math.atan2(dy, dx) - LIGHT));
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(70,48,28,.26)'; c.lineWidth = w + .9 * k;
  strokeLine(c, [A[0] + .7 * k, A[1] + 1 * k], [B[0] + .7 * k, B[1] + 1 * k]);
  const g = c.createLinearGradient(A[0], A[1], B[0], B[1]), hp = .35 + s.r * .3;
  const dark = mul(col, .7), mid = mul(col, .93 + .1 * sheen), hi = mix(col, WHITE, .1 + .32 * sheen);
  g.addColorStop(0, css(dark)); g.addColorStop(Math.min(.2, hp * .5), css(mid)); g.addColorStop(hp, css(hi)); g.addColorStop(Math.max(.8, hp + .2), css(mid)); g.addColorStop(1, css(dark));
  c.strokeStyle = g; c.lineWidth = w; strokeLine(c, A, B);
  // 丝线的细绒：两道亮丝一道暗丝
  c.lineWidth = w * .16;
  c.strokeStyle = css(hi, .4);
  strokeLine(c, [A[0] + nx * w * .26, A[1] + ny * w * .26], [B[0] + nx * w * .26, B[1] + ny * w * .26]);
  c.strokeStyle = css(mix(hi, WHITE, .3), .28);
  strokeLine(c, [A[0] - nx * w * .18, A[1] - ny * w * .18], [B[0] - nx * w * .18, B[1] - ny * w * .18]);
  c.strokeStyle = css(dark, .3); c.lineWidth = w * .1;
  strokeLine(c, [A[0] - nx * w * .38, A[1] - ny * w * .38], [B[0] - nx * w * .38, B[1] - ny * w * .38]);
  if (s.kind === 'stem') {   // 合股线的捻纹
    c.strokeStyle = css(hi, .32); c.lineWidth = w * .14;
    const ux = dx / L, uy = dy / L, step = w * .85;
    c.beginPath();
    for (let d = step * .6; d < L - step * .3; d += step) {
      c.moveTo(A[0] + ux * d - nx * w * .4 - ux * w * .3, A[1] + uy * d - ny * w * .4 - uy * w * .3);
      c.lineTo(A[0] + ux * d + nx * w * .4 + ux * w * .3, A[1] + uy * d + ny * w * .4 + uy * w * .3);
    }
    c.stroke();
  }
}

// 针：入布点 E，dir 指向针鼻，d 是扎进去的比例，h 是离布高度（影子错开）
const NEEDLE_LEN = 108, NEEDLE_DIR = [Math.cos(-.95), Math.sin(-.95)];
function needleGeom(E, d) {
  const [ux, uy] = NEEDLE_DIR;
  return { base: E, eye: [E[0] + ux * NEEDLE_LEN * (1 - d), E[1] + uy * NEEDLE_LEN * (1 - d)], vis: 1 - d };
}
function drawThread(c, pts, col, wd, h) {
  if (pts.length < 2) return;
  const path = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.translate(h * .5, h * .7); c.strokeStyle = `rgba(50,35,20,${.22 * Math.max(.25, 1 - h / 60)})`; c.lineWidth = wd * 1.4; path(); c.stroke(); c.restore();
  c.strokeStyle = css(col); c.lineWidth = wd; path(); c.stroke();
  c.strokeStyle = css(mix(col, WHITE, .4), .45); c.lineWidth = wd * .35; path(); c.stroke();
}
function drawNeedle(c, E, d, h) {
  const { eye } = needleGeom(E, d), [ux, uy] = NEEDLE_DIR, nx = -uy, ny = ux;
  const tipLift = [E[0] - ux * 2, E[1] - uy * 2];
  // 影子：离布越高错得越远越虚
  c.save(); c.filter = `blur(${(1.5 + h * .12).toFixed(1)}px)`; c.strokeStyle = `rgba(40,28,15,${(.38 * Math.max(.3, 1 - h / 70)).toFixed(3)})`;
  c.lineWidth = 2.6; c.lineCap = 'round'; strokeLine(c, [tipLift[0] + h * .55, tipLift[1] + h * .75], [eye[0] + h * .55 + 6, eye[1] + h * .75 + 8]); c.restore();
  const g = c.createLinearGradient(E[0] + nx * 1.6, E[1] + ny * 1.6, E[0] - nx * 1.6, E[1] - ny * 1.6);
  g.addColorStop(0, '#5d6066'); g.addColorStop(.35, '#f4f6f8'); g.addColorStop(.6, '#b9bec5'); g.addColorStop(1, '#55585e');
  c.strokeStyle = g; c.lineCap = 'round';
  // 针尖细、针身粗一点
  c.lineWidth = 1.3; strokeLine(c, tipLift, [lerp(tipLift[0], eye[0], .18), lerp(tipLift[1], eye[1], .18)]);
  c.lineWidth = 2.3; strokeLine(c, [lerp(tipLift[0], eye[0], .15), lerp(tipLift[1], eye[1], .15)], eye);
  // 针鼻
  c.strokeStyle = '#6a6d73'; c.lineWidth = .7;
  c.beginPath(); c.ellipse(eye[0] - ux * 5, eye[1] - uy * 5, 4, .7, Math.atan2(uy, ux), 0, 7); c.stroke();
  return [eye[0] - ux * 5, eye[1] - uy * 5];
}

// ---------- 布和绷子（静态大图，世界坐标） ----------
const WB = { x0: -1120, y0: -800, x1: 1120, y1: 700 }, FS = 2.2, PITCH = 3.3, R_IN = 440, R_OUT = 476;
let fabC, fabSmall, grainC, shadowC;
function makeFabric(patternLines) {
  const w = Math.round((WB.x1 - WB.x0) * FS), h = Math.round((WB.y1 - WB.y0) * FS);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'), id = c.createImageData(w, h), D = id.data;
  const base = [234, 223, 201], wood0 = [200, 154, 102], wood1 = [140, 94, 53], LX = .6, LY = .75;
  const i0 = Math.floor(WB.x0 / PITCH) - 2, j0 = Math.floor(WB.y0 / PITCH) - 2, nI = Math.ceil((WB.x1 - WB.x0) / PITCH) + 6, nJ = Math.ceil((WB.y1 - WB.y0) / PITCH) + 6;
  const warpB = new Float32Array(nI), weftB = new Float32Array(nJ);
  const rw = mulberry(17);
  for (let i = 0; i < nI; i++) warpB[i] = .95 + .06 * rw();
  for (let j = 0; j < nJ; j++) weftB[j] = .95 + .06 * rw();
  let p = 0;
  for (let py = 0; py < h; py++) {
    const wy = WB.y0 + (py + .5) / FS, v = wy / PITCH, j = Math.floor(v), fv = v - j;
    for (let px = 0; px < w; px++, p += 4) {
      const wx = WB.x0 + (px + .5) / FS, u = wx / PITCH, i = Math.floor(u), fu = u - i, over = ((i + j) & 1) === 0;
      const ac = over ? fu : fv, al = over ? fv : fu;
      const tb = over ? warpB[i - i0] * (.96 + .08 * n1(i, wy / 31)) : weftB[j - j0] * (.96 + .08 * n1(j + 500, wx / 29)) * .975;
      const prof = Math.sqrt(4 * ac * (1 - ac)), dip = .82 + .18 * 4 * al * (1 - al);
      let b = (.74 + .28 * prof * dip) * tb;
      const r = Math.hypot(wx, wy), dx = wx / (r || 1), dy = wy / (r || 1), facing = dx * LX + dy * LY;
      b *= 1.07 - .1 * clamp((wx * .8 + wy) / 1500 + .5);
      let R = base[0] * b, G = base[1] * b, B = base[2] * b;
      if (r > R_IN - 40 && r <= R_IN) { const sh = sstep(R_IN - 30, R_IN, r) * (.18 + .55 * clamp(-facing + .3)); R *= 1 - sh; G *= 1 - sh; B *= 1 - sh * .9; }
      if (r > R_IN && r < R_OUT) {
        const t = (r - R_IN) / (R_OUT - R_IN), ang = Math.atan2(wy, wx), q = (2 * t - 1) * .85, nz = Math.sqrt(1 - q * q);
        const shade = .62 + .5 * clamp(-facing * q * .9 + nz * .75), grain = .5 + .5 * Math.sin(r * .9 + 5 * n1(7, ang * 9) + 2 * n1(8, ang * 40)), streak = n1(9, ang * 330 + t * 3);
        const wc = mix(wood0, wood1, grain * .55 + streak * .35);
        R = wc[0] * shade; G = wc[1] * shade; B = wc[2] * shade;
        const rim = Math.min(t, 1 - t) < .06 ? .82 : 1; R *= rim; G *= rim; B *= rim;
      } else if (r >= R_OUT) {
        const ang = Math.atan2(wy, wx), fold = Math.sin(ang * 11 + 1.6 * Math.sin(ang * 3 + 1) + r * .012), f2 = Math.sin(ang * 23 + r * .021 + 2);
        let k = .84 * (1 + (.075 * fold + .03 * f2) * sstep(R_OUT + 10, R_OUT + 150, r));
        k *= 1 - sstep(R_OUT + 40, R_OUT, r) * clamp(.25 + .75 * facing) * .5;
        R *= k; G *= k; B *= k;
      }
      D[p] = R; D[p + 1] = G; D[p + 2] = B; D[p + 3] = 255;
    }
  }
  c.putImageData(id, 0, 0);
  c.setTransform(FS, 0, 0, FS, -WB.x0 * FS, -WB.y0 * FS);
  // 水消笔描的底稿
  c.strokeStyle = 'rgba(92,128,186,.55)'; c.lineWidth = 1.1; c.lineJoin = 'round'; c.lineCap = 'round';
  patternLines.forEach((ln, li) => {
    c.beginPath();
    ln.pts.forEach((q, k) => { const jx = (n1(li + 40, k * .3) - .5) * 1.2, jy = (n1(li + 90, k * .3) - .5) * 1.2; k ? c.lineTo(q[0] + jx, q[1] + jy) : c.moveTo(q[0] + jx, q[1] + jy); });
    if (ln.closed) c.closePath(); c.stroke();
  });
  drawClamp(c);
  PROPS.spools.forEach(s => spool(c, ...s));
  scissors(c, ...PROPS.scissors);
  return cv;
}
// ---------- 绷子外的道具：几轴丝线、一把铜剪刀 ----------
const PROPS = {
  spools: [[640, 250, .35, '#2f4590'], [760, 380, -.4, '#b2532b'], [585, 425, 1.25, '#d9898f']],
  scissors: [-700, 330, -.55]
};
function spool(c, x, y, rot, hex) {
  const col = rgb(hex);
  c.save(); c.translate(x, y); c.rotate(rot);
  c.save(); c.filter = 'blur(7px)'; c.fillStyle = 'rgba(40,25,10,.4)'; c.beginPath(); c.roundRect(-56, -26, 124, 66, 10); c.fill(); c.restore();
  const g = c.createLinearGradient(0, -25, 0, 25);
  g.addColorStop(0, css(mul(col, .62))); g.addColorStop(.3, css(mix(col, WHITE, .32))); g.addColorStop(.55, css(col)); g.addColorStop(1, css(mul(col, .5)));
  c.fillStyle = g; c.fillRect(-46, -25, 92, 50);
  c.lineWidth = .8;
  for (let k = 0, xx = -46; xx < 46; xx += 2.1, k++) {
    c.strokeStyle = k % 2 ? css(mul(col, .7), .45) : css(mix(col, WHITE, .5), .22);
    strokeLine(c, [xx, -25], [Math.min(46, xx + 2.5), 25]);
  }
  [-58, 46].forEach(x0 => {
    const w = c.createLinearGradient(0, -32, 0, 32); w.addColorStop(0, '#e2bd8a'); w.addColorStop(.35, '#c8975e'); w.addColorStop(1, '#7a5230');
    c.fillStyle = w; c.beginPath(); c.roundRect(x0, -32, 12, 64, 4); c.fill();
    c.strokeStyle = 'rgba(70,40,15,.5)'; c.lineWidth = .8; c.stroke();
  });
  // 散出来的线头
  c.strokeStyle = css(col); c.lineWidth = 1.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(20, 25); c.bezierCurveTo(30, 70, -40, 60, -30, 110); c.bezierCurveTo(-24, 140, 20, 130, 26, 160); c.stroke();
  c.strokeStyle = css(mix(col, WHITE, .4), .45); c.lineWidth = .6; c.stroke();
  c.restore();
}
function scissors(c, x, y, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const brass = (y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#f6dc96'); g.addColorStop(.45, '#c4923f'); g.addColorStop(1, '#5e4216'); return g; };
  c.save(); c.filter = 'blur(6px)'; c.translate(8, 10); c.fillStyle = 'rgba(40,25,10,.38)';
  c.beginPath(); c.moveTo(0, -6); c.lineTo(120, -2); c.lineTo(120, 2); c.lineTo(0, 6); c.fill();
  c.lineWidth = 8; c.strokeStyle = 'rgba(40,25,10,.38)'; [-1, 1].forEach(s => { c.beginPath(); c.arc(-62, s * 22, 18, 0, 7); c.stroke(); }); c.restore();
  [-1, 1].forEach(s => {
    const g = c.createLinearGradient(0, -6 * s, 0, 6 * s); g.addColorStop(0, '#eef1f3'); g.addColorStop(.5, '#a8adb3'); g.addColorStop(1, '#5d6268');
    c.fillStyle = g; c.beginPath(); c.moveTo(-4, 0); c.lineTo(118, s * 1.5); c.lineTo(10, s * 7); c.closePath(); c.fill();
    c.strokeStyle = brass(s * 20 - 10, s * 20 + 10); c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-4, s * 4); c.quadraticCurveTo(-30, s * 8, -45, s * 18); c.stroke();
    c.lineWidth = 6.5; c.beginPath(); c.arc(-62, s * 22, 18, 0, 7); c.stroke();
  });
  c.fillStyle = brass(-5, 5); c.beginPath(); c.arc(0, 0, 5.5, 0, 7); c.fill();
  c.restore();
}
// 窗外的叶影：低分辨率画好，放大以后自然就虚
let leafC;
function makeLeafShadow() {
  const k = .25, cv = document.createElement('canvas'); cv.width = Math.round((WB.x1 - WB.x0) * k); cv.height = Math.round((WB.y1 - WB.y0) * k);
  const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(k, 0, 0, k, -WB.x0 * k, -WB.y0 * k); c.fillStyle = '#8f857a'; c.strokeStyle = '#8f857a';
  const rnd = mulberry(77);
  const sprig = (pts, n) => {
    c.lineWidth = 9; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke();
    const P = arcPath(crOpen(pts, 8));
    for (let i = 0; i < n; i++) {
      const [x, y, nx, ny] = P.at(P.len * (.08 + .9 * i / n)), side = i % 2 ? 1 : -1, a = Math.atan2(ny, nx) * (side) + (rnd() - .5) * .6;
      c.beginPath(); c.ellipse(x + nx * side * 40, y + ny * side * 40, 58 + rnd() * 20, 20 + rnd() * 6, Math.atan2(-nx * side, ny * side) + .5 * side + (rnd() - .5) * .4, 0, 7); c.fill();
    }
  };
  sprig([[-1150, -560], [-900, -470], [-700, -330], [-560, -250]], 9);
  sprig([[-1150, -260], [-950, -180], [-820, -60]], 6);
  sprig([[-700, -820], [-640, -640], [-520, -520], [-430, -480]], 7);
  sprig([[1150, 520], [930, 470], [800, 600]], 6);
  const b = document.createElement('canvas'); b.width = cv.width; b.height = cv.height; const bc = b.getContext('2d');
  bc.filter = 'blur(4px)'; bc.drawImage(cv, 0, 0);
  return leafC = b;
}
// 远景用的预缩小版本，避免布纹缩小时出格子摩尔纹
function shrink(src, k) {
  let cur = src;
  while (cur.width * .5 >= src.width * k) {
    const n = document.createElement('canvas'); n.width = Math.round(cur.width * .5); n.height = Math.round(cur.height * .5);
    const c = n.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(cur, 0, 0, n.width, n.height); cur = n;
  }
  return cur;
}
// 绷子顶上的木耳朵和铜螺丝
function drawClamp(c) {
  const y0 = -R_OUT + 6, top = -R_OUT - 40;
  c.save(); c.filter = 'blur(5px)'; c.fillStyle = 'rgba(40,25,10,.35)'; c.fillRect(-20, top + 8, 52, 46); c.restore();
  [-13, 7].forEach(x0 => {
    const g = c.createLinearGradient(x0, 0, x0 + 14, 0); g.addColorStop(0, '#d5a873'); g.addColorStop(.5, '#b9874f'); g.addColorStop(1, '#7e5530');
    c.fillStyle = g; c.beginPath(); c.roundRect(x0, top, 14, y0 - top, 3); c.fill();
    c.strokeStyle = 'rgba(60,35,15,.5)'; c.lineWidth = .8; c.stroke();
  });
  const sy = top + 14, g = c.createLinearGradient(0, sy - 5, 0, sy + 5);
  g.addColorStop(0, '#f2d58c'); g.addColorStop(.4, '#c99a45'); g.addColorStop(1, '#6e4f1d');
  c.fillStyle = g; c.beginPath(); c.roundRect(-30, sy - 4, 66, 8, 3); c.fill();
  const g2 = c.createLinearGradient(0, sy - 9, 0, sy + 9); g2.addColorStop(0, '#f6dc96'); g2.addColorStop(.45, '#c4923f'); g2.addColorStop(1, '#5e4216');
  c.fillStyle = g2; c.beginPath(); c.roundRect(34, sy - 9, 16, 18, 4); c.fill();
  c.strokeStyle = 'rgba(70,45,10,.6)'; c.lineWidth = .7;
  for (let k = 0; k < 6; k++) strokeLine(c, [37 + k * 2.2, sy - 8], [37 + k * 2.2, sy + 8]);
}
// ---------- 绣线字：字形当遮罩，斜着排短平针 ----------
const GLYPH = 96;
function glyphStitches(ch, size, ang, seed) {
  const cv = document.createElement('canvas'); cv.width = cv.height = GLYPH; const c = cv.getContext('2d', { willReadFrequently: true });
  c.translate(GLYPH / 2, GLYPH / 2); c.rotate(-ang); c.fillStyle = '#fff';
  c.font = `${size}px 'Ma Shan Zheng', KaiTi, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 0, 2);
  const d = c.getImageData(0, 0, GLYPH, GLYPH).data, on = (x, y) => d[(y * GLYPH + x) * 4 + 3] > 110, out = [];
  const k = Math.cos(ang), s = Math.sin(ang), back = (x, y) => { x -= GLYPH / 2; y -= GLYPH / 2; return [x * k - y * s, x * s + y * k]; };
  let row = 0;
  for (let y = 1; y < GLYPH; y += 2.1, row++) {
    const yi = Math.round(y); let x0 = -1;
    for (let x = 0; x <= GLYPH; x++) {
      const v = x < GLYPH && on(x, yi);
      if (v && x0 < 0) x0 = x;
      if (!v && x0 >= 0) {
        const L = x - x0, n = Math.max(1, Math.ceil(L / 11)), sl = L / n, sh = row % 2 ? .5 : 0, cuts = [x0];
        for (let j = 1; j <= n; j++) { const q = (j - sh) * sl; if (q > 2 && q < L - 2) cuts.push(x0 + q); }
        cuts.push(x);
        for (let j = 0; j + 1 < cuts.length; j++) out.push({ a: back(cuts[j] - .4, y), b: back(cuts[j + 1] + .4, y), r: hash(seed + out.length * .71) });
        x0 = -1;
      }
    }
  }
  return out;
}
function drawGlyphStitch(c, s, ox, oy, col) {
  const A = [ox + s.a[0], oy + s.a[1]], B = [ox + s.b[0], oy + s.b[1]];
  c.strokeStyle = 'rgba(40,30,20,.3)'; c.lineWidth = 3.1; strokeLine(c, [A[0] + .8, A[1] + 1.1], [B[0] + .8, B[1] + 1.1]);
  c.strokeStyle = css(mul(col, .9 + s.r * .2)); c.lineWidth = 2.5; strokeLine(c, A, B);
  c.strokeStyle = css(mix(col, WHITE, .45), .5); c.lineWidth = .6; strokeLine(c, [A[0], A[1] - .5], [B[0], B[1] - .5]);
}

function makeGrain() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), rnd = mulberry(5);
  const id = c.createImageData(W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const v = 255 - rnd() * rnd() * 18; d[i] = v; d[i + 1] = v - .5; d[i + 2] = v - 1.5; d[i + 3] = 255; }
  c.putImageData(id, 0, 0);
  const g = c.createRadialGradient(W * .44, H * .42, H * .38, W / 2, H / 2, H * 1.1); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(90,62,40,.5)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  return cv;
}
