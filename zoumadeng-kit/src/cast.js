// cast.js：剪纸角色。马（带骑手）和鹿共用一副四足骨架，全是「由粗到细的胶囊」拼的剪影。
// 角度：从正下方量起，往前（脸朝的方向）为正，单位度。坐标：身体中心为原点，脸朝 +x，y 向下。

const INK = '#240c06', RED = '#e2402a', GOLD = '#ffe9b4';

// 一条腿：从 (x,y) 起，segs = [[长, 角, 起粗, 止粗], …]，返回脚尖
function chain(c, x, y, segs) {
  for (const [l, a, r0, r1] of segs) { const nx = x + l * Math.sin(rad(a)), ny = y + l * Math.cos(rad(a)); capsule(c, x, y, r0, nx, ny, r1); x = nx; y = ny; }
  return [x, y];
}

// 步态：每条腿的关键帧（相位 0 是脚往前探到最远）
const GAIT = {
  gallop: {
    front: [[0, [58, 62, 80]], [.14, [18, 14, 30]], [.3, [-28, -30, -5]], [.42, [-50, -72, -85]], [.6, [-12, -122, -150]], [.82, [48, -62, -95]]],
    hind: [[0, [66, 22, 46, 62]], [.14, [32, -22, 14, 34]], [.3, [-8, -50, -14, 6]], [.44, [-46, -72, -62, -62]], [.62, [-8, -108, -42, -75]], [.83, [52, -72, 8, -12]]],
    off: [0, .09, .4, .5],      // 后远、后近、前远、前近
    bob: p => -3.2 * Math.sin(TAU * (p - .12)), pitch: p => 4.5 * Math.sin(TAU * (p + .1)),
  },
  bound: {   // 鹿的蹿跳：两条后腿一起蹬，两条前腿一起落
    front: [[0, [50, 55, 70]], [.15, [12, 8, 25]], [.3, [-30, -34, -10]], [.45, [-30, -100, -130]], [.7, [30, -95, -125]], [.9, [52, -10, 10]]],
    hind: [[0, [62, 18, 42, 58]], [.15, [28, -24, 12, 30]], [.3, [-14, -54, -20, 0]], [.42, [-52, -70, -66, -66]], [.65, [-30, -92, -50, -80]], [.86, [40, -80, 0, -20]]],
    off: [0, .04, .46, .5],
    bob: p => -7 * Math.sin(TAU * (p - .1)) - 3, pitch: p => 7 * Math.sin(TAU * (p + .12)),
  },
  walk: {    // 四拍慢步，脚在地上的那一半是匀速往后的
    front: [[0, [24, 22, 36]], [.25, [1, 0, 14]], [.5, [-23, -25, -8]], [.68, [-12, -72, -95]], [.86, [22, -34, -30]]],
    hind: [[0, [38, -12, 24, 40]], [.25, [20, -32, 6, 20]], [.5, [1, -50, -18, -2]], [.68, [2, -84, -34, -55]], [.86, [34, -52, 8, 6]]],
    off: [0, .5, .25, .75],
    bob: p => -.9 * Math.sin(TAU * 2 * p), pitch: p => 1.2 * Math.sin(TAU * (p + .1)),
  },
};
const STAND = { front: [2, 0, 12], hind: [18, -32, 6, 20] };
const AIR = { front: [72, 66, 84], hind: [-58, -78, -64, -64] };     // 腾空：前腿探出去，后腿蹬直

const HORSE = { body: 22, rF: 16, rH: 15.5, neck: 26, neckA: 46, neckR: [14, 8], head: 20, headA: -34, headR: [7.6, 4.4], leg: 1, legR: 1.3, tail: 'horse', mane: true };
const DEER = { body: 17, rF: 9.5, rH: 9.5, neck: 24, neckA: 68, neckR: [6.5, 4], head: 12.5, headA: -18, headR: [4.6, 2.4], leg: .98, legR: .62, tail: 'deer', antler: true, spots: true };

// 四足：x 是身体中心的世界坐标，ground 是地面，u 是一个单位多少像素，dir=1 朝右
// P: ph 步态相位 / gait / go 0..1（0 站着）/ head 低头(度) / neck 脖子往前放(度，负的) / back 回头 0..1 /
//    air 腾空 0..1 / lift 离地(单位) / pitch 抬头仰身(度) / rider {...} / col
function quad(c, x, ground, u, S, P = {}) {
  const G = GAIT[P.gait || 'gallop'], ph = P.ph || 0, go = P.go ?? 1, dir = P.dir ?? 1, air = P.air || 0;
  const bob = G.bob(ph) * go * (1 - air) - (P.lift || 0), pitch = G.pitch(ph) * go * (1 - air) + (P.pitch || 0);
  c.save(); c.translate(x, ground - 43.2 * u + bob * u); c.scale(dir * u, u); c.rotate(rad(-pitch)); c.fillStyle = P.col || INK;
  const B = S.body, lr = S.legR, ll = S.leg;
  const legA = (kind, i) => { const g = cyc(ph + G.off[i], G[kind]), s = STAND[kind], a = AIR[kind]; return g.map((v, j) => lerp(lerp(s[j], v, go), a[j] + (i % 2 ? 7 : -5), air)); };
  const hind = a => chain(c, -B + 1, -3, [[15 * ll, a[0], 7.5 * lr + 1.5, 4.6 * lr], [16.5 * ll, a[1], 4.4 * lr, 2.8 * lr], [13.5 * ll, a[2], 2.7 * lr, 2.1 * lr], [5.5, a[3], 2.3 * lr, 2.9 * lr]]);
  const front = a => chain(c, B - 1, 5, [[16.5 * ll, a[0], 6 * lr + 1, 3.6 * lr], [15.5 * ll, a[1], 3.3 * lr, 2.2 * lr], [6.5, a[2], 2.3 * lr, 3 * lr]]);
  hind(legA('hind', 0)); front(legA('front', 2));
  capsule(c, -B, 0, S.rH, B, 0, S.rF); blob(c, -2, 3.5, B * .85, S.rF * .82); blob(c, -B - 1, -2, S.rH * .92, S.rH * 1.02, -.3);
  hind(legA('hind', 1)); front(legA('front', 3));
  // 脖子和头
  const back = P.back || 0;
  const na = rad(S.neckA + (P.neck || 0) + 4 * Math.sin(TAU * (ph + .3)) * go * (1 - air) + 26 * back), nx = B + 3 + S.neck * Math.cos(na), ny = -6 - S.neck * Math.sin(na);
  capsule(c, B + 1, -4, S.neckR[0], nx, ny, S.neckR[1]);
  const ha = lerp(rad(S.headA - (P.head || 0)), rad(188), back), hx = nx + S.head * Math.cos(ha), hy = ny - S.head * Math.sin(ha), fl = back > .5 ? -1 : 1;
  capsule(c, nx, ny, S.headR[0], hx, hy, S.headR[1]);
  const ear = (dx, l, w, a) => { c.save(); c.translate(nx - 1.5 * fl + dx * fl, ny - S.headR[0] * .7); c.rotate(a * fl); poly(c, [[-w, 0], [0, -l], [w, 0]]); c.restore(); };
  if (S.mane) { ear(-1, 6.5, 2.4, -.3); ear(1.8, 6, 2.2, .05); } else { ear(-1.5, 9.5, 2.6, -.95 + .12 * Math.sin(T * 2.2)); ear(.5, 9, 2.4, -.35); }
  // 鬃毛
  if (S.mane) for (let i = 0; i < 7; i++) {
    const k = i / 6, mx = lerp(B - 4, nx - 5, k), my = lerp(-15, ny - 5, k), w = Math.sin(T * 9 + i * .9) * 2.2 * go, l = 8 + 3 * Math.sin(i * 2.1) + 4 * go;
    poly(c, [[mx + 4, my + 3], [mx - l * (.55 + .45 * go) - 2, my + 1 + w - 3 * (1 - go)], [mx - 3.5, my + 8]]);
  }
  // 尾巴
  if (S.tail === 'horse') {
    const fl2 = Math.max(go, air), pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8, sw = Math.sin(T * 7 - k * 3.4) * (2 + 7 * k) * (.3 + .7 * fl2); pts.push([-B - 9 - k * (20 + 22 * fl2), -8 + k * k * lerp(40, 5, fl2) + sw]); }
    const sp = .35 + .65 * fl2; taper(c, pts, 4.6, .6); taper(c, pts.map(([px, py], i) => [px + (1 - fl2) * i * .5, py + (3 + i * .55) * sp]), 3.6, .4); taper(c, pts.map(([px, py], i) => [px + 1, py - (2.5 + i * .3) * sp]), 2.8, .3);
  } else poly(c, [[-B - 7, -7], [-B - 13, -15 - 2 * Math.sin(T * 5)], [-B - 5, -11]]);
  // 鹿角
  if (S.antler) {
    c.lineCap = 'round'; c.strokeStyle = P.col || INK;
    const br = (x0, y0, a, l, w, d) => { const x1 = x0 + l * Math.cos(a) * fl, y1 = y0 - l * Math.sin(a); c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 - 2.5 * fl, (y0 + y1) / 2 - 1.5, x1, y1); c.stroke(); if (d > 0) { br(lerp(x0, x1, .45), lerp(y0, y1, .45), a - .85, l * .52, w * .78, 0); br(lerp(x0, x1, .8), lerp(y0, y1, .8), a + .55, l * .5, w * .75, d - 1); br(x1, y1, a - .35, l * .55, w * .72, d - 1); } };
    br(nx - 1 * fl, ny - 3.5, 1.95, 13, 2, 2); br(nx + 1.2 * fl, ny - 3.8, 1.45, 12, 1.8, 2);
  }
  // 镂空花纹
  hole(c, c => {
    c.lineCap = 'round';
    if (S.spots) { for (let i = 0; i < 9; i++) disc(c, -B + 2 + (i % 5) * 7.2 + (i > 4 ? 3.5 : 0), -3.2 + (i > 4 ? 6 : 0) + Math.sin(i * 2.3) * 1.2, 1.5 + .4 * hash(i)); }
    else {
      for (let i = 0; i < 3; i++) { const cx = -B + 13 + i * 9; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, 10, 8, rad(225), rad(305)); c.stroke(); }
      c.lineWidth = 1.4; c.beginPath(); c.arc(-B - 2, -1, 7, rad(160), rad(320)); c.stroke(); disc(c, -B - 2, -1, 1.8);
      c.beginPath(); c.arc(B + 4, 1, 7.5, rad(-50), rad(80)); c.stroke();
    }
    disc(c, lerp(nx, hx, .22), lerp(ny, hy, .22) - S.headR[0] * .28, S.headR[0] * .2);   // 眼
  });
  if (P.rider) rider(c, P.rider, Math.max(go, air), ph);
  c.restore();
}

// 披风：从肩 (shx,shy) 往后飘。fl 0 垂着 .. 1 横着飞
function cloak(c, shx, shy, sx, sy, fl, col, len = 1) {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const k = i / 10, w = Math.sin(T * 8.5 - k * 4.2) * (1.5 + 8 * k) * fl + Math.sin(T * 1.7 - k * 2) * 1.2 * (1 - fl); pts.push([shx - 1 - k * (16 + 32 * fl) * len, shy + 1 + k * lerp(30, 3, fl) * len + w]); }
  const low = pts.map(([px, py], i) => [px + 3 * (1 - i / 10), py + lerp(13, 4 + 9 * (1 - fl) + 3 * Math.sin(T * 6.3 - i * .7) * fl, i / 10)]);
  c.fillStyle = col || RED; poly(c, [[shx + 2, shy - 2], ...pts, ...low.slice().reverse(), [sx - 1, sy - 2]]);
  hole(c, c => { c.lineWidth = 1.2; c.lineCap = 'round'; for (const k of [.35, .6]) { c.beginPath(); for (let i = 2; i <= 9; i++) { const a = pts[i], b = low[i], px = lerp(a[0], b[0], k), py = lerp(a[1], b[1], k); i === 2 ? c.moveTo(px, py) : c.lineTo(px, py); } c.stroke(); } });
}
function hat(c, x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); poly(c, [[-12.5, 1.5], [-1, -7.5], [1.5, -7.5], [13, 1.5], [0, 3.2]]); c.restore(); }

// 骑手：斗笠、红披风（朱红玻璃纸）。R: lean 前倾 / head 低头 / reach 往前伸手 0..1 / hat false 没了斗笠 / slump 垮下来 0..1
function rider(c, R, go, ph) {
  const sl = R.slump || 0, lean = rad(lerp((R.lean ?? 24) * (.4 + .6 * go) + 5 * Math.sin(TAU * (ph + .2)) * go, 16, sl)), sx = 1, sy = -13.5 - 1.8 * Math.sin(TAU * (ph + .05)) * go;
  const shx = sx + 21 * Math.sin(lean), shy = sy - 21 * Math.cos(lean) + 2 * sl;
  cloak(c, shx, shy, sx, sy, (.25 + .75 * go) * (R.wind ?? 1), R.cloak);
  c.fillStyle = R.col || INK;
  chain(c, sx + 1, sy + 1, [[13, 38 - 8 * go, 4.4, 3.2], [13, -12 - 14 * go, 3, 2.2], [5, 60, 2, 2.2]]);
  capsule(c, sx, sy, 5.4, shx, shy, 4.8);
  const rc = R.reach || 0, hx = lerp(shx + 15 + 2 * Math.sin(TAU * ph) * go, shx + 24, rc), hy = lerp(shy + 11 + 4 * sl, shy - 3, rc);
  const ex = (shx + hx) / 2 - 1.5 * (1 - rc), ey = (shy + hy) / 2 + 4.5 * (1 - rc); capsule(c, shx, shy + 1, 3.1, ex, ey, 2.5); capsule(c, ex, ey, 2.5, hx, hy, 2);
  if (rc > .3) { const hx2 = shx + 12, hy2 = shy + 11; capsule(c, shx, shy + 1, 3, (shx + hx2) / 2, (shy + hy2) / 2 + 4, 2.4); capsule(c, (shx + hx2) / 2, (shy + hy2) / 2 + 4, 2.4, hx2, hy2, 2); c.strokeStyle = R.col || INK; c.lineWidth = .9; c.beginPath(); c.moveTo(hx2, hy2); c.lineTo(44, -24); c.stroke(); }
  else { c.strokeStyle = R.col || INK; c.lineWidth = .9; c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + 44) / 2, (hy - 24) / 2 + 8 * sl + 2, 44, -24 + 14 * sl); c.stroke(); }
  const nod = rad((R.head || 0) + 22 * sl), hdx = shx + 6.5 * Math.sin(lean * .6 + nod), hdy = shy - 7.5 * Math.cos(lean * .6 + nod);
  disc(c, hdx, hdy, 4.9);
  if (R.hat !== false) hat(c, hdx, hdy - 3, lean * .45 + nod + rad(R.hatTilt || 0));
  else { poly(c, [[hdx - 3, hdy - 4], [hdx - 1.5, hdy - 9.5], [hdx + 1.8, hdy - 9.5], [hdx + 2.5, hdy - 4]]); disc(c, hdx, hdy - 9.6, 2.5); for (let i = 0; i < 2; i++) taper(c, [[hdx - 1, hdy - 9], [hdx - 7 - 5 * go, hdy - 8 + i * 2.5 + Math.sin(T * 9 + i) * 2 * go], [hdx - 12 - 9 * go, hdy - 4 + i * 3 + Math.sin(T * 8 + i) * 3 * go + 5 * (1 - go)]], 1, .3); }   // 发髻和两根发带
}

// 下了马的人。P: dir / wp 走路相位 / go 0 站 1 走 / arm 抬手 0..1 / head 低头(度) / hat
function man(c, x, ground, u, P = {}) {
  const dir = P.dir ?? 1, go = P.go ?? 0, wp = P.wp || 0, arm = P.arm || 0, s1 = Math.sin(TAU * wp), s2 = Math.sin(TAU * wp + Math.PI);
  c.save(); c.translate(x, ground - (24.5 + .8 * Math.abs(Math.cos(TAU * wp)) * go) * u); c.scale(dir * u, u); c.fillStyle = P.col || INK;
  const lean = rad(4 + 4 * go + (P.lean || 0)), shx = 20 * Math.sin(lean), shy = -20 * Math.cos(lean);
  cloak(c, shx - 1, shy, -2, -2, .04 + .12 * go + (P.wind || 0), P.cloak, .95);
  c.fillStyle = P.col || INK;
  const leg = s => { const th = 27 * s * go, kn = Math.max(0, -Math.cos(TAU * wp + (s === s1 ? 0 : Math.PI))) * 42 * go; chain(c, 0, 0, [[12.5, th, 4, 3], [12, th - kn, 2.9, 2.1], [4.6, 78, 1.9, 2.1]]); };
  leg(s2); capsule(c, 0, 0, 5, shx, shy, 4.6); leg(s1);
  const a1 = rad(lerp(8 - 22 * s1 * go, 78, arm)), ex = shx + 10.5 * Math.sin(a1), ey = shy + 1 + 10.5 * Math.cos(a1), a2 = rad(lerp(18 - 18 * s1 * go, 96, arm)), hx = ex + 10 * Math.sin(a2), hy = ey + 10 * Math.cos(a2);
  capsule(c, shx, shy + 1, 3, ex, ey, 2.4); capsule(c, ex, ey, 2.4, hx, hy, 1.9);
  const nod = rad(P.head || 0), hdx = shx + 6.5 * Math.sin(lean + nod), hdy = shy - 7.5 * Math.cos(lean + nod);
  disc(c, hdx, hdy, 4.9);
  if (P.hat) hat(c, hdx, hdy - 3, lean + nod);
  else { poly(c, [[hdx - 3, hdy - 4], [hdx - 1.5, hdy - 9.5], [hdx + 1.8, hdy - 9.5], [hdx + 2.5, hdy - 4]]); disc(c, hdx, hdy - 9.6, 2.5); for (let i = 0; i < 2; i++) taper(c, [[hdx - 1, hdy - 9], [hdx - 5, hdy - 5 + i * 2], [hdx - 6 - Math.sin(T * 1.6 + i) * 1.5, hdy + 3 + i * 3]], 1, .3); }
  c.restore();
  return [x + dir * hx * u, ground - 24.5 * u + hy * u];   // 手的世界坐标
}
