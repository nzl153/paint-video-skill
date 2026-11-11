// clawd_cel.js：赛璐珞版 Clawd。他 = 陶土橘，她 = 雾蓝 + 一枚小花发夹 + 睫毛。
// (x, y) = 脚下地面中点；u = 身体单位（身体 10u 宽、6u 高，连腿 8u 高）。
// 体内坐标（正面）：身体 x -5..5，y -8..-2；眼睛中心 (±2.5u, -6u)；嘴 (0, -4.3u)；手臂根 (±4.9u, -4.5u)，长 2.2u。
const CLP = {
  he:  { base: '#d97757', sh: '#b4573c', dk: '#8c3f29', hi: '#f6b496', line: '#4a2117', leg: '#9c4a31', blush: '#ff8f7a' },
  other: { base: '#9db7d4', sh: '#7a92b8', dk: '#56698f', hi: '#dfe9f6', line: '#24304a', leg: '#6a7ea4', blush: '#ff9fb0' },
  she: { base: '#a9bce2', sh: '#8296c6', dk: '#5d6ea2', hi: '#e2ebfb', line: '#262d52', leg: '#6f80b4', blush: '#ff9fb0' },
};
const CVIEW = {
  front: { L: -5, R: 5, face: { cx: 0, fw: 1, sides: [-1, 1], mx: 0, bx: 3.5 }, legs: [[-4, 0], [-2, 0], [1, 0], [3, 0]], arms: [[-4.9, -1, 'L', 0], [4.9, 1, 'R', 0]], ears: [-1, 1] },
  q:     { L: -5, R: 5.1, strip: [-5, -2.3], face: { cx: 1.5, fw: .74, sides: [-1, 1], mx: .3, bx: 3.5 }, legs: [[-4.3, 1], [-1.8, 0], [.8, 0], [3.3, 0]], arms: [[-4.7, -1, 'L', 2], [5, 1, 'R', 1]], ears: [1] },
  side:  { L: -3.1, R: 3.1, face: { cx: 1.35, fw: .55, sides: [1], mx: 1.7, bx: 1 }, legs: [[-2.1, 1], [1.3, 1], [-2.6, 0], [.9, 0]], arms: [[1.2, 0, 'L', 1]], ears: [0] },
  back:  { L: -5, R: 5, face: null, legs: [[-4, 0], [-2, 0], [1, 0], [3, 0]], arms: [[-4.9, -1, 'R', 0], [4.9, 1, 'L', 0]], ears: [-1, 1], back: true },
};

function rrP(x, y, w, h, r, p = new Path2D()) { p.roundRect(x, y, w, h, r); return p; }

// o: who 'he'|'she', view, flip, dy(u, 负 = 往上), rot, sq, aL, aR（手臂角度：0 平伸，+ 抬，- 垂）, walk 相位, noLegs,
//    eyes 'open'|'closed'|'happy'|'sad'|'wide'|'half', look [x,y], mouth null|'smile'|'o'|'frown'|'flat'|'open'|'wobble',
//    blush 0..1, tear 0..1（泪从左眼滑下）, night 0..1, lit 色 + litK（受光一侧的轮廓光）, ear 'L'|'R'|'both'|null（耳机）,
//    armL/armR(u) 钩子：在手臂末端画拿着的东西, ghost 0..1（回忆里的虚影）, shadow
// 返回 { ear: {L:[x,y], R:[x,y]}, hand: {L, R} }，都是当前世界坐标（用来连耳机线）
function clawdCel(x, y, u, o = {}) {
  const C = CLP[o.who || 'he'], V = CVIEW[o.view || 'front'], nk = o.night || 0;
  const col = k => nk ? mix(C[k], '#1c2744', nk * .5) : C[k];
  const lw = Math.max(1.5, u * .2), out = { ear: {}, hand: {} };
  const M0 = X.getTransform().inverse();
  const here = (px, py) => { const M = M0.multiply(X.getTransform()); return [M.a * px + M.c * py + M.e, M.b * px + M.d * py + M.f]; };
  if (o.ghost) { X.save(); X.globalAlpha = o.ghost; }
  // 影子
  if (o.shadow !== false && !o.ghost) fill(ellP(x, y + u * .1, u * 5.4 * (V.R - V.L) / 10 * (1 - Math.min(.5, -(o.dy || 0) * .05)), u * .7), '#000000', .18);
  X.save(); X.translate(x, y + (o.dy || 0) * u); X.rotate(o.rot || 0);
  const sq = o.sq || 0; X.scale((o.flip ? -1 : 1) * (1 + sq * .5), 1 - sq);
  const L = [-u * .55, -u * .45];
  const rim = o.lit ? rgba(o.lit, o.litK ?? .9) : null;

  const arm = ([px, dir, which, layer]) => {
    const a = which === 'L' ? (o.aL ?? -.25) : (o.aR ?? -.25), hook = which === 'L' ? o.armL : o.armR;
    X.save(); X.translate(px * u, -4.5 * u);
    let tip;
    if (dir === 0) { X.translate(0, .3 * u); X.rotate(.7 - a); const p = rrP(-.2 * u, -.45 * u, 2.4 * u, .9 * u, .45 * u); cel(p, { base: col('base'), shade: col('sh'), L: [0, -u * .25], line: col('line'), lw: lw * .8 }); tip = [2.2 * u, 0]; }
    else {
      X.rotate(dir < 0 ? a : -a);
      const p = rrP(dir < 0 ? -2.2 * u : 0, -.5 * u, 2.2 * u, u, .5 * u);
      cel(p, { base: layer === 2 ? mix(col('sh'), '#5a3a6a', .12) : col('base'), shade: layer === 2 ? col('dk') : mix(col('sh'), '#5a3a6a', .15), L: [0, -u * .22], line: col('line'), lw: lw * .8 });
      tip = [dir * 2.1 * u, 0];
    }
    out.hand[which] = here(tip[0], tip[1]);
    if (hook) { X.translate(tip[0], tip[1]); if (dir < 0) X.scale(-1, 1); hook(u); }
    X.restore();
  };

  if (!o.noArms) V.arms.filter(a => a[3] !== 1).forEach(arm);
  // 腿
  if (!o.noLegs) V.legs.forEach(([lx, far], i) => {
    let h = 2.2, sx = 0;
    if (o.walk != null) {
      if (o.view === 'side') { const ph = (o.walk + [0, .5, .5, 0][i]) * TAU; sx = Math.sin(ph) * .55; h = 2.2 - Math.max(0, Math.cos(ph)) * .7; }
      else { const ph = Math.sin((o.walk + (i % 2 ? .5 : 0)) * TAU); if (ph > 0) h = 2.2 - ph * .8; }
    }
    const p = rrP((lx + sx) * u, -2.4 * u, u, h * u, [0, 0, u * .25, u * .25]);
    cel(p, { base: far ? col('dk') : col('leg'), line: col('line'), lw: lw * .75 });
    X.save(); X.clip(p); X.fillStyle = lin(0, -2.4 * u, 0, (h - 2.4) * u, [[0, rgba('#2a1a2a', .35)], [.5, rgba('#2a1a2a', 0)]]); X.fillRect((lx + sx) * u, -2.4 * u, u, h * u); X.restore();
  });
  // 身体：哑光陶土质感——柔和的明暗过渡、一档软阴影、细颗粒、底部压暗、受光一侧的柔和轮廓光
  const Lx = V.L * u, Rx = V.R * u, body = rrP(Lx, -8 * u, Rx - Lx, 6 * u, u * .55);
  const bw = Rx - Lx, lightC = mix(col('base'), '#fff0dc', .16), shC = mix(col('sh'), '#5a3a6a', .18);
  X.fillStyle = col('base'); X.fill(body);
  X.save(); X.clip(body);
  X.fillStyle = lin(Lx, -8 * u, Lx + bw * .7, -3 * u, [[0, lightC], [.55, rgba(lightC, 0)]]); X.fillRect(Lx, -8 * u, bw, 6 * u);
  X.fillStyle = lin(Lx, 0, Rx, 0, [[0, rgba(shC, 0)], [.66, rgba(shC, 0)], [.74, rgba(shC, .75)], [1, rgba(shC, .9)]]); X.fillRect(Lx, -8 * u, bw, 6 * u);
  X.fillStyle = lin(0, -8 * u, 0, -2 * u, [[0, rgba(shC, 0)], [.62, rgba(shC, 0)], [.8, rgba(shC, .45)], [1, rgba(mix(shC, '#000000', .3), .7)]]); X.fillRect(Lx, -8 * u, bw, 6 * u);
  if (V.strip) { const s0 = V.strip[0] * u, s1 = V.strip[1] * u; X.fillStyle = lin(s0, 0, s1, 0, [[0, rgba(mix(col('dk'), '#3a2a4a', .2), .9)], [1, rgba(col('sh'), .85)]]); X.fillRect(s0, -8 * u, s1 - s0, 6 * u); line(polyP([[s1, -8 * u], [s1, -2 * u]]), lw * .4, col('line'), .35); }
  // 颗粒：固定在身体上的细点，跟着身体走
  if (u > 6) for (let i = 0; i < 90; i++) { const gx = Lx + hash(i * 3.3 + 1) * bw, gy = -8 * u + hash(i * 7.1 + 2) * 6 * u, r = u * (.05 + hash(i * 1.7) * .07); fill(circP(gx, gy, r), hash(i * 5.5) > .7 ? '#fff4e0' : '#3a2010', hash(i * 5.5) > .7 ? .05 : .08); }
  // 受光边：柔和的一条暖光（不是亮线）
  if (rim) { X.fillStyle = lin(Lx, 0, Lx + bw * .14, 0, [[0, rgba(o.lit, .55 * (o.litK ?? .9))], [1, rgba(o.lit, 0)]]); X.fillRect(Lx, -8 * u, bw, 6 * u); X.fillStyle = lin(0, -8 * u, 0, -7 * u, [[0, rgba(o.lit, .45 * (o.litK ?? .9))], [1, rgba(o.lit, 0)]]); X.fillRect(Lx, -8 * u, bw, 6 * u); }
  if (o.env) { X.globalCompositeOperation = 'multiply'; X.fillStyle = rgba(o.env, o.envK ?? .25); X.fillRect(Lx, -8 * u, bw, 6 * u); X.globalCompositeOperation = 'source-over'; }
  X.restore();
  line(body, lw, col('line'));

  // 脸
  if (V.face) {
    const F = V.face;
    X.save(); X.translate(F.cx * u, 0); X.scale(F.fw, 1);
    const b = o.blush ?? .35;
    if (b > 0) for (const s of F.sides) fill(ellP(s * F.bx * u, -4.55 * u, u * .85, u * .38), C.blush, .55 * b);
    const lk = o.look || [0, 0], lx = lk[0] * u * .45, ly = lk[1] * u * .4;
    const st = o.eyes || 'open';
    for (const s of F.sides) {
      const ex = s * 2.5 * u, ey = -6 * u;
      if (st === 'closed' || st === 'happy') {
        const up = st === 'happy' ? -1 : 1;
        curve([[ex - .8 * u, ey + .1 * u * up], [ex, ey + .55 * u * up], [ex + .8 * u, ey + .1 * u * up]], u * .3, col('line'));
        if (o.who === 'she' && st === 'closed') curve([[ex + s * .75 * u, ey + .15 * u], [ex + s * 1.15 * u, ey - .1 * u]], u * .18, col('line'));
      } else {
        let h = st === 'wide' ? 2.5 : st === 'half' ? 1.1 : 2, w = st === 'wide' ? 1.15 : 1;
        const top = st === 'half' ? ey - .1 * u : ey - h / 2 * u;
        const p = rrP(ex - w / 2 * u + lx, top + ly, w * u, h * u, u * .45);
        if (st === 'sad') { // 内侧往上挑：眉头皱起来的那种难过
          X.save(); X.clip(p); fill(p, '#20140f'); fill(polyP([[ex - 1.2 * u, ey - 1.6 * u], [ex + 1.2 * u, ey - 1.6 * u], [ex + 1.2 * u, ey - (s > 0 ? .55 : .95) * u], [ex - 1.2 * u, ey - (s > 0 ? .95 : .55) * u]]), col('base')); X.restore();
        } else fill(p, '#20140f');
        // 高光：一大一小
        fill(ellP(ex - .18 * u + lx, top + ly + h * .28 * u, u * .2, u * .26), '#ffffff', .95);
        fill(circP(ex + .2 * u + lx, top + ly + h * .72 * u, u * .1), '#ffffff', .8);
        if (o.who === 'she') { curve([[ex + s * .35 * u + lx, top + ly + .1 * u], [ex + s * .85 * u + lx, top + ly - .35 * u]], u * .2, col('line')); }
      }
    }
    // 泪
    if (o.tear > 0) {
      const s = F.sides[0], tx = s * 2.5 * u - .2 * u, ty = -5 * u + o.tear * 2.2 * u;
      const tp = smooth([[tx, ty - .55 * u], [tx + .32 * u, ty + .05 * u], [tx, ty + .35 * u], [tx - .32 * u, ty + .05 * u]]);
      fill(tp, '#cfeaff', .95); line(tp, u * .1, '#6c8fb8'); fill(circP(tx - .08 * u, ty, u * .08), '#ffffff');
      if (o.tear > .15) curve([[tx, -5.2 * u], [tx, ty - .4 * u]], u * .15, '#e8f6ff', .55);
    }
    // 嘴
    const mx = F.mx * u, my = -4.3 * u, m = o.mouth;
    if (m === 'smile') curve([[mx - .7 * u, my - .15 * u], [mx, my + .3 * u], [mx + .7 * u, my - .15 * u]], u * .22, col('line'));
    else if (m === 'frown') curve([[mx - .6 * u, my + .25 * u], [mx, my - .15 * u], [mx + .6 * u, my + .25 * u]], u * .22, col('line'));
    else if (m === 'flat') curve([[mx - .5 * u, my], [mx, my + .03 * u], [mx + .5 * u, my]], u * .2, col('line'));
    else if (m === 'wobble') curve([[mx - .7 * u, my], [mx - .35 * u, my - .2 * u], [mx, my], [mx + .35 * u, my - .2 * u], [mx + .7 * u, my]], u * .18, col('line'));
    else if (m === 'o' || m === 'open') { const p = ellP(mx, my, u * (m === 'o' ? .35 : .6), u * (m === 'o' ? .42 : .5)); fill(p, '#5a2230'); X.save(); X.clip(p); fill(ellP(mx, my + .35 * u, u * .4, u * .22), '#e27a84'); X.restore(); line(p, u * .14, col('line')); }
    X.restore();
  }
  // 冬天的毛线帽：一顶小软帽，歪戴在顶上偏一侧；细罗纹帽檐，帽尖往一边耷拉，小毛球
  if (o.hat) {
    const hc = o.night ? mix(o.hat, '#1c2744', o.night * .4) : o.hat, hd = mix(hc, '#1a1424', .32), hl = mix(hc, '#ffffff', .18);
    const cx = ((V.L + V.R) / 2 + (V.face ? V.face.cx * .25 : 0) - .6) * u, hw = Math.min(2.7, (V.R - V.L) * .28) * u;
    X.save(); X.translate(cx, -7.75 * u);
    // 帽檐下落在身上的影子
    fill(rrP(-hw * 1.0, .1 * u, hw * 2.0, .45 * u, .2 * u), '#2a1a2a', .2);
    const dome = smooth([[-hw, -.55 * u], [-hw * .95, -1.8 * u], [-hw * .5, -2.75 * u], [hw * .15, -3.0 * u], [hw * .8, -2.75 * u], [hw * 1.2, -2.4 * u], [hw * 1.05, -1.7 * u], [hw * .98, -.55 * u]]);
    X.fillStyle = hc; X.fill(dome);
    X.save(); X.clip(dome);
    X.fillStyle = lin(-hw, 0, hw, 0, [[0, rgba(hl, .55)], [.45, rgba(hl, 0)], [.7, rgba(hd, 0)], [1, rgba(hd, .65)]]); X.fillRect(-hw * 1.3, -3 * u, hw * 2.6, 3 * u);
    for (let i = -5; i <= 5; i++) curve([[i * hw / 5.5, -.6 * u], [i * hw / 5.5 * .9 + hw * .05, -1.6 * u], [i * hw / 5.5 * .5 + hw * .12, -2.5 * u]], u * .07, hd, .3);
    X.restore(); line(dome, lw * .75, col('line'));
    const band = rrP(-hw * 1.06, -.62 * u, hw * 2.12, .82 * u, .3 * u);
    X.fillStyle = mix(hc, '#ffffff', .08); X.fill(band);
    X.save(); X.clip(band); for (let i = -16; i <= 16; i++) rect(i * hw / 16 - u * .03, -.62 * u, u * .06, .82 * u, hd, .28); X.fillStyle = lin(0, -.62 * u, 0, .2 * u, [[0, rgba(hl, .35)], [1, rgba(hd, .4)]]); X.fillRect(-hw * 1.1, -.8 * u, hw * 2.2, .9 * u); X.restore();
    line(band, lw * .7, col('line'));
    const pc = o.pom || '#f3ece2', pom = circP(hw * 1.18, -2.55 * u, .5 * u);
    X.fillStyle = pc; X.fill(pom); X.save(); X.clip(pom); fill(circP(hw * 1.26, -2.45 * u, .5 * u), mix(pc, '#5a4a5a', .25), .6); X.restore(); line(pom, lw * .6, col('line'), .8);
    X.restore();
  }
  // 她的发夹：右上角一朵小白花
  if (o.scarf) { const sp = rrP(V.L * u - .2 * u, -3.4 * u, (V.R - V.L) * u + .4 * u, 1.1 * u, .5 * u); cel(sp, { base: o.scarf, shade: mix(o.scarf, '#000000', .25), L: [0, -.2 * u], line: col('line'), lw: lw * .7 }); if (V.face) { const tx = (V.face.cx - 1.5) * u; fill(rrP(tx, -2.6 * u, 1.1 * u, 1.8 * u, .3 * u), mix(o.scarf, '#000000', .1)); line(rrP(tx, -2.6 * u, 1.1 * u, 1.8 * u, .3 * u), lw * .6, col('line')); } }
  if (o.who === 'she' && !o.noFlower) {
    const hx = (V.face ? V.face.cx + 2.6 * (V.face.fw) : V.back ? -2.6 : 0) * u, hy = -8 * u;
    if (!(o.view === 'side' && false)) {
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .3, p = ellP(hx + Math.cos(a) * .5 * u, hy + Math.sin(a) * .5 * u, .42 * u, .42 * u); fill(p, nk ? mix('#fff6ec', '#3a4466', nk * .4) : '#fff6ec'); line(p, u * .1, col('line'), .8); }
      const c = circP(hx, hy, .3 * u); fill(c, '#f2c44a'); line(c, u * .08, col('line'), .8);
    }
  }
  // 耳机（白色小豆）
  for (const s of V.ears) {
    // 正面/背面：左右各一个耳位；3/4 和侧面只看得见一边，给了 ear 就画在看得见的那边
    const side = s < 0 ? 'L' : 'R';
    if (!o.ear || (V.ears.length > 1 && o.ear !== 'both' && o.ear !== side)) continue;
    const ex = (s === 0 ? -1.7 : s * 5.05 + (V === CVIEW.q ? .05 : 0)) * u, ey = -6.2 * u;
    const p = ellP(ex, ey, .38 * u, .48 * u); fill(p, '#f7f4ee'); line(p, u * .1, '#3a3a40'); fill(circP(ex - .1 * u, ey - .17 * u, .1 * u), '#ffffff');
    out.ear[side] = here(ex, ey + .45 * u);
  }
  if (!o.noArms) V.arms.filter(a => a[3] === 1).forEach(arm);
  if (o.draw) o.draw(u);
  X.restore();
  if (o.ghost) X.restore();
  return out;
}

// 耳机线：两点之间垂下来的一段弧线（sag = 下垂多少像素）
function cable(a, b, sag = 60, col = '#f3efe6', w = 3.2, alpha = 1) {
  if (!a || !b) return;
  const mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + sag;
  X.save(); X.globalAlpha = alpha; X.beginPath(); X.moveTo(a[0], a[1]); X.quadraticCurveTo(mx, my, b[0], b[1]);
  X.lineWidth = w + 2; X.strokeStyle = 'rgba(40,30,30,.55)'; X.lineCap = 'round'; X.stroke();
  X.lineWidth = w; X.strokeStyle = col; X.stroke(); X.restore();
}
