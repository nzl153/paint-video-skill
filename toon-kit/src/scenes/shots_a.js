// 第 1–6 镜：街上。时间按 150 BPM，一拍 0.4 秒
(() => {
  const { A, B, Cc } = window.CAST, S = window.STREET, L = window.LIB, M = window.MOTION;
  const GY = S.GY, U = 40, BX = S.LOC.bench, WX = S.LOC.wall, HX = S.LOC.hydrant;

  // 绕某点整体转动（扑、摔）
  const rotAt = (px, py, a, fn) => { push(); X.translate(px, py); X.rotate(a); X.translate(-px, -py); fn(); pop(); };
  const planted = (C, P, air = 0) => { M.footPlant(C, P, air); return P; };
  // 跑步：按世界位移推进步态，脚就钉在地上
  const STRIDE = new Map();
  const stride = C => { if (!STRIDE.has(C)) STRIDE.set(C, M.groundSpeed(C) * M.RUN_T * U); return STRIDE.get(C); };
  const runAt = (C, x, o = {}) => M.runPose(C, ((x / stride(C)) % 1 + 1) % 1, o);

  // 斑仔瘫坐在长椅上打瞌睡（正面），帽檐压着眼睛
  const CAPS = 46, SEAT = 2.95;
  function sitting(expr, jolt = 0) {
    toon(B, BX, GY, U, { view: 'front', bob: B.leg - SEAT - jolt, legN: [12, 4], legF: [16, 8], armN: [100, 72], armF: [100, 72], handN: 'open', handF: 'open', expr, noCap: true, look: [0, 0] });
  }
  const FACE_W = [BX, GY - (B.leg + B.torso - (B.leg - SEAT)) * U - 1.55 * U];
  function snot(r) { if (r <= 0) return; const x = FACE_W[0] + 10 + r * .6, y = FACE_W[1] + 20 + r * .3; part(circP(x, y, r), 'rgba(190,235,245,.8)', null, undefined, 1.5); fill(circP(x - r * .35, y - r * .35, r * .22), '#ffffff', .9); }
  // ---------- 镜 1：电视开机，推进屏幕 ----------
  const K1 = [[0, BX + 260, 560, .95, 0], [1.0, BX + 240, 560, .95, 0], [3.2, BX + 10, 640, 1.65, 0]];
  function shot1(t, lt) {
    BLOOM = 0;
    const c = L.keys(lt, K1), k = ease(seg(lt, .9, 2.5)), sc = lerp(.6, 1.12, k);
    push(); X.translate(W / 2, H / 2); X.scale(sc, sc); X.translate(-W / 2, -H / 2);
    const scr = new Path2D(); scr.roundRect(0, 0, W, H, 60 / sc);
    X.save(); X.clip(scr);
    push(); L.cam(c); S.draw(c[0], c[1], t); sitting('sleep'); L.cap(FACE_W[0], FACE_W[1] - 14, CAPS, 0, 1); snot(9 + 8 * Math.sin(lt * 4)); L.leaves(t, 2.55, BX - 900, 380); pop();
    L.windLines(t, 2.5, 380);
    if (lt < .62) L.noise(t, lt < .12 ? 0 : clamp(1.2 - (lt - .12) * 1.6));
    if (lt < .12) { rect(0, 0, W, H, '#000'); const w = W * easeOut(lt / .12); rect(W / 2 - w / 2, H / 2 - 3, w, 6, '#e8fbff'); }
    L.scan(.1 * (1 - k * .7));
    X.restore();
    // 电视外壳 + 屋里
    const room = new Path2D(); room.rect(-W * 2, -H * 2, W * 5, H * 5); room.roundRect(0, 0, W, H, 60 / sc);
    X.fillStyle = '#3d2a3a'; X.fill(room, 'evenodd');
    const bez = new Path2D(); bez.roundRect(-110, -100, W + 220, H + 200, 90); bez.roundRect(0, 0, W, H, 60 / sc);
    X.fillStyle = '#9a6038'; X.fill(bez, 'evenodd'); X.lineWidth = 8; X.strokeStyle = '#2b2233'; X.stroke(bez);
    for (let i = 0; i < 9; i++) curve([[-90, -70 + i * 150], [W / 2, -60 + i * 150 + Math.sin(i) * 20], [W + 90, -70 + i * 150]], 3, '#7d4a2a', .5);
    part(circP(W + 50, H * .3, 30), '#d8c9a8', null, undefined, 3); part(circP(W + 50, H * .55, 30), '#d8c9a8', null, undefined, 3);
    pop();
  }

  // ---------- 镜 2：近景，帽子被掀走，眼睛弹开 ----------
  const K2 = [[0, FACE_W[0], FACE_W[1] + 10, 2.5, 0], [.32, FACE_W[0], FACE_W[1] + 5, 2.58, 0], [.62, FACE_W[0] + 150, FACE_W[1] - 150, 2.3, 0, 'out'], [.8, FACE_W[0], FACE_W[1] + 10, 2.95, 0, 'over'], [1.6, FACE_W[0], FACE_W[1] + 10, 3.05, 0]];
  function shot2(t, lt) {
    BLOOM = 0;
    const c = L.keys(lt, K2), sh = L.shake(lt, [[.72, 14, .3]]);
    const lift = seg(lt, .25, .9), awake = lt > .72;
    push(); L.cam(c, sh); S.draw(c[0], c[1], t);
    sitting(awake ? 'shock' : 'sleep', awake ? .6 * Math.max(0, 1 - (lt - .72) * 5) : 0);
    snot(lt < .72 ? 9 + 8 * Math.sin(lt * 4) : 0);
    if (lt > .72 && lt < .82) { const r = (lt - .72) * 500; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; fill(circP(FACE_W[0] + 25 + Math.cos(a) * r, FACE_W[1] + 30 + Math.sin(a) * r, 3), 'rgba(190,235,245,.9)'); } }
    L.cap(FACE_W[0] + easeIn(lift) * 600, FACE_W[1] - 14 - easeOut(lift) * 420, CAPS, lift * 4.2, 1);
    L.leaves(t, 2.55, BX - 900, 380);
    pop();
    L.windLines(t, 2.5, 380);
    L.autoSmear(lt, K2);
  }

  // ---------- 镜 3：斑仔扑帽子 → 定格 → 脸着地 → 追 ----------
  const F3 = .8;
  const K3 = [[0, BX + 200, 600, 1, 0], [.35, BX + 260, 590, 1, 0], [.8, BX + 420, 500, 1.04, 0, 'out'], [1.12, BX + 520, 560, 1.04, 0], [1.38, BX + 560, 560, 1.04, 0], [1.6, BX + 1500, 560, 1.04, 0, 'in']];
  const cap3 = at => [BX + 800 + at * 260, 330 + Math.sin(at * 5) * 30, Math.sin(at * 4) * .35];
  function hero3(at) {
    // at 0–.35 蹲在椅子上蓄力；.35–.8 扑出去；.8–1.15 掉下来；1.15–1.3 脸着地；1.3– 爬起来跑
    if (at < .35) {
      const k = ease(at / .35), P = planted(B, { view: 'side', dir: 1, lean: lerp(.2, .55, k), legN: [lerp(40, 75, k), lerp(-20, -60, k)], legF: [lerp(30, 65, k), lerp(-30, -70, k)], armN: [lerp(0, -70, k), lerp(20, -30, k)], armF: [lerp(10, -60, k), lerp(30, -20, k)], handN: 'fist', handF: 'fist', expr: 'angry', look: [1, -.6], noCap: true, ph: .2, sy: lerp(1, .9, k) });
      M.drawSquash(B, BX + 120, GY - 118, U, P); return;
    }
    if (at < 1.15) {
      const k = (at - .35) / .8, x = lerp(BX + 140, BX + 820, k), y = GY - 118 - Math.sin(Math.min(k, 1) * Math.PI * .8) * 380 + (k > .56 ? (k - .56) * (k - .56) * 900 : 0);
      const ang = lerp(.25, 1.25, ease(k)), hip = [x, y - B.leg * U];
      const reach = k < .56 ? { armN: [175, 178], armF: [160, 170], handN: 'open', handF: 'open', expr: 'shock' } : { armN: [150, 120], armF: [200, 230], handN: 'open', handF: 'open', expr: 'shock' };
      rotAt(hip[0], hip[1], ang, () => toon(B, x, y, U, Object.assign({ view: 'side', dir: 1, lean: 0, legN: [-20, -35], legF: [-35, -60], look: [1, -.5], noCap: true, ph: k }, reach)));
      return;
    }
    if (at < 1.32) { // 脸着地：整个人横着压扁，屁股翘着
      const k = (at - 1.15) / .17, x = BX + 820, sq = 1 - .25 * Math.sin(Math.min(1, k * 1.5) * Math.PI);
      rotAt(x, GY - 30, 1.45, () => { push(); X.translate(x, GY - 30); X.scale(1, sq); toon(B, 0, 0, U, { view: 'side', dir: 1, legN: [-30, -80], legF: [-50, -100], armN: [170, 175], armF: [160, 175], handN: 'open', handF: 'open', expr: 'sleep', noCap: true }); pop(); });
      return;
    }
    const x = BX + 820 + (at - 1.32) * 1400;
    toon(B, x, GY, U, runAt(B, x, { expr: 'angry', noCap: true, look: [1, -.3] }));
  }
  function scene3(t, at, lt) {
    const c = L.keys(at < F3 ? at : at, K3), sh = L.shake(at, [[1.15, CAPS, .38]]);
    push(); L.cam(c, sh); S.draw(c[0], c[1], t);
    hero3(at);
    const [cx, cy, cr] = cap3(at); L.cap(cx, cy, CAPS, cr);
    if (at > 1.15 && at < 1.45) { // 落地的尘土
      const k = (at - 1.15) / .3; for (let i = 0; i < 6; i++) { const a = Math.PI + i / 5 * Math.PI; fill(circP(BX + 820 + Math.cos(a) * k * 160, GY - 10 + Math.sin(a) * k * 50, 26 * (1 - k)), '#f3e6c8', .9); }
    }
    pop();
    L.autoSmear(at, K3);
  }
  function shot3(t, lt) {
    BLOOM = 0;
    const c = L.keys(F3, K3);
    const [hx, hy] = L.toScreen(c, BX + 600, 270);
    L.freeze(lt, F3, at => scene3(t, at, lt), () => { push(); L.cam(c); hero3(F3); pop(); },
      { name: '斑仔', col: ['#f4c35a', '#e2553f'], bg: ['#f3c55c', '#f7d98a'], fx: hx, fy: hy, zoom: 1.9, cx: 760, cy: 480, nx: 1380, ny: 830 });
  }

  // ---------- 镜 4：阿飞耍酷接帽 → 定格 → 被撞 ----------
  const F4 = .8;
  const K4 = [[0, WX - 380, 560, 1.0, 0], [.22, WX + 40, 560, 1.0, 0, 'over'], [.8, WX + 40, 520, 1.12, 0, 'lin'], [.95, WX + 40, 520, 1.12, 0], [1.1, WX + 60, 540, 1.08, .14, 'out'], [1.6, WX + 600, 560, 1.0, .02, 'in']];
  function afei(at) {
    const hit = at > .95, flat = clamp((at - .95) / .08);
    if (at > 1.15) { const x = WX + (at - 1.15) * 1500 * (at - 1.15 + .4); toon(Cc, x, GY, U, runAt(Cc, x, { expr: 'angry', hairFlat: .55, look: [1, 0] })); return; }
    const catching = at > .62;
    const P = { view: 'front', expr: hit ? 'shock' : 'smirk', lid: hit ? 0 : .4, look: hit ? [-.6, -.3] : [.7, 0], legN: [4, 2], legF: [-14, -4], hairFlat: flat * .55,
      armF: [150, 212], handF: 'grab', armN: catching ? [lerp(10, 98, ease((at - .62) / .1)), lerp(-10, 102, ease((at - .62) / .1))] : [12, -18], handN: catching ? 'grab' : 'open' };
    if (hit) { P.armN = [120, 160]; P.armF = [60, 30]; P.handN = 'open'; P.handF = 'open'; }
    push(); if (hit) { X.translate(WX, GY); X.rotate(.18 * Math.sin(clamp((at - .95) / .2) * Math.PI)); X.translate(-WX, -GY); }
    toon(Cc, WX, GY, U, P); pop();
    // 梳子
    if (!hit) { const hw = Cc.last.wF; push(); X.translate(hw[0] + 6, hw[1] - 18); X.rotate(-.5 + Math.sin(at * 14) * .25); part(new Path2D('M-34 -6 h68 v12 h-68z'), '#2f6fb0', null, undefined, 1.5); for (let i = 0; i < 9; i++) rect(-30 + i * 7, 6, 3, 10, '#2f6fb0'); pop(); }
  }
  const handN4 = [WX - 4.1 * U, GY - 7.0 * U];
  function cap4(at) {
    if (at < .62) { const k = at / .62; return [lerp(WX - 900, handN4[0], k), lerp(260, handN4[1], k) - Math.sin(k * Math.PI) * 80, k * 6]; }
    if (at < .95) return [handN4[0], handN4[1] - 10, 0];
    const k = at - .95; return [handN4[0] + k * 900, handN4[1] - k * 900 + k * k * 600, k * 9];
  }
  function scene4(t, at) {
    const c = L.keys(at, K4), sh = L.shake(at, [[.95, 32, .4]]);
    push(); L.cam(c, sh); S.draw(c[0], c[1], t);
    afei(at);
    const [kx, ky, kr] = cap4(at); L.cap(kx, ky, CAPS, kr);
    if (at > .82) { // 斑仔横着飞进来撞上
      const k = (at - .82) / .13, x = k < 1 ? lerp(WX - 900, WX - 80, k) : WX - 80 + (at - .95) * 1700, y = k < 1 ? GY - 330 : GY - 330 + (at - .95) * (at - .95) * 3000;
      if (y < GY - 40) rotAt(x, y, 1.35, () => toon(B, x, y, U, { view: 'side', dir: 1, legN: [-20, -40], legF: [-40, -70], armN: [175, 178], armF: [165, 172], handN: 'open', handF: 'open', expr: 'shock', noCap: true }));
      else { const xx = x; toon(B, xx, GY, U, runAt(B, xx, { expr: 'angry', noCap: true })); }
    }
    if (at > .95 && at < 1.2) { const k = (at - .95) / .25; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; curve([[WX + Math.cos(a) * 60, GY - 12 * U + Math.sin(a) * 60], [WX + Math.cos(a) * (60 + k * 160), GY - 12 * U + Math.sin(a) * (60 + k * 160)]], 8 * (1 - k), '#fffaf0'); } }
    pop();
    L.autoSmear(at, K4);
  }
  function shot4(t, lt) {
    BLOOM = 0;
    const c = L.keys(F4, K4), [hx, hy] = L.toScreen(c, WX, GY - 10 * U);
    L.freeze(lt, F4, at => scene4(t, at), () => { push(); L.cam(c); afei(F4); const [kx, ky, kr] = cap4(F4); L.cap(kx, ky, CAPS, kr); pop(); },
      { name: '阿飞', col: ['#f6a08c', '#3a8a57'], bg: ['#f29c8c', '#f6b6a8'], fx: hx, fy: hy, zoom: 1.75, cx: 1180, cy: 470, nx: 470, ny: 900 });
  }

  // ---------- 镜 5：豆豆在消防栓上系鞋带 → 起跑定格 ----------
  const F5 = 1.2;
  const K5 = [[0, HX - 120, 690, 1.18, 0], [.15, HX - 60, 690, 1.18, 0], [.6, HX + 260, 680, 1.15, 0, 'io'], [.95, HX + 60, 680, 1.22, 0, 'over'], [1.2, HX + 80, 650, 1.38, 0, 'out'], [1.25, HX + 90, 650, 1.38, 0], [1.6, HX + 1100, 640, 1.2, 0, 'in']];
  function doudou(at) {
    const seat = GY - 104;
    if (at < .75) { // 坐着系鞋带，抬头看两人跑过
      const up = ease(seg(at, .35, .55)), P = { view: 'side', dir: 1, lean: lerp(.75, .1, up), legN: [88, 2], legF: [80, -6], armN: up ? [lerp(10, -10, up), lerp(0, 60, up)] : [10, 0], armF: [lerp(25, 15, up), lerp(10, 80, up)], handN: 'grab', handF: 'grab', expr: at > .55 ? 'grin' : 'grin', look: at < .35 ? [.4, 1] : [lerp(.2, 1, seg(at, .35, .6)), -.1] };
      P.bob = 0; toon(A, HX - 30, seat + A.leg * U - 6, U, P); return;
    }
    if (at < 1.2) { // 站起来 → 蹲成起跑姿势
      const k = ease(seg(at, .8, 1.15));
      const P = planted(A, { view: 'side', dir: 1, lean: lerp(.05, .75, k), legN: [lerp(5, 75, k), lerp(2, -10, k)], legF: [lerp(-5, -25, k), lerp(-5, -75, k)], armN: [lerp(10, -70, k), lerp(5, -40, k)], armF: [lerp(10, 50, k), lerp(5, 110, k)], handN: 'fist', handF: 'fist', expr: k > .5 ? 'angry' : 'grin', look: [1, 0], sy: lerp(1, .92, k) });
      M.drawSquash(A, HX + 40, GY, U, P); return;
    }
    const k = at - 1.2, x = HX + 40 + k * k * 9000;
    toon(A, x, GY, U, runAt(A, x, { expr: 'angry', look: [1, 0], lean: .35 }));
  }
  function scene5(t, at) {
    const c = L.keys(at, K5);
    push(); L.cam(c); S.draw(c[0], c[1], t);
    // 斑仔、阿飞从她身后跑过，帽子飘在前面
    if (at < .75) {
      const bx = HX - 900 + at * 2900, cx2 = bx - 260;
      L.cap(bx + 420, 360 + Math.sin(at * 6) * 25, CAPS, at * 3);
      toon(B, bx, GY - 28, U * .9, runAt(B, bx, { expr: 'angry', noCap: true }));
      toon(Cc, cx2, GY - 28, U * .9, runAt(Cc, cx2, { expr: 'angry', hairFlat: .55 }));
    }
    doudou(at);
    if (at > 1.2 && at < 1.6) { const k = (at - 1.2) / .4; for (let i = 0; i < 7; i++) fill(circP(HX - i * 50 - k * 80, GY - 20 - (i % 3) * 30 - k * 40, 34 * (1 - k * .6) + i * 3), '#f3e6c8', .9 * (1 - k)); }
    pop();
    L.autoSmear(at, K5);
  }
  function shot5(t, lt) {
    BLOOM = 0;
    const c = L.keys(F5, K5), [hx, hy] = L.toScreen(c, HX + 110, GY - 5.2 * U);
    L.freeze(lt, F5, at => scene5(t, at), () => { push(); L.cam(c); doudou(F5); pop(); },
      { name: '豆豆', col: ['#8fe0d2', '#e2553f'], bg: ['#8fd0c8', '#b6e3dc'], fx: hx, fy: hy, zoom: 1.45, cx: 700, cy: 520, nx: 1400, ny: 830 });
  }

  // ---------- 镜 6：横向跟拍三人狂奔，镜头超过他们露出电器行 ----------
  const V6 = 520, X6 = S.LOC.shop - 380 - V6 * 3.2;
  function shot6(t, lt) {
    BLOOM = 0;
    const g = X6 + V6 * lt, over = easeIn(seg(lt, 2.2, 3.2)) * 520;
    const c = [g + 300 + over, 600 + Math.sin(lt * TAU / M.RUN_T * 2) * 5, 1.12, 0];
    push(); L.cam(c); S.draw(c[0], c[1], t);
    L.cap(g + 640 + Math.sin(lt * 3) * 30, 330 + Math.sin(lt * 5) * 40, CAPS, lt * 3);
    const xs = [[B, g - 330, { noCap: true, expr: 'angry' }], [Cc, g, { hairFlat: .55, expr: 'angry' }], [A, g + 330, { expr: 'grin' }]];
    for (const [C, x, o] of xs) toon(C, x, GY, U, runAt(C, x, o));
    pop();
    if (lt < .1) L.smear(-500 * (1 - lt / .1), 0);
    // 镜头加速超车时也抹一点
    if (lt > 2.4) L.smear(-(lt - 2.4) * 500, 0);
  }

  shots([[0, shot1], [3.2, shot2], [4.8, shot3], [8.0, shot4], [11.2, shot5], [14.4, shot6]]);
})();
