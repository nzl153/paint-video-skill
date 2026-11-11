// base.js：转场、调色板随时间、雪、飘落物、烟火
const MV = {};

// ---------- 转场：上一镜和这一镜叠在一起 ----------
// TRANS[n] = [时长, 类型]：这一镜开头那段时间里，先画上一镜，再按类型把这一镜盖上来
const TRANS = {};
let TRC, TRX;
function drawShotInto(fn, t, lt, dur) {
  const keep = X; TRX.setTransform(1, 0, 0, 1, 0, 0); TRX.globalAlpha = 1; TRX.globalCompositeOperation = 'source-over'; TRX.filter = 'none';
  TRX.fillStyle = '#000'; TRX.fillRect(0, 0, OW, OH); TRX.setTransform(SC, 0, 0, SC, 0, 0);
  X = TRX; const bl = BLOOM; try { X.save(); fn(t, lt, dur); X.restore(); } finally { X = keep; BLOOM = bl; }
}
function composeTrans(kind, k) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  if (kind === 'fade') { X.globalAlpha = ease(k); X.drawImage(TRC, 0, 0); }
  else if (kind === 'black') { // 上一镜已画；先压黑再出这一镜
    if (k < .5) { X.fillStyle = `rgba(0,0,0,${ease(k * 2)})`; X.fillRect(0, 0, OW, OH); }
    else { X.fillStyle = '#000'; X.fillRect(0, 0, OW, OH); X.globalAlpha = ease((k - .5) * 2); X.drawImage(TRC, 0, 0); }
  } else if (kind === 'down' || kind === 'up') { // 这一镜从上往下（或从下往上）漫过来，边是软的
    const e = ease(k), band = OH * .18, y = kind === 'down' ? lerp(-band, OH + band, e) : lerp(OH + band, -band, e);
    const g = kind === 'down' ? X.createLinearGradient(0, y - band, 0, y + band) : X.createLinearGradient(0, y + band, 0, y - band);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    TRX.save(); TRX.setTransform(1, 0, 0, 1, 0, 0); TRX.globalCompositeOperation = 'destination-in'; TRX.fillStyle = g; TRX.fillRect(0, 0, OW, OH); TRX.restore();
    X.drawImage(TRC, 0, 0);
  }
  X.restore();
}

// ---------- 调色板随时间 ----------
function leafPal(tone) { return tone <= 1 ? palMix(LEAF.day, LEAF.dusk, tone) : palMix(LEAF.dusk, LEAF.night, tone - 1); }
function palMix(a, b, k) { const o = {}; for (const key in a) o[key] = a[key] && b[key] ? mix(a[key], b[key], clamp(k)) : a[key]; return o; }
const TC = (tone, d, du, n) => tone <= 1 ? mix(d, du, tone) : mix(du, n, tone - 1);


const AUT = { dk: '#4f3f26', md: '#9a6a2c', lt: '#d39a3c', hl: '#f2cf73', sh: '#33291a' };
const SPR = { dk: '#b9708a', md: '#e7a3b8', lt: '#f6cad6', hl: '#fff0f3', sh: '#8a4e64' };

// 雪：世界坐标里一层一层飘
function snow(t, n, box, a = .9, size = 1, seed = 3, wind = 30) {
  const [x0, y0, w, h] = box;
  for (let i = 0; i < n; i++) {
    const z = .4 + hash(seed + i * 1.7) * .6, sp = 60 + 90 * z;
    const x = x0 + ((hash(seed + i) * w + t * wind * z + Math.sin(t * .8 + i) * 20 * z) % w + w) % w, y = y0 + (hash(seed + i * 3) * h + t * sp) % h;
    fill(circP(x, y, (2 + 4 * z) * size), '#ffffff', a * (.4 + .6 * z));
  }
}
// 飘落的东西（花瓣 / 黄叶）
function drift(t, n, box, col, seed, size = 1) {
  const [x0, y0, w, h] = box;
  for (let i = 0; i < n; i++) {
    const sp = 50 + hash(seed + i) * 60, y = y0 + (hash(seed + i * 3) * h + t * sp) % h, x = x0 + hash(seed + i * 7) * w + Math.sin(t * 1.3 + i) * 30;
    const p = ellP(x, y, 9 * size, 5 * size, t * 2 + i); fill(p, col, .9);
  }
}


// 烟花：t0 起爆，在 (x,y) 炸开
function firework(t, t0, x, y, r, col, seed = 1) {
  const k = t - t0; if (k < -1 || k > 2.6) return;
  if (k < 0) { const e = 1 + k; fill(circP(x, y + 600 * (1 - easeOut(e)), 4), '#fff2c8', .9); return; }
  const e = easeOut(clamp(k / 1.2)), fade = 1 - seg(k, .7, 2.6);
  for (const [ring, n, rk, c2] of [[0, 44, 1, col], [1, 26, .55, '#fff2c8']]) for (let i = 0; i < n; i++) {
    const a = i / n * TAU + hash(seed + i + ring * 99) * .1 + ring * .2, rr = r * rk * e * (.85 + .15 * hash(seed + i * 3)), drop = k * k * 22;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr + drop;
    curve([[x + Math.cos(a) * rr * .6, y + Math.sin(a) * rr * .6 + drop * .6], [px, py]], (ring ? 3 : 5) * fade, c2, fade * (ring ? .8 : 1));
    // 拖尾里一闪一闪的火星
    if (k > .6 && hash(i + Math.floor(t * 20)) > .5) fill(circP(px + Math.cos(a) * 8, py + 14, 2.5), '#fffbe8', fade);
    fill(circP(px, py, (ring ? 3 : 5) * fade + 1), '#fffbe8', fade);
  }
  glow(x, y, r * 2.2, col, .35 * fade);
}
