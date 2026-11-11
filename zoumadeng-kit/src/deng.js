// deng.js：走马灯 / 纸雕灯引擎，纯 2D canvas，帧是 t 的纯函数。
// 灯里的世界是一条绕着烛火转的多层剪纸长卷。画法照真的纸雕灯：背后一团烛光，
// 从最远一层往近处一层层叠——每叠一层之前先把已有的光糊一下（层与层之间的空隙让光散开），
// 再把这层纸「乘」上去（纸挡光，彩色玻璃纸只透自己的颜色）。所以远处又亮又虚，近处又黑又实。
// 全部画在一张展开的平面 FC 上，最后一次性卷成圆柱贴到画面上。灯外的灯壁也走同一张平面、同一个卷法，
// 所以镜头可以从屋里一直推到贴上灯壁、钻进去，中间不断。

const [W, H] = PROJECT.size, TAU = Math.PI * 2;
const TH = 1.02, RC = (W / 2) / Math.sin(TH), FW = Math.ceil(2 * TH * RC / 2) * 2, FCX = FW / 2;   // 展开宽度：画面两边各看到 58°
const PERSP = .16;                                 // 圆柱两侧离得远，竖向缩一点
const FLAME = { x: FCX, y: H * .6 };               // 烛火：全片不动（画面上是 W/2, .6H）
const FSY = H * .6;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, x) => a + (b - a) * x;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const easeIn = x => Math.pow(clamp(x), 3);
const linear = x => clamp(x);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const vnoise = x => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)); };
const fbm = (x, s = 0) => vnoise(x + s) * .6 + vnoise(x * 2.3 + s + 9) * .27 + vnoise(x * 5.1 + s + 31) * .13;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const bump = (t, a, b, f = .5) => { const w = (b - a) * f / 2; return Math.min(ease(seg(t, a, a + w)), 1 - ease(seg(t, b - w, b))); };   // a..b 之间鼓起来再落回去
const frac = x => x - Math.floor(x);
const rad = d => d * Math.PI / 180;
function kf(t, K) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) {
    const [t0, v0] = K[i], [t1, v1, e] = K[i + 1];
    if (t < t1) { const k = (e || ease)(seg(t, t0, t1)); return Array.isArray(v0) ? v0.map((a, j) => lerp(a, v1[j], k)) : lerp(v0, v1, k); }
  }
  return K[K.length - 1][1];
}
// 首尾相接的关键帧（步态循环）：K = [[相位, [角度…]], …]
function cyc(p, K) {
  p = frac(p); const n = K.length;
  for (let i = 0; i < n; i++) {
    const a = K[i], b = K[(i + 1) % n], pa = a[0], pb = i + 1 < n ? b[0] : b[0] + 1;
    if (p >= pa && p < pb) { const k = (p - pa) / (pb - pa), s = k * k * (3 - 2 * k); return a[1].map((v, j) => lerp(v, b[1][j], s)); }
  }
  const a = K[n - 1], b = K[0], k = (p + 1 - a[0]) / (b[0] + 1 - a[0]), s = k * k * (3 - 2 * k); return a[1].map((v, j) => lerp(v, b[1][j], s));
}
const mixCol = (a, b, k) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), c = i => Math.round(lerp((pa >> i) & 255, (pb >> i) & 255, clamp(k)));
  return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
};
const mixPal = (A, B, k) => k <= 0 ? A : k >= 1 ? B : A.map((c, i) => mixCol(c, B[i], k));
const rgba = (hex, a) => { const p = parseInt(hex.slice(1), 16); return `rgba(${p >> 16},${(p >> 8) & 255},${p & 255},${a})`; };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

let T = 0, X = null, outC = null, FC = null, FX = null, SC = null, SX = null, TC = null, TX = null, PC = null, PX = null, FIBRE = null, GRAIN = null, EDGE = null;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---------- 灯的状态（每帧由场景设） ----------
// fire 火苗大小 / glow 底光亮度 / pal 底光六个色（从火心到最外）/ scroll 角色层转过的距离(px) / focus 隔着纸看的虚 /
// cam {z 推近, x 左右(px), y 上下(px)}，都绕着火苗缩放 / flash 闪电
const WARM = ['#fffbea', '#ffecb8', '#fbc56c', '#e2823a', '#9a431c', '#2a0e06'];
let LAMP = null;
const lamp0 = () => ({ fire: 1, glow: 1, pal: WARM, scroll: 0, focus: 0, flash: 0, cam: { z: 1, x: 0, y: 0 } });
function flick(t = T) { return 1 + .06 * (vnoise(t * 7.1) - .5) + .035 * (vnoise(t * 23 + 7) - .5); }

// ---------- 底光 ----------
function backlight() {
  const f = clamp(LAMP.glow * flick(), 0, 1.25), P = LAMP.pal, c = FX, dark = P[5];
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none';
  c.fillStyle = dark; c.fillRect(0, 0, FW, H);
  const R = 1750 * (.42 + .58 * Math.min(1.15, f)), g = c.createRadialGradient(FLAME.x, FLAME.y, 0, FLAME.x, FLAME.y, R), d = col => mixCol(col, dark, 1 - clamp(f));
  g.addColorStop(0, d(P[0])); g.addColorStop(.09, d(P[1])); g.addColorStop(.26, d(P[2])); g.addColorStop(.52, d(P[3])); g.addColorStop(.8, d(P[4])); g.addColorStop(1, dark);
  c.fillStyle = g; c.fillRect(0, 0, FW, H);
  if (LAMP.flash > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(214,224,255,${LAMP.flash})`; c.fillRect(0, 0, FW, H); c.globalCompositeOperation = 'source-over'; }
}
function flameCore(c = FX, x = FLAME.x, y = FLAME.y, sc = 1) {      // 火苗本体，画在底光上，之后会被各层纸压住
  const f = LAMP.fire, h = (22 + 62 * f) * flick(T + 3) * sc, w = (8 + 13 * f) * sc, sway = (vnoise(T * 3.1) - .5) * 10 * (1.2 - .5 * Math.min(1, f)) * sc;
  if (f <= .01) return;
  c.save(); c.translate(x, y); c.globalCompositeOperation = 'lighter';
  for (const [k, col, bl] of [[2.6, 'rgba(255,150,60,.3)', 34], [1.9, 'rgba(255,176,80,.4)', 20], [1.25, 'rgba(255,214,130,.75)', 8], [.8, 'rgba(255,250,232,1)', 2.5]]) {
    c.filter = `blur(${bl * Math.max(.5, sc)}px)`; c.fillStyle = col; c.beginPath();
    c.moveTo(0, w * k * .7); c.bezierCurveTo(-w * k, w * k * .5, -w * k * .8, -h * k * .45, sway * k, -h * k);
    c.bezierCurveTo(w * k * .8, -h * k * .45, w * k, w * k * .5, 0, w * k * .7); c.fill();
  }
  c.restore(); c.filter = 'none'; c.globalCompositeOperation = 'source-over';
}

// ---------- 一层纸 ----------
// k：这层跟着转的快慢（角色层 1，远处小，前景大）。镜头推近时远处放大得少。
function camOf(k) { const q = lerp(.6, 1.22, clamp(k / 1.7)), zi = 1 + (LAMP.cam.z - 1) * q; return { zi, cx: (LAMP.scroll + LAMP.cam.x) * k, cy: FLAME.y + LAMP.cam.y * q }; }
function prep(k) {
  const m = camOf(k);
  SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalCompositeOperation = 'source-over'; SX.globalAlpha = 1; SX.filter = 'none'; SX.clearRect(0, 0, FW, H);
  SX.translate(FCX, FLAME.y); SX.scale(m.zi, m.zi); SX.translate(-m.cx, -m.cy);
  return [m.cx - FCX / m.zi - 90, m.cx + FCX / m.zi + 90, m];
}
// blur：叠这层之前把已有的光糊多少；draw(c, x0, x1)：在世界坐标里画，填什么颜色就透什么颜色的光；用 hole(c, fn) 刻镂空
function layer(k, blur, draw, o = {}) {
  if ((o.a ?? 1) <= .004) return;
  const [x0, x1, m] = prep(k); draw(SX, x0, x1);
  SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalCompositeOperation = 'source-atop'; SX.globalAlpha = o.fibre ?? .5;       // 纸的纤维：贴在这层纸上，跟着纸走
  const fo = (((FCX - m.cx * m.zi) % 512) + 512) % 512; SX.translate(fo - 512, (o.seed || 0) * 97 % 512 - 512); SX.fillStyle = FIBRE; SX.fillRect(0, 0, FW + 1024, H + 1024);
  SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalCompositeOperation = 'source-over'; SX.globalAlpha = 1;
  const b = blur + LAMP.focus * (o.fb ?? 7);
  if (b > .2) { TX.globalCompositeOperation = 'copy'; TX.filter = `blur(${b}px)`; TX.drawImage(FC, 0, 0); TX.filter = 'none'; FX.globalCompositeOperation = 'source-over'; FX.drawImage(TC, 0, 0); }
  FX.globalCompositeOperation = 'multiply'; FX.globalAlpha = o.a ?? 1; FX.drawImage(SC, 0, 0); FX.globalAlpha = 1; FX.globalCompositeOperation = 'source-over';
  if (o.rim) {   // 纸的上沿吃到一线光：自己减去往下挪一点的自己
    TX.globalCompositeOperation = 'copy'; TX.drawImage(SC, 0, 0); TX.globalCompositeOperation = 'destination-out'; TX.drawImage(SC, 0, 2.5);
    TX.globalCompositeOperation = 'source-in'; TX.fillStyle = o.rimCol || '#ffb46a'; TX.fillRect(0, 0, FW, H); TX.globalCompositeOperation = 'source-over';
    FX.globalCompositeOperation = 'lighter'; FX.globalAlpha = o.rim * (o.a ?? 1) * clamp(LAMP.glow); FX.filter = 'blur(1.2px)'; FX.drawImage(TC, 0, 0); FX.filter = 'none'; FX.globalAlpha = 1; FX.globalCompositeOperation = 'source-over';
  }
}
// 自己发光的东西（金鹿、雪、闪电、雨丝）：画完加到光上。halo 是外面那圈晕，body 是本体的不透明度
function glow(k, draw, o = {}) {
  if ((o.a ?? 1) <= .004) return;
  const [x0, x1] = prep(k); draw(SX, x0, x1); SX.setTransform(1, 0, 0, 1, 0, 0);
  const a = o.a ?? 1;
  if (o.halo) { FX.globalCompositeOperation = 'lighter'; FX.globalAlpha = o.halo * a; FX.filter = `blur(${o.hb ?? 16}px)`; FX.drawImage(SC, 0, 0); FX.filter = 'none'; }
  FX.globalCompositeOperation = o.add ? 'lighter' : 'source-over'; FX.globalAlpha = (o.body ?? 1) * a; if (o.blur) FX.filter = `blur(${o.blur}px)`; FX.drawImage(SC, 0, 0);
  FX.filter = 'none'; FX.globalAlpha = 1; FX.globalCompositeOperation = 'source-over';
}
function hole(c, fn) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.strokeStyle = '#000'; fn(c); c.restore(); }

// ---------- 画形状的零件 ----------
function poly(c, P, col) { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); if (col) c.fillStyle = col; c.fill(); }
function capsule(c, x0, y0, r0, x1, y1, r1) {
  const a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.arc(x0, y0, r0, a + Math.PI / 2, a + Math.PI * 1.5); c.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fill();
}
function disc(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function blob(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
// 一根由粗到细的弯条（树枝、柳丝、尾巴）：pts 是中线，r0→r1
function taper(c, pts, r0, r1) {
  const L = [], Rr = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, r = lerp(r0, r1, i / (n - 1));
    L.push([pts[i][0] - dy / d * r, pts[i][1] + dx / d * r]); Rr.push([pts[i][0] + dy / d * r, pts[i][1] - dx / d * r]);
  }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) c.lineTo(L[i][0], L[i][1]); for (let i = n - 1; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]); c.closePath(); c.fill();
}
const bez = (p0, p1, p2, p3, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; };

// ---------- 卷成圆柱贴到画面 ----------
// R：圆柱在画面上的半径（灯里是 RC）；e：平面上的内容缩了多少（灯外整盏灯都要装进平面，所以缩小画）；cx, cy：火苗在画面上的位置
const sPersp = a => (1 / (1 + PERSP * (1 - Math.cos(a)))) * (1 + PERSP * (1 - Math.cos(TH)));
function wrap(o = {}) {
  const R = o.R ?? RC, e = o.e ?? 1, cx = o.cx ?? W / 2, cy = o.cy ?? FSY, sw = R > 500 ? 3 : 2, c = o.ctx || X;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = o.a ?? 1; c.filter = 'none'; c.imageSmoothingQuality = 'high';
  const xa = Math.max(0, Math.floor(cx - R * .9995)), xb = Math.min(W, Math.ceil(cx + R * .9995));
  for (let x = xa; x < xb; x += sw) {
    const u = clamp((x + sw / 2 - cx) / R, -.9995, .9995), a = Math.asin(u), ca = Math.cos(a);
    const fx = FCX + a * RC * e, w = Math.max(.5, sw * RC * e / (R * ca)), s = sPersp(a) * R / RC / e;
    c.drawImage(FC, fx - w / 2, 0, w, H, x, cy - FLAME.y * s, sw + .6, H * s);
  }
  c.globalAlpha = 1;
}
// 圆柱两侧斜着看纸，暗一些：直接乘在平面上
function edgeShade(e = 1) {
  FX.setTransform(1, 0, 0, 1, 0, 0); FX.globalCompositeOperation = 'multiply';
  if (e === 1) FX.drawImage(EDGE, 0, 0);
  else { const hw = RC * e * Math.PI / 2, g = FX.createLinearGradient(FCX - hw, 0, FCX + hw, 0); for (let i = 0; i <= 24; i++) { const a = (i / 24 - .5) * Math.PI, v = Math.round(255 * Math.pow(Math.max(.02, Math.cos(a)), .6)); g.addColorStop(i / 24, `rgb(${v},${Math.round(v * .96)},${Math.round(v * .9)})`); } FX.fillStyle = g; FX.fillRect(0, 0, FW, H); }
  FX.globalCompositeOperation = 'source-over';
}
// 最后一道：辉光、暗角、颗粒
function finish(o = {}) {
  TX.setTransform(1, 0, 0, 1, 0, 0); TX.globalCompositeOperation = 'copy'; TX.filter = 'blur(24px) brightness(1.06)'; TX.drawImage(outC, 0, 0, W, H, 0, 0, W, H); TX.filter = 'none'; TX.globalCompositeOperation = 'source-over';
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'screen'; X.globalAlpha = o.bloom ?? .3; X.drawImage(TC, 0, 0, W, H, 0, 0, W, H);
  X.globalAlpha = 1; X.globalCompositeOperation = 'multiply';
  const v = X.createRadialGradient(W / 2, H * .56, H * .35, W / 2, H * .56, H * 1.05); v.addColorStop(0, '#fff'); v.addColorStop(1, o.vig || '#6a5a58'); X.fillStyle = v; X.fillRect(0, 0, W, H);
  X.globalCompositeOperation = 'overlay'; X.globalAlpha = .1; const f = Math.round(T * 24), gx = Math.floor(hash(f) * 256), gy = Math.floor(hash(f + 91) * 256);
  X.drawImage(GRAIN, gx, gy, W, H, 0, 0, W, H); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  if (o.white > 0) { X.fillStyle = rgba(o.whiteCol || '#fff6dc', clamp(o.white)); X.fillRect(0, 0, W, H); }
  if (o.black > 0) { X.fillStyle = `rgba(6,4,6,${clamp(o.black)})`; X.fillRect(0, 0, W, H); }
}

// ---------- 纹理 ----------
function makeFibre() {
  const S = 512, cv = mk(S, S), c = cv.getContext('2d'), rnd = mulberry(5);
  const wrapDraw = fn => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { c.save(); c.translate(ox, oy); fn(); c.restore(); } };
  for (let i = 0; i < 70; i++) { const x = rnd() * S, y = rnd() * S, r = 20 + rnd() * 70, a = .05 + rnd() * .1, dk = rnd() < .6; wrapDraw(() => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, dk ? `rgba(40,15,5,${a})` : `rgba(255,235,200,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); }
  c.lineCap = 'round';
  for (let i = 0; i < 520; i++) {
    const x = rnd() * S, y = rnd() * S, l = 10 + rnd() * 46, a = rnd() * TAU, bend = (rnd() - .5) * 18, lw = .5 + rnd() * 1.1, al = .07 + rnd() * .16, lt = rnd() < .3;
    wrapDraw(() => { c.strokeStyle = lt ? `rgba(255,236,205,${al})` : `rgba(45,18,6,${al})`; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2 - Math.sin(a) * bend, y + Math.sin(a) * l / 2 + Math.cos(a) * bend, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); });
  }
  return X.createPattern(cv, 'repeat');
}
function makeGrain() {
  const cv = mk(W + 256, H + 256), c = cv.getContext('2d'), id = c.createImageData(cv.width, cv.height), d = id.data, rnd = mulberry(99);
  for (let i = 0; i < d.length; i += 4) { const v = 128 + (rnd() - .5) * 150; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  c.putImageData(id, 0, 0); return cv;
}
function makeEdge() {
  const cv = mk(FW, 8), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, FW, 0);
  for (let i = 0; i <= 20; i++) { const a = (i / 20 - .5) * 2 * TH, v = Math.round(255 * Math.pow(Math.cos(a), .7)); g.addColorStop(i / 20, `rgb(${v},${Math.round(v * .97)},${Math.round(v * .93)})`); }
  c.fillStyle = g; c.fillRect(0, 0, FW, 8); const big = mk(FW, H); big.getContext('2d').drawImage(cv, 0, 0, FW, 8, 0, 0, FW, H); return big;
}

// ---------- 时间线 ----------
const SHOTS = [], LOOPS = {};
let DUR = PROJECT.duration;
function shots(list) { SHOTS.push(...list); SHOTS.sort((a, b) => a[0] - b[0]); }
function drawWorld(t) {
  if (window.LOOP) return window.LOOP(t);
  if (!SHOTS.length) return;
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
  const t0 = SHOTS[i][0], end = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR;
  SHOTS[i][1](t, t - t0, end - t0);
}
function renderFrame(t) {
  T = t; LAMP = lamp0();
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none';
  X.fillStyle = '#060406'; X.fillRect(0, 0, W, H);
  drawWorld(t);
}
window.renderAt = async (t, type = 'image/png', q = .92) => { renderFrame(t); return outC.toDataURL(type, q); };
window.renderSheet = async (times, cols = 3, w = 640, crop = null, at = null) => {
  if (at) throw new Error('--crop-at 不支持：改用 --crop=x,y,w,h');
  const [, , cw, ch] = crop || [0, 0, W, H], h = Math.round(w * ch / cw), rows = Math.ceil(times.length / cols), sc = mk(cols * w, rows * h), c = sc.getContext('2d'), ms = [];
  for (let i = 0; i < times.length; i++) {
    const t0 = performance.now(); renderFrame(times[i]); ms.push(Math.round(performance.now() - t0));
    const x = (i % cols) * w, y = Math.floor(i / cols) * h, [cx, cy] = crop || [0, 0];
    c.drawImage(outC, cx, cy, cw, ch, x, y, w, h); c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(x, y, 150, 24); c.fillStyle = '#fff'; c.font = '15px sans-serif';
    c.fillText(times[i].toFixed(2) + 's' + (typeof barAt === 'function' && !window.LOOP ? '  小节 ' + barAt(times[i]).toFixed(1) : ''), x + 6, y + 17);
  }
  return { url: sc.toDataURL('image/jpeg', .9), ms };
};
window.gpuInfo = () => 'canvas2d';
window.addEventListener('load', () => {
  outC = document.getElementById('out'); outC.width = W; outC.height = H; X = outC.getContext('2d');
  FC = mk(FW, H); FX = FC.getContext('2d'); SC = mk(FW, H); SX = SC.getContext('2d'); TC = mk(FW, H); TX = TC.getContext('2d'); PC = mk(W, H); PX = PC.getContext('2d');
  FIBRE = makeFibre(); GRAIN = makeGrain(); EDGE = makeEdge();
  if (typeof SONG_LEN === 'number') DUR = SONG_LEN + 4;
  const q = new URLSearchParams(location.search).get('loop'); if (q && LOOPS[q]) window.LOOP = LOOPS[q];
  window.ready = true;
  if (!location.search.includes('render')) {
    const s = document.getElementById('scrub'), lab = document.getElementById('tt'); s.max = window.LOOP ? window.LOOP.len : DUR;
    const go = () => { const t0 = performance.now(); renderFrame(+s.value); lab.textContent = `${(+s.value).toFixed(2)}s · ${Math.round(performance.now() - t0)} ms`; };
    s.addEventListener('input', go); s.value = +(new URLSearchParams(location.search).get('t') || 0); go();
  }
});
