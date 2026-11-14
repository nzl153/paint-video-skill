// 动作：跑步循环 + 起跳（蓄力→起跳→空中→落地缓冲）
// 角色从 design.js 拿（挂在 window.CAST 上）
(() => {
  const { A, B, Cc } = window.CAST;
  const RUN_T = .5; // 一个跑步周期（两步）多少秒

  // 跑步：ph 0..1。腿用角度驱动；身体高度由「最低那只脚刚好踩地」反算，脚就不会陷地或悬空
  function runPose(C, ph, o = {}) {
    const leg = p => {
      const a = p * TAU, th = 20 + 45 * Math.sin(a);
      const bend = 12 + 100 * Math.max(0, Math.cos(a)) + 30 * Math.max(0, -Math.sin(a));
      return [th, th - bend];
    };
    const LN = leg(ph), LF = leg(ph + .5), s = Math.sin(ph * TAU);
    const arm = k => { const up = 5 - 55 * k; return [up, up + 88]; };
    const P = Object.assign({
      view: 'side', dir: 1, lean: .24, legN: LN, legF: LF, armN: arm(s), armF: arm(-s),
      handN: 'fist', handF: 'fist', expr: 'grin', look: [1, 0], ph, hairSw: Math.sin(ph * TAU * 2) * .12,
    }, o);
    footPlant(C, P, .32 * Math.max(0, -Math.cos(ph * TAU * 2)));
    return P;
  }
  // 由腿的角度算鞋底离地多少，补成 bob（离地 >0 时是腾空）
  function shoeTilt([th, sh]) { return -sh * D * (sh < 0 ? .75 : .35); }
  // 鞋底最低点：踝点往下一个 footH，再加上鞋子倾斜后脚尖或脚跟往下戳的那一截
  function soleY(C, L) {
    const [th, sh] = L, lg = (C.leg - C.footH) / 2, tl = Math.sin(shoeTilt(L));
    return -C.leg + lg * (Math.cos(th * D) + Math.cos(sh * D)) + C.footH + .12 + Math.max(0, tl * .9, -tl * .5);
  }
  function footPlant(C, P, air = 0) {
    P.bob = -Math.max(soleY(C, P.legN), soleY(C, P.legF)) - air;
    P.tiltN = shoeTilt(P.legN); P.tiltF = shoeTilt(P.legF);
  }
  // 支撑脚往后蹬的速度（单位/秒）= 地面该往后滚的速度
  function groundSpeed(C) {
    const lg = (C.leg - C.footH) / 2, fx = p => { const P = runPose(C, p); return lg * (Math.sin(P.legN[0] * D) + Math.sin(P.legN[1] * D)); };
    const d = .01; return (fx(.5 - d) - fx(.5 + d)) / (2 * d * RUN_T);
  }

  // 起跳关键帧（秒，相对起跳开始）
  const JUMP = [
    [0, null],                                                                                                       // 从跑步姿势出发
    [.16, { legN: [62, -48], legF: [55, -55], armN: [-70, -30], armF: [-60, -20], lean: .42, expr: 'grin', sy: .9 }],   // 蓄力下蹲
    [.3, { legN: [-8, -14], legF: [-18, -30], armN: [-35, -5], armF: [150, 160], lean: .1, expr: 'shock', sy: 1.12, handN: 'open', handF: 'fist' }], // 蹬地拉长
    [.6, { legN: [85, -10], legF: [70, -40], armN: [-55, -25], armF: [125, 150], lean: .05, expr: 'laugh', sy: 1, handN: 'open', handF: 'fist' }],   // 空中收腿
    [.9, { legN: [40, -10], legF: [25, -20], armN: [-20, 40], armF: [80, 110], lean: .15, expr: 'grin', sy: 1 }],        // 下落伸腿
    [1.0, { legN: [58, -50], legF: [50, -55], armN: [40, 95], armF: [25, 80], lean: .32, expr: 'grin', sy: .86 }],      // 落地缓冲
    [1.22, null],                                                                                                    // 回到跑步
  ];
  const AIR = [.3, .95], JH = 4.2; // 腾空区间和最高点（单位）
  const lerpArr = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  function jumpPose(C, jt, ph) {
    const run = runPose(C, ph);
    let i = 0; while (i < JUMP.length - 2 && jt >= JUMP[i + 1][0]) i++;
    const [t0, k0] = JUMP[i], [t1, k1] = JUMP[i + 1], k = ease((jt - t0) / (t1 - t0));
    const a = k0 || run, b = k1 || run, P = Object.assign({}, run);
    for (const key of ['legN', 'legF', 'armN', 'armF']) P[key] = lerpArr(a[key], b[key], k);
    P.lean = lerp(a.lean, b.lean, k);
    P.sy = lerp(a.sy ?? 1, b.sy ?? 1, k);
    P.expr = (k < .5 ? a : b).expr || 'grin'; P.handN = (k < .5 ? a : b).handN || 'fist'; P.handF = (k < .5 ? a : b).handF || 'fist';
    const u = clamp((jt - AIR[0]) / (AIR[1] - AIR[0])), air = jt > AIR[0] && jt < AIR[1] ? 4 * u * (1 - u) * JH : 0;
    footPlant(C, P, air);
    P.air = air;
    return P;
  }

  // 压扁拉长：以脚下为原点缩放，体积大致守恒
  function drawSquash(C, x, y, u, P) {
    const sy = P.sy || 1, sx = 1 / Math.sqrt(sy);
    push(); X.translate(x, y); X.scale(sx, sy); toon(C, 0, 0, u, P); pop();
  }

  // 一条跑道：地面虚线按支撑脚的速度往后滚
  function lane(C, x0, w, u, bg, t, jumpAt) {
    push(); X.beginPath(); X.rect(x0, 0, w, H); X.clip();
    rect(x0, 0, w, H, bg);
    // 远景：90 年代那种一排排几何小山和云，慢速视差
    const v = groundSpeed(C) * u, gy = 880;
    for (let i = -1; i < 6; i++) {
      const xx = x0 + ((i * 260 - t * v * .25) % (w + 260) + w + 260) % (w + 260) - 130;
      fill(ellP(xx, gy - 40, 150, 110), mix(bg, '#ffffff', .25));
    }
    for (let i = -1; i < 4; i++) {
      const xx = x0 + ((i * 230 + 80 - t * v * .1) % (w + 230) + w + 230) % (w + 230) - 100;
      const cl = new Path2D(); cl.roundRect(xx, 170 + (i % 2) * 70, 140, 34, 17); flat(cl, mix(bg, '#ffffff', .55));
    }
    rect(x0, gy, w, H - gy, mix(bg, '#000000', .12));
    rect(x0, gy, w, 6, OL);
    for (let i = -1; i < 12; i++) {
      const xx = x0 + ((i * 90 - t * v) % (w + 90) + w + 90) % (w + 90) - 45;
      rect(xx, gy + 40, 46, 8, mix(bg, '#000000', .22));
      rect(xx + 30, gy + 110, 30, 7, mix(bg, '#000000', .2));
    }
    const ph = (t / RUN_T) % 1, jt = t - jumpAt;
    const P = jt > 0 && jt < JUMP[JUMP.length - 1][0] ? jumpPose(C, jt, ph) : runPose(C, ph);
    const cx = x0 + w / 2 - 20;
    const sh = clamp(1 - (P.air || 0) / 7, .4, 1);
    fill(ellP(cx + 10, gy + 4, 120 * sh, 16 * sh), '#000', .18);
    drawSquash(C, cx, gy, u, P);
    pop();
    X.lineWidth = 8; X.strokeStyle = OL; X.strokeRect(x0, 4, w, H - 8);
  }

  window.MOTION = { runPose, jumpPose, groundSpeed, drawSquash, footPlant, RUN_T, JUMP };
  LOOPS.motion = t => {
    BLOOM = 0;
    lane(A, 0, 640, 50, '#8fd0c8', t, 1.5);
    lane(B, 640, 640, 56, '#f3c55c', t, 2.0);
    lane(Cc, 1280, 640, 50, '#f29c8c', t, 2.5);
  };
  LOOPS.motion.len = 4.5;
})();
