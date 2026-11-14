// 第 12–17 镜：冲出电视、拔河、崩断、叠罗汉、亮相、片名
(() => {
  const { A, B, Cc } = window.CAST, S = window.STREET, L = window.LIB, M = window.MOTION;
  const GY = S.GY, U = 40, CAPS = 46;
  const SHOP = S.list.find(b => b.kind === 'tv'), TVR = S.tvRects(SHOP), TV = TVR[1], TVC = [TV[0] + TV[2] / 2, TV[1] + TV[3] / 2];
  const CX = SHOP.x + SHOP.w / 2;
  const rotAt = (px, py, a, fn) => { push(); X.translate(px, py); X.rotate(a); X.translate(-px, -py); fn(); pop(); };
  const STR = new Map(), stride = C => { if (!STR.has(C)) STR.set(C, M.groundSpeed(C) * M.RUN_T * U); return STR.get(C); };
  const runAt = (C, x, o = {}) => M.runPose(C, ((x / stride(C)) % 1 + 1) % 1, o);
  const OPT = { [A.leg]: {}, };
  const own = C => C === B ? { noCap: true } : C === Cc ? { hairFlat: .55 } : {};
  // 只算位置不出图：把 toon 画进草稿层，拿 C.last
  const measure = (C, x, y, u, P) => { L.layer('meas', () => toon(C, x, y, u, P)); return C.last; };
  const CAPY = GY - 300;

  // ---------- 镜 12：从电视里冲出来 ----------
  const K12 = [[0, TVC[0], TVC[1], 4.2, 0], [.45, CX, 610, 1.05, 0, 'out'], [1.6, CX, 600, 1.1, 0]];
  const LAND = [[A, CX - 420], [Cc, CX + 20], [B, CX + 430]];
  function shot12(t, lt) {
    BLOOM = 0;
    const c = L.keys(lt, K12), sh = L.shake(lt, [[.05, 30, .35], [.95, 14, .25]]);
    push(); L.cam(c, sh); S.draw(c[0], c[1], t, { tvChosen: 1, tvGlow: 0 });
    // 炸开的屏幕：一块块往外飞
    const sp = new Path2D(); sp.roundRect(TV[0], TV[1], TV[2], TV[3], 18); flat(sp, '#1b1517');
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + hash(i) * .3, k = easeOut(clamp(lt / .9)), r = k * (300 + hash(i + 4) * 500);
      push(); X.translate(TVC[0] + Math.cos(a) * r, TVC[1] + Math.sin(a) * r + k * k * 200); X.rotate(k * 8 * (hash(i + 7) - .5)); X.scale(1 + k * 1.5, 1 + k * 1.5);
      part(polyP([[-22, -14], [26, -18], [14, 20], [-18, 12]]), hash(i + 1) > .5 ? '#e9e6dc' : '#9fe0ea', null, undefined, 2); pop();
    }
    // 帽子先飞出来，停在三人中间的半空
    const ck = clamp(lt / .7); L.cap(lerp(TVC[0], CX, easeOut(ck)), lerp(TVC[1], CAPY, easeOut(ck)) + Math.sin(lt * 5) * 10 * ck, CAPS * lerp(.2, 1, easeOut(ck)), (1 - ck) * 6);
    LAND.forEach(([C, lx], i) => {
      const j = lt - .12 - i * .1, f = clamp(j / .75);
      if (j < 0) return;
      if (f < 1) {
        const x = lerp(TVC[0], lx, f), y = lerp(TVC[1] + 60, GY, easeIn(f)) - Math.sin(f * Math.PI) * 90, s = lerp(.15, 1, easeOut(f));
        push(); X.translate(x, y); X.scale(s, s); const P = M.jumpPose(C, .6, 0); Object.assign(P, own(C), { expr: 'laugh' }); toon(C, 0, 0, U, P); pop();
      } else {
        const k = j - .75, P = k < .25 ? M.jumpPose(C, 1.0 + k * .8, 0) : { view: 'side', dir: lx < CX ? 1 : -1, expr: 'shock', look: [lx < CX ? 1 : -1, -.6], legN: [8, 2], legF: [-8, -4], armN: [10, 30], armF: [-10, 20], handN: 'open', handF: 'open' };
        Object.assign(P, own(C)); if (k >= .25) { P.expr = 'shock'; M.footPlant(C, P); } P.dir = lx < CX ? 1 : -1;
        M.drawSquash(C, lx, GY, U, P);
      }
    });
    pop();
    L.autoSmear(lt, K12);
  }

  // ---------- 镜 13：拔河 ----------
  const K13 = [[0, CX - 120, CAPY + 40, 1.6, 0], [.8, CX - 160, CAPY + 30, 1.75, 0], [1.6, CX + 140, CAPY + 30, 1.75, 0, 'out'], [2.4, CX, CAPY, 1.9, 0, 'out'], [3.2, CX, CAPY - 10, 2.25, 0, 'in']];
  function tug(lt) {
    const beats = Math.floor(lt / .4), jerk = Math.exp(-((lt % .4) / .08)), st = 1 + lt * .22 + jerk * .05;
    const pull = 20 + lt * 22;
    const ax = CX - 205 - pull, bx = CX + 205 + pull;
    const PA = { view: 'side', dir: 1, lean: -.32 - jerk * .05, legN: [40, 30], legF: [-18, -10], armN: [78, 84], armF: [72, 80], handN: 'grab', handF: 'grab', expr: 'angry', look: [1, 0] };
    const PB = { view: 'side', dir: -1, lean: -.34 - jerk * .05, legN: [40, 30], legF: [-18, -10], armN: [80, 86], armF: [74, 82], handN: 'grab', handF: 'grab', expr: 'angry', look: [1, 0], noCap: true };
    M.footPlant(A, PA); M.footPlant(B, PB);
    const la = measure(A, ax, GY, U, PA).wN, lb = measure(B, bx, GY, U, PB).wN;
    return { ax, bx, PA, PB, la, lb, st, jerk };
  }
  function drawTug(lt, s) {
    // 阿飞在后面，从上往下抓住帽顶
    const PC = { view: 'front', expr: 'angry', look: [0, .4], legN: [14, 8], legF: [14, 8], armN: [20, -40], armF: [20, -40], handN: 'grab', handF: 'grab', hairFlat: .55, lean: Math.sin(lt * 9) * .03 };
    toon(Cc, CX + Math.sin(lt * 7) * 6, GY - 40, U * .96, PC);
    const mid = [(s.la[0] + s.lb[0]) / 2, (s.la[1] + s.lb[1]) / 2 - 10], len = Math.hypot(s.lb[0] - s.la[0], s.lb[1] - s.la[1]);
    L.cap(mid[0], mid[1], CAPS, Math.atan2(s.lb[1] - s.la[1], s.lb[0] - s.la[0]), 1, len / (CAPS * 2.6), true);
    toon(A, s.ax, GY, U, s.PA); toon(B, s.bx, GY, U, s.PB);
    // 汗
    for (const [x, y, d] of [[s.ax + 60, GY - 13 * U, 1], [s.bx - 60, GY - 11 * U, -1]]) { const k = (lt * 2.5 + (d > 0 ? 0 : .5)) % 1; push(); X.translate(x + d * k * 50, y + k * 30); part(smooth([[0, -16], [9, 4], [0, 12], [-9, 4]]), '#bfeaf5', null, undefined, 2); pop(); }
  }
  function shot13(t, lt) {
    BLOOM = 0;
    const c = L.keys(lt, K13), s = tug(lt), sh = L.shake(lt, [[0, 10, .2], [1.6, 8, .2], [2.4, 10, .2]]);
    push(); L.cam(c, sh); S.draw(c[0], c[1], t, { tvChosen: 1 }); drawTug(lt, s); pop();
    L.autoSmear(lt, K13);
  }

  // ---------- 镜 14：帽子绷到极限，扣子崩飞 ----------
  function shot14(t, lt) {
    BLOOM = 0;
    const z = lerp(3.6, 4.6, ease(lt / 1.2)), sh = L.shake(lt, [[.8, 30, .3], [1.2, 40, .4]]);
    const s = tug(3.2 + Math.min(lt, 1.2) * .4);
    const mid = [(s.la[0] + s.lb[0]) / 2, (s.la[1] + s.lb[1]) / 2 - 10];
    const c = [mid[0], mid[1] - 40, z, 0];
    push(); L.cam(c, sh); S.draw(c[0], c[1], t, { tvChosen: 1 });
    const len = Math.hypot(s.lb[0] - s.la[0], s.lb[1] - s.la[1]) * (lt > 1.2 ? lerp(1, .35, easeOut(clamp((lt - 1.2) / .15))) : 1);
    const vib = lt < 1.2 ? Math.sin(lt * 90) * lt * 3 : 0;
    toon(Cc, CX, GY - 40, U * .96, { view: 'front', expr: 'shock', legN: [14, 8], legF: [14, 8], armN: [20, -40], armF: [20, -40], handN: 'grab', handF: 'grab', hairFlat: .55 });
    L.cap(mid[0] + vib, mid[1], CAPS, 0, 1, len / (CAPS * 2.6), lt < .8);
    // 线脚：绷紧的缝线
    if (lt < 1.2) for (let i = 0; i < 7; i++) { const x = mid[0] - len * .3 + i * len * .1, k = Math.sin(lt * 40 + i) * 2; curve([[x, mid[1] - 30 + k], [x + 6, mid[1] - 18 - k]], 2.5, '#fffaf0'); }
    // 扣子：崩飞，朝镜头放大
    if (lt > .8) { const k = (lt - .8) / .8; push(); X.translate(mid[0] + k * 120, mid[1] - CAPS * .85 - k * 160); X.scale(1 + k * 6, 1 + k * 6); X.rotate(k * 14); part(circP(0, 0, CAPS * .16), '#a8301f', null, undefined, 1.5); pop(); }
    toon(A, s.ax, GY, U, s.PA); toon(B, s.bx, GY, U, s.PB);
    pop();
    // 崩断那一下：一帧白
    if (lt > 1.2 && lt < 1.2 + 2 / 24) rect(0, 0, W, H, '#fffaf0', .9);
  }

  // ---------- 镜 15：三人被弹回撞成一堆，帽子落在斑仔头上 ----------
  const K15 = [[0, CX, 600, 1.0, 0], [.45, CX, 600, 1.0, 0], [1.0, CX, 650, 1.1, 0], [3.2, CX + 40, 690, 1.42, 0, 'io']];
  function pile(lt, capOn) {
    // 最底下：阿飞趴平；左边豆豆坐在他背上；右边斑仔坐在最上面
    rotAt(CX - 40, GY - 30, 1.57, () => toon(Cc, CX - 40, GY - 30, U, { view: 'side', dir: 1, legN: [-10, -60], legF: [-30, -90], armN: [170, 175], armF: [160, 170], handN: 'open', handF: 'open', expr: 'sleep', hairFlat: .9 }));
    toon(A, CX - 180, GY - 90, U, { view: 'front', bob: A.leg - 1.2, legN: [70, 10], legF: [60, 0], armN: [40, 10], armF: [110, 150], handN: 'open', handF: 'fist', expr: lt > 2.4 ? 'sad' : 'shock', look: [.6, -.4] });
    toon(B, CX + 170, GY - 110, U, { view: 'front', bob: B.leg - 1.0, legN: [60, 20], legF: [55, 15], armN: [60, 30], armF: [60, 30], handN: 'open', handF: 'open', expr: capOn ? 'smirk' : 'shock', lid: capOn ? .35 : 0, look: capOn ? [-.6, 0] : [0, -1], noCap: !capOn });
  }
  function shot15(t, lt) {
    BLOOM = 0;
    const c = L.keys(lt, K15), sh = L.shake(lt, [[.45, 34, .4], [2.0, 10, .2]]);
    push(); L.cam(c, sh); S.draw(c[0], c[1], t, { tvChosen: 1 });
    if (lt < .45) { // 被缩回去的帽子拽着，三人往中间飞
      const k = easeIn(lt / .45);
      [[A, CX - 700, 1], [B, CX + 700, -1], [Cc, CX, 1]].forEach(([C, x0, d], i) => {
        const x = lerp(x0, CX + (i - 1) * 60, k), y = GY - 200 - (C === Cc ? lerp(0, 160, k) : Math.sin(k * Math.PI) * 120);
        rotAt(x, y, -d * lerp(.4, 1.2, k), () => { const P = M.jumpPose(C, .6, 0); Object.assign(P, own(C), { expr: 'shock', dir: d }); toon(C, x, y, U, P); });
      });
    } else pile(lt, lt > 2.0);
    // 撞上那一下：一圈尘土盖住换姿势
    if (lt > .4 && lt < 1.1) { const k = (lt - .4) / .7; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = 120 + k * 260; fill(circP(CX + Math.cos(a) * r * 1.4, GY - 200 + Math.sin(a) * r * .6, (70 - k * 50) * (1 + hash(i) * .5)), '#f3e6c8', 1 - k * k); } if (lt < .7) fill(circP(CX, GY - 200, 230 * (1 - k)), '#fffaf0', .95); }
    // 帽子：转着落下来，扣在斑仔头上
    if (lt < 2.0) { const k = clamp((lt - .5) / 1.5); L.cap(lerp(CX - 100, CX + 170, k), lerp(-150, GY - 110 - 9.1 * U, easeIn(k)), CAPS, (1 - k) * 9, 1, 1, false); }
    pop();
  }

  // ---------- 片名 ----------
  const TITLE = ['乱', '跑', '三', '人', '组'], TCOL = ['#3fcfba', '#ffc23a', '#ff7a5c', '#b48cf0', '#5aa8f0'];
  function logo(x, y, s, k, squash = 0, pulse = 0) {
    push(); X.translate(x, y); X.scale(s * (1 + squash * .25), s * (1 - squash * .3) * (1 + pulse * .04));
    // 背后一颗锯齿爆炸星
    const st = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, r = i % 2 ? 300 : 380; st.push([Math.cos(a) * r * 2.3, Math.sin(a) * r * .95 - 10]); }
    push(); X.translate(14, 18); flat(polyP(st), 'rgba(0,0,0,.25)'); pop(); part(polyP(st), '#2d3f7a', '#22305f', [0, 18], 6);
    // 底下的红色飘带
    const rb = new Path2D(); rb.moveTo(-760, 40); rb.quadraticCurveTo(0, 150, 760, 40); rb.lineTo(800, 150); rb.quadraticCurveTo(0, 270, -800, 150); rb.closePath();
    push(); X.translate(10, 14); flat(rb, 'rgba(0,0,0,.3)'); pop(); part(rb, '#e2553f', '#b8402e', [0, 14], 5);
    X.font = '900 230px "Microsoft YaHei", "PingFang SC", sans-serif'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
    TITLE.forEach((ch, i) => {
      const gx = (i - 2) * 270, gy = Math.sin(i * 1.7) * 26 - 40, rot = (i % 2 ? .07 : -.06);
      const pk = clamp((k - i * .05) / .25), sc = pk < 1 ? backOut(pk) : 1;
      if (pk <= 0) return;
      push(); X.translate(gx, gy); X.rotate(rot); X.scale(sc, sc);
      for (let d = 18; d > 0; d--) { X.fillStyle = '#2b2233'; X.fillText(ch, d * 1.1, d * 1.3); }
      X.lineWidth = 34; X.strokeStyle = '#2b2233'; X.strokeText(ch, 0, 0);
      X.lineWidth = 16; X.strokeStyle = '#fffaf0'; X.strokeText(ch, 0, 0);
      X.fillStyle = TCOL[i]; X.fillText(ch, 0, 0);
      X.save(); X.beginPath(); X.rect(-200, -200, 400, 150); X.clip(); X.fillStyle = 'rgba(255,255,255,.3)'; X.fillText(ch, 0, 0); X.restore();
      pop();
    });
    pop();
  }

  // ---------- 镜 16：站成一排亮相，片名砸下来，又把帽子砸飞 ----------
  const K16 = [[0, CX, 620, 1.9, 0], [1.6, CX, 520, 1.15, 0, 'out'], [6.4, CX, 515, 1.12, 0]];
  const T_LAND = 1.6, T_HIT = 2.8;
  function titleY(lt) { // 片名的高度（画面坐标）：砸下 → 弹 → 第二次落下碰到帽子 → 停
    const yF = 300;
    if (lt < T_LAND) return lerp(-500, yF, easeIn(clamp((lt - 1.2) / .4)));
    if (lt < T_HIT) { const k = (lt - T_LAND) / (T_HIT - T_LAND); return yF - Math.sin(k * Math.PI) * 140 + (k > .8 ? (k - .8) * 300 : 0); }
    const k = lt - T_HIT; return yF + 60 * Math.exp(-k * 6) * Math.cos(k * 20);
  }
  function lineup(lt, capOn, mood, only = null) {
    const look = mood === 'up' ? [0, -1] : mood === 'side' ? null : [0, 0];
    if (!only || only === A) toon(A, CX - 470, GY, U, { view: 'front', expr: mood === 'sigh' ? 'sad' : mood === 'up' ? 'shock' : 'grin', look: look || [.8, 0], legN: [6, 2], legF: [8, 4], armN: [35, 10], armF: mood ? [10, 20] : [140, 175], handN: 'open', handF: 'fist' });
    if (!only || only === B) toon(B, CX, GY, U, { view: 'front', expr: mood === 'sigh' ? 'sad' : mood === 'up' ? 'shock' : 'grin', look: look || [-.8, 0], legN: [8, 4], legF: [8, 4], armN: mood ? [20, 10] : [128, 168], armF: [20, -55], handN: 'wave', handF: 'open', noCap: !capOn });
    if (!only || only === Cc) toon(Cc, CX + 470, GY, U, { view: 'front', expr: mood === 'sigh' ? 'sad' : mood === 'up' ? 'shock' : 'smirk', lid: mood ? 0 : .38, look: look || [-.8, 0], legN: [3, 0], legF: [10, 4], armN: [20, -62], armF: [20, -62], handN: 'pocket', handF: 'pocket', hairFlat: .55 });
  }
  function shot16(t, lt) {
    BLOOM = 0;
    const c = L.keys(lt, K16), sh = L.shake(lt, [[T_LAND, 40, .45], [T_HIT, 22, .35]]);
    const capOn = lt < T_HIT, mood = lt < T_HIT ? null : lt < 4.8 ? 'up' : 'sigh';
    push(); L.cam(c, sh); S.draw(c[0], c[1], t, { tvChosen: 1 });
    lineup(lt, capOn, mood);
    if (!capOn) { const k = lt - T_HIT; L.cap(CX + 30 + k * 520, GY - 10.2 * U - k * 900 + k * k * 120, CAPS, k * 7); }
    pop();
    if (lt > 1.2) { const y = titleY(lt), sq = lt > T_LAND ? Math.exp(-(lt - T_LAND) * 9) * Math.max(0, Math.cos((lt - T_LAND) * 30)) : 0; logo(W / 2 + sh[0], y + sh[1], .78, (lt - 1.2) * 1.6, sq); }
    // 落地的冲击：两道白色弧
    if (lt > T_LAND && lt < T_LAND + .3) { const k = (lt - T_LAND) / .3; for (const d of [-1, 1]) curve([[W / 2 + d * 560, 380], [W / 2 + d * (620 + k * 200), 330 - k * 40], [W / 2 + d * (700 + k * 260), 360]], 10 * (1 - k), '#fffaf0'); }
    // 叹气：一小团气
    if (lt > 5.4) { const k = clamp((lt - 5.4) / .8); for (const x of [CX - 470, CX, CX + 470]) { const [sx, sy] = L.toScreen(c, x + 60, GY - 9 * U); fill(ellP(sx + k * 60, sy - k * 30, 26 * k + 4, 16 * k + 3), '#fffaf0', .85 * (1 - k)); } }
  }

  // ---------- 镜 17：三人追出画面 → 帽子被风吹回来 → 掉头再追 → 定格 ----------
  function shot17(t, lt0) {
    BLOOM = 0;
    const FZ = 3.2, lt = Math.min(lt0, FZ), fz = lt0 >= FZ;
    const punch = fz ? 1 + .06 * easeOut(clamp((lt0 - FZ) / .15)) : 1;
    const c = [CX, 515, 1.12 * punch, 0];
    push(); L.cam(c); S.draw(c[0], c[1], t - (lt0 - lt), { tvChosen: 1 });
    // 先往右跑出去
    [[A, CX - 470, 0], [B, CX, .12], [Cc, CX + 470, .24]].forEach(([C, x0, d]) => {
      const j = lt - .1 - d; if (j < 0) { lineup(0, false, 'sigh', C); return; }
      const x = x0 + Math.max(0, j - .15) * Math.max(0, j - .15) * 900 + Math.max(0, j - .15) * 500;
      if (x > CX + 1500) return;
      if (j < .15) { const P = M.jumpPose(C, .16, 0); Object.assign(P, own(C), { dir: 1, expr: 'angry' }); M.drawSquash(C, x0, GY, U, P); }
      else toon(C, x, GY, U, runAt(C, x, Object.assign(own(C), { expr: 'angry' })));
    });
    // 帽子被风吹回来，从右往左飞过
    if (lt > 1.5) { const k = lt - 1.5; L.cap(CX + 1300 - k * 1100, 600 + Math.sin(k * 5) * 40, CAPS, Math.sin(k * 6) * .4, -1); }
    // 三人掉头追回来
    [[A, 0], [B, 260], [Cc, 520]].forEach(([C, off]) => {
      const k = lt - 2.1; if (k < 0) return;
      const x = CX + 1350 + off - k * 1000;
      toon(C, x, GY, U, runAt(C, -x, Object.assign(own(C), { dir: -1, expr: 'angry', look: [-1, -.3] })));
    });
    pop();
    const pulse = fz ? Math.exp(-(lt0 - FZ) * 5) : 0;
    logo(W / 2, 300, .78 * (1 + pulse * .05), 9, 0, pulse);
    if (fz && lt0 - FZ < 2 / 24) rect(0, 0, W, H, '#fffaf0', .85);
    if (lt0 > 4.2) rect(0, 0, W, H, '#0d0b09', easeIn((lt0 - 4.2) / .6));
  }

  shots([[35.2, shot12], [36.8, shot13], [40.0, shot14], [41.6, shot15], [44.8, shot16], [51.2, shot17]]);
})();
