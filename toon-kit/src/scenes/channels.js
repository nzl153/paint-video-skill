// 第 7–11 镜：电器行 → 串四个台（黑白 / 漫画 / 设定稿 / 8-bit）
(() => {
  const { A, B, Cc } = window.CAST, S = window.STREET, L = window.LIB, M = window.MOTION;
  const GY = S.GY, U = 40, CAPS = 46;
  const STR = new Map(), stride = (C, u) => { const k = C.leg + '_' + u; if (!STR.has(k)) STR.set(k, M.groundSpeed(C) * M.RUN_T * u); return STR.get(k); };
  const runAt = (C, x, u, o = {}) => M.runPose(C, ((x / stride(C, u)) % 1 + 1) % 1, o);
  const rotAt = (px, py, a, fn) => { push(); X.translate(px, py); X.rotate(a); X.translate(-px, -py); fn(); pop(); };
  const SHOP = S.list.find(b => b.kind === 'tv'), TVR = S.tvRects(SHOP), PICK = 1, TV = TVR[PICK];
  const TVC = [TV[0] + TV[2] / 2, TV[1] + TV[3] / 2];
  const trio = (gx, y, u, o = {}) => [[B, gx - 7.5 * u, { noCap: true, expr: 'angry', ...o.B }], [Cc, gx, { hairFlat: .55, expr: 'angry', ...o.C }], [A, gx + 8 * u, { expr: 'grin', ...o.A }]];
  const BEAT = .4;

  // ---------- 镜 7：橱窗，帽子钻进电视，三人扑进去，镜头猛推进屏幕 ----------
  const K7 = [[0, SHOP.x + SHOP.w / 2 - 300, 640, 1.1, 0], [.25, SHOP.x + SHOP.w / 2, 640, 1.18, 0, 'over'], [.95, TVC[0], 620, 1.4, 0, 'io'], [1.6, TVC[0], TVC[1], W / TV[2] * 1.02, 0, 'in']];
  function shot7(t, lt) {
    BLOOM = 0;
    const c = L.keys(lt, K7), glow = clamp((lt - .45) * 3);
    push(); L.cam(c); S.draw(c[0], c[1], t, { tvChosen: PICK, tvGlow: glow * .5 });
    // 选中的那台：开始闪黑白雪花
    if (lt > .5) { const sp = new Path2D(); sp.roundRect(TV[0], TV[1], TV[2], TV[3], 18); X.save(); X.clip(sp); rect(TV[0], TV[1], TV[2], TV[3], '#bdb8ab'); for (let i = 0; i < 80; i++) rect(TV[0] + hash(i + Math.floor(t * 24) * 80) * TV[2], TV[1] + hash(i * 3 + Math.floor(t * 24)) * TV[3], 6, 3, hash(i * 7) > .5 ? '#3a3732' : '#f2efe6'); X.restore(); }
    // 帽子：从左上飘进来，被屏幕吸进去（越来越小）
    const k = clamp(lt / .55), cs = lerp(1, .15, easeIn(k));
    if (k < 1) L.cap(lerp(SHOP.x - 120, TVC[0], easeIn(k)), lerp(300, TVC[1], k) - Math.sin(k * Math.PI) * 60, CAPS * cs, k * 5);
    // 三人依次扑进屏幕：从人行道跳起，缩小着飞向屏幕中心
    [[A, .45, 120], [Cc, .62, -40], [B, .8, -200]].forEach(([C, t0, ox], i) => {
      const j = lt - t0, sx = SHOP.x + SHOP.w / 2 + ox;
      if (j < -.3) { const x = sx - 260 + (lt + .3 - t0 + .3) * 600; toon(C, x, GY + 40, U, runAt(C, x, U, C === B ? { noCap: true, expr: 'angry' } : C === Cc ? { hairFlat: .55, expr: 'angry' } : { expr: 'grin' })); return; }
      if (j < 0) { const P = M.jumpPose(C, .16 + (j + .3) / .3 * .14, 0); if (C === B) P.noCap = true; if (C === Cc) P.hairFlat = .55; M.drawSquash(C, sx, GY + 40, U, P); return; }
      const f = clamp(j / .45); if (f >= 1) return;
      const x = lerp(sx, TVC[0], easeIn(f)), y = lerp(GY - 80, TVC[1] + 40, easeIn(f)) - Math.sin(f * Math.PI) * 160, s = lerp(1, .12, easeIn(f));
      push(); X.translate(x, y); X.rotate(f * 1.2 * (i % 2 ? -1 : 1)); X.scale(s, s);
      const P = M.jumpPose(C, .6, 0); if (C === B) P.noCap = true; if (C === Cc) P.hairFlat = .55; P.expr = 'laugh';
      toon(C, 0, 0, U, P); pop();
    });
    pop();
    L.autoSmear(lt, K7);
    if (lt < .12) L.smear(-500 * (1 - lt / .12), 0);
  }

  // ---------- 镜 8：黑白橡皮管台 ----------
  function bwSet(t, lt) {
    rect(-200, -200, W + 400, H + 400, '#e4ddcc');
    // 云：会跟着节拍鼓一下
    const bp = (lt / BEAT) % 1, bounce = Math.pow(1 - bp, 3);
    for (let i = 0; i < 4; i++) { const x = 200 + i * 480, y = 170 + (i % 2) * 60; push(); X.translate(x, y); X.scale(1 + bounce * .06, 1 - bounce * .05); part(smooth([[-120, 30], [-110, -20], [-50, -55], [20, -60], [90, -35], [125, 20]]), '#f6f2e8', null, undefined, 3); pop(); }
    // 两排山
    part(smooth([[-200, 760], [200, 560], [600, 640], [1000, 520], [1400, 620], [1800, 540], [2200, 700], [2200, 1200], [-200, 1200]]), '#b8b1a0', null, undefined, 3);
    part(smooth([[-200, 820], [300, 700], [800, 760], [1300, 690], [1900, 770], [2200, 740], [2200, 1200], [-200, 1200]]), '#8e877a', null, undefined, 3);
    // 棒棒糖树：跟着节拍上下伸缩
    for (let i = 0; i < 5; i++) {
      const x = 180 + i * 420, sq = 1 + (i % 2 ? bounce : -bounce * .5) * .12;
      push(); X.translate(x, 790); X.scale(1 / sq, sq);
      polyline([[0, 0], [Math.sin(lt * 6 + i) * 8, -150]], 18 + 6, OL); polyline([[0, 0], [Math.sin(lt * 6 + i) * 8, -150]], 18, '#6a645a');
      part(circP(Math.sin(lt * 6 + i) * 10, -200, 80), '#5d574d', null, undefined, 3);
      fill(circP(Math.sin(lt * 6 + i) * 10 - 25, -225, 22), '#8e877a');
      pop();
    }
    // 路
    rect(-200, 840, W + 400, 300, '#cfc8b6'); rect(-200, 838, W + 400, 5, OL);
    for (let i = 0; i < 12; i++) { const x = ((i * 200 - lt * 600) % (W + 200) + W + 200) % (W + 200) - 100; rect(x, 900, 90, 10, '#a39c8b'); }
    // 栅栏
    for (let x = -100; x < W + 100; x += 70) { const p = polyP([[x, 840], [x, 760], [x + 20, 740], [x + 40, 760], [x + 40, 840]]); part(p, '#f2eee4', null, undefined, 2.5); }
    rect(-200, 780, W + 400, 14, '#f2eee4'); X.strokeStyle = OL; X.lineWidth = 3; X.strokeRect(-200, 780, W + 400, 14);
  }
  const U8 = 44, G8 = 860;
  function shot8(t, lt) {
    BLOOM = 0;
    const weave = [noise1(lt * 30) * 4, noise1(lt * 30 + 9) * 3], fl = 1 + noise1(lt * 40) * .06;
    const bp = (lt / BEAT) % 1, hop = Math.abs(Math.sin(bp * Math.PI)) * 22;
    const gx = -300 + lt * 420, capP = [gx + 520, 420 + Math.sin(lt * 5) * 40];
    const layer = L.layer('bw', () => {
      bwSet(t, lt);
      for (const [C, x, o] of trio(gx, G8, U8)) { const P = runAt(C, x * 1.5, U8, o); P.sy = 1 + Math.sin(bp * Math.PI * 2) * .06; M.drawSquash(C, x, G8 - hop, U8, P); }
    });
    rect(0, 0, W, H, '#0d0b09');
    L.blit(layer, `grayscale(1) contrast(1.3) brightness(${fl})`, 1, weave[0], weave[1]);
    L.cap(capP[0] + weave[0], capP[1] + weave[1], CAPS * 1.1, Math.sin(lt * 7) * .3);
    L.film(t);
    // 光圈：开场打开，结尾收到帽子上
    if (lt < .45) L.iris(W / 2, H / 2, easeOut(lt / .45) * 1200);
    if (lt > 3.35) { const k = (lt - 3.35) / .65; L.iris(capP[0], capP[1], lerp(1200, 0, easeIn(Math.min(1, k * 1.05)))); }
  }

  // ---------- 镜 9：漫画台 ----------
  const INK = '#1b1517';
  function speedLines(cx, cy, n, r0, c = INK, a = 1, seed = 0) {
    for (let i = 0; i < n; i++) { const ang = i / n * TAU + hash(i + seed) * .1, r1 = r0 + hash(i * 3 + seed) * 200; const p = new Path2D(); p.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); p.lineTo(cx + Math.cos(ang + .015) * 2400, cy + Math.sin(ang + .015) * 2400); p.lineTo(cx + Math.cos(ang - .015) * 2400, cy + Math.sin(ang - .015) * 2400); p.closePath(); X.globalAlpha = a; X.fillStyle = c; X.fill(p); X.globalAlpha = 1; }
  }
  // 漫画格：在画面里一个斜着的格子，fn 在格子里画
  function panel(poly, bg, fn) {
    const p = polyP(poly);
    X.save(); X.clip(p); rect(-100, -100, W + 200, H + 200, bg); fn(); X.restore();
    line(p, 22, '#fffaf0'); line(p, 9, INK);
  }
  function comicChar(fn) { // 角色层：加一层青色套色错位
    const c = L.layer('cm', fn);
    L.blit(c, 'none', 1);
    L.blit(c, 'saturate(0) brightness(1.6) sepia(1) hue-rotate(150deg)', .22, -6, 4, 'multiply');
  }
  function shot9(t, lt) {
    BLOOM = 0;
    rect(0, 0, W, H, '#f3e7c9'); L.dots('#e2553f', .08, 18, 3);
    const seg9 = lt < 1.25 ? 0 : lt < 2.35 ? 1 : lt < 3.2 ? 2 : 3, sl = [0, 1.25, 2.35, 3.2][seg9], k = lt - sl;
    // 每格进场：从侧面滑进 0.12 秒
    const slide = (1 - easeOut(clamp(k / .14))) * 500;
    push(); X.translate(seg9 % 2 ? -slide : slide, 0);
    if (seg9 === 0) {
      panel([[60, 60], [1860, 90], [1840, 1020], [80, 1000]], '#ffd64f', () => {
        L.dots('#e2553f', .35, 20, 6);
        speedLines(1500, 500, 70, 300, '#fffaf0', .7, 3);
        const gx = 520 + k * 380;
        comicChar(() => { for (const [C, x, o] of trio(gx, 900, 46)) toon(C, x, 900, 46, runAt(C, x, 46, o)); });
        L.cap(gx + 820, 380 + Math.sin(k * 6) * 30, CAPS * 1.2, Math.sin(k * 5) * .3);
      });
    } else if (seg9 === 1) {
      panel([[90, 70], [1830, 40], [1870, 1010], [50, 1040]], '#5fc2d6', () => {
        speedLines(1100, 420, 90, 360, INK, .8, 7);
        L.dots('#1b1517', .18, 16, 4);
        comicChar(() => { const P = M.runPose(A, (k * 2) % 1, { expr: 'angry', look: [1, 0] }); toon(A, 900 + k * 60, 1900, 150, P); });
      });
    } else if (seg9 === 2) {
      panel([[40, 90], [1880, 60], [1850, 1030], [70, 990]], '#f6a08c', () => {
        L.dots('#ffd64f', .5, 22, 7);
        speedLines(1450, 380, 60, 200, '#fffaf0', .8, 11);
        comicChar(() => { const P = { view: 'side', dir: 1, lean: .5, legN: [-20, -50], legF: [-40, -80], armN: [165, 172], armF: [140, 160], handN: 'open', handF: 'open', expr: 'shock', look: [1, -.8], noCap: true }; rotAt(700, 900, .5, () => toon(B, 700, 1250, 95, P)); });
        L.cap(1500 + Math.sin(k * 9) * 15, 330, CAPS * 2.8, -.2 + Math.sin(k * 7) * .1);
      });
    } else {
      // 三人冲破格子边框，朝镜头扑来
      const f = clamp(k / .8), z = lerp(1.1, 3.6, easeIn(f));
      panel([[100, 100], [1820, 100], [1820, 980], [100, 980]], '#ffd64f', () => { L.dots('#e2553f', .35, 20, 6); speedLines(960, 540, 90, 200, '#fffaf0', .8, 21); });
      // 碎掉的边框
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 300 + f * 1400 * (.6 + hash(i) * .6); push(); X.translate(960 + Math.cos(a) * r, 540 + Math.sin(a) * r); X.rotate(f * 6 * (hash(i + 2) - .5)); part(polyP([[-60, -12], [70, -8], [55, 14], [-50, 10]]), '#fffaf0', null, undefined, 4); pop(); }
      comicChar(() => { push(); X.translate(960, 640); X.scale(z, z); X.translate(-960, -640);
        [[A, 760, 0], [Cc, 980, 1], [B, 1180, 2]].forEach(([C, x, i]) => { const P = M.jumpPose(C, .6, 0); P.expr = 'laugh'; if (C === B) P.noCap = true; if (C === Cc) P.hairFlat = .55; toon(C, x, 900 - i * 30, 30, P); });
        pop(); });
      if (k < 2 / 24) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'difference'; X.fillStyle = '#fff'; X.fillRect(0, 0, OW, OH); X.restore(); }
    }
    pop();
    // 漫画纸张：整屏淡淡的网点
    L.dots('#1b1517', .05, 9, 1.4);
  }

  // ---------- 镜 10：设定稿台（蓝图） ----------
  const U10 = 46, G10 = 820, EDGE = 1720;
  function blueprint(t, lt, camX) {
    rect(-400, -400, W + 2400, H + 800, '#245892');
    for (let x = -400; x < 4000; x += 40) rect(x, -400, x % 200 ? 1.2 : 2.6, H + 800, 'rgba(200,225,255,.22)');
    for (let y = -400; y < H + 400; y += 40) rect(-400, y, 4400, y % 200 ? 1.2 : 2.6, 'rgba(200,225,255,.22)');
    // 地面基准线 + 尺寸标注
    curve([[-400, G10], [EDGE, G10]], 3, '#e8f2ff');
    for (let x = 0; x < EDGE; x += 300) { curve([[x, G10 + 30], [x, G10 + 70]], 2, '#e8f2ff'); curve([[x, G10 + 50], [x + 300, G10 + 50]], 1.5, '#e8f2ff', .6); }
    // 结构圆、对角线
    X.setLineDash([14, 10]);
    for (let i = 0; i < 6; i++) { const x = 200 + i * 520; line(circP(x, 300 + (i % 2) * 120, 90 + i * 8), 2, '#e8f2ff'); curve([[x - 140, 300 + (i % 2) * 120], [x + 140, 300 + (i % 2) * 120]], 1.5, '#e8f2ff'); }
    X.setLineDash([]);
  }
  function shot10(t, lt) {
    BLOOM = 0;
    const camX = lt * 200, fall = Math.max(0, lt - 3.2);
    const gx = 160 + lt * 380;
    push(); X.translate(-camX, -fall * fall * 260);
    // 纸外：深色桌面
    rect(-400, -400, 6000, H + 2000, '#2c2622');
    push(); X.translate(10, 14); rect(-400, -400, EDGE + 400, H + 600, 'rgba(0,0,0,.4)'); pop();
    X.save(); X.beginPath(); X.rect(-400, -400, EDGE + 400, H + 600); X.clip(); blueprint(t, lt, camX); X.restore();
    // 人物：线稿，左边一截正在被「上色」
    const wipe = (lt - .5) * 380 - camX + 200;
    const layer = L.layer('bp', () => {
      for (const [C, x, o] of trio(gx, G10, U10)) {
        const off = Math.max(0, x - EDGE + 60);
        if (off <= 0) toon(C, x, G10, U10, runAt(C, x, U10, o));
        else { const d = off / 520, y = G10 + d * d * 900; rotAt(x, y - 200, d * 2, () => { const P = M.jumpPose(C, .32, 0); Object.assign(P, o, { expr: 'shock' }); toon(C, x, y, U10, P); }); }
        // 头上的结构圆
        X.setLineDash([10, 8]); line(circP(x + 30, G10 - (C.leg + C.torso) * U10 - 80, 110), 2.5, '#1b1517'); X.setLineDash([]);
      }
    });
    pop();
    L.blit(L.toLine(layer, wipe), 'none');
    const cx = gx + 780 - camX, cy = 360 + Math.sin(lt * 5) * 30 + (cx > EDGE - camX ? Math.pow(lt - 2.6, 2) * 600 : 0) - fall * fall * 260;
    L.cap(cx, cy, CAPS * 1.2, Math.sin(lt * 5) * .3);
    // 结尾：整个画面开始像素化（接 8-bit）
    if (lt > 3.55) { const f = Math.round(lerp(2, 12, (lt - 3.55) / .45)); const c = L.layer('pxs', () => { X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(outC, 0, 0); }); L.pixel(c, f, 0); }
  }

  // ---------- 镜 11：8-bit 台 ----------
  const U11 = 32, G11 = 860;
  const BLOCKS = [[640, 260, 3], [1360, 220, 4], [2160, 260, 3], [2700, 240, 2]];
  function bit8(t, lt, camX) {
    rect(-100, -100, W + 4000, H + 200, '#78b8f0');
    for (let i = 0; i < 6; i++) { const x = i * 700 - camX * .4 % 700; part(smooth([[x - 260, G11], [x - 130, G11 - 220], [x, G11 - 300], [x + 130, G11 - 220], [x + 260, G11]]), '#57b65a', null, undefined, 4); }
    for (let i = 0; i < 6; i++) { const x = 300 + i * 620 - camX * .2; const cl = new Path2D(); cl.roundRect(x, 140 + (i % 2) * 80, 220, 60, 30); flat(cl, '#ffffff'); }
    push(); X.translate(-camX, 0);
    for (let x = -200; x < 4200; x += 80) for (let y = G11; y < H + 80; y += 80) { rect(x, y, 80, 80, '#c56a2c'); rect(x + 4, y + 4, 72, 34, '#e08a45'); rect(x + 4, y + 42, 34, 34, '#e08a45'); rect(x + 42, y + 42, 34, 34, '#e08a45'); }
    for (const [bx, by, n] of BLOCKS) for (let i = 0; i < n; i++) { rect(bx + i * 80, by, 80, 80, '#a0522d'); rect(bx + i * 80 + 6, by + 6, 68, 68, '#f2a65a'); rect(bx + i * 80 + 30, by + 30, 20, 20, '#a0522d'); }
    // 出口：一块发光的屏幕
    const ex = 3150; const sp = new Path2D(); sp.roundRect(ex, 420, 260, 220, 30); flat(sp, '#2b2233'); const sc = new Path2D(); sc.roundRect(ex + 24, 444, 212, 172, 22); flat(sc, (Math.floor(t * 12) % 2) ? '#ffffff' : '#c8f0ff');
    pop();
  }
  function shot11(t, lt) {
    BLOOM = 0;
    const gx = 260 + lt * 720, camX = Math.max(0, Math.round((gx - 700) / 8) * 8);
    const layer = L.layer('b8', () => {
      bit8(t, lt, camX);
      push(); X.translate(-camX, 0);
      trio(gx, G11, U11).forEach(([C, x, o], i) => {
        const jt = lt - (1.0 + i * .12); let P;
        if (jt > 0 && jt < 1.22) { P = M.jumpPose(C, jt, (x / stride(C, U11)) % 1); Object.assign(P, o); if (P.expr === 'angry' && jt > .3) P.expr = 'laugh'; }
        else P = runAt(C, x, U11, o);
        const xx = x > 3200 ? x : x, enter = clamp((x - 3150) / 200);
        if (enter >= 1) return;
        push(); X.translate(xx, G11); X.scale(1 - enter * .8, 1 - enter * .8); toon(C, 0, 0, U11, P); pop();
      });
      const cx = Math.min(gx + 760, 3280); L.cap(cx, cx >= 3280 ? 530 : 360 + Math.sin(lt * 6) * 40, CAPS * (cx >= 3280 ? .6 : 1.1), 0);
      pop();
    });
    const f = lt < .35 ? Math.round(lerp(12, 8, lt / .35)) : 8;
    L.pixel(layer, f, 6);
    // 结尾：出口屏幕的白光吞掉画面
    if (lt > 3.5) rect(0, 0, W, H, '#fffaf0', easeIn((lt - 3.5) / .5));
  }

  window.CH = { shot7, shot8, shot9, shot10, shot11 };
  shots([[17.6, shot7], [19.2, shot8], [23.2, shot9], [27.2, shot10], [31.2, shot11]]);
})();
