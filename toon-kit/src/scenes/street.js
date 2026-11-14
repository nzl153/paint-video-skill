// 街角布景：90 年代片头那种撞色平涂的小街。世界坐标，脚下地面 GY
(() => {
  const S = window.STREET = {};
  const GY = S.GY = 900, BGL = '#2b2233';
  const PAL = S.PAL = {
    sky: '#8fd3e6', skyHi: '#c4ecf3', far: '#a9d6df', farD: '#93c4cf',
    walk: '#ecdcbc', walkD: '#d7c39b', curb: '#bfa98a', road: '#6f6880', roadL: '#f3e6c8',
    glass: '#3c5a7d', glassHi: '#bfe7f2', wood: '#b9773e', woodD: '#8c5428',
  };
  const BLD = ['#f08a6c', '#f4c35a', '#7fc8b4', '#c9a3d9', '#f5a3a3', '#8fb8e8', '#f2b07a'];
  S.LOC = { bench: 700, wall: 2300, hydrant: 3650, shop: 5300 };

  // 楼的清单只算一次（纯由编号决定）
  const LIST = [];
  for (let x = -1400, i = 0; x < 8200; i++) {
    let w = 300 + Math.round(hash(i * 3.1) * 180), h = 380 + Math.round(hash(i * 5.7) * 300), kind = hash(i * 7.3) > .55 ? 'shop' : 'flat';
    const b = { x, w, h, c: BLD[i % BLD.length], kind, i };
    if (x <= S.LOC.wall && x + w > S.LOC.wall - 200) { b.kind = 'brick'; b.w = w = 640; b.h = 470; b.c = '#c8674e'; }
    if (x <= S.LOC.shop && x + w > S.LOC.shop - 300) { b.kind = 'tv'; b.x = x = S.LOC.shop - 360; b.w = w = 720; b.h = 560; b.c = '#7fc8b4'; }
    LIST.push(b); x += w + (b.kind === 'tv' ? 0 : 0);
  }
  S.list = LIST;

  function win(x, y, w, h, i) {
    const p = new Path2D(); p.roundRect(x, y, w, h, 8);
    part(p, PAL.glass, null, undefined, 1.6);
    X.save(); X.clip(p);
    const q = new Path2D(); q.moveTo(x + w * .2, y + h); q.lineTo(x + w * .55, y); q.lineTo(x + w * .75, y); q.lineTo(x + w * .4, y + h); flat(q, PAL.glassHi); X.globalAlpha = 1;
    if (hash(i) > .6) { rect(x, y, w * .3, h, ['#f5d6a0', '#f2a3a3', '#cfe6b8'][Math.floor(hash(i + 1) * 3)]); rect(x + w * .7, y, w * .3, h, ['#f5d6a0', '#f2a3a3', '#cfe6b8'][Math.floor(hash(i + 1) * 3)]); }
    X.restore();
    line(p, 3, BGL);
    rect(x - 6, y + h, w + 12, 9, '#fffaf0'); X.lineWidth = 2.5; X.strokeStyle = BGL; X.strokeRect(x - 6, y + h, w + 12, 9);
    if (hash(i + 4) > .75) { // 窗台小花盆
      rect(x + w * .25, y + h - 16, w * .5, 16, '#c8674e'); X.strokeRect(x + w * .25, y + h - 16, w * .5, 16);
      for (let k = 0; k < 3; k++) part(circP(x + w * (.33 + k * .17), y + h - 22, 9), k % 2 ? '#e86a5a' : '#f4c35a', null, undefined, 1.2);
    }
  }
  function building(b) {
    const { x, w, h, c, i } = b, top = GY - 40 - h, base = GY - 40;
    // 轻微歪斜：90 年代背景的手绘味
    const sk = (hash(i * 9.1) - .5) * 26;
    const body = polyP([[x, base], [x, top + sk], [x + w, top - sk], [x + w, base]]);
    part(body, c, null, undefined, 1.6);
    X.save(); X.clip(body);
    rect(x + w - 34, top - 60, 34, h + 60, mix(c, '#2a2040', .18));                // 右侧压暗
    rect(x, top - 40, w, 34 + Math.abs(sk), mix(c, '#2a2040', .28));                  // 檐口
    rect(x, top + 2 + Math.abs(sk), w, 10, mix(c, '#ffffff', .35));
    if (b.kind === 'brick') {
      for (let yy = top + 30, r = 0; yy < base; yy += 34, r++) for (let xx = x - (r % 2) * 40; xx < x + w; xx += 80) { X.strokeStyle = mix(c, '#2a2040', .3); X.lineWidth = 3; X.strokeRect(xx, yy, 80, 34); }
    }
    X.restore();
    line(body, 3.5, BGL);
    if (b.kind === 'flat') {
      const cols = Math.max(2, Math.floor(w / 105)), gw = w / cols;
      for (let r = 0; top + 70 + r * 125 + 90 < base - 150; r++) for (let k = 0; k < cols; k++) win(x + k * gw + gw * .2, top + 70 + r * 125, gw * .6, 90, i * 31 + r * 7 + k);
      // 楼门
      const dp = new Path2D(); dp.roundRect(x + w * .4, base - 150, w * .2, 150, [40, 40, 0, 0]); part(dp, mix(c, '#2a2040', .45), null, undefined, 1.6);
    } else if (b.kind === 'shop') {
      const cols = Math.max(2, Math.floor(w / 105)), gw = w / cols;
      for (let r = 0; top + 70 + r * 125 + 90 < base - 250; r++) for (let k = 0; k < cols; k++) win(x + k * gw + gw * .2, top + 70 + r * 125, gw * .6, 90, i * 17 + r * 5 + k);
      // 橱窗 + 条纹遮阳篷
      const sw = new Path2D(); sw.roundRect(x + 30, base - 190, w - 60, 170, 10); part(sw, PAL.glass, null, undefined, 1.6);
      X.save(); X.clip(sw); rect(x + w * .3, base - 200, 60, 200, PAL.glassHi); X.restore(); line(sw, 3, BGL);
      const aw = polyP([[x + 10, base - 245], [x + w - 10, base - 245], [x + w + 15, base - 185], [x - 15, base - 185]]);
      part(aw, '#fffaf0', null, undefined, 1.6);
      X.save(); X.clip(aw); for (let k = 0; k < 12; k += 2) { const sx = x - 15 + k * (w + 30) / 12; rect(sx, base - 250, (w + 30) / 12, 70, ['#e2553f', '#3f8f86', '#e8a22e'][i % 3]); } X.restore(); line(aw, 3.5, BGL);
      for (let k = 0; k < 12; k++) part(circP(x - 15 + (k + .5) * (w + 30) / 12, base - 185, (w + 30) / 24), k % 2 ? '#fffaf0' : ['#e2553f', '#3f8f86', '#e8a22e'][i % 3], null, undefined, 1.4);
      // 招牌：画图标，不写字
      const sg = new Path2D(); sg.roundRect(x + w / 2 - 70, top + h * .5 - 220, 140, 70, 14); part(sg, '#fffaf0', null, undefined, 1.6);
      const ic = i % 3;
      if (ic === 0) { part(new Path2D(`M${x + w / 2 - 22} ${top + h * .5 - 205} h44 l-6 42 h-32 z`), '#e2553f', null, undefined, 1.2); }
      else if (ic === 1) { part(circP(x + w / 2, top + h * .5 - 185, 22), '#e8a22e', null, undefined, 1.2); }
      else { part(polyP([[x + w / 2, top + h * .5 - 210], [x + w / 2 + 24, top + h * .5 - 165], [x + w / 2 - 24, top + h * .5 - 165]]), '#3f8f86', null, undefined, 1.2); }
    } else if (b.kind === 'brick') {
      // 墙上撕了一半的海报（只有色块）
      const pp = polyP([[x + 380, top + 120], [x + 560, top + 105], [x + 575, top + 330], [x + 540, top + 318], [x + 515, top + 340], [x + 488, top + 322], [x + 392, top + 338]]);
      part(pp, '#f4e3b8', null, undefined, 1.6);
      part(circP(x + 480, top + 190, 40), '#e2553f', null, undefined, 1.4); rect(x + 420, top + 255, 120, 14, '#3f8f86'); rect(x + 440, top + 280, 80, 10, '#3f8f86');
      win(x + 90, top + 90, 150, 110, i * 3);
    }
  }
  S.tvShop = (b, t, chosen = -1, glow = 0) => {
    const { x, w, h } = b, top = GY - 40 - h, base = GY - 40;
    // 大橱窗 + 电视墙
    const sw = new Path2D(); sw.roundRect(x + 40, base - 330, w - 80, 310, 14); part(sw, '#2a2b3a', null, undefined, 1.6);
    const TV = S.tvRects(b);
    TV.forEach((r, k) => {
      const p = new Path2D(); p.roundRect(r[0] - 12, r[1] - 12, r[2] + 24, r[3] + 24, 14); part(p, k % 2 ? '#b9773e' : '#8a8f9e', null, undefined, 1.6);
      const sp = new Path2D(); sp.roundRect(r[0], r[1], r[2], r[3], 18);
      X.save(); X.clip(sp);
      const hue = ['#7fd4e6', '#f4c35a', '#f08a6c', '#c9a3d9', '#9fe0a8', '#f5a3a3'][(k + Math.floor(t * 2)) % 6];
      rect(r[0], r[1], r[2], r[3], k === chosen ? mix('#fffaf0', hue, .3) : hue);
      for (let yy = r[1]; yy < r[1] + r[3]; yy += 7) rect(r[0], yy, r[2], 2.5, 'rgba(0,0,0,.12)');
      rect(r[0] + r[2] * .12, r[1] + 8, r[2] * .18, r[3] - 16, 'rgba(255,255,255,.25)');
      X.restore(); line(sp, 3, BGL);
      if (k === chosen && glow > 0) glow && fill(sp, '#fffaf0', glow * .8);
    });
    X.save(); X.clip(sw); rect(x + w * .62, base - 340, 50, 340, 'rgba(255,255,255,.12)'); X.restore(); line(sw, 3.5, BGL);
    // 招牌：一台小电视图标
    const sg = new Path2D(); sg.roundRect(x + w / 2 - 110, top + 60, 220, 120, 20); part(sg, '#fffaf0', null, undefined, 1.6);
    const ti = new Path2D(); ti.roundRect(x + w / 2 - 55, top + 85, 110, 70, 12); part(ti, '#e2553f', null, undefined, 1.4);
    curve([[x + w / 2 - 20, top + 85], [x + w / 2 - 40, top + 62]], 4, BGL); curve([[x + w / 2 + 20, top + 85], [x + w / 2 + 40, top + 62]], 4, BGL);
    const aw = polyP([[x + 20, base - 380], [x + w - 20, base - 380], [x + w + 10, base - 335], [x - 10, base - 335]]);
    part(aw, '#e2553f', '#b8402e', [0, 10]);
  };
  S.tvRects = b => { const o = []; const x0 = b.x + 80, y0 = GY - 40 - 300, cw = (b.w - 160) / 3; for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) o.push([x0 + k * cw + 16, y0 + r * 140 + 14, cw - 32, 108]); return o; };

  function bench(x) {
    const y = GY;
    for (const lx of [x - 140, x + 140]) { polyline([[lx, y - 4], [lx, y - 92]], 12 + 7, BGL); polyline([[lx, y - 4], [lx, y - 92]], 12, '#4a4e5e'); }
    for (const yy of [y - 100, y - 118]) { const p = new Path2D(); p.roundRect(x - 190, yy, 380, 16, 6); part(p, PAL.wood, null, undefined, 1.5); }
    for (const lx of [x - 150, x + 150]) { polyline([[lx, y - 118], [lx + 6, y - 200]], 10 + 7, BGL); polyline([[lx, y - 118], [lx + 6, y - 200]], 10, '#4a4e5e'); }
    for (const yy of [y - 205, y - 180, y - 155]) { const p = new Path2D(); p.roundRect(x - 185, yy, 380, 18, 6); part(p, PAL.wood, null, undefined, 1.5); }
  }
  S.bench = bench;
  S.hydrant = x => {
    const y = GY;
    part(new Path2D(`M${x - 34} ${y} h68 v-14 h-68z`), '#c9402f', null, undefined, 1.6);
    const b = new Path2D(); b.roundRect(x - 26, y - 96, 52, 84, 10); part(b, '#e2553f', '#b8402e', [-8, 0]);
    part(ellP(x, y - 100, 32, 10), '#c9402f', null, undefined, 1.6);
    const cp = new Path2D(); cp.moveTo(x - 24, y - 104); cp.quadraticCurveTo(x, y - 150, x + 24, y - 104); cp.closePath(); part(cp, '#e2553f', '#b8402e', [-6, 0]);
    part(circP(x, y - 145, 7), '#c9402f', null, undefined, 1.2);
    for (const s of [-1, 1]) { const p = new Path2D(); p.roundRect(x + s * 26 - (s < 0 ? 18 : 0), y - 72, 18, 22, 4); part(p, '#c9402f', null, undefined, 1.4); }
    return y - 104; // 座面高度
  };
  function pole(x) {
    polyline([[x, GY - 20], [x, 120]], 16 + 7, BGL); polyline([[x, GY - 20], [x, 120]], 16, '#9a6b47');
    polyline([[x - 70, 170], [x + 70, 170]], 12 + 7, BGL); polyline([[x - 70, 170], [x + 70, 170]], 12, '#9a6b47');
    for (const k of [-55, 55]) part(new Path2D(`M${x + k - 7} 150 h14 v14 h-14z`), '#e8f2f0', null, undefined, 1);
  }
  const POLES = []; for (let x = -600; x < 8400; x += 1150) { const tv = LIST.find(b => b.kind === 'tv'); if (x > tv.x - 80 && x < tv.x + tv.w + 80) continue; POLES.push(x); }

  // 整条街。cx 是相机中心（世界 x），parallax 用它算
  S.draw = (cx, cy, t = 0, o = {}) => {
    // 天
    push(); X.translate(cx * .9, cy * .6);
    rect(-2000, -1600, 4000 + W, 3200, PAL.sky);
    rect(-2000, 300, 4000 + W, 400, PAL.skyHi);
    for (let i = 0; i < 7; i++) { const xx = -900 + i * 520 + ((t * 12) % 520) - (cx * .9 % 520), yy = 90 + (i % 3) * 70; const cl = new Path2D(); cl.roundRect(xx, yy, 200 + (i % 2) * 90, 44, 22); flat(cl, '#fffaf0'); }
    pop();
    // 远处剪影
    push(); X.translate(cx * .6, cy * .3);
    for (let i = -6; i < 16; i++) {
      const bx = i * 260 - (cx * .4) % 260 * 0, bw = 200 + hash(i + 40) * 80, bh = 220 + hash(i + 50) * 220;
      const xx = i * 260 + Math.floor(cx * .4 / 260) * 260 * 0;
      part(polyP([[xx, GY - 30], [xx, GY - 30 - bh], [xx + bw, GY - 30 - bh], [xx + bw, GY - 30]]), PAL.far, null, undefined, 0);
      if (hash(i + 60) > .7) { part(new Path2D(`M${xx + bw * .3} ${GY - 30 - bh - 70} h70 v50 h-70z`), PAL.farD, null, undefined, 0); polyline([[xx + bw * .35, GY - 30 - bh - 20], [xx + bw * .35, GY - 30 - bh]], 6, PAL.farD); }
    }
    pop();
    // 楼
    const L0 = cx - 1400, R0 = cx + 1400;
    for (const b of LIST) if (b.x + b.w > L0 && b.x < R0) { building(b); if (b.kind === 'tv') S.tvShop(b, t, o.tvChosen ?? -1, o.tvGlow || 0); }
    // 人行道、路沿、马路
    rect(L0, GY - 40, R0 - L0, 100, PAL.walk);
    for (let x = Math.floor(L0 / 160) * 160; x < R0; x += 160) rect(x, GY - 40, 4, 100, PAL.walkD);
    rect(L0, GY - 42, R0 - L0, 5, BGL);
    rect(L0, GY + 60, R0 - L0, 26, PAL.curb); rect(L0, GY + 58, R0 - L0, 4, BGL); rect(L0, GY + 86, R0 - L0, 4, BGL);
    rect(L0, GY + 90, R0 - L0, 600, PAL.road);
    for (let x = Math.floor(L0 / 260) * 260; x < R0; x += 260) rect(x, GY + 160, 130, 14, PAL.roadL);
    for (const px of POLES) if (px > L0 - 100 && px < R0 + 100) pole(px);
    // 电线：两根杆之间的垂线
    for (let k = 0; k < POLES.length - 1; k++) { const a = POLES[k], b = POLES[k + 1]; if (b < L0 || a > R0) continue; for (const dy of [0, 26]) curve([[a - 55, 158 + dy], [(a + b) / 2, 225 + dy], [b - 55, 158 + dy]], 3, BGL); }
    if (o.props !== false) { bench(S.LOC.bench); S.seatY = S.hydrant(S.LOC.hydrant); }
  };
})();
