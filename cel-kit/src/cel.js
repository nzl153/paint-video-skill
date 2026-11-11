// cel.js：赛璐珞动画质感引擎（纯 2D canvas）
// 场景坐标一律按 1920×1080 写，输出分辨率由 PROJECT.size 决定（SC 倍）。
// 帧是 t 的纯函数：不用 Math.random，随机数由 hash(编号) 给。

const W = 1920, H = 1080, [OW, OH] = PROJECT.size, SC = OW / W;
const BPM = PROJECT.bpm, BEAT = 60 / BPM, OFF = PROJECT.offset || 0, DUR = PROJECT.duration;
const BT = b => OFF + BEAT * b;
let X, outC, T = 0, bloomC, bloomX, BLOOM = .35, GRADE = null;

// ---------- 数学 ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => (k = clamp(k), k * k * (3 - 2 * k));
const easeOut = k => (k = clamp(k), 1 - (1 - k) * (1 - k) * (1 - k));
const easeIn = k => (k = clamp(k), k * k * k);
const backOut = k => { k = clamp(k); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
function hash(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
const TAU = Math.PI * 2;

// ---------- 颜色 ----------
function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
function mix(a, b, k) { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); }
function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

// ---------- 路径 ----------
// 平滑闭合路径：Catmull-Rom 转三次贝塞尔
function smooth(pts, closed = true, p = new Path2D()) {
  const n = pts.length; if (n < 2) return p;
  const P = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  p.moveTo(pts[0][0], pts[0][1]);
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) p.closePath();
  return p;
}
function ellP(cx, cy, rx, ry, rot = 0, p = new Path2D()) { p.ellipse(cx, cy, rx, ry, rot, 0, TAU); return p; }
function circP(cx, cy, r, p = new Path2D()) { p.moveTo(cx + r, cy); p.arc(cx, cy, r, 0, TAU); return p; }
function polyP(pts, p = new Path2D()) { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); return p; }
function ellPts(cx, cy, rx, ry, n = 24, rot = 0) { const o = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; const x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return o; }

// ---------- 绘制 ----------
function fill(p, c, a = 1) { X.globalAlpha = a; X.fillStyle = c; X.fill(p); X.globalAlpha = 1; }
function line(p, lw, c, a = 1) { X.globalAlpha = a; X.lineWidth = lw; X.strokeStyle = c; X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke(p); X.globalAlpha = 1; }
function curve(pts, lw, c, a = 1) { line(smooth(pts, false), lw, c, a); }
// 两头尖的笔触线：动画线稿的入锋出锋
function taper(pts, lw, c, a = 1) {
  const n = pts.length; if (n < 2) return;
  const L = [], R = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n - 1, i + 1)];
    let dx = p1[0] - p0[0], dy = p1[1] - p0[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const k = i / (n - 1), w = lw * .5 * Math.sin(Math.PI * clamp(k * .85 + .075));
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.unshift([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  fill(smooth(L.concat(R)), c, a);
}
function lin(x0, y0, x1, y1, stops) { const g = X.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; }
function rad(x, y, r0, r1, stops) { const g = X.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; }
function rect(x, y, w, h, c, a = 1) { X.globalAlpha = a; X.fillStyle = c; X.fillRect(x, y, w, h); X.globalAlpha = 1; }

// 赛璐珞上色：底色 + 背光面一档阴影（形状朝光的反方向平移得到）+ 高光 + 色线
//   o.base 底色  o.shade 阴影色  o.L [dx,dy] 光从哪边来（阴影出现在另一边）  o.hi 高光色  o.hiS 高光大小比例
//   o.line 线色  o.lw 线宽  o.rim 轮廓光色（贴受光一侧的一道亮边）
function cel(p, o) {
  const L = o.L || [-.0, -.0];
  X.fillStyle = o.base; X.fill(p);
  X.save(); X.clip(p);
  if (o.shade) {
    X.fillStyle = o.shade; X.fill(p);
    X.translate(L[0], L[1]); X.fillStyle = o.base; X.fill(p); X.translate(-L[0], -L[1]);
  }
  if (o.shade2) { // 第二档更深的阴影
    X.fillStyle = o.shade2; X.translate(-L[0] * .0, 0); X.fill(o.shade2P || p);
  }
  if (o.rim) { X.lineWidth = (o.rimW || 5); X.strokeStyle = o.rim; X.translate(-L[0] * .35, -L[1] * .35); X.stroke(p); }
  X.restore();
  if (o.hiP) { X.save(); X.clip(p); fill(o.hiP, o.hi, o.hiA ?? 1); X.restore(); }
  if (o.line) line(p, o.lw || 3, o.line);
}
// 发光：加色叠加的柔光
function glow(x, y, r, c, a = 1) {
  const op = X.globalCompositeOperation; X.globalCompositeOperation = 'lighter';
  X.fillStyle = rad(x, y, 0, r, [[0, rgba(c, a)], [.25, rgba(c, a * .45)], [.6, rgba(c, a * .12)], [1, rgba(c, 0)]]);
  X.fillRect(x - r, y - r, r * 2, r * 2); X.globalCompositeOperation = op;
}
// 柔化层：fn 里照常画（用当前变换），画进草稿层后整体模糊再贴回来。blur 是输出像素
let SCR, SCRX, SOFT_D = 0; const SOFT_POOL = [];
function soft(fn, blur, a = 1, comp = 'source-over') {
  const d = SOFT_D++;
  if (!SOFT_POOL[d]) { const c = document.createElement('canvas'); c.width = OW; c.height = OH; SOFT_POOL[d] = [c, c.getContext('2d')]; }
  const [C, CX] = SOFT_POOL[d], M = X.getTransform(), keep = X;
  CX.setTransform(1, 0, 0, 1, 0, 0); CX.globalAlpha = 1; CX.globalCompositeOperation = 'source-over'; CX.filter = 'none'; CX.clearRect(0, 0, OW, OH); CX.setTransform(M);
  X = CX; try { fn(); } finally { X = keep; SOFT_D--; }
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.globalCompositeOperation = comp; X.filter = `blur(${blur * SC}px)`; X.drawImage(C, 0, 0); X.restore();
}
function layer(fn, comp = 'source-over', a = 1) { X.save(); X.globalCompositeOperation = comp; X.globalAlpha = a; fn(); X.restore(); }

// ---------- 镜头 ----------
// cam(cx, cy, z, rot)：世界点 (cx,cy) 放到画面中心，放大 z 倍
function cam(cx, cy, z = 1, rot = 0) { X.translate(W / 2, H / 2); X.rotate(rot); X.scale(z, z); X.translate(-cx, -cy); }
function push() { X.save(); } function pop() { X.restore(); }

// ---------- 后期：柔光（动画的光晕）+ 调色 ----------
function bloomPass() {
  if (BLOOM <= 0) return;
  const bw = bloomC.width, bh = bloomC.height;
  bloomX.globalCompositeOperation = 'copy'; bloomX.filter = 'brightness(.62) contrast(2.6) blur(' + Math.round(9 * bw / 480) + 'px)';
  bloomX.drawImage(outC, 0, 0, bw, bh); bloomX.filter = 'none';
  X.setTransform(1, 0, 0, 1, 0, 0);
  X.globalCompositeOperation = 'screen'; X.globalAlpha = BLOOM; X.drawImage(bloomC, 0, 0, OW, OH);
  X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
}

// ---------- 渲染入口 ----------
function renderFrame(t) {
  T = t; BLOOM = .35; GRADE = null;
  X.setTransform(SC, 0, 0, SC, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none';
  X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  drawWorld(t);
  X.setTransform(1, 0, 0, 1, 0, 0);
  bloomPass();
  if (GRADE) { X.setTransform(SC, 0, 0, SC, 0, 0); GRADE(); X.setTransform(1, 0, 0, 1, 0, 0); }
}
window.renderAt = async (t, type = 'image/png', q = .92) => { renderFrame(t); return outC.toDataURL(type, q); };
window.renderSheet = async (times, cols = 3, w = 640, crop = null, at = null) => {
  if (at) throw new Error('--crop-at 不支持：用 --crop=x,y,w,h（输出像素）');
  const [, , cw, ch] = crop || [0, 0, OW, OH], h = Math.round(w * ch / cw), rows = Math.ceil(times.length / cols), sc = document.createElement('canvas');
  sc.width = cols * w; sc.height = rows * h; const c = sc.getContext('2d'), ms = [];
  c.imageSmoothingQuality = 'high';
  for (let i = 0; i < times.length; i++) {
    const t0 = performance.now(); renderFrame(times[i]); ms.push(Math.round(performance.now() - t0));
    const x = (i % cols) * w, y = Math.floor(i / cols) * h, [cx, cy] = crop || [0, 0];
    c.drawImage(outC, cx, cy, cw, ch, x, y, w, h); c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(x, y, 84, 24); c.fillStyle = '#fff'; c.font = '15px sans-serif'; c.fillText(times[i].toFixed(2) + 's', x + 6, y + 17);
  }
  return { url: sc.toDataURL('image/jpeg', .92), ms };
};
window.gpuInfo = () => 'canvas2d';
window.addEventListener('load', () => {
  outC = document.getElementById('out'); outC.width = OW; outC.height = OH; X = outC.getContext('2d');
  SCR = document.createElement('canvas'); SCR.width = OW; SCR.height = OH; SCRX = SCR.getContext('2d');
  bloomC = document.createElement('canvas'); bloomC.width = 480; bloomC.height = 270; bloomX = bloomC.getContext('2d');
  const q = new URLSearchParams(location.search).get('loop'); if (q && LOOPS[q]) window.LOOP = LOOPS[q];
  window.ready = true;
  if (!location.search.includes('render')) {
    const s = document.getElementById('scrub'), lab = document.getElementById('tt'); s.max = window.LOOP ? window.LOOP.len : DUR;
    const go = () => { const t0 = performance.now(); renderFrame(+s.value); lab.textContent = `${(+s.value).toFixed(2)}s · ${Math.round(performance.now() - t0)} ms`; };
    s.addEventListener('input', go); s.value = +(new URLSearchParams(location.search).get('t') || 0); go();
  }
});
