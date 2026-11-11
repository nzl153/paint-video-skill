// room.js：灯外。暗屋子、木桌、一盏纸灯。灯壁和灯里共用同一张展开平面、同一个卷法，
// 所以把灯放大到 ZMAX 倍时，灯壁在画面上的样子和灯里的镜头完全重合，可以直接化过去。

const RS = 175, ZMAX = RC / RS, big = (x, s, fn) => { SX.save(); SX.translate(x, GY + 6); SX.scale(s, s); SX.translate(-x, -GY - 6); fn(); SX.restore(); };                 // 灯在屋里的半径(px)；推到 ZMAX 倍就贴上灯壁
const SH_TOP = 1280, SH_BOT = 900;              // 灯壁在火苗上、下各多高（平面单位）
const LX = W / 2, TABLE_Y = 832;
const wrapPi = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
// 平面要缩多少才装得下此刻看得见的那块灯壁
function shadeE(R) { const thv = R > W / 2 ? Math.asin((W / 2) / R) : Math.PI / 2; return Math.min(1, TH / thv, FLAME.y / Math.min(SH_TOP, FSY * RC / R), (H - FLAME.y) / Math.min(SH_BOT, (H - FSY) * RC / R)); }

// 灯壁：纸、纸里透出来的火、轮子上那圈剪纸投的影子。o: e / fire / rA 骑手此刻的角度 / gap 鹿在他前面多少弧度
function shadeContent(o) {
  const c = FX, e = o.e, f = clamp(o.fire, 0, 1.2), xa = FCX - RC * Math.PI / 2 - 30, xb = FCX + RC * Math.PI / 2 + 30, yT = FLAME.y - SH_TOP, yB = FLAME.y + SH_BOT;
  const tf = ctx => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(FCX, FLAME.y); ctx.scale(e, e); ctx.translate(-FCX, -FLAME.y); };
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, FW, H); tf(c);
  const dark = '#150b0a', d = col => mixCol(col, dark, 1 - clamp(f)), g = c.createRadialGradient(FLAME.x, FLAME.y, 0, FLAME.x, FLAME.y, 1900 * (.5 + .5 * f));
  g.addColorStop(0, d('#fffbe6')); g.addColorStop(.1, d('#ffedb8')); g.addColorStop(.3, d('#fbc56c')); g.addColorStop(.58, d('#e08a40')); g.addColorStop(.85, d('#9a4c22')); g.addColorStop(1, d('#5a2a14'));
  c.fillStyle = g; c.fillRect(xa, yT, xb - xa, yB - yT);
  flameCore(c, FLAME.x, FLAME.y, 1.5);
  // 影子：正面一圈，背面那半圈隔着火淡淡地透过来、往反方向走
  const ring = (back) => {
    SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalCompositeOperation = 'source-over'; SX.globalAlpha = 1; SX.filter = 'none'; SX.clearRect(0, 0, FW, H); tf(SX);
    const put = (th, fn) => { let a = wrapPi(th); if (!back && Math.abs(a) < 1.72) fn(FCX + a * RC, 1); else if (back && Math.abs(a) > 1.42) fn(FCX + Math.sign(a) * (Math.PI - Math.abs(a)) * RC, -1); };
    const rA = o.rA;
    if (!back) { SX.save(); SX.translate(rA * RC, 0); ridge(SX, xa - rA * RC, xb - rA * RC, { base: GY + 16, amp: 22, wl: 300, seed: 5, col: '#c08a56' }); SX.fillStyle = '#c08a56'; cells(xa - rA * RC, xb - rA * RC, 130, (i, x) => tuft(SX, x + 60 * hash(i), GY + 6, .7 + .5 * hash(i + 8), i, 5, 0)); SX.restore(); }
    put(rA + 2.3, (x, s) => willow(SX, x, GY, 1.25, '#b88250', 7, 0)); put(rA - 1.75, (x, s) => pavilion(SX, x, GY + 6, 1.7, '#b88250')); put(rA - 2.7, (x, s) => peach(SX, x, GY, 1.9, '#b07a4a', 5));
    put(rA + 1.5, (x, s) => cloud(SX, x, 330, 1.5, '#d6a878')); put(rA - .9, (x, s) => cloud(SX, x, 250, 1.2, '#d6a878')); put(rA + 3.0, (x, s) => cloud(SX, x, 300, 1.4, '#d6a878'));
    put(rA + o.gap * o.ms, (x, s) => big(x, o.ms, () => quad(SX, x, GY + 6, 3.5, DEER, { ph: .12, gait: 'bound', dir: s, col: '#c47a2e' })));
    put(rA, (x, s) => big(x, o.ms, () => quad(SX, x, GY + 6, 4.3, HORSE, { ph: .56, dir: s, col: '#3a180c', rider: { col: '#3a180c', hat: o.hat, wind: .8 } })));
    c.globalCompositeOperation = 'multiply'; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = back ? .2 : 1; c.filter = `blur(${(back ? 11 : 4.5) * e + .6}px)`; c.drawImage(SC, 0, 0); c.filter = 'none'; c.globalAlpha = 1; tf(c);
  };
  ring(true); ring(false);
  c.globalCompositeOperation = 'multiply';
  // 纸纹、上下两道印花边、竹篾
  c.globalAlpha = .85; c.fillStyle = FIBRE; c.fillRect(xa, yT, xb - xa, yB - yT); c.globalAlpha = 1;
  c.fillStyle = '#b06a3a';
  for (const [y0, s] of [[yT + 90, 1], [yB - 150, -1]]) { c.fillRect(xa, y0, xb - xa, 9); c.fillRect(xa, y0 + 62, xb - xa, 9); for (let x = Math.floor(xa / 96) * 96; x < xb; x += 96) { c.save(); c.translate(x + 48, y0 + 35); c.rotate(Math.PI / 4); c.fillRect(-15, -15, 30, 30); c.restore(); } }
  c.fillStyle = 'rgba(70,34,16,.55)'; for (let i = -3; i <= 3; i++) c.fillRect(FCX + i * RC * Math.PI / 6 - 4, yT, 8, yB - yT);
  const vg = c.createLinearGradient(0, yT, 0, yB); vg.addColorStop(0, '#8a6a5a'); vg.addColorStop(.35, '#ffffff'); vg.addColorStop(.75, '#ffffff'); vg.addColorStop(1, '#a08070'); c.fillStyle = vg; c.fillRect(xa, yT, xb - xa, yB - yT);
  c.globalCompositeOperation = 'source-over';
  edgeShade(e);
}

// 屋子。坐标是不推镜时的画面像素。o: fire / proj 墙上投影的亮度 / dawn 天亮了多少
function room(c, o) {
  const f = clamp(o.fire, 0, 1.3), dw = o.dawn || 0;
  c.fillStyle = mixCol('#0b0e1a', '#1c1a26', dw); c.fillRect(-W, -H, W * 3, H * 3);
  c.globalCompositeOperation = 'lighter'; let g = c.createRadialGradient(LX, 640, 40, LX, 640, 1250);
  g.addColorStop(0, `rgba(255,170,90,${.5 * f * (1 - .55 * (o.proj || 0))})`); g.addColorStop(.35, `rgba(214,110,60,${.22 * f * (1 - .55 * (o.proj || 0))})`); g.addColorStop(1, 'rgba(60,20,30,0)'); c.fillStyle = g; c.fillRect(-W, -H, W * 3, H * 3);
  c.globalCompositeOperation = 'multiply'; c.globalAlpha = .7; c.fillStyle = FIBRE; c.fillRect(-W, -H, W * 3, H * 3); c.globalAlpha = 1;
  // 墙上的投影
  if (o.proj > .004) { c.globalCompositeOperation = 'screen'; c.globalAlpha = clamp(o.proj); c.drawImage(PC, -W * .22, -H * .2, W * 1.44, H * 1.36); c.globalAlpha = 1; }
  c.globalCompositeOperation = 'source-over';
  // 左边一扇窗：外面是夜，尾声天慢慢亮
  const wx = 330, wy = 120, ww = 360, wh = 500;
  g = c.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, mixCol('#14204a', '#6f8fc8', dw)); g.addColorStop(.6, mixCol('#2c4a8a', '#f4b89a', dw)); g.addColorStop(1, mixCol('#3c5c9c', '#ffe0a8', dw)); c.fillStyle = g; c.fillRect(wx, wy, ww, wh);
  c.fillStyle = rgba('#eef4ff', .95 * (1 - dw * .8)); disc(c, wx + 250, wy + 130, 44); c.fillStyle = rgba('#dfe8ff', .12 * (1 - dw)); disc(c, wx + 250, wy + 130, 80);
  c.fillStyle = mixCol('#0c1024', '#3a3040', dw); tree(c, wx - 10, wy + wh + 30, 2.2, c.fillStyle, 91, { depth: 4, len: 120, w: 8, three: true, sway: .012 }).forEach(([px, py], i) => { if (i % 3 === 0 && px > wx && px < wx + ww && py > wy) disc(c, px, py, 6); });
  c.fillStyle = '#120a08'; c.fillRect(wx - 16, wy - 16, ww + 32, 18); c.fillRect(wx - 16, wy + wh - 2, ww + 32, 20); c.fillRect(wx - 16, wy - 16, 18, wh + 34); c.fillRect(wx + ww - 2, wy - 16, 18, wh + 34);
  for (let i = 1; i < 4; i++) c.fillRect(wx + ww * i / 4 - 4, wy, 8, wh); for (let i = 1; i < 3; i++) c.fillRect(wx, wy + wh * i / 3 - 4, ww, 8);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { c.strokeStyle = '#120a08'; c.lineWidth = 5; c.strokeRect(wx + ww * i / 4 + 26, wy + wh * j / 3 + 40, ww / 4 - 52, wh / 3 - 80); }
  c.globalCompositeOperation = 'lighter'; g = c.createRadialGradient(wx + ww / 2, wy + wh / 2, 100, wx + ww / 2, wy + wh / 2, 620); g.addColorStop(0, rgba(mixCol('#3a5aa8', '#f0a878', dw), .2)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(wx - 500, wy - 400, ww + 1000, wh + 800); c.globalCompositeOperation = 'source-over';
  // 右边：一轴画、一个博古架
  const rimc = rgba('#ffb878', .5 * f);
  c.fillStyle = '#16100e'; c.save(); c.translate(-70, 0); c.fillRect(1446, 96, 188, 14); c.fillRect(1446, 560, 188, 16); c.fillStyle = '#2a211c'; c.fillRect(1456, 110, 168, 450);
  c.fillStyle = '#3c3028'; ridge(c, 1456, 1610, { base: 500, amp: 300, wl: 90, seed: 311, col: '#3c3028', st: 8 }); c.fillStyle = '#16100e'; c.fillRect(1440, 110, 16, 452); c.fillRect(1624, 110, 16, 452); c.fillStyle = '#1e1714'; c.fillRect(1456, 520, 168, 40); c.restore(); c.save(); c.translate(-60, 0);
  c.fillStyle = '#120b09'; c.fillRect(1700, 250, 300, 16); c.fillRect(1700, 520, 300, 16); c.fillRect(1700, 250, 14, 600);
  blob(c, 1790, 470, 34, 50); c.fillRect(1778, 396, 24, 40); tree(c, 1790, 392, .9, '#120b09', 77, { depth: 3, len: 70, w: 4, three: true }); c.fillRect(1850, 200, 60, 50); c.fillRect(1840, 190, 80, 12);
  c.strokeStyle = rimc; c.lineWidth = 2; c.beginPath(); c.moveTo(1700, 250); c.lineTo(1700, 850); c.stroke(); c.restore();
  // 桌子
  g = c.createLinearGradient(0, TABLE_Y, 0, H + 200); g.addColorStop(0, mixCol('#3c2012', '#14090a', 1 - clamp(f * .9 + .1))); g.addColorStop(.3, '#1c0e08'); g.addColorStop(1, '#080404'); c.fillStyle = g; c.fillRect(-W, TABLE_Y, W * 3, H);
  c.globalCompositeOperation = 'lighter'; c.save(); c.translate(LX, TABLE_Y + 34); c.scale(1, .13); g = c.createRadialGradient(0, 0, 60, 0, 0, 780); g.addColorStop(0, `rgba(255,186,104,${.62 * f})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(-800, -800, 1600, 1600); c.restore(); c.globalCompositeOperation = 'source-over';
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-W, TABLE_Y + 92, W * 3, 3); c.fillStyle = '#0c0605'; c.fillRect(-W, TABLE_Y + 95, W * 3, H); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; for (const x of [330, 900, 1480]) { c.beginPath(); c.moveTo(x, TABLE_Y + 2); c.lineTo(x - (LX - x) * .12, TABLE_Y + 92); c.stroke(); }
  // 桌上：一摞书、茶壶茶杯。朝灯的那一面有一线暖光
  c.fillStyle = '#1a0f0c'; c.fillRect(560, TABLE_Y - 20, 170, 22); c.fillStyle = '#231310'; c.fillRect(572, TABLE_Y - 40, 150, 20); c.fillStyle = '#17100f'; c.fillRect(566, TABLE_Y - 58, 160, 18);
  c.fillStyle = rimc; c.fillRect(726, TABLE_Y - 58, 3, 18); c.fillRect(722, TABLE_Y - 40, 3, 20); c.fillRect(730, TABLE_Y - 20, 3, 22);
  c.fillStyle = '#170d0b'; blob(c, 1260, TABLE_Y - 30, 46, 34); c.fillRect(1240, TABLE_Y - 72, 40, 14); disc(c, 1260, TABLE_Y - 76, 7); taper(c, [[1300, TABLE_Y - 34], [1326, TABLE_Y - 46], [1338, TABLE_Y - 62]], 7, 4);
  c.lineWidth = 6; c.strokeStyle = '#170d0b'; c.beginPath(); c.arc(1214, TABLE_Y - 32, 22, 1.2, 4.9); c.stroke(); blob(c, 1376, TABLE_Y - 10, 22, 13); c.fillRect(1356, TABLE_Y - 22, 40, 12);
  c.strokeStyle = rimc; c.lineWidth = 2.5; c.beginPath(); c.arc(1260, TABLE_Y - 30, 46, 2.3, 3.9); c.stroke();
}
// 灯架：上下两道木圈、底座、灯顶的纸风轮。wheel 是风轮转过的角度
function lanternFrame(c, o) {
  const f = clamp(o.fire, 0, 1.3), k = RS / RC, edge = (span, sign) => { const P = []; for (let i = -30; i <= 30; i++) { const a = i / 30 * 1.555; P.push([LX + RS * Math.sin(a), FSY + sign * span * k * sPersp(a)]); } return P; };
  const hoop = (P, w) => { c.lineCap = 'butt'; c.strokeStyle = '#150a07'; c.lineWidth = w; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.strokeStyle = rgba('#b0683a', .5 * f); c.lineWidth = 1.6; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y + w * .28) : c.moveTo(x, y + w * .28)); c.stroke(); };
  const top = edge(SH_TOP, -1), bot = edge(SH_BOT, 1), ty = top[30][1], by = bot[30][1];
  // 底座
  c.fillStyle = '#120907'; poly(c, [[LX - RS * .98, by - 12], [LX + RS * .98, by - 12], [LX + RS * .8, TABLE_Y - 6], [LX - RS * .8, TABLE_Y - 6]]); c.fillRect(LX - RS * .92, TABLE_Y - 8, RS * 1.84, 10);
  c.fillStyle = 'rgba(0,0,0,.5)'; c.save(); c.translate(LX, TABLE_Y + 6); c.scale(1, .12); disc(c, 0, 0, RS * 1.25); c.restore();
  hoop(bot, 13); hoop(top, 13);
  // 风轮：从略高处看是一个扁圆，叶片斜着，转起来
  const wy = ty - 26, rx = RS * .86, ry = 24;
  c.fillStyle = '#120907'; c.fillRect(LX - 3, wy - 34, 6, 60); c.fillRect(LX - RS * .9, ty - 8, RS * 1.8, 6);
  for (let i = 0; i < 10; i++) { const a = o.wheel + i * TAU / 10, a2 = a + .42, ca = Math.cos(a), sa = Math.sin(a), lit = .35 + .65 * clamp(.5 - sa * .5);
    c.fillStyle = mixCol('#1a0c08', '#c8793c', lit * f * .8); poly(c, [[LX + ca * rx * .12, wy + sa * ry * .12], [LX + ca * rx, wy + sa * ry - 5], [LX + Math.cos(a2) * rx, wy + Math.sin(a2) * ry + 7]]); }
  c.fillStyle = '#120907'; disc(c, LX, wy, 6);
  // 灯周围的一圈暖晕
  c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(LX, FSY - 20, RS * .6, LX, FSY - 20, 560); g.addColorStop(0, `rgba(255,170,80,${.2 * f})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(LX - 600, FSY - 620, 1200, 1200); c.globalCompositeOperation = 'source-over';
}

// 一帧灯外。o: z 推近倍数 / fire / rA / gap / wheel / proj / projWorld（true 表示 PC 里已经放好了灯里的世界）/ dawn / hat
function exterior(o) {
  const z = o.z, R = RS * z, e = shadeE(R);
  shadeContent({ e, fire: o.fire, rA: o.rA, gap: o.gap, hat: o.hat, ms: 1 + 1.0 * (1 - ease(seg(Math.log(z), Math.log(1.8), Math.log(ZMAX * .85)))) });
  if (o.proj > .004 && !o.projWorld) { PX.setTransform(1, 0, 0, 1, 0, 0); PX.globalCompositeOperation = 'copy'; PX.filter = 'blur(16px)'; PX.drawImage(FC, FCX - RC * e * 1.25, FLAME.y - 760 * e, RC * e * 2.5, 1300 * e, 0, 0, W, H); PX.filter = 'none'; }
  X.setTransform(z, 0, 0, z, LX * (1 - z), FSY * (1 - z)); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none';
  room(X, o);
  wrap({ R, e });
  X.setTransform(z, 0, 0, z, LX * (1 - z), FSY * (1 - z));
  if (z < ZMAX * .98) lanternFrame(X, o);
  X.setTransform(1, 0, 0, 1, 0, 0);
}
