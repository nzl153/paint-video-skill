// pb_look.js：质感层——黄昏调色、光柱、窗格光斑、投影、浮尘、木纹、墙面污渍
const DUSK = { sun: '#ffb46a', sunHot: '#ffe2a8', amb: '#6a5a8e', shadow: '#3a2a4a', haze: '#f6c08a' };

// 整片调色：上冷下暖的柔光 + 暗角。k 0..1 强度；cool 0..1 往蓝夜偏
function duskGrade(k = 1, cool = 0, vig = 1) {
  return () => {
    X.save(); X.setTransform(SC, 0, 0, SC, 0, 0);
    X.globalCompositeOperation = 'soft-light';
    X.fillStyle = lin(0, 0, 0, H, [[0, mix('#5a4a9a', '#2a3a8a', cool)], [.55, mix('#c9806a', '#4a5a9a', cool)], [1, mix('#ffb070', '#5a6aa0', cool)]]);
    X.globalAlpha = .55 * k; X.fillRect(0, 0, W, H);
    X.globalCompositeOperation = 'multiply'; X.globalAlpha = .55 * vig;
    X.fillStyle = rad(W / 2, H * .55, H * .35, H * 1.05, [[0, '#ffffff'], [1, mix('#5a3a5a', '#1a2040', cool)]]); X.fillRect(0, 0, W, H);
    X.globalCompositeOperation = 'screen'; X.globalAlpha = .07 * k;
    X.fillStyle = mix('#5a3a4a', '#1a2a4a', cool); X.fillRect(0, 0, W, H);
    X.restore();
  };
}
// 体积光：一个多边形，沿 from→to 方向渐隐，模糊
function beam(poly, from, to, col = DUSK.sun, a = .35, blur = 18) {
  soft(() => { X.fillStyle = lin(from[0], from[1], to[0], to[1], [[0, rgba(col, a)], [1, rgba(col, 0)]]); X.fill(polyP(poly)); }, blur, 1, 'screen');
}
// 窗格光斑：把窗口（4 格）投到一块平行四边形上。q = [左上,右上,右下,左下]，cols×rows 格，bar 窗框占比
function paneLight(q, cols = 2, rows = 2, col = DUSK.sun, a = .55, bar = .08, blur = 4) {
  const P = (u, v) => { const top = [lerp(q[0][0], q[1][0], u), lerp(q[0][1], q[1][1], u)], bot = [lerp(q[3][0], q[2][0], u), lerp(q[3][1], q[2][1], u)]; return [lerp(top[0], bot[0], v), lerp(top[1], bot[1], v)]; };
  soft(() => {
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const u0 = i / cols + bar / 2, u1 = (i + 1) / cols - bar / 2, v0 = j / rows + bar / 2, v1 = (j + 1) / rows - bar / 2;
      fill(polyP([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]), col, a);
    }
  }, blur, 1, 'screen');
}
// 投影：软的暗块（乘法）
function shadowShape(path, a = .35, blur = 10, col = DUSK.shadow) {
  soft(() => fill(path, col, 1), blur, a, 'multiply');
}
// 浮尘：光柱里慢慢飘的亮点，只在 clipPoly 里
function motes(t, clipPoly, box, n = 40, seed = 1, a = .8) {
  X.save(); X.clip(polyP(clipPoly));
  const [x0, y0, w, h] = box;
  for (let i = 0; i < n; i++) {
    const z = hash(seed + i * 1.7), x = x0 + ((hash(seed + i) * w + t * (6 + z * 10)) % w), y = y0 + ((hash(seed + i * 3) * h + Math.sin(t * .4 + i) * 30 - t * (3 + z * 4)) % h + h) % h;
    const tw = .5 + .5 * Math.sin(t * 2 + i * 3);
    fill(circP(x, y, 1.2 + z * 2.4), '#fff2d0', a * tw * (.4 + z * .6));
  }
  X.restore();
}
// 木纹：在矩形里画顺着方向的细纹 + 几个节疤
function woodGrain(x, y, w, h, col, seed = 1, n = 10, a = .35, vertical = false) {
  X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip();
  for (let i = 0; i < n; i++) {
    const k = (i + hash(seed + i) * .6) / n, pts = [];
    for (let s = 0; s <= 8; s++) { const q = s / 8; pts.push(vertical ? [x + w * k + Math.sin(q * 6 + seed + i) * w * .02, y + h * q] : [x + w * q, y + h * k + Math.sin(q * 5 + seed + i * 2) * h * .03]); }
    curve(pts, 1.4 + hash(seed + i * 3) * 1.6, col, a * (.5 + hash(seed + i * 5) * .5));
  }
  for (let i = 0; i < 2; i++) { const kx = x + hash(seed * 9 + i) * w, ky = y + hash(seed * 7 + i) * h; line(ellP(kx, ky, vertical ? 5 : 14, vertical ? 14 : 5), 1.5, col, a); }
  X.restore();
}
// 墙面：软的旧痕和水渍
function grime(x, y, w, h, col, seed = 1, n = 10, a = .12) {
  soft(() => { for (let i = 0; i < n; i++) fill(ellP(x + hash(seed + i) * w, y + hash(seed + i * 3) * h, 40 + hash(seed + i * 5) * 160, 30 + hash(seed + i * 7) * 120), col, a); }, 30);
}
// 小碎花墙纸：交错的小点花
function wallpaper(x, y, w, h, col, a = .35, step = 46) {
  X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); X.globalAlpha = a; X.fillStyle = col;
  for (let r = 0, yy = y; yy < y + h; yy += step, r++) for (let xx = x + (r % 2) * step / 2; xx < x + w; xx += step) {
    X.beginPath(); for (let i = 0; i < 4; i++) { const an = i / 4 * TAU; X.moveTo(xx + Math.cos(an) * 5 + 3, yy + Math.sin(an) * 5); X.arc(xx + Math.cos(an) * 5, yy + Math.sin(an) * 5, 3, 0, TAU); } X.fill();
  }
  X.restore();
}
// 前景虚化：画进 soft 层并压暗，用于镜头前的遮挡物
function fgBlur(fn, blur = 14, a = 1) { soft(fn, blur, a); }
