// film.js：《一圈》全片时间线。一切按小节（barAt）写，配乐改速度画面自己跟着走。
(() => {
  const S = SEASON, K = (b, tab) => kf(b, tab), L = linear, tb = b => beatT(b * 3);
  // 角色层转过的距离：速度(px/秒)按小节给，火旺转得快
  const VB = [[0, 0, L], [11.2, 0, L], [11.21, 560, L], [12, 600, L], [28, 640, L], [44, 720, L], [58, 700, L], [59.95, 440, L], [60, 300, L], [63.4, 150, L], [64.3, 0, L], [75.99, 0, L], [76, 880, L], [120, 880, L]];
  const N = Math.ceil((SONG_LEN + 8) * 60), SCR = new Float32Array(N + 2);
  for (let i = 1; i <= N + 1; i++) SCR[i] = SCR[i - 1] + K(barAt((i - .5) / 60), VB) / 60;
  const scrollAt = t => { const x = clamp(t * 60, 0, N), i = Math.floor(x); return lerp(SCR[i], SCR[i + 1], x - i); }, scrollBar = b => scrollAt(tb(b));
  const integ = (fn, a, b, n = 60) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += fn(a + (i + .5) * h) * h; return s; };

  const FIRE = [[11, .95], [36, .9], [44, 1.1], [56, 1.05], [58, .8], [60, .55], [64, .32], [68, .15], [73.95, .15, L], [74.25, 1.5, easeOut], [76, 1.3], [90, 1.25]];
  const GLOW = [[11, 1], [35.9, 1], [36.4, .84], [43.9, .82], [44, 1.08, L], [56.5, 1.02], [60, .8], [64, .68], [68, .54], [73.95, .56, L], [74.3, 1.2, easeOut], [76, 1.15]];
  const CAM = [[11.4, [1, 0, 0]], [13.2, [1, 0, 0]], [14.5, [1.08, 0, 0]], [19.6, [1.08, 0, 0]], [20.6, [1.55, -250, 0]], [23.5, [1.6, -250, 0]], [24.6, [1, 0, 0]],
    [27.5, [1.05, 0, 0]], [31.5, [1.1, 0, 0]], [32.6, [1.5, 600, 0]], [35.99, [1.55, 620, 0]], [36, [1.3, -220, 0], L], [39.99, [1.38, -240, 0]], [40, [1, 0, 0], L], [43.99, [1.1, 0, 0]],
    [44, [1.04, 0, 0], L], [47.4, [1.08, 0, 0]], [48.2, [1.5, -260, 0]], [49.6, [1.52, -260, 0]], [50.3, [1, 0, 0]], [51.5, [1, 0, 0]], [52.1, [1.7, -330, 20]], [53.5, [1.75, -330, 20]], [54.6, [1, 0, 0]], [57.5, [1.05, 0, 0]], [59.99, [1.12, 0, 0]],
    [60, [1.25, -200, 0], L], [64.99, [1.35, -260, 0]], [65, [1.22, -150, 0], L], [67.7, [1.3, 280, 0]], [69.9, [1.62, 465, 10]], [71.2, [1.28, -40, 0]], [73.2, [1.5, 335, 0]], [74, [1.75, 385, 10]], [75.99, [1.55, 365, 0]],
    [76, [1.6, 0, 0], L], [79.4, [1.5, 0, 0]], [80.6, [1, 0, 0]], [120, [1, 0, 0]]];
  const STRIKES = [36, 40, 43.75];
  const flash = b => { let f = 0; for (const s of STRIKES) { const d = b - s; if (d >= 0 && d < 1) f += Math.exp(-d * 9) + (d > .13 ? .7 * Math.exp(-(d - .13) * 14) : 0); } return Math.min(1, f); };
  const CYC = [S.spring, S.summer, S.autumn, S.winter];
  function seasons(b) {
    if (b < 27.2) return [S.spring, null, 0]; if (b < 28.5) return [S.spring, S.summer, ease(seg(b, 27.2, 28.5))];
    if (b < 35.95) return [S.summer, null, 0]; if (b < 36.4) return [S.summer, S.storm, seg(b, 35.95, 36.4)];
    if (b < 44) return [S.storm, null, 0]; if (b < 57.4) return [S.autumn, null, 0]; if (b < 60) return [S.autumn, S.winter, ease(seg(b, 57.4, 60))];
    if (b < 76) return [S.winter, null, 0];
    const q = (b - 76) / 2, i = Math.floor(q), p = q - i; return [CYC[i % 4], CYC[(i + 1) % 4], ease(seg(p, .7, 1))];
  }
  const GAP0 = scrollBar(52.6) - 330 - 260, GAP = [GAP0, GAP0 + 520], S60 = scrollBar(60), S534 = scrollBar(53.4);

  // 灯里的一帧：把平面画好、卷上画面（不做最后一道）。o.proj：这是给墙上投影用的
  function inside(t, b, o = {}) {
    const [A, Bs, k] = seasons(b), scroll = o.proj ? scrollAt(t) * .16 : scrollAt(t);
    LAMP.scroll = scroll; LAMP.fire = K(b, FIRE); LAMP.glow = K(b, GLOW); LAMP.flash = flash(b) * .75; LAMP.focus = o.focus || 0;
    const [cz, cx, cy] = o.proj ? [1, 0, 0] : K(b, CAM); LAMP.cam = { z: cz, x: cx, y: cy };
    let pal = Bs ? mixPal(A.pal, Bs.pal, k) : A.pal;
    if (b >= 74) pal = mixPal(pal, GOLDPAL, b < 76 ? ease(seg(b, 74, 74.7)) * .9 : .5);
    LAMP.pal = pal;
    const gp = b * 3, noHat = b >= 53.4;
    let deerFn = null, castFn = null, extra = null;
    if (b < 60) {            // 追
      const rx = scroll - 330, hp = seg(b, 51.9, 53.3), hair = bump(b, 51.9, 53.3, .6), dp = seg(b, 50.7, 51.95), dair = bump(b, 50.7, 51.95, .6);
      castFn = c => {
        quad(c, rx, GY + 6, 4.3, HORSE, { ph: gp, go: K(b, [[12, 1], [58, 1], [60, .8]]), air: hair, lift: 36 * Math.sin(Math.PI * hp), pitch: 15 * Math.cos(Math.PI * hp) * hair,
          rider: { reach: bump(b, 20.4, 23.6, .35), lean: 24 + 10 * bump(b, 47.5, 51, .3) + 14 * (b >= 36 && b < 44 ? 1 : 0) * bump(b, 36, 40, .2), hat: !noHat, slump: seg(b, 56, 59.5) * .5, head: -22 * bump(b, 55, 56.8, .4) } });
        if (b >= 53.4 && b < 55.6) { const p = seg(b, 53.4, 55.6); c.fillStyle = INK; c.save(); c.translate(S534 - 270 + (scroll - S534) * .5, GY - 335 - 190 * Math.sin(Math.PI * Math.min(1, p * 1.25)) + 420 * p * p); c.scale(4.3, 4.3); hat(c, 0, 0, -p * 9); c.restore(); }
      };
      const dx = scroll + 760 + 1300 * easeIn(seg(b, 57.3, 60));
      deerFn = c => quad(c, dx, GY + 6, 3.5, DEER, { ph: gp + .3, gait: 'bound', col: GOLD, back: bump(b, 16, 17.8, .5) + bump(b, 33.2, 35, .5) + bump(b, 45.5, 47, .5), air: dair, lift: 46 * Math.sin(Math.PI * dp), pitch: 14 * Math.cos(Math.PI * dp) * dair });
    } else if (b < 65) {     // 慢下来
      const rx = scroll - 330, go = K(b, [[60, 1], [63.4, 1], [64.3, 0]]);
      castFn = c => quad(c, rx, GY + 6, 4.3, HORSE, { gait: 'walk', ph: (scroll - S60) / 236, go, head: K(b, [[60, 8], [64.6, 34]]), neck: K(b, [[60, -8], [64.6, -26]]), rider: { slump: .85, hat: false, wind: .12, lean: 10 } });
    } else if (b < 76) {     // 停住，回头，鹿回来
      const hx = scroll - 330, MU = 4.9, wp = 2.5 * ease(seg(b, 65.4, 67.7)), mx = hx + 275 + wp * 196 * MU / 4.3, dir = b < 68.7 ? 1 : -1, tx = mx - 257, dxx = K(b, [[70, tx - 1650, L], [73.5, tx, easeOut]]);
      castFn = c => {
        quad(c, hx, GY + 6, 4.3, HORSE, { go: 0, head: 36 + 2 * Math.sin(T * 1.1) - 26 * ease(seg(b, 74.1, 75)), neck: -26 + 20 * ease(seg(b, 74.1, 75)) });
        man(c, mx, GY + 6, MU, { dir, wp, go: bump(b, 65.4, 67.7, .2), head: K(b, [[67.4, 0], [68.5, 24], [69.6, 6], [73, 4], [74, -6]]), arm: K(b, [[73.1, 0], [74, 1]]), wind: .05 + .2 * seg(b, 74, 74.6) });
      };
      if (b >= 70) deerFn = c => quad(c, dxx, GY + 6, 3.5, DEER, { gait: 'walk', ph: (dxx - tx) / 150, go: 1 - ease(seg(b, 73.2, 73.6)), col: GOLD, head: K(b, [[73.3, 0], [74, 20]]), neck: K(b, [[73.3, 0], [74, -14]]) });
    } else {                 // 并排跑
      const sw = o.proj ? o.sweep : 0, rx = scroll - 190 + sw;
      castFn = c => quad(c, rx, GY + 6, 4.3, HORSE, { ph: gp, rider: { hat: false, lean: 22 } });
      deerFn = c => quad(c, rx + 420, GY + 6, 3.5, DEER, { ph: gp + .3, gait: 'bound', col: GOLD });
    }
    interior(A, Bs, k, {
      gap: b > 49 && b < 56.5 ? GAP : null, cast: castFn, air: 1,
      far() {
        for (const s of STRIKES) { const d = b - s; if (d >= 0 && d < .22) glow(.14, (c, x0, x1) => { const bx = (x0 + x1) / 2 + (hash(s) - .5) * 900; c.strokeStyle = '#ffffff'; c.lineCap = 'round'; c.lineJoin = 'round'; const P = []; for (let i = 0; i <= 12; i++) P.push([bx + (hash(s * 7 + i) - .5) * 150 + i * 14, i * 56]); c.lineWidth = 7; c.beginPath(); P.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); c.lineWidth = 3.5; c.beginPath(); c.moveTo(P[5][0], P[5][1]); for (let i = 1; i < 6; i++) c.lineTo(P[5][0] - i * 44 + (hash(s + i) - .5) * 50, P[5][1] + i * 50); c.stroke(); }, { add: true, halo: 1, hb: 22, a: 1 - d / .22 }); }
        const gh = bump(b, 54.9, 57.3, .5); if (gh > .01) glow(.14, (c, x0, x1) => quad(c, (x0 + x1) / 2 - 560 - (b - 54.9) * 55, 648, 1.5, DEER, { ph: gp * .6, gait: 'bound', dir: -1, col: '#ffe6ae' }), { a: gh * .62, blur: 1.2, halo: .6, hb: 10 });
      },
      light() { if (deerFn) glow(1, deerFn, { halo: b >= 60 && b < 76 ? .95 : .6, hb: b >= 60 && b < 76 ? 34 : 18, body: .96 }); },
      airs() { if (b >= 76) { S.spring.air(.9); S.autumn.air(.8); S.winter.air(.7); } else if (b >= 74) S.spring.air(seg(b, 74, 75) * .0); },
    });
    if (o.proj) return;
    edgeShade(1); wrap({ a: o.a });
  }

  // 灯外各参数
  const A0 = -330 / RC, wOm = x => Math.PI * ease(seg(x, 3, 5));
  // 尾声的转速：越转越慢，并且解出一个慢多少，让最后一眼（98.9 小节）骑手和鹿正好转到灯壁正面
  const wC = (x, s) => Math.PI * ease(seg(x, 84, 86.4)) * (1 - s * ease(seg(x, 90, 95))) * (1 - .5 * ease(seg(x, 97, 99.6))), rotC = (b, s) => integ(x => wC(x, s), 84, Math.min(b, 92), 80) + (b > 92 ? integ(x => wC(x, s), 92, b, 80) : 0);
  let SLOW = 0; { const c = -.27 + 190 / RC, n = Math.floor((rotC(98.6, 0) - c) / TAU), target = TAU * n + c; let lo = 0, hi = .6; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; rotC(98.6, m) > target ? lo = m : hi = m; } SLOW = (lo + hi) / 2; }
  function outside(t, b, o = {}) {
    if (b < 30) {
      const z = b < 8 ? K(b, [[0, 1.2], [3.5, 1.25], [8, 1.7]]) : Math.exp(lerp(Math.log(1.7), Math.log(ZMAX), ease(seg(b, 8, 11.9))));
      const fire = K(b, [[0, 0, L], [.22, 0, L], [.5, .5, easeOut], [.95, 1.2, easeOut], [1.8, .9], [11, .95]]);
      LAMP.fire = fire;
      exterior({ z, fire, rA: A0 - integ(x => wOm(x) * (1 - ease(seg(x, 9.6, 11.9))), b, 11.9), gap: 1090 / RC, wheel: integ(wOm, 0, b) * 1.0, proj: z < 4 ? .5 * fire * ease(seg(b, 3.2, 6)) : 0, dawn: 0 });
    } else {
      const z = Math.exp(lerp(Math.log(ZMAX), Math.log(1.25), ease(seg(b, 84, 87)))) * (1 + .28 * ease(seg(b, 90.5, 99))), fire = K(b, [[84, 1.25], [92, 1.1], [100, 1]]);
      const rA = -190 / RC + rotC(b, SLOW), proj = (1 - seg(z, 4.4, 5.6)) * K(b, [[84, 1], [90.5, 1], [93.5, .42], [100, .3]]);
      if (proj > .004) {   // 墙上投的是灯里的整个世界
        const L0 = LAMP; LAMP = lamp0(); inside(t, b, { proj: true, sweep: wrapPi(rA) / Math.PI * FCX * 1.12 });
        PX.setTransform(1, 0, 0, 1, 0, 0); PX.globalCompositeOperation = 'copy'; PX.filter = 'blur(5px) contrast(1.25) saturate(1.35)'; PX.drawImage(FC, 0, 0, FW, H, 0, 0, W, H); PX.filter = 'none'; LAMP = L0;
      }
      LAMP.fire = fire;
      exterior({ z, fire, rA, gap: 330 / RC, wheel: integ(wOm, 0, 12) + rotC(b, SLOW), proj, projWorld: true, dawn: ease(seg(b, 92.5, 99.5)), hat: false });
    }
  }
  let stash = null;
  const keep = () => { if (!stash) stash = mk(W, H); const c = stash.getContext('2d'); c.globalCompositeOperation = 'copy'; c.drawImage(outC, 0, 0); };
  const over = a => { X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'source-over'; X.globalAlpha = clamp(a); X.drawImage(stash, 0, 0); X.globalAlpha = 1; };

  function film(t) {
    const b = barAt(t);
    const white = Math.max(bump(b, 43.72, 44.45, 1) * .95, b < 76 ? easeIn(seg(b, 75.1, 76)) : 1 - easeOut(seg(b, 76, 76.9)), bump(b, 73.95, 74.8, .5) * .35);
    const black = Math.max(1 - seg(t, 0, .35), ease(seg(b, 99.3, 100.6)));
    if (b < 11.4) outside(t, b);
    else if (b < 12.4) { const k = ease(seg(b, 11.4, 12.4)); outside(t, b); keep(); inside(t, b, { focus: 1 - ease(seg(b, 11.7, 13.2)) }); over(1 - k); }
    else if (b < 84) inside(t, b, { focus: Math.max(1 - ease(seg(b, 11.7, 13.2)), .7 * easeIn(seg(b, 83.2, 84.6))) });
    else if (b < 84.8) { const k = ease(seg(b, 84, 84.8)); outside(t, b); keep(); inside(t, b, { focus: .7 * easeIn(seg(b, 83.2, 84.6)) }); over(k); }
    else outside(t, b);
    finish({ white, black, bloom: b < 12 || b >= 84 ? .36 : .3, vig: b >= 60 && b < 74 ? '#5a6078' : '#6a5a58' });
  }
  shots([[0, film]]);
  // 调试：单看灯里的某一小节
  LOOPS.bar = Object.assign(b => { const t = tb(b); T = t; inside(t, b); finish({}); }, { len: 100 });
})();
