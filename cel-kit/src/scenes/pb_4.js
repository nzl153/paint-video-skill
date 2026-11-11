// pb_4.js：副歌三 + 尾奏（E1–E6, O1–O5）
const LAMP = { x: 1720, head: [1612, 494] };
const NIGHT_ROOM = { dark: .85, lamp: 1, sun: 0, tone: 1.8, season: 'winter', weather: 'snow', hideSlot: [1, 3] };
const MOON = '#a9c4f2';

// 剪纸带那一镜（E1 / E2 共用）：k 剪刀合拢 0..1，cut 是否已断
function cutShot(t, lt, o) {
  const u = 30, x = 1440, gy = 768;
  X.save(); cam(o.cx ?? 1460, o.cy ?? 610, o.z ?? 2.5);
  soft(() => { shopRoom(t, NIGHT_ROOM); woodBox(1408, 370, 92, { night: .5 }); ladder(300, 900, 414); drapes(t, 1, { dark: true }); }, 7);
  const aL = o.aL ?? -.55, aR = o.aR ?? (-.45 + Math.sin(lt * 9) * .012 * (o.shake ?? 1));
  const hL = handAt('front', 'L', x, gy, u, aL), hR = handAt('front', 'R', x, gy, u, aR);
  HE(x, gy, u, { eyes: o.eyes || 'half', look: o.look || [.5, .9], mouth: o.mouth || 'flat', night: .35, lit: '#ffc070', litK: .7, aL, aR, tear: o.tear || 0 });
  const c = [hR[0] - 8, hR[1] - 2];
  if (!o.cut) stripRibbon([[1040, 716], [1170, 700], [hL[0], hL[1] + 4], [1400, c[1] + 4], [c[0], c[1]], [1760, 690], [1880, 718]], 22, 150, 11, { paper: '#d8c8a8', edge: '#7a6a58', twist: q => .8 + .2 * Math.sin(q * 8) });
  else {
    const f = o.fall || 0;
    // 右半截：从剪口往下掉，滑到台面后面
    stripRibbon([[c[0] + 6, c[1] + f * 120], [1700, 700 + f * 60], [1800, 710 + f * 40], [1880, 718]], 22, 150 + 34, 11, { paper: '#d8c8a8', edge: '#7a6a58', twist: q => .8 + .2 * Math.sin(q * 8) });
    // 左半截：攥在左手里（往胸口收）
    stripRibbon([[1040, 716], [1170, 700], [hL[0], hL[1] + 4], [hL[0] + 50, hL[1] + 20 + f * 10], [hL[0] + 60, hL[1] + 60]], 22, 150, 11, { paper: '#d8c8a8', edge: '#7a6a58', twist: q => .8 + .2 * Math.sin(q * 8) });
  }
  X.save(); X.translate(hR[0] + 4, hR[1] + 2); X.rotate(Math.PI + .35); scissors(14, o.k ?? .12); X.restore();
  shopBench(t, { ...NIGHT_ROOM, teaX: 1840 });
  benchLamp(LAMP.x, PB_DESK - 40, 1, .85);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.8, .8);
}
// ===== E1：剪刀卡在纸带上（和开头同一个画面，这次手在抖）=====
PBS.E1 = (t, lt, dur) => cutShot(t, lt, { cx: lerp(1470, 1490, lt / dur), z: lerp(2.5, 2.8, lt / dur), shake: 2.2, eyes: lt > 3 ? 'closed' : 'half', k: .12 + seg(lt, 3.6, 4.5) * .1 });
// ===== E2：咔嚓。纸带断成两截；他攥住手里那半截，按在胸口 =====
PBS.E2 = (t, lt, dur) => {
  const k = lt < .25 ? lerp(.22, 1, lt / .25) : 1, cut = lt > .2, f = easeIn(seg(lt, .25, 1.0));
  cutShot(t, lt, { cx: 1480, z: 2.8 - seg(lt, 0, .15) * .1 + seg(lt, .15, .4) * .1, k, cut, fall: f, aL: tw(lt, 1.2, 2.6, -.55, .25), eyes: 'closed', mouth: 'wobble', tear: seg(lt, 2.0, 4.4), shake: 0 });
};

// 光点：台灯光穿过纸带上的孔，投到墙上。holes 来自 stripRibbon；m 放大倍数
function lightDots(holes, src, m, a = 1, col = '#ffe6b0') {
  for (const [hx, hy, c] of holes) {
    const x = src[0] + (hx - src[0]) * m, y = src[1] + (hy - src[1]) * m, r = 7 + m * 3 + hash(c) * 5;
    glow(x, y, r * 4, '#ffcf8a', .35 * a);
    fill(ellP(x, y, r, r * .8), col, .85 * a);
  }
}
// ===== E3：他把纸带举到台灯前。光穿过孔洞，在墙上撒出一片光点 =====
PBS.E3 = (t, lt, dur) => {
  const u = 30, x = 1440, gy = 768;
  X.save(); cam(lerp(1380, 1300, lt / dur), lerp(470, 450, lt / dur), lerp(1.55, 1.4, lt / dur));
  shopRoom(t, { ...NIGHT_ROOM, dark: .92, lamp: .6 });
  woodBox(1408, 370, 92, { night: .6 });
  drapes(t, 1, { dark: true, only: [0, 1] });
  // 他：右手把灯头扳向墙（第一秒），然后两手拎着那截纸带举到灯前
  const lift = ease(seg(lt, .8, 2.2)), aL = lerp(-.55, .95, lift), aR = lerp(-.45, .85, lift);
  const hL = handAt('front', 'L', x, gy, u, aL), hR = handAt('front', 'R', x, gy, u, aR);
  const m = lerp(1.2, 3.0, lift), a = seg(lt, 1.4, 2.6);
  HE(x, gy, u, { eyes: lt > 2.4 ? 'open' : 'half', look: lt > 2.4 ? [-.6, -1] : [.4, .3], mouth: lt > 3 ? 'o' : 'flat', night: .55, lit: '#ffc070', litK: .8, aL, aR });
  // 纸带：两手之间垂一道弧，挡在台灯前（在他身前）
  const sag = 110, mid = [(hL[0] + hR[0]) / 2 + 40, Math.max(hL[1], hR[1]) + sag];
  const st = stripRibbon([[hL[0] - 10, hL[1] + 40], [hL[0], hL[1] + 2], [mid[0] - 80, mid[1] - 10], [mid[0], mid[1]], [mid[0] + 80, mid[1] - 14], [hR[0], hR[1] + 2]], 22, 4, 9, { paper: '#d8c8a8', edge: '#7a6a58' });
  glow(mid[0] + 80, mid[1] - 10, 120, '#ffd890', .4 * lift);
  const proj = h => [mid[0] + (h[0] - mid[0]) * m, mid[1] - 380 * lift + (h[1] - mid[1]) * m * 2.4];
  shopBench(t, { ...NIGHT_ROOM, dark: .92, lamp: .8, teaX: 1840 });
  benchLamp(LAMP.x, PB_DESK - 40, 1, .9);
  if (a > 0) layer(() => { for (const [hx, hy, c] of st.holes) { const [px, py] = proj([hx, hy]), r = 8 + m * 3 + hash(c) * 5; glow(px, py, r * 4, '#ffcf8a', .35 * a); fill(ellP(px, py, r, r * .8), '#ffe6b0', .85 * a); } }, 'screen');
  X.restore();
  BLOOM = .55; GRADE = duskGrade(.75, .85);
};
// 她的侧脸轮廓（光点拼的）：按 Clawd 侧面取点
function profilePts(cx, cy, s) {
  const pts = [];
  const rr = (x0, y0, w, h, n) => { for (let i = 0; i < n; i++) { const k = i / n, per = 2 * (w + h), d = k * per; let x, y; if (d < w) { x = x0 + d; y = y0; } else if (d < w + h) { x = x0 + w; y = y0 + d - w; } else if (d < 2 * w + h) { x = x0 + w - (d - w - h); y = y0 + h; } else { x = x0; y = y0 + h - (d - 2 * w - h); } pts.push([cx + x * s, cy + y * s]); } };
  rr(-3.1, -8, 6.2, 6, 46);
  for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI * 2; pts.push([cx + (1.35 + .9) * s + Math.cos(a) * .35 * s, cy - 6 * s + Math.sin(a) * .7 * s]); } // 眼
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; pts.push([cx + (1.35 + 2.6 * .55 - .2) * s + Math.cos(a) * .7 * s, cy - 8 * s + Math.sin(a) * .7 * s]); } // 发夹那朵花
  for (const lx of [-2.1, 1.3]) for (let i = 0; i < 4; i++) pts.push([cx + (lx + .5) * s, cy + (-1.8 + i * .55) * s]);
  return pts;
}
// ===== E4：满屋光点。他拖着纸带慢慢走过灯前，光点扫遍每个角落——然后光点拼成她的侧脸，又散开 =====
PBS.E4 = (t, lt, dur) => {
  X.save(); cam(lerp(980, 940, lt / dur), lerp(500, 520, lt / dur), lerp(1.02, .98, lt / dur));
  shopRoom(t, { ...NIGHT_ROOM, dark: .94, lamp: .5 });
  woodBox(1408, 370, 92, { night: .6 });
  ladder(300, 900, 414, .9);
  drapes(t, 1, { dark: true });
  const u = 30, x = 1440, gy = 768;
  HE(x, gy, u, { view: 'q', flip: true, eyes: lt > 2.2 && lt < 5.6 ? 'wide' : 'half', look: [-1, -.6], mouth: 'flat', night: .6, lit: '#ffc070', litK: .7, aL: .9, aR: .8 });
  shopBench(t, { ...NIGHT_ROOM, dark: .94, lamp: .7, teaX: 1840 });
  benchLamp(LAMP.x, PB_DESK - 40, 1, .9);
  // 光点：纸带在灯前慢慢移动，光点随之扫过墙面
  const n = 220, gather = ease(seg(lt, 2.0, 3.6)), scatter = ease(seg(lt, 5.4, 7.2));
  const prof = profilePts(700, 560, 46);
  layer(() => {
    for (let i = 0; i < n; i++) {
            let px = -150 + hash(i * 3.1) * 2200 + Math.sin(lt * .5 + i) * 40 - lt * 30 * (hash(i * 2) - .5), py = 40 + hash(i * 7.7) * 900 + Math.cos(lt * .4 + i) * 20;
      const tp = prof[i % prof.length];
      if (i < prof.length) { px = lerp(px, tp[0], gather); py = lerp(py, tp[1], gather); }
      if (scatter > 0) { py += scatter * (200 + hash(i * 5) * 500); px += Math.sin(i + lt) * 30 * scatter; }
      const a = (i < prof.length ? 1 : 1 - gather * .7) * (1 - scatter) * (.55 + .45 * Math.sin(t * 2 + i));
      if (a <= .02) continue;
      const r = 8 + hash(i * 9) * 8;
      glow(px, py, r * 4, '#ffcf8a', .4 * a); fill(ellP(px, py, r, r * .8), '#ffe6b0', .85 * a);
    }
  }, 'screen');
  X.restore();
  BLOOM = .55; GRADE = duskGrade(.75, .88);
};

// ===== E5：他把整条纸带从头喂进木盒的侧缝，开始摇 =====
PBS.E5 = (t, lt, dur) => {
  const u = 30, x = 1440, gy = 768, s = 130;
  X.save(); cam(lerp(1300, 1320, lt / dur), lerp(610, 620, lt / dur), lerp(2.0, 2.2, lt / dur));
  shopRoom(t, { ...NIGHT_ROOM, dark: .88 });
  // 盒子摆在他左手边，摇柄、侧缝朝左
  const aCr = (() => { const sh = gy - 4.5 * u; return -.55; })();
  const hL0 = handAt('front', 'L', x, gy, u, -.55), bx = hL0[0] + s * .62, by = PB_DESK - 4;
  const cr = seg(lt, 3.6, 20) * TAU * 1.6;
  const pre = (() => { X.save(); X.globalAlpha = 0; const r = woodL(bx, by, s, { crank: cr, lid: 0 }); X.restore(); return r; })();
  const aL = lt < 1.5 ? tw(lt, 0, 1.2, -1.1, Math.asin(clamp((gy - 4.5 * u - pre.slot[1]) / (2.1 * u), -1, 1))) : lt < 3.2 ? Math.asin(clamp((gy - 4.5 * u - pre.slot[1]) / (2.1 * u), -1, 1)) : Math.asin(clamp((gy - 4.5 * u - pre.crank[1]) / (2.1 * u), -1, 1));
  const he = HE(x + (lt > 3.2 ? 0 : 0), gy, u, { eyes: 'half', look: [-.8, .9], mouth: 'flat', night: .4, lit: '#ffc070', litK: .7, aL, aR: -.6 });
  shopBench(t, { ...NIGHT_ROOM, dark: .88, teaX: 1840 });
  const box = woodL(bx, by, s, { crank: cr, night: .35, sound: seg(lt, 3.8, 4.4) * .9 });
  // 纸带：从台面左边的一大卷，经过他的手，进侧缝
  const sl = box.slot, h = he.hand.L, feed = lt < 3.2 ? seg(lt, 1.2, 3.0) : 1;
  fill(ellP(1080, PB_DESK - 30, 46, 52), '#d8c8a8'); for (let i = 1; i < 7; i++) line(ellP(1080, PB_DESK - 30, 46 * i / 7, 52 * i / 7), 1.5, '#7a6a58');
  const end = lt < 3.2 ? [lerp(h[0] - 20, sl[0], feed), lerp(h[1], sl[1], feed)] : sl;
  stripRibbon([[1110, PB_DESK - 40], [1170, PB_DESK - 20], [lerp(1170, end[0], .5), PB_DESK - 30], [end[0], end[1]]], 18, 0 - cr * 2, 9, { paper: '#d8c8a8', edge: '#7a6a58', twist: () => .55 });
  benchLamp(LAMP.x, PB_DESK - 40, 1, .85);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.8, .8);
};

// ===== E6：音梳特写。孔过来，簧片一弹、一亮；然后一大段空白滑过去，簧片一动不动。他的脸 =====
PBS.E6 = (t, lt, dur) => {
  const face = lt > 4.6;
  if (!face) {
    rect(0, 0, W, H, '#140e0c');
    X.save();
    // 机芯底板（黄铜）
    X.fillStyle = lin(0, 0, 0, H, [[0, '#3a2a1a'], [1, '#1a120c']]); X.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) curve([[0, 60 + i * 34], [W, 64 + i * 34 + Math.sin(i) * 6]], 2, '#4a3624', .5);
    // 纸带横着从右往左走；音梳在中间偏右，七根簧片的尖压在七行上
    const speed = 6.5, cell = 70, y0 = 620, w = 600, combTip = 900;
    // 纸带一路走：开头（她的笑）→ 快进 → 烟火那晚 → 快进 → 她走以后（一大段空白）
    const SEGS = [[0, 1.4, 0, 9], [1.4, 1.7, 9, 150], [1.7, 2.7, 150, 156.5], [2.7, 3.0, 156.5, 205], [3.0, 4.6, 205, 215]];
    const sg = SEGS.find(q => lt < q[1]) || SEGS[4], base = lerp(sg[2], sg[3], clamp((lt - sg[0]) / (sg[1] - sg[0]))), fast = sg[3] - sg[2] > 30;
    stripRibbon([[-100, y0], [W + 100, y0]], w, base, cell, { paper: '#e9dcc0', edge: '#8a7a5a', hole: '#140e0c' });
    if (fast) soft(() => stripRibbon([[-100, y0], [W + 100, y0]], w, base, cell, { paper: '#e9dcc0', edge: '#8a7a5a', hole: '#140e0c' }), 14);
    // 底下透出的星轮和滚筒（暗）
    fill(rrP(combTip - 30, y0 - w / 2 - 20, 60, w + 40, 20), '#000000', .15);
    const rows = STRIP_ROWS, cAt = base + (combTip + 100) / cell, ci = Math.floor(cAt), fr = cAt - ci;
    // 梳背（黄铜底座）
    X.fillStyle = lin(combTip + 220, 0, combTip + 420, 0, [[0, '#d8b04a'], [1, '#8a6a20']]); X.fillRect(combTip + 220, y0 - w / 2 - 60, 220, w + 120);
    line(rrP(combTip + 220, y0 - w / 2 - 60, 220, w + 120, 8), 4, '#4a3410');
    for (let k = 0; k < 3; k++) { fill(circP(combTip + 330, y0 - w / 2 + k * w / 2, 16), '#6a4a14'); fill(circP(combTip + 326, y0 - w / 2 + k * w / 2 - 4, 6), '#f0d890'); }
    for (let r = 0; r < rows; r++) {
      const ry = y0 + ((r + .5) / rows - .5) * w, hit = stripHoles(ci).includes(r) && fr < .55;
      const flick = hit ? Math.sin(fr / .55 * Math.PI * 3) * 14 * (1 - fr / .55) : 0, hw = 26;
      const tine = polyP([[combTip + 224, ry - hw], [combTip, ry - hw * .45 + flick], [combTip - 6, ry + flick], [combTip, ry + hw * .45 + flick], [combTip + 224, ry + hw]]);
      cel(tine, { base: hit ? '#fff0b0' : '#e9cf7a', shade: '#b8923a', L: [0, -6], line: '#4a3410', lw: 3 });
      curve([[combTip + 210, ry - hw * .6], [combTip + 20, ry - hw * .25 + flick]], 3, '#fff6d0', .6);
      if (hit) { const ph = fr / .55; glow(combTip, ry, 160, '#ffe08a', .8 * (1 - ph)); for (let k = 0; k < 2; k++) { fill(ellP(combTip - 60 - ph * 180 - k * 50, ry - 50 - ph * 140, 13, 10, -.4), '#fff4d0', 1 - ph); rect(combTip - 50 - ph * 180 - k * 50, ry - 92 - ph * 140, 4, 42, '#fff4d0', 1 - ph); } }
    }
    // 回忆泡泡：刚弹响的那一孔是哪个瞬间，就在音梳上方浮出来；空白滑过时，什么都不浮
    if (!fast) { let last = -1; for (let c = ci; c > ci - 3; c--) if (stripHoles(c).length) { last = c; break; } if (last >= 0) { const ba = clamp(1 - (cAt - last - .5) / 2.5); memBubble(combTip - 150, 190 - (1 - ba) * 50, 150, memKind(last), ba * .95, t); } }
    X.restore();
    rect(0, 0, W, H, '#000', .25 * seg(lt, 3.6, 4.6));
    BLOOM = .5; GRADE = duskGrade(.7, .6);
    return;
  }
  // 他的脸：特写，台灯在侧
  const u = 70;
  X.save(); cam(lerp(1440, 1450, (lt - 4.6) / 3), 360, 1.0);
  soft(() => shopRoom(t, { ...NIGHT_ROOM, dark: .92 }), 10);
  HE(1440, 980, u, { eyes: lt > 6.2 ? 'closed' : 'half', look: [-.2, .5], mouth: 'flat', night: .5, lit: '#ffc070', litK: .8, noArms: true, tear: seg(lt, 5.2, 7.4), blush: 0 });
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.75, .85);
};

// ===== O1：他停手，把纸带卷起来放进盒里，合上盖子，手在盖上放了一会儿 =====
PBS.O1 = (t, lt, dur) => {
  const u = 30, x = 1440, gy = 768, s = 130;
  X.save(); cam(lerp(1300, 1290, lt / dur), lerp(620, 630, lt / dur), lerp(2.2, 2.4, lt / dur));
  shopRoom(t, { ...NIGHT_ROOM, dark: .88 });
  const hL0 = handAt('front', 'L', x, gy, u, -.55), bx = hL0[0] + s * .62, by = PB_DESK - 4;
  const lid = lt < 2.6 ? tw(lt, .2, 1.0, 0, 1) : tw(lt, 3.6, 4.8, 1, 0);
  // 手：掀盖（按在盖子前沿）→ 收回 → 合盖 → 按在盖上
  const lidY = by - s * .42 - s * .3 * .45 * (1 + lid * 2.2), lidX = bx - s * .15;
  const aT = Math.asin(clamp((gy - 4.5 * u - lidY) / (2.1 * u), -1, 1));
  const aL = lt < 1.1 ? tw(lt, 0, .3, -.9, aT) : lt < 3.4 ? tw(lt, 1.1, 1.6, aT, -.9) : aT;
  HE(x, gy, u, { eyes: 'half', look: [-.8, .9], mouth: 'flat', night: .4, lit: '#ffc070', litK: .7, aL, aR: -.6 });
  shopBench(t, { ...NIGHT_ROOM, dark: .88, teaX: 1840 });
  woodL(bx, by, s, { lid, night: .35 });
  benchLamp(LAMP.x, PB_DESK - 40, 1, .85);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.8, .82);
};
// ===== O2：他走到台灯边，关了灯。月光从窗外照进来，落在满屋的纸带上 =====
PBS.O2 = (t, lt, dur) => {
  const u = 30, gy = 768, x = lerp(1440, 1520, ease(seg(lt, .3, 1.5)));
  const off = lt > 2.4 ? 0 : 1, moon = ease(seg(lt, 2.6, 5));
  X.save(); cam(lerp(1150, 980, ease(seg(lt, 2.5, 8))), lerp(560, 520, ease(seg(lt, 2.5, 8))), lerp(1.35, 1.02, ease(seg(lt, 2.5, 8))));
  shopRoom(t, { ...NIGHT_ROOM, dark: .95, lamp: off });
  woodBox(1408, 370, 92, { night: .6 });
  ladder(300, 900, 414, .95);
  drapes(t, 1, { dark: true });
  const sh = gy - 4.5 * u, aSw = Math.asin(clamp((sh - (PB_DESK - 46)) / (2.1 * u), -1, 1));
  const aR = lt < 1.6 ? -.6 : lt < 2.6 ? tw(lt, 1.6, 2.2, -.6, aSw) : tw(lt, 2.8, 3.4, aSw, -.6);
  HE(x, gy, u, { eyes: 'half', look: lt < 2.6 ? [.8, .6] : [-.6, -.2], mouth: 'flat', night: .6 + .2 * (1 - off), lit: off ? '#ffc070' : MOON, litK: off ? .7 : .45 * moon, aR, aL: -.6, walk: lt > .3 && lt < 1.5 ? walkPh(x - 1440, u) : null });
  shopBench(t, { ...NIGHT_ROOM, dark: .95, lamp: off, teaX: 1840 });
  woodL(handAt('front', 'L', 1440, gy, u, -.55)[0] + 130 * .62, PB_DESK - 4, 130, { night: .6 });
  benchLamp(LAMP.x, PB_DESK - 40, off, .95);
  if (moon > 0) { paneLight([[560, 870], [1100, 870], [1300, 1110], [700, 1110]], 2, 2, MOON, .32 * moon, .07, 6); beam([[440, 150], [900, 150], [1300, 1110], [700, 1110], [440, 560]], [560, 300], [1100, 1000], MOON, .14 * moon, 26); paneLight([[920, 400], [1240, 430], [1280, 700], [960, 680]], 2, 2, MOON, .22 * moon, .07, 6); }
  X.restore();
  BLOOM = .4; GRADE = duskGrade(.7, .95);
};
// ===== O3：他锁上门出来，踩着雪走到站牌下。电车来了 =====
PBS.O3 = (t, lt, dur) => {
  const u = 20, gy = 924;
  const out = ease(seg(lt, .4, 1.4)), walkK = seg(lt, 2.2, 6.0), x = lt < 2.2 ? 1180 : lerp(1180, 1540, walkK);
  const tramX = lt < 5.5 ? -900 : lerp(-900, 1300, easeOut(seg(lt, 5.5, 9.2)));
  X.save(); cam(lerp(1150, 1250, lt / dur), 660, 1.25);
  shopFront(t, { season: 'winter', weather: 'snow', dk: .9, homeDark: true, lit: lt < 1 ? .25 : 0, doorOpen: lt < 1.8 ? out * (1 - seg(lt, 1.5, 1.8)) : 0 });
  const he = HE(x, gy, u, { view: lt < 2.2 ? 'back' : walkK >= 1 ? 'q' : 'side', walk: lt > 2.2 && walkK < 1 ? walkPh(x - 1180, u) : null, eyes: 'half', look: walkK >= 1 ? [-1, 0] : [1, 0], mouth: 'flat', night: .55, lit: '#ffd8a8', litK: .3, aL: lt < 2 ? .4 : -.4, aR: -.4, scarf: '#c0503a', hat: '#3f6a5e', ghost: lt < .9 ? out : 1, blush: 0 });
  // 他身后雪地上的脚印
  for (let i = 0; i < 12; i++) { const fx = 1180 + i * 32; if (fx < x - 20) fill(ellP(fx, gy + 4 + (i % 2) * 6, 7, 3), '#8a90b0', .6); }
  tram(tramX, 1064, .95, { dk: .9, lit: true });
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.85, .85);
};
// ===== O4：店外大全景，窗暗着。电车载着他开走 =====
PBS.O4 = (t, lt, dur) => {
  const k = ease(seg(lt, 0, dur));
  X.save(); cam(lerp(1150, 980, k), lerp(640, 560, k), lerp(1.15, .95, k));
  shopFront(t, { season: 'winter', weather: 'snow', dk: .92, lit: 0, homeDark: true });
  const tx = lerp(1300, 3400, easeIn(seg(lt, .5, 6)));
  tram(tx, 1064, .95, { dk: .9, lit: true, pass: [[.42, 'he', 'side', false, 'half']] });
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.85, .9);
};
// ===== O5：暗下来的店里。月光照着台上那只小木盒；里面最后一根簧片轻轻颤了一下 =====
PBS.O5 = (t, lt, dur) => {
  const s = 130, bx = handAt('front', 'L', 1440, 768, 30, -.55)[0] + s * .62;
  X.save(); cam(lerp(bx + 20, bx, lt / dur), 640, lerp(2.6, 3.0, lt / dur));
  shopRoom(t, { ...NIGHT_ROOM, dark: .96, lamp: 0 });
  drapes(t, 1, { dark: true });
  shopBench(t, { ...NIGHT_ROOM, dark: .96, lamp: 0, teaX: 1840 });
  woodL(bx, PB_DESK - 4, s, { night: .55 });
  benchLamp(LAMP.x, PB_DESK - 40, 0, .96);
  paneLight([[bx - 200, PB_DESK - 64], [bx + 100, PB_DESK - 64], [bx + 160, PB_DESK + 10], [bx - 150, PB_DESK + 10]], 2, 1, MOON, .35, .06, 4);
  const ping = seg(lt, 2.0, 4.0);
  if (ping > 0 && ping < 1) { glow(bx, PB_DESK - 70, 80, '#ffe08a', .5 * Math.sin(ping * Math.PI)); const ph = ping; fill(ellP(bx - 10, PB_DESK - 90 - ph * 70, 6, 5, -.4), '#fff4d0', Math.sin(ph * Math.PI)); rect(bx - 5, PB_DESK - 112 - ph * 70, 2, 22, '#fff4d0', Math.sin(ph * Math.PI)); }
  X.restore();
  rect(0, 0, W, H, '#000', ease(seg(lt, 3.6, 5.8)));
  BLOOM = .4; GRADE = duskGrade(.7, .95);
};
