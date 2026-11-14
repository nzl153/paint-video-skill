// toon.js：90 年代美式动画的角色骨架。粗黑外轮廓 + 细内线 + 平涂 + 一档硬阴影。
// 角色在自己的单位坐标里画（脚下地面点为原点，y 向上为负）。四肢用正向运动学（角度），手和前臂一笔接上。

const OL = '#1b1517';
const OLW = .15, INL = .075; // 外轮廓 / 内线 宽度（单位）

// 先描黑边再填色：描边一半被填色盖住，露出的就是外描边
function part(p, base, shade, L = [.22, .12], lw = OLW) {
  line(p, lw * 2, OL);
  X.fillStyle = base; X.fill(p);
  if (shade) { X.save(); X.clip(p); X.fillStyle = shade; X.fill(p); X.translate(-L[0], -L[1]); X.fillStyle = base; X.fill(p); X.restore(); }
}
function flat(p, c) { X.fillStyle = c; X.fill(p); }
function polyline(pts, w, c, a = 1) {
  const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
  line(p, w, c, a);
}
function inl(pts, w = INL, c = OL) { curve(pts, w, c); }
const lp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const rot2 = (p, o, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
// 正向运动学：角度从「竖直向下」量起，sx 是正角度往哪边（+1 朝右）
function fk(o, a1, a2, l1, l2, sx) {
  const j = [o[0] + Math.sin(a1) * l1 * sx, o[1] + Math.cos(a1) * l1];
  const e = [j[0] + Math.sin(a2) * l2 * sx, j[1] + Math.cos(a2) * l2];
  return [j, e];
}
const D = Math.PI / 180;

// 手：90 年代卡通的三指 + 拇指。每根手指是一段圆头粗线，先统一描黑边再统一填色，整只手是一个剪影。
// 局部坐标：腕在原点，前臂方向朝 +y。kind: open | wave | fist | point | grab；thumb=±1 拇指在哪一侧
function hand(from, w, r, c, kind = 'open', thumb = 1) {
  const a = Math.atan2(w[1] - from[1], w[0] - from[0]) - Math.PI / 2;
  push(); X.translate(w[0], w[1]); X.rotate(a);
  const fw = r * .64, hw = OLW * .8, t = thumb;
  const F = []; // 手指折线
  const ray = (x0, y0, ang, len, bend = 0) => { const a1 = ang * D, a2 = (ang + bend) * D, m = [x0 + Math.sin(a1) * len * .55, y0 + Math.cos(a1) * len * .55]; return [[x0, y0], m, [m[0] + Math.sin(a2) * len * .45, m[1] + Math.cos(a2) * len * .45]]; };
  let palm, knuckles = false;
  if (kind === 'fist') {
    palm = smooth([[-r * .8, r * .05], [r * .8, r * .05], [r * .95, r * .8], [r * .7, r * 1.3], [-r * .7, r * 1.3], [-r * .95, r * .8]]);
    for (const x of [-.5, 0, .5]) F.push([[x * r * 1.05, r * 1.05], [x * r * 1.05, r * 1.32]]);
    F.push([[t * r * .85, r * .45], [t * r * .3, r * .85], [-t * r * .15, r * .95]]);
    knuckles = true;
  } else if (kind === 'point') {
    palm = smooth([[-r * .75, r * .05], [r * .75, r * .05], [r * .9, r * .8], [r * .6, r * 1.25], [-r * .6, r * 1.25], [-r * .9, r * .8]]);
    F.push(ray(-t * r * .42, r * 1.0, 0, r * 1.15));
    for (const x of [.05, .5]) F.push([[t * x * r, r * 1.05], [t * x * r, r * 1.3]]);
    F.push([[t * r * .8, r * .5], [t * r * .5, r * .9]]);
  } else {
    const wave = kind === 'wave', grab = kind === 'grab';
    palm = smooth([[-r * .78, r * .05], [r * .78, r * .05], [r * .92, r * .75], [r * .72, r * 1.12], [-r * .72, r * 1.12], [-r * .92, r * .75]]);
    const sp = wave ? 24 : grab ? 6 : 14, len = r * (grab ? .8 : .92), bend = grab ? -55 * t : wave ? 4 : -6 * t;
    [[-.52, -sp, .9], [0, 0, 1], [.52, sp, .86]].forEach(([x, an, k]) => F.push(ray(x * r, r * .95, an, len * k, bend)));
    F.push(ray(t * r * .7, r * .35, t * (wave ? 80 : 62), r * .75, -t * 25));
  }
  // 描边：所有零件一起描，再一起填色，接缝就消失
  for (const f of F) polyline(f, fw + hw * 2, OL);
  line(palm, hw * 2, OL);
  for (const f of F) polyline(f, fw, c);
  X.fillStyle = c; X.fill(palm);
  // 掌心一档阴影 + 内线
  X.save(); X.clip(palm); fill(ellP(-t * r * .5, r * .9, r * .6, r * .55), mix(c, '#000', .16)); X.restore();
  if (knuckles) for (const x of [-.25, .25]) inl([[x * r * 1.05, r * .95], [x * r * 1.05, r * 1.35]], INL * .9);
  else if (kind !== 'point') inl([[-t * r * .1, r * .45], [t * r * .25, r * .8]], INL * .8, mix(c, '#000', .35));
  pop();
}
// 四肢：先画外轮廓，再画手（盖住接头），最后补填色，接缝就不会露出来
function arm(s, e, w, armW, col, handC, r, kind, thumb, cuff) {
  polyline([s, e, w], armW + OLW * 2, OL);
  if (kind !== 'none') hand(e, w, r, handC, kind, thumb);
  polyline([s, e, w], armW, col);
  if (cuff) { // 袖口：在手腕处压一圈
    const a = Math.atan2(w[1] - e[1], w[0] - e[0]);
    const cx = w[0] - Math.cos(a) * armW * .35, cy = w[1] - Math.sin(a) * armW * .35;
    part(ellP(cx, cy, armW * .62, armW * .38, a + Math.PI / 2), cuff, null, undefined, OLW * .8);
  }
}
function leg(pts, legW, col) { polyline(pts, legW + OLW * 2, OL); polyline(pts, legW, col); }

// 鞋：朝 dir 的圆头大鞋 + 白鞋底 + 鞋带
function shoe(f, dir, s, top, sole, tilt = 0, lace = true) {
  push(); X.translate(f[0], f[1]); X.rotate(tilt * dir); X.scale(dir, 1);
  const p = new Path2D(); p.moveTo(-.55 * s, .05 * s); p.bezierCurveTo(-.65 * s, -.8 * s, .25 * s, -.9 * s, .5 * s, -.5 * s);
  p.bezierCurveTo(1.1 * s, -.42 * s, 1.2 * s, 0, 1.0 * s, .1 * s); p.closePath();
  part(p, top, mix(top, '#000', .18), [-.15 * s, -.12 * s]);
  const so = smooth([[-.6 * s, -.02 * s], [1.12 * s, -.04 * s], [1.08 * s, .16 * s], [-.55 * s, .18 * s]]);
  part(so, sole, null, undefined, OLW * .8);
  if (lace) { inl([[.05 * s, -.62 * s], [.3 * s, -.42 * s]], INL * 1.1, sole); inl([[.25 * s, -.7 * s], [.45 * s, -.48 * s]], INL * 1.1, sole); }
  pop();
}

// 表情状态：toon() 在画头之前填好。s 是侧脸时「眉眼内侧」的方向（-1=内侧在 +x）
const FACE = { expr: 'grin', cx: 0, s: 0 };
const faceS = x => FACE.s || (x >= FACE.cx ? 1 : -1);
// 眼睛：大白椭圆 + 黑瞳 + 高光。look=[dx,dy] -1..1；lid 0..1 上眼皮。表情会改瞳孔大小、眼皮斜度，大笑时闭成弯弧
function eye(x, y, rx, ry, o = {}) {
  const ex = FACE.expr, s = faceS(x);
  let look = o.look || [0, 0], lid = o.lid || 0, pr = o.pr || .42, tilt = 0;
  if (ex === 'sleep') { const lc = o.lidC && hex(o.lidC).reduce((q, v) => q + v, 0) < 200 ? '#f1e9d8' : OL; inl([[x - rx * .9, y + ry * .1], [x, y + ry * .35], [x + rx * .9, y + ry * .1]], OLW * 1.3, lc); return; }
  if (ex === 'laugh') { const lc = o.lidC && hex(o.lidC).reduce((q, v) => q + v, 0) < 200 ? '#f1e9d8' : OL; inl([[x - rx * .95, y + ry * .25], [x, y - ry * .45], [x + rx * .95, y + ry * .25]], OLW * 1.5, lc); return; }
  if (ex === 'shock') { rx *= 1.1; ry *= 1.12; pr *= .5; lid = 0; }
  if (ex === 'angry') { lid = Math.max(lid, .3); tilt = .38; }
  if (ex === 'sad') { lid = Math.max(lid, .22); tilt = -.3; look = [look[0] * .5, .55]; }
  const p = ellP(x, y, rx, ry);
  flat(p, '#fffdf6');
  X.save(); X.clip(p);
  const px = x + look[0] * rx * .42, py = y + look[1] * ry * .35 + ry * .08;
  fill(ellP(px, py, rx * pr, ry * pr * .95), OL);
  fill(circP(px - rx * pr * .35, py - ry * pr * .4, rx * pr * .32), '#ffffff');
  if (lid > 0) {
    const ly = y - ry + ry * 2.1 * lid, k = ry * tilt * s, l = [x - rx * 1.2, ly + k], r = [x + rx * 1.2, ly - k];
    const lp2 = new Path2D(); lp2.moveTo(x - rx * 2, y - ry * 2); lp2.lineTo(x + rx * 2, y - ry * 2); lp2.lineTo(r[0], r[1]); lp2.lineTo(l[0], l[1]); lp2.closePath();
    flat(lp2, o.lidC || '#f2c39c'); inl([l, [x, (l[1] + r[1]) / 2 - ry * .04], r], OLW);
  }
  X.restore();
  line(p, OLW * 1.15, OL);
}
function blush(x, y, rx, a = .45) { fill(ellP(x, y, rx, rx * .55), '#f07a7a', a); }

// 通用人形。C 是角色定义，P 是姿势：
//   view 'front'|'side'，dir ±1，bob，lean（弧度，正=朝 dir 前倾）
//   legN/legF/armN/armF = [大臂(腿)角, 小臂(小腿)角]（度，从竖直向下量；front 视图正=往外张，side 视图正=朝前）
//   handN/handF = 'open'|'fist'|'wave'|'none'，tiltN/tiltF 鞋子倾角
function toon(C, x, y, u, P) {
  push(); X.translate(x, y); X.scale(u, u);
  const dir = P.dir || 1, side = P.view === 'side', bob = P.bob || 0, lean = (P.lean || 0) * dir;
  const hip = [0, -C.leg + bob];
  const shY = -C.leg - C.torso + C.shDrop + bob;
  // front 视图：N 在画面左侧，F 在右侧
  const sxN = side ? dir : -1, sxF = side ? dir : 1;
  const hipN = side ? [hip[0] - dir * .12, hip[1]] : [-C.hipW, hip[1]], hipF = side ? [hip[0] + dir * .12, hip[1]] : [C.hipW, hip[1]];
  const SN = rot2([side ? -dir * C.shSide : -C.sh, shY], hip, lean), SF = rot2([side ? dir * C.shSide : C.sh, shY], hip, lean);
  const lg = (C.leg - C.footH) / 2, al = C.arm / 2;
  const LA = (P.legN || [3, 3]).map(v => v * D), LB = (P.legF || [3, 3]).map(v => v * D);
  const AA = (P.armN || [12, 6]).map(v => v * D + (side ? 0 : 0)), AB = (P.armF || [12, 6]).map(v => v * D);
  const [kN, fN] = fk(hipN, LA[0], LA[1], lg, lg, sxN), [kF, fF] = fk(hipF, LB[0], LB[1], lg, lg, sxF);
  // 手臂角度在身体坐标里，跟着躯干一起倾斜
  const leanArm = a => side ? a : a;
  const [eN, wN] = fk(SN, leanArm(AA[0]) - lean * sxN * (side ? 1 : 0), AA[1] - lean * sxN * (side ? 1 : 0), al, al, sxN);
  const [eF, wF] = fk(SF, AB[0] - lean * sxF * (side ? 1 : 0), AB[1] - lean * sxF * (side ? 1 : 0), al, al, sxF);
  const footN = [fN[0], fN[1] + C.footH], footF = [fF[0], fF[1] + C.footH];
  const dk = c => mix(c, '#3a2a40', .22);
  const S = { dir, side, hip, bob, lean, SN, SF, eN, wN, eF, wF, kN, fN, kF, fF };

  // 记下手、胯、头在世界里的位置（不含外面再套的旋转/缩放），道具从这里取
  const Wp = q => [x + q[0] * u, y + q[1] * u];
  C.last = { wN: Wp(wN), wF: Wp(wF), eN: Wp(eN), eF: Wp(eF), hip: Wp(hip), head: Wp([0, -C.leg - C.torso - C.neck + bob - 1.6]) };
  if (C.behind) C.behind(P, S);
  if (side) {
    C.legFn(hipF, kF, fF, footF, dir, dk, P.tiltF || 0, P);
    C.armFn(SF, eF, wF, P.handF || 'fist', dk, P, 'F');
    C.legFn(hipN, kN, fN, footN, dir, c => c, P.tiltN || 0, P);
  } else {
    C.legFn(hipN, kN, fN, footN, -1, c => c, P.tiltN || 0, P);
    C.legFn(hipF, kF, fF, footF, 1, c => c, P.tiltF || 0, P);
  }
  push(); X.translate(hip[0], hip[1]); X.rotate(lean); X.translate(-hip[0], -hip[1]);
  C.torsoFn(P, S);
  FACE.expr = P.expr || 'grin'; FACE.cx = 0; FACE.s = side ? -dir : 0;
  C.head(P, [0, -C.leg - C.torso - C.neck + bob], S);
  pop();
  if (!side) { C.armFn(SN, eN, wN, P.handN || 'open', c => c, P, 'N'); C.armFn(SF, eF, wF, P.handF || 'open', c => c, P, 'F'); }
  else C.armFn(SN, eN, wN, P.handN || 'fist', c => c, P, 'N');
  if (C.front) C.front(P, S);
  pop();
}
