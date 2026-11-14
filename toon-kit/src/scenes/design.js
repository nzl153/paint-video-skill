// 三人组人设：豆豆（圆）/ 斑仔（梨形）/ 阿飞（细长条）
(() => {
  // ---------- 共用零件 ----------
  function frontShoe(f, s, top, sole, out) {
    const cx = f[0] + out * .12 * s, cy = f[1];
    const p = smooth([[cx - .62 * s, cy - .05], [cx - .55 * s, cy - .62 * s], [cx, cy - .78 * s], [cx + .55 * s, cy - .62 * s], [cx + .62 * s, cy - .05]]);
    part(p, top, mix(top, '#000', .18), [out * .12, -.1]);
    part(smooth([[cx - .66 * s, cy - .12 * s], [cx + .66 * s, cy - .12 * s], [cx + .62 * s, cy + .1 * s], [cx - .62 * s, cy + .1 * s]]), sole, null, undefined, OLW * .8);
    inl([[cx - .2 * s, cy - .55 * s], [cx + .2 * s, cy - .55 * s]], INL * 1.2, sole);
  }
  function mouth(x, y, w, expr, o = {}) {
    if (expr === 'sleep') { part(ellP(x, y + w * .2, w * .16, w * .2), '#5a1e22', null, undefined, OLW * .7); return; }
    if (expr === 'sad') { inl([[x - w * .45, y + w * .3], [x - w * .15, y + w * .05], [x + w * .2, y + w * .08], [x + w * .45, y + w * .32]], OLW * 1.2); inl([[x - w * .2, y + w * .5], [x - w * .1, y + w * .42]], INL); return; }
    if (expr === 'angry') {
      const p = new Path2D(); p.roundRect(x - w * .5, y - w * .02, w * 1.0, w * .42, w * .12);
      part(p, '#fffdf6', null, undefined, OLW * .85); inl([[x - w * .48, y + w * .19], [x + w * .48, y + w * .19]], INL);
      for (const k of [-.25, 0, .25]) inl([[x + k * w, y], [x + k * w, y + w * .4]], INL * .8);
      return;
    }
    if (expr === 'laugh') { w *= 1.25; y -= w * .05; }
    if (expr === 'scream') expr = 'shock';
    if (expr === 'smirk') { inl([[x - w * .5, y + w * .02], [x, y + w * .1], [x + w * .45, y - w * .12], [x + w * .55, y - w * .22]], OLW * 1.1); inl([[x + w * .5, y - w * .3], [x + w * .62, y - w * .12]], INL); return; }
    if (expr === 'shock') { part(ellP(x, y + w * .2, w * .3, w * .42), '#5a1e22'); return; }
    const p = new Path2D(); p.moveTo(x - w * .6, y - w * .1); p.quadraticCurveTo(x, y + w * .08, x + w * .6, y - w * .1);
    p.bezierCurveTo(x + w * .52, y + w * .78, x - w * .52, y + w * .78, x - w * .6, y - w * .1); p.closePath();
    part(p, '#5a1e22', null, undefined, OLW * .85);
    X.save(); X.clip(p);
    fill(ellP(x, y + w * .72, w * .42, w * .3), '#e06a5c');
    if (o.buck) { part(new Path2D(`M${x - w * .2} ${y - w * .1} h${w * .19} v${w * .26} h-${w * .19}z`), '#fffdf6', null, undefined, INL / 2); part(new Path2D(`M${x + .01} ${y - w * .1} h${w * .19} v${w * .26} h-${w * .19}z`), '#fffdf6', null, undefined, INL / 2); }
    else rect(x - w, y - w * .4, w * 2, w * .44, '#fffdf6');
    X.restore();
    line(p, OLW * 1.6, OL);
  }
  // 眉毛跟着表情转：生气内低外高，委屈内高，吃惊整条抬起
  const brow = (pts, w = .17, col = OL) => {
    const ex = FACE.expr, n = pts.length, m = [pts.reduce((a, p) => a + p[0], 0) / n, pts.reduce((a, p) => a + p[1], 0) / n], s = faceS(m[0]);
    const rot = { angry: -.42, sad: .38, shock: 0 }[ex] || 0, lift = { shock: -.35, sad: -.08, laugh: -.12, angry: .12 }[ex] || 0;
    curve(pts.map(p => { const q = rot2(p, m, rot * s); return [q[0], q[1] + lift]; }), w * (ex === 'angry' ? 1.2 : 1), col);
  };

  // ---------- 豆豆：圆。冲天马尾、黄卫衣、创可贴 ----------
  const A = {
    leg: 3.7, torso: 2.75, neck: .05, sh: 1.12, shSide: .25, shDrop: .3, hipW: .45, arm: 2.7, footH: .3,
    skin: '#f6c7a1', skinD: '#e0a17e', hair: '#3a2320', hairD: '#24141a', hairL: '#6b4339',
    hood: '#f5b72f', hoodD: '#d48e1a', shorts: '#2c8c88', shortsD: '#1f6b68', shoe: '#e24a33', sole: '#fbf6ea',
  };
  A.legFn = (h, k, f, foot, dir, dk, tilt, P) => {
    leg([h, k, f], .5, dk(A.skin));
    // 中筒袜 + 一道红杠
    leg([[lerp(k[0], f[0], .5), lerp(k[1], f[1], .5)], f], .56, dk('#fbf6ea'));
    polyline([lp(k, f, .58), lp(k, f, .66)], .56, dk('#e24a33'));
    // 短裤
    const m = [lerp(h[0], k[0], .42), lerp(h[1], k[1], .42)];
    polyline([h, m], .98 + OLW * 2, OL); polyline([h, m], .98, dk(A.shorts));
    if (P.view === 'side') shoe(foot, dir, .8, dk(A.shoe), dk(A.sole), tilt); else frontShoe(foot, .8, A.shoe, A.sole, dir);
  };
  A.armFn = (s, e, w, kind, dk, P) => arm(s, e, w, .66, dk(A.hood), dk(A.skin), .42, kind, P.view === 'side' ? P.dir : (w[0] < 0 ? 1 : -1), dk(A.hoodD));
  A.torsoFn = (P, S) => {
    const side = S.side, dir = S.dir, top = -A.leg - A.torso + S.bob, bot = -A.leg + .25 + S.bob;
    const wt = side ? .8 : 1.15, wb = side ? 1.0 : 1.38, o = side ? dir * .1 : 0;
    const p = smooth([[o - wt, top + .35], [o, top + .05], [o + wt, top + .35], [o + wb * .98, bot - 1.0], [o + wb, bot - .1], [o, bot + .08], [o - wb, bot - .1], [o - wb * .98, bot - 1.0]]);
    part(p, A.hood, A.hoodD, [side ? -dir * .3 : .3, .1]);
    // 下摆罗纹
    X.save(); X.clip(p); rect(-3, bot - .38, 6, 1, A.hoodD); X.restore(); line(p, OLW * 2, OL); X.save(); X.clip(p); X.restore();
    inl([[o - wb * .97, bot - .38], [o, bot - .3], [o + wb * .97, bot - .38]]);
    // 兜帽堆在脖子后
    part(smooth([[o - (side ? .9 : 1.05) - (side ? dir * .3 : 0), top + .45], [o - (side ? dir * .4 : 0), top - .15], [o + (side ? .5 : 1.05) - (side ? dir * .3 : 0), top + .45], [o - (side ? dir * .3 : 0), top + .65]]), A.hood, A.hoodD);
    if (!side) {
      // 袋鼠兜 + 抽绳 + 胸前小闪电补丁
      const q = smooth([[-.8, bot - .42], [-.6, bot - 1.2], [.6, bot - 1.2], [.8, bot - .42]], false); line(q, INL, OL);
      curve([[-.28, top + .4], [-.32, top + 1.05]], .08, '#fbf6ea'); curve([[.28, top + .4], [.3, top + 1.0]], .08, '#fbf6ea');
      fill(circP(-.32, top + 1.08, .07), '#fbf6ea'); fill(circP(.3, top + 1.03, .07), '#fbf6ea');
      part(polyP([[.55, top + 1.15], [.9, top + 1.15], [.78, top + 1.42], [.98, top + 1.42], [.58, top + 1.9], [.68, top + 1.55], [.5, top + 1.55]]), '#e24a33', null, undefined, INL);
      inl([[-1.0, top + .9], [-.85, top + 1.25]]); inl([[1.0, top + .9], [.88, top + 1.2]]);
    } else {
      line(smooth([[o + dir * .15, bot - 1.2], [o + dir * .9, bot - 1.15], [o + dir * .98, bot - .42]], false), INL, OL);
      inl([[o - dir * .5, top + 1.1], [o - dir * .2, top + 1.6]]);
    }
  };
  A.head = (P, c, S) => {
    const side = S.side, dir = S.dir, R = 2.0, cx = c[0] + (side ? dir * .2 : 0), cy = c[1] - R * .9;
    const e = P.expr || 'grin', look = P.look || [side ? dir * .6 : 0, 0], hs = P.hairSw || 0;
    // 冲天马尾：五撮往上炸开的头发
    const base = side ? [cx - dir * R * .55, cy - R * .92] : [cx, cy - R * .98];
    push(); X.translate(base[0], base[1]); X.rotate((side ? -dir * .55 : 0) + hs);
    const tuft = [[-.45, .35]];
    const tips = [[-1.55, -.55], [-1.0, -1.45], [-.05, -1.8], [.95, -1.45], [1.55, -.55]];
    tips.forEach(([x, y], i) => { tuft.push([x, y]); if (i < 4) { const [x2, y2] = tips[i + 1]; tuft.push([(x + x2) * .28, (y + y2) * .32 - .05]); } });
    tuft.push([.45, .35]);
    part(polyP(tuft), A.hair, A.hairD, [.15, .2]);
    for (const [x, y] of tips) inl([[x * .3, y * .3 - .1], [x * .62, y * .62 - .05]], INL, A.hairL);
    pop();
    if (side) { // 侧脸单独画：在朝右的局部坐标里画，再按 dir 镜像
      push(); X.translate(cx, cy); X.scale(dir, 1); const keepS = FACE.s; FACE.s = -1;
      const lk = [Math.abs(look[0]), look[1]];
      part(ellP(-.35, 0, 2.05, 2.0), A.hair, A.hairD);
      part(smooth([[-2.0, .1], [-1.75, 1.35], [-1.0, 1.7], [-.45, .7]]), A.hair, A.hairD);
      part(smooth([[-.4, -1.75], [.8, -1.8], [1.65, -1.2], [1.98, -.25], [2.08, .4], [2.38, .72], [2.05, .95], [2.08, 1.3], [1.65, 1.95], [.6, 2.18], [-.45, 1.85], [-.95, .95], [-1.0, -.5]]), A.skin, A.skinD, [-.28, .12]);
      part(ellP(-.6, .45, .38, .5), A.skin, A.skinD); inl([[-.65, .25], [-.52, .48], [-.65, .65]]);
      part(smooth([[-1.95, .15], [-1.75, -1.3], [-.5, -2.1], [.9, -2.08], [1.85, -1.35], [2.0, -1.05], [1.6, -.9], [1.35, -1.25], [1.0, -.82], [.62, -1.22], [.25, -.78], [-.1, -1.15], [-.4, -.5], [-.8, .15], [-1.35, .65]]), A.hair, A.hairD, [0, .2]);
      inl([[-1.1, -1.4], [-.2, -1.85], [.8, -1.82]], .16, A.hairL);
      part(ellP(-1.1, -1.95, .5, .26, -.55), '#e24a33', null, undefined, OLW * .85);
      const eo = { look: lk, lid: P.lid || 0, lidC: A.skin };
      eye(1.74, .32, .24, .55, eo); eye(1.08, .32, .42, .62, eo);
      inl([[1.5, -.15], [1.68, -.38]], INL * 1.2);
      brow([[.72, -.55], [1.05, -.7], [1.36, -.6]]); brow([[1.6, -.6], [1.78, -.68], [1.92, -.58]], .14);
      blush(.7, 1.2, .36);
      for (let i = 0; i < 3; i++) fill(circP(.95 + i * .18, 1.05 + (i % 2) * .12, .05), '#c97f5e');
      mouth(1.42, 1.45, .68, e);
      push(); X.translate(.32, 1.0); X.rotate(-.35); part(new Path2D('M-.34 -.13 h.68 a.13 .13 0 0 1 0 .26 h-.68 a.13 .13 0 0 1 0 -.26z'), '#f6dfb8', null, undefined, OLW * .7); pop();
      FACE.s = keepS; pop();
      return;
    }
    // 后脑
    part(ellP(cx - (side ? dir * .3 : 0), cy, R * 1.04, R), A.hair, A.hairD);
    // 发圈
    part(ellP(base[0], base[1] + .15, .5, .26, side ? -dir * .55 : 0), '#e24a33', null, undefined, OLW * .85);
    // 耳朵
    const ear = (x) => { part(ellP(x, cy + .3, .38, .48), A.skin, A.skinD); inl([[x - .05, cy + .1], [x + .08, cy + .35], [x - .05, cy + .5]]); };
    if (side) ear(cx - dir * .45); else { ear(cx - R * .98); ear(cx + R * .98); }
    // 脸：下半张脸更圆
    const fx = side ? cx + dir * .3 : cx, fp = [];
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * TAU, low = Math.max(0, Math.sin(a));
      let x = Math.cos(a) * R * .95 * (1 + low * .06), y = Math.sin(a) * R * .88 * (1 + low * .1);
      if (side && Math.cos(a) * dir > .2 && Math.sin(a) > -.2) x += dir * .25 * Math.cos(a) * dir;
      fp.push([fx + x, cy + .15 + y]);
    }
    part(smooth(fp), A.skin, A.skinD, [side ? -dir * .28 : .28, .12]);
    // 刘海：三片圆弧 + 一缕斜分
    const L0 = fx - R * .98, R0 = fx + R * .98, sw = side ? dir * .35 : 0;
    const bang = [[L0 - .05, cy + .35], [L0 + .05, cy - .8], [fx - .6, cy - R * .98], [fx + .7, cy - R * .96], [R0 + .02, cy - .7], [R0 + .05, cy + .3], [R0 - .25, cy - .35],
      [fx + 1.0 + sw, cy - .45], [fx + .55 + sw, cy - .85], [fx + .15 + sw, cy - .45], [fx - .3 + sw, cy - .9], [fx - .75 + sw, cy - .5], [fx - 1.25 + sw, cy - .8], [L0 + .25, cy - .3]];
    part(smooth(bang), A.hair, A.hairD, [0, .2]);
    inl([[fx - 1.2 + sw * 1.2, cy - 1.35], [fx - .4 + sw * 1.2, cy - 1.75], [fx + .5 + sw * 1.2, cy - 1.72]], .16, A.hairL);
    // 眼
    const ey = cy + .3, eo = { look, lid: P.lid || 0, lidC: A.skin };
    if (side) {
      eye(fx + dir * .3, ey, .44, .66, eo); eye(fx + dir * 1.2, ey, .36, .64, eo);
      inl([[fx + dir * .78, ey - .4], [fx + dir * .95, ey - .62]], INL);
      brow([[fx + dir * -.05, ey - .98], [fx + dir * .3, ey - 1.12], [fx + dir * .62, ey - 1.0]]); brow([[fx + dir * 1.0, ey - 1.0], [fx + dir * 1.3, ey - 1.08], [fx + dir * 1.5, ey - .95]]);
      inl([[fx + dir * 1.72, ey + .5], [fx + dir * 2.02, ey + .78], [fx + dir * 1.72, ey + .9]], OLW);
      blush(fx + dir * .2, cy + 1.1, .38);
      mouth(fx + dir * 1.3, cy + 1.35, .72, e);
      push(); X.translate(fx - dir * .35, cy + .95); X.rotate(.45 * dir); part(new Path2D('M-.34 -.13 h.68 a.13 .13 0 0 1 0 .26 h-.68 a.13 .13 0 0 1 0 -.26z'), '#f6dfb8', null, undefined, OLW * .7); pop();
    } else {
      eye(fx - .55, ey, .5, .7, eo); eye(fx + .55, ey, .5, .7, eo);
      for (const s of [-1, 1]) { inl([[fx + s * 1.0, ey - .35], [fx + s * 1.2, ey - .55]], INL * 1.2); }
      brow([[fx - .95, ey - .98], [fx - .58, ey - 1.15], [fx - .22, ey - 1.02]]); brow([[fx + .22, ey - 1.02], [fx + .58, ey - 1.15], [fx + .95, ey - .98]]);
      inl([[fx - .1, ey + .75], [fx + .08, ey + .86], [fx + .16, ey + .72]], OLW * .9);
      blush(fx - 1.15, cy + 1.05, .4); blush(fx + 1.15, cy + 1.05, .4);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) fill(circP(fx + s * (.95 + i * .2), cy + .92 + (i % 2) * .14, .055), '#c97f5e');
      mouth(fx, cy + 1.4, 1.0, e);
      push(); X.translate(fx + 1.2, cy + .55); X.rotate(-.45); part(new Path2D('M-.34 -.13 h.68 a.13 .13 0 0 1 0 .26 h-.68 a.13 .13 0 0 1 0 -.26z'), '#f6dfb8', null, undefined, OLW * .7);
      fill(circP(-.07, -.03, .035), '#c9a27a'); fill(circP(.07, .04, .035), '#c9a27a'); pop();
    }
  };

  // ---------- 斑仔：梨形。浣熊、反戴红帽、背带裤、大尾巴 ----------
  const B = {
    leg: 2.9, torso: 2.8, neck: 0, sh: 1.0, shSide: .2, shDrop: .5, hipW: .6, arm: 2.45, footH: .3,
    fur: '#9a9ca6', furD: '#767984', furL: '#c2c4cc', cream: '#f1e9d8', mask: '#2b2a31', cap: '#d4422f', capD: '#a8301f', pants: '#e7a33a', pantsD: '#c07f22',
    shoe: '#f3efe4', sole: '#3b6fb2',
  };
  B.legFn = (h, k, f, foot, dir, dk, tilt, P) => {
    leg([h, k, f], .62, dk(B.fur));
    if (P.view === 'side') shoe(foot, dir, .82, dk(B.shoe), dk(B.sole), tilt); else frontShoe(foot, .82, B.shoe, B.sole, dir);
  };
  B.armFn = (s, e, w, kind, dk, P) => arm(s, e, w, .5, dk(B.fur), dk('#55535f'), .42, kind, P.view === 'side' ? P.dir : (w[0] < 0 ? 1 : -1));
  B.behind = (P, S) => {
    const dir = S.side ? S.dir : -1, b = [S.hip[0] - dir * (S.side ? .7 : .5), S.hip[1] - .2], sw = Math.sin((P.ph || 0) * TAU) * .2;
    const k = S.side ? 1 : .9;
    const pts = [[.3, .35], [-.9, -.1], [-1.75, -1.0 + sw], [-2.05, -2.3 + sw], [-1.6, -3.5 + sw], [-.85, -3.75 + sw], [-.55, -3.15 + sw], [-1.0, -2.6 + sw], [-.85, -1.6], [-.2, -.85], [.5, -.55]];
    const tp = smooth(pts.map(([x, y]) => [b[0] + x * dir * k, b[1] + y * k]));
    part(tp, B.fur, B.furD, [-dir * .2, .15]);
    X.save(); X.clip(tp);
    const bands = [[-.75, -.35], [-1.55, -1.25], [-1.85, -2.35], [-1.3, -3.35]];
    for (const [x, y] of bands) { X.save(); X.translate(b[0] + x * dir * k, b[1] + y * k + sw * (y < -1 ? 1 : 0)); X.rotate(dir * (y < -2 ? .9 : .4)); rect(-2, -.2, 4, .4, B.mask); X.restore(); }
    X.restore(); line(tp, OLW * 2, OL);
  };
  B.torsoFn = (P, S) => {
    const side = S.side, dir = S.dir, top = -B.leg - B.torso + S.bob, bot = -B.leg + .35 + S.bob, w = side ? 1.2 : 1.45, o = side ? dir * .1 : 0;
    const p = smooth([[o - w * .55, top + .25], [o, top], [o + w * .55, top + .25], [o + w * .95, bot - 1.15], [o + w, bot - .3], [o, bot + .12], [o - w, bot - .3], [o - w * .95, bot - 1.15]]);
    part(p, B.fur, B.furD, [side ? -dir * .3 : .3, .1]);
    const bx = side ? o + dir * .45 : o;
    part(smooth([[bx - .55, top + .65], [bx + .55, top + .65], [bx + .8, bot - .6], [bx, bot - .1], [bx - .8, bot - .6]]), B.cream, null, undefined, INL);
    // 背带短裤
    X.save(); X.clip(p);
    const sp = smooth([[o - 2, bot - .85], [o + 2, bot - .85], [o + 2, bot + 1], [o - 2, bot + 1]]);
    part(sp, B.pants, B.pantsD); X.restore(); line(p, OLW * 2, OL);
    const legsP = side ? [] : [[o - w * .62, bot + .25], [o + w * .62, bot + .25]];
    for (const [x, y] of legsP) part(ellP(x, y - .1, .48, .3), B.pants, B.pantsD);
    if (!side) {
      curve([[-.62, bot - .85], [-.58, top + .45]], .2, B.pants); inl([[-.72, bot - .85], [-.68, top + .45]]); inl([[-.52, bot - .85], [-.48, top + .45]]);
      curve([[.62, bot - .85], [.58, top + .45]], .2, B.pants); inl([[.72, bot - .85], [.68, top + .45]]); inl([[.52, bot - .85], [.48, top + .45]]);
      part(circP(-.6, bot - .95, .12), '#fbf6ea', null, undefined, INL); part(circP(.6, bot - .95, .12), '#fbf6ea', null, undefined, INL);
      // 屁股兜上的补丁
      part(polyP([[.3, bot - .55], [.8, bot - .62], [.85, bot - .2], [.35, bot - .15]]), '#5aa6a0', null, undefined, INL);
      for (let i = 0; i < 3; i++) inl([[.33 + i * .18, bot - .62], [.36 + i * .18, bot - .5]], .05, OL);
    } else { curve([[o + dir * .1, bot - .85], [o + dir * .05, top + .45]], .2, B.pants); }
  };
  B.head = (P, c, S) => {
    const side = S.side, dir = S.dir, cx = c[0] + (side ? dir * .3 : 0), cy = c[1] - 1.55, e = P.expr || 'grin', look = P.look || [side ? dir * .6 : 0, 0];
    // 耳朵
    const ears = side ? [[cx - dir * .55, 0]] : [[cx - 1.45, -.25], [cx + 1.45, .25]];
    for (const [ex, tl] of ears) {
      push(); X.translate(ex, cy - 1.15); X.rotate(tl);
      part(smooth([[-.7, .3], [-.35, -.85], [0, -1.1], [.35, -.85], [.7, .3]]), B.fur, B.furD); part(smooth([[-.38, .15], [-.15, -.6], [.15, -.6], [.38, .15]]), B.mask, null, undefined, INL);
      pop();
    }
    // 脸：腮帮子炸毛
    const fp = side
      ? [[cx - dir * 1.55, cy + .3], [cx - dir * 1.45, cy - .9], [cx - dir * .3, cy - 1.55], [cx + dir * 1.1, cy - 1.25], [cx + dir * 1.75, cy - .3], [cx + dir * 1.9, cy + .5], [cx + dir * 1.2, cy + 1.25], [cx - dir * .1, cy + 1.4], [cx - dir * .9, cy + 1.25], [cx - dir * 1.25, cy + 1.0], [cx - dir * 2.0, cy + .9], [cx - dir * 1.5, cy + .65]]
      : [[cx - 1.9, cy - .2], [cx - 1.5, cy - 1.25], [cx, cy - 1.6], [cx + 1.5, cy - 1.25], [cx + 1.9, cy - .2], [cx + 2.5, cy + .4], [cx + 1.85, cy + .55], [cx + 2.25, cy + .95], [cx + 1.45, cy + 1.05], [cx + .9, cy + 1.45], [cx, cy + 1.55], [cx - .9, cy + 1.45], [cx - 1.45, cy + 1.05], [cx - 2.25, cy + .95], [cx - 1.85, cy + .55], [cx - 2.5, cy + .4]];
    part(polyP(fp), B.fur, B.furD, [side ? -dir * .25 : .25, .12]);
    if (!side) for (const s of [-1, 1]) part(smooth([[cx + s * 1.8, cy + .3], [cx + s * .85, cy + .05], [cx + s * .3, cy + 1.1], [cx + s * 1.2, cy + 1.2]]), B.cream, null, undefined, INL);
    // 面罩
    const mk = side
      ? smooth([[cx - dir * .4, cy - .5], [cx + dir * .6, cy - .75], [cx + dir * 1.7, cy - .35], [cx + dir * 1.62, cy + .45], [cx + dir * .7, cy + .35], [cx - dir * .55, cy + .45]])
      : smooth([[cx - 1.85, cy - .05], [cx - .95, cy - .72], [cx, cy - .38], [cx + .95, cy - .72], [cx + 1.85, cy - .05], [cx + 1.15, cy + .6], [cx, cy + .2], [cx - 1.15, cy + .6]]);
    part(mk, B.mask, null, undefined, INL);
    const eo = { look, lid: P.lid || 0, lidC: B.mask, pr: .46 };
    if (side) { eye(cx + dir * .4, cy - .12, .4, .5, eo); eye(cx + dir * 1.22, cy - .12, .32, .48, eo); }
    else { eye(cx - .8, cy - .15, .46, .54, eo); eye(cx + .8, cy - .15, .46, .54, eo); }
    if (!side) { brow([[cx - 1.25, cy - .98], [cx - .8, cy - 1.15], [cx - .38, cy - 1.0]], .18, B.cream); brow([[cx + .38, cy - 1.0], [cx + .8, cy - 1.15], [cx + 1.25, cy - .98]], .18, B.cream); }
    else brow([[cx + dir * .2, cy - .95], [cx + dir * .6, cy - 1.08], [cx + dir * 1.0, cy - .98]], .16, B.cream);
    // 嘴套 + 鼻子
    const mx = side ? cx + dir * 1.45 : cx, my = cy + .78;
    part(smooth([[mx - (side ? .55 : .85), my - .2], [mx, my - .5], [mx + (side ? .85 : .85), my - .2], [mx + (side ? .75 : .7), my + .35], [mx, my + .55], [mx - (side ? .5 : .7), my + .35]]), B.cream, null, undefined, OLW);
    const nx = side ? mx + dir * .72 : mx;
    part(ellP(nx, my - .35, .32, .22), B.mask, null, undefined, INL); fill(ellP(nx - .1, my - .43, .1, .05), '#ffffff', .8);
    mouth(side ? mx + dir * .25 : mx, my + .12, .6, e, { buck: true });
    if (P.noCap) { // 没帽子：头顶一撮毛
      part(polyP([[cx - .7, cy - 1.45], [cx - .45, cy - 2.05], [cx - .1, cy - 1.6], [cx + .2, cy - 2.2], [cx + .45, cy - 1.55], [cx + .8, cy - 1.9], [cx + .75, cy - 1.3]]), B.fur, B.furD);
      return;
    }
    // 反戴棒球帽：帽檐朝后
    const cw = side ? 1.25 : 1.55;
    if (side) part(smooth([[cx - dir * .9, cy - 1.2], [cx - dir * 2.4, cy - 1.25], [cx - dir * 2.45, cy - 1.0], [cx - dir * .9, cy - .98]]), B.capD);
    const capP = smooth([[cx - cw, cy - 1.0], [cx - cw * .85, cy - 1.85], [cx, cy - 2.25], [cx + cw * .85, cy - 1.85], [cx + cw, cy - 1.0]]);
    part(capP, B.cap, B.capD, [side ? -dir * .2 : .25, .15]);
    inl([[cx - cw * .6, cy - 1.95], [cx - cw * .1, cy - 2.18]], .14, '#f07a64');
    if (!side) { part(new Path2D(`M${cx - .5} ${cy - 1.15} h1 v.28 h-1z`), B.capD, null, undefined, INL); part(ellP(cx, cy - 1.36, .25, .16), B.fur, null, undefined, INL); }
    else inl([[cx - dir * .1, cy - 2.2], [cx + dir * .2, cy - 1.05]]);
    part(circP(cx + (side ? -dir * .1 : 0), cy - 2.22, .15), B.capD, null, undefined, INL);
  };

  // ---------- 阿飞：细长条。冲天飞机头、学院夹克、插兜 ----------
  const Cc = {
    leg: 4.0, torso: 2.9, neck: .5, sh: 1.0, shSide: .2, shDrop: .3, hipW: .38, arm: 3.1, footH: .35,
    skin: '#e2a580', skinD: '#c4835f', hair: '#e0582b', hairD: '#ae3d1c', hairL: '#f59a62',
    jacket: '#3a8a57', jacketD: '#286a40', sleeve: '#f1ead8', sleeveD: '#d2c8b0', jeans: '#3f5e92', jeansD: '#2f4a78',
    shoe: '#f4f0e4', sole: '#c8432f',
  };
  Cc.legFn = (h, k, f, foot, dir, dk, tilt, P) => {
    leg([h, k, f], .55, dk(Cc.jeans));
    inl([lp(h, k, .3), lp(h, k, .7)], INL, dk(Cc.jeansD));
    // 卷边裤脚
    const a = lp(k, f, .78), b = lp(k, f, .95); polyline([a, b], .78 + OLW * 2, OL); polyline([a, b], .78, dk('#6e8cc0'));
    if (P.view === 'side') { shoe(foot, dir, .85, dk(Cc.shoe), dk(Cc.sole), tilt); }
    else frontShoe(foot, .85, Cc.shoe, Cc.sole, dir);
    // 高帮的红色鞋口
    part(ellP(f[0], f[1] + .08, .38, .2), dk(Cc.sole), null, undefined, OLW * .8);
  };
  Cc.armFn = (s, e, w, kind, dk, P, which) => {
    if (kind === 'pocket') { // 插兜：小臂没进口袋，只画到兜口
      const end = lp(e, w, .62);
      polyline([s, e, end], .62 + OLW * 2, OL); polyline([s, e, end], .62, dk(Cc.sleeve));
      const a = Math.atan2(end[1] - e[1], end[0] - e[0]) + Math.PI / 2, dx = Math.cos(a) * .42, dy = Math.sin(a) * .42;
      part(ellP(end[0], end[1], .4, .2, a), dk(Cc.jacketD), null, undefined, INL);
      inl([[end[0] - dx, end[1] - dy + .1], [end[0], end[1] + .18], [end[0] + dx, end[1] + dy + .1]], OLW);
      return;
    }
    arm(s, e, w, .62, dk(Cc.sleeve), dk(Cc.skin), .44, kind, P.view === 'side' ? P.dir : (w[0] < 0 ? 1 : -1), dk(Cc.jacketD));
  };
  Cc.torsoFn = (P, S) => {
    const side = S.side, dir = S.dir, top = -Cc.leg - Cc.torso + S.bob, bot = -Cc.leg + .3 + S.bob, w = side ? .72 : 1.05, o = side ? dir * .05 : 0;
    // 细脖子
    polyline([[o, top + .3], [o + (side ? dir * .15 : 0), top - Cc.neck - .4]], .5 + OLW * 2, OL); polyline([[o, top + .3], [o + (side ? dir * .15 : 0), top - Cc.neck - .4]], .5, Cc.skin);
    inl([[o - .05, top - .1], [o + .15, top - .05]], INL, Cc.skinD);
    const p = smooth([[o - w, top + .3], [o, top + .1], [o + w, top + .3], [o + w * .95, bot - .2], [o + w * .85, bot + .02], [o - w * .85, bot + .02], [o - w * .95, bot - .2]]);
    part(p, Cc.jacket, Cc.jacketD, [side ? -dir * .25 : .25, .1]);
    X.save(); X.clip(p); rect(-3, bot - .38, 6, 1, Cc.jacketD); rect(-3, bot - .3, 6, .09, Cc.sleeve); X.restore(); line(p, OLW * 2, OL);
    if (!side) {
      part(smooth([[-.4, top + .2], [.4, top + .2], [.3, bot - .4], [-.3, bot - .4]]), '#fbf6ea', null, undefined, INL);
      inl([[-.3, top + .3], [-.28, bot - .4]]); inl([[.3, top + .3], [.28, bot - .4]]);
      // 胸前的闪电徽章（不写字）
      part(circP(-.65, top + 1.0, .28), Cc.sleeve, null, undefined, INL); part(polyP([[-.68, top + .82], [-.55, top + .82], [-.62, top + .97], [-.52, top + .97], [-.72, top + 1.2], [-.66, top + 1.04], [-.76, top + 1.04]]), '#e0582b', null, undefined, INL / 2);
      // 立领
      for (const s of [-1, 1]) part(polyP([[s * .95, top + .25], [s * .38, top + .7], [s * .25, top + .05], [s * .6, top - .05]]), Cc.jacket, null, undefined, INL * 1.5);
      // 侧兜
      inl([[-.85, bot - .9], [-.6, bot - .45]], OLW); inl([[.85, bot - .9], [.6, bot - .45]], OLW);
    } else {
      part(polyP([[o - dir * .35, top + .1], [o + dir * .45, top + .35], [o + dir * .35, top - .1]]), Cc.jacket, null, undefined, INL * 1.5);
      inl([[o + dir * .35, bot - .9], [o + dir * .6, bot - .45]], OLW);
    }
  };
  Cc.head = (P, c, S) => {
    const side = S.side, dir = S.dir, cx = c[0] + (side ? dir * .2 : 0), cy = c[1] - 1.6, e = P.expr || 'smirk', look = P.look || [side ? dir * .6 : 0, 0];
    // 耳
    const ear = x => { part(ellP(x, cy + .3, .34, .5), Cc.skin, Cc.skinD); inl([[x, cy + .1], [x + .1, cy + .35], [x, cy + .5]]); };
    if (side) ear(cx - dir * .3); else { ear(cx - 1.42); ear(cx + 1.42); }
    // 长脸 + 方下巴
    const fp = side
      ? [[cx - dir * 1.2, cy - .9], [cx + dir * .3, cy - 1.4], [cx + dir * 1.4, cy - .7], [cx + dir * 1.55, cy + .55], [cx + dir * 1.45, cy + 1.55], [cx + dir * .7, cy + 1.85], [cx - dir * .5, cy + 1.6], [cx - dir * 1.25, cy + .4]]
      : [[cx - 1.4, cy - .7], [cx, cy - 1.35], [cx + 1.4, cy - .7], [cx + 1.45, cy + .6], [cx + 1.2, cy + 1.6], [cx + .5, cy + 1.95], [cx - .5, cy + 1.95], [cx - 1.2, cy + 1.6], [cx - 1.45, cy + .6]];
    part(smooth(fp), Cc.skin, Cc.skinD, [side ? -dir * .25 : .25, .12]);
    // 飞机头：一大撮往前上方翘
    const hp = side
      ? [[cx - dir * 1.35, cy + .3], [cx - dir * 1.55, cy - .9], [cx - dir * 1.1, cy - 1.9], [cx - dir * .1, cy - 2.5], [cx + dir * 1.2, cy - 3.1], [cx + dir * 2.6, cy - 2.95], [cx + dir * 1.7, cy - 2.4], [cx + dir * 2.1, cy - 1.75], [cx + dir * 1.25, cy - 1.45], [cx + dir * 1.45, cy - .95], [cx + dir * .4, cy - 1.0], [cx - dir * .55, cy - .75], [cx - dir * .85, cy - .1]]
      : [[cx - 1.5, cy - .1], [cx - 1.62, cy - 1.15], [cx - 1.15, cy - 2.05], [cx - .35, cy - 2.55], [cx + .55, cy - 3.25], [cx + 1.75, cy - 3.2], [cx + 1.15, cy - 2.6], [cx + 1.7, cy - 2.05], [cx + 1.55, cy - 1.05], [cx + 1.45, cy - .2], [cx + 1.15, cy - .85], [cx + .35, cy - .95], [cx - .45, cy - .8], [cx - 1.15, cy - .7]];
    const hf = P.hairFlat || 0, hp2 = hf ? hp.map(([x, y]) => [x + (x - cx) * hf * .25, y < cy - 1.0 ? lerp(y, cy - 1.0 - (y - (cy - 1.0)) * .25, hf) : y]) : hp;
    part(smooth(hp2), Cc.hair, Cc.hairD, [0, .22]);
    if (side) { inl([[cx - dir * .6, cy - 1.7], [cx + dir * .5, cy - 2.45], [cx + dir * 1.6, cy - 2.8]], .15, Cc.hairL); }
    else { inl([[cx - .9, cy - 1.8], [cx - .1, cy - 2.45], [cx + .9, cy - 2.95]], .15, Cc.hairL); inl([[cx - .3, cy - 1.2], [cx + .3, cy - 1.7]], INL, Cc.hairD); }
    const ey = cy - .02, eo = { look, lid: P.lid ?? .38, lidC: Cc.skin, pr: .44 };
    if (side) {
      eye(cx + dir * .35, ey, .36, .52, eo); eye(cx + dir * 1.1, ey, .3, .5, eo);
      brow([[cx + dir * .05, ey - .75], [cx + dir * .4, ey - .85], [cx + dir * .7, ey - .8]], .14);
      part(smooth([[cx + dir * 1.35, ey + .25], [cx + dir * 2.15, ey + 1.0], [cx + dir * 1.5, ey + 1.15]]), Cc.skin, Cc.skinD, [-dir * .1, .1], OLW * .9);
      mouth(cx + dir * .95, cy + 1.35, .72, e);
      inl([[cx + dir * .9, cy + 1.85], [cx + dir * 1.3, cy + 1.8]], INL, Cc.skinD);
    } else {
      eye(cx - .5, ey, .44, .56, eo); eye(cx + .5, ey, .44, .56, eo);
      brow([[cx - .95, ey - .7], [cx - .55, ey - .72], [cx - .15, ey - .65]], .14); brow([[cx + .15, ey - .78], [cx + .5, ey - 1.02], [cx + .95, ey - .92]], .14);
      part(smooth([[cx - .05, ey + .3], [cx + .45, ey + 1.05], [cx + .05, ey + 1.18], [cx - .25, ey + 1.05]]), Cc.skin, Cc.skinD, [-.1, .1], OLW * .9);
      mouth(cx + .1, cy + 1.45, .82, e);
      inl([[cx - .25, cy + 1.75], [cx + .25, cy + 1.75]], INL, Cc.skinD);
      // 一点雀斑
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) fill(circP(cx + s * (.75 + i * .18), cy + .75 + i * .1, .05), Cc.skinD);
    }
  };

  // ---------- 姿势 ----------
  // 站姿各有性格
  const standA = { view: 'front', expr: 'grin', look: [.1, 0], legN: [6, 2], legF: [8, 4], armN: [35, 10], armF: [140, 175], handN: 'open', handF: 'fist' }; // 举拳
  const standB = { view: 'front', expr: 'grin', look: [-.4, -.1], lid: .2, legN: [8, 4], legF: [8, 4], armN: [128, 168], armF: [20, -55], handN: 'wave', handF: 'open' }; // 招手+摸肚子
  const standC = { view: 'front', expr: 'smirk', look: [.5, 0], legN: [3, 0], legF: [10, 4], armN: [20, -62], armF: [20, -62], handN: 'pocket', handF: 'pocket' }; // 插兜
  // 奔跑：大步 + 屈肘摆臂（侧面朝右）
  const run = (o = {}) => Object.assign({ view: 'side', dir: 1, bob: -.12, lean: .22, legN: [62, 8], legF: [-30, -112], armN: [-58, 15], armF: [55, 140], handN: 'fist', handF: 'fist', tiltN: -.35, tiltF: .9, expr: 'grin', look: [1, 0], ph: .25 }, o);

  LOOPS.sheet = t => {
    BLOOM = 0;
    // 背景：90 年代片头那种撞色几何
    rect(0, 0, W, H, '#f6eedb');
    for (let x = 0; x < W; x += 40) rect(x, 0, 1.5, H, '#ebdfc6');
    for (let y = 0; y < H; y += 40) rect(0, y, W, 1.5, '#ebdfc6');
    const blobs = [[330, '#8fd0c8'], [960, '#f3c55c'], [1590, '#f29c8c']];
    blobs.forEach(([x, c], i) => {
      push(); X.translate(x, 560); X.rotate((i - 1) * .05);
      const p = new Path2D(); p.roundRect(-280, -440, 560, 880, 40); line(p, 10, OL); flat(p, c);
      pop();
    });
    fill(ellP(330, 935, 150, 20), '#000', .15); fill(ellP(960, 935, 190, 22), '#000', .15); fill(ellP(1590, 935, 140, 18), '#000', .15);
    toon(A, 330, 930, 54, standA);
    toon(B, 960, 930, 62, standB);
    toon(Cc, 1590, 930, 58, standC);
  };
  LOOPS.sheet.len = 1;

  LOOPS.runs = t => {
    BLOOM = 0;
    rect(0, 0, W, H, '#f6eedb');
    for (let x = 0; x < W; x += 40) rect(x, 0, 1.5, H, '#ebdfc6');
    for (let y = 0; y < H; y += 40) rect(0, y, W, 1.5, '#ebdfc6');
    [[330, '#8fd0c8', A, 54], [960, '#f3c55c', B, 60], [1590, '#f29c8c', Cc, 56]].forEach(([x, c, C, u]) => {
      const p = new Path2D(); p.roundRect(x - 290, 120, 580, 840, 40); line(p, 10, OL); flat(p, c);
      fill(ellP(x, 905, 150, 18), '#000', .13);
      toon(C, x, 860, u, run());
    });
  };
  LOOPS.runs.len = 1;
  window.CAST = { A, B, Cc };
  // 表情表：三人 × 六种表情，半身
  const EXPRS = ['grin', 'laugh', 'shock', 'angry', 'sad', 'smirk'];
  LOOPS.faces = t => {
    BLOOM = 0; rect(0, 0, W, H, '#f6eedb');
    [[A, 44, '#8fd0c8', .8], [B, 52, '#f3c55c', .8], [Cc, 44, '#f29c8c', .83]].forEach(([C, u, bg, ny], j) => {
      EXPRS.forEach((ex, i) => {
        const x0 = i * 320, y0 = j * 360;
        push(); X.beginPath(); X.rect(x0 + 6, y0 + 6, 308, 348); X.clip();
        rect(x0, y0, 320, 360, mix(bg, '#ffffff', i % 2 ? .25 : 0));
        const neckY = y0 + 360 * ny, footY = neckY + (C.leg + C.torso + C.neck) * u;
        const look = { sad: [-.3, .5], smirk: [.6, 0], shock: [0, 0], angry: [0, .1], laugh: [0, 0], grin: [.2, 0] }[ex];
        toon(C, x0 + 160, footY, u, { view: 'front', expr: ex, look, lid: ex === 'smirk' ? .38 : (C === Cc ? .15 : 0), armN: [8, 4], armF: [8, 4] });
        pop();
        X.lineWidth = 6; X.strokeStyle = OL; X.strokeRect(x0 + 6, y0 + 6, 308, 348);
      });
    });
  };
  LOOPS.faces.len = 1;
  // 手势检查：五种手势 × 三种肤色，前臂从上往下
  LOOPS.hands = t => {
    BLOOM = 0; rect(0, 0, W, H, '#f6eedb');
    const kinds = ['open', 'wave', 'fist', 'point', 'grab'], cols = [A.skin, B.mask, Cc.skin];
    cols.forEach((c, j) => kinds.forEach((k, i) => {
      push(); X.translate(260 + i * 340, 190 + j * 330); X.scale(105, 105);
      arm([0, -1.2], [0, -.6], [0, 0], .5, j === 1 ? B.fur : A.hood, c, .42, k, 1, j === 1 ? null : A.hoodD);
      pop();
    }));
  };
  LOOPS.hands.len = 1;
})();
