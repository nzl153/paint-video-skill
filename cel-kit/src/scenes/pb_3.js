// pb_3.js：间奏后 + 主歌二 + 副歌二 + 过门（V9–V12, D1–D5, B1）
// 镜像的小木盒（摇柄、侧缝朝左）
function woodL(bx, by, s, o) { X.save(); X.translate(bx, 0); X.scale(-1, 1); X.translate(-bx, 0); const r = woodBox(bx, by, s, o); X.restore(); const m = p => p && [2 * bx - p[0], p[1]]; return { crank: m(r.crank), slot: m(r.slot) }; }
// 栈道上的路灯
function boardLamp(x, y, on = 1, h = 360) {
  rect(x - 6, y - h, 12, h, '#1a1820'); curve([[x, y - h], [x + 14, y - h - 24], [x + 44, y - h - 26]], 7, '#1a1820');
  fill(ellP(x + 50, y - h - 18, 20, 9), on ? '#fff0c8' : '#7a7a90');
  if (on) { glow(x + 50, y - h - 14, 260, '#ffd28a', .55 * on); fill(polyP([[x + 32, y - h - 10], [x + 68, y - h - 10], [x + 200, y], [x - 100, y]]), '#ffe0a0', .07 * on); }
}

// ===== V9：店窗定机位。窗外从秋转冬；电车停下，没人下来。窗台上放着那只小木盒 =====
PBS.V9 = (t, lt, dur) => {
  const k = ease(seg(lt, .5, 3.6));
  const tx = lt < 1.8 ? lerp(900, 120, easeOut(seg(lt, .3, 1.8))) : lt < 3.0 ? 120 : lerp(120, -800, easeIn(seg(lt, 3.0, 4.3)));
  X.save(); cam(670, 380, 1.9);
  shopRoom(t, { sun: 1 - k, dark: k * .55, noSillBoxes: true, winFn: box => {
    streetView(t, { season: 'autumn', tone: 1.05, tramX: tx }, box);
    soft(() => streetView(t, { season: 'winter', weather: 'snow', tone: 1.55, dark: .5, tramX: tx }, box), 0, k);
  } });
  woodBox(760, 586, 96, { night: k * .4 });
  X.restore();
  BLOOM = .4; GRADE = duskGrade(1, k * .5);
};

// ===== V10：他一个人坐电车，旁边的位子空着。他还是打了一个孔 =====
PBS.V10 = (t, lt, dur) => {
  const u = 34, gy = 745 + 2 * u, x = 820;
  X.save(); cam(lerp(980, 1000, lt / dur), 600, 1.42);
  tramInside(t, { weather: 'snow', season: 'winter', dk: .35, scroll: t * 300 });
  const sh = gy - 4.5 * u, aR = Math.asin(clamp((sh - 742) / (2.1 * u), -1, 1)) + (hits(lt, [2.2]) < .12 ? -.06 : 0);
  const he = HE(x, gy, u, { view: 'q', eyes: lt > 2.8 ? 'sad' : 'half', look: lt > 2.8 ? [1, .2] : [.3, .9], mouth: 'flat', aR: tw(lt, .3, 1.0, -.6, aR), aL: -.6, night: .3, blush: .1, scarf: '#c0503a', hat: '#3f6a5e' });
  const h = he.hand.R;
  stripRibbon([[x + 60, 742], [h[0] - 40, 744], [h[0] + 30, 744], [h[0] + 70, 760], [h[0] + 80, 800]], 16, 238 - 4, 9, { until: lt > 2.2 ? 240 : 239, twist: () => .5 });
  if (lt > .8) { X.save(); X.translate(h[0], h[1]); punchTool(5, hits(lt, [2.2]) >= 0 && hits(lt, [2.2]) < .12 ? 1 : 0, -.2); X.restore(); }
  const p = hits(lt, [2.2]); if (p >= 0 && p < .4) glow(h[0] + 10, h[1], 40, '#fff2c0', .8 * (1 - p / .4));
  mote([1160, 700], [h[0] + 6, h[1]], (lt - 1.6) / .6, '#bcd0f4', 8); // 这一孔，记的是旁边那个空座位
  X.restore();
  BLOOM = .38; GRADE = duskGrade(1, .45);
};

// ===== V11：同一个电车站，下雪了。没有伞，没有她 =====
PBS.V11 = (t, lt, dur) => {
  const u = 30, gy = 900;
  X.save(); cam(lerp(860, 900, lt / dur), 620, 1.5);
  tramStop(t, { weather: 'snow', dk: .45 });
  const look = lt > 1.2 && lt < 3.2;
  HE(760, gy, u, { view: 'q', eyes: look ? 'open' : 'half', look: look ? [1, -.3] : [0, .8], mouth: 'flat', aL: -.9, aR: -.6, night: .35, blush: 0, scarf: '#c0503a', hat: '#3f6a5e' });
  X.restore();
  BLOOM = .38; GRADE = duskGrade(1, .55);
};

// ===== V12：夜里在店里。他打得越来越慢，纸带拖到地上，堆成一团 =====
PBS.V12 = (t, lt, dur) => {
  const u = 30, x = 1360, gy = 768, hitsAt = [1.2, 3.9];
  X.save(); cam(lerp(1080, 1120, lt / dur), lerp(600, 620, lt / dur), 1.22);
  shopRoom(t, { dark: .8, lamp: 1, sun: 0, tone: 1.8, season: 'winter', weather: 'snow' });
  drapes(t, 1, { dark: true, only: [3, 4] });
  const p = hits(lt, hitsAt), aR = -1.1 + (p >= 0 && p < .15 ? -.08 : 0);
  const hR = handAt('front', 'R', x, gy, u, aR);
  HE(x, gy, u, { eyes: 'half', look: [.3, .9], mouth: 'flat', night: .25, lit: '#ffc070', litK: .7, aL: -1.15, aR });
  shopBench(t, { dark: .8, lamp: 1, noTea: true });
  stripRibbon([[1110, 732], [1200, PB_DESK - 30], [hR[0], hR[1] + 4], [hR[0] + 80, PB_DESK - 30]], 18, 300, 9, { until: 301 + (lt > 3.9 ? 1 : 0), twist: () => .5 });
  X.save(); X.translate(hR[0], hR[1]); punchTool(4.4, p >= 0 && p < .15 ? 1 : 0, -.2); X.restore();
  benchLamp(1700, PB_DESK - 40, 1, .8);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.8, .7);
};

// ===== D1：雪中湖边。灯笼没亮，挂着雪。他抱着木盒沿栈道走，拐上码头 =====
PBS.D1 = (t, lt, dur) => {
  const u = 24, x = lerp(80, 1000, seg(lt, 0, 5.6)), gy = lt < 5.6 ? 990 : lerp(990, 900, seg(lt, 5.6, 7));
  X.save(); cam(lerp(420, 1000, ease(seg(lt, 0, 6.5))), 690, 1.3);
  lakeNight(t, { winter: true, dk: .6 });
  boardLamp(1500, 860, 1); boardLamp(300, 860, 1);
  const turn = lt > 5.6, ph = walkPh(x - 80 + (turn ? (990 - gy) : 0), u);
  const he = HE(x, gy, u, { view: turn ? 'back' : 'side', walk: ph, eyes: 'half', mouth: 'flat', night: .4, lit: '#ffd8a8', litK: .4, aL: .35, scarf: '#c0503a', hat: '#3f6a5e', blush: 0 });
  if (!turn) { const h = he.hand.L; woodBox(h[0] + u * .9, h[1] + u * 1.2, u * 2.8, { night: .45 }); }
  snow(t, 160, [-400, -200, 2800, 1500], .85, 1, 7, 20);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.85, .65);
};

// ===== D2：结冰的码头尽头。他坐在她站过的地方，打开盒子摇 =====
// 码头在 dockScene(1.3) 里：尽头 y≈548，x 844..1273
const END = { x: 960, gy: 590, u: 22 };
function endScene(t, lt, o) {
  const { x, gy, u } = END;
  dockScene(t, { winter: true, dk: .6, train: o.train, endLamp: true }, 1.3);
  const crank = o.crank || 0;
  const bx = x + u * 6.2, box = woodL(bx, gy - u * .1, u * 3, { crank, night: .4, sound: o.sound || 0, lid: 0 });
  if (o.strip !== false) {
    const sl = box.slot, out = o.stripOut ?? 1;
    if (out > 0) stripRibbon([[sl[0], sl[1]], [sl[0] - 16, sl[1] + 10], [sl[0] - 24, sl[1] + 26], [sl[0] - 60 - out * 50, sl[1] + 32 + Math.sin(t * 3) * 3], [sl[0] - 120 - out * 90, sl[1] + 36]], 10, 300 - (o.cells || 0), 6, { paper: '#d8d0c8', twist: q => .5 + .4 * Math.sin(q * 6 + t) });
  }
  // 侧坐，望着对岸的铁桥；腿收在身下
  const he = HE(x, gy, u, { view: 'side', noLegs: true, dy: 1.7, eyes: o.eyes || 'half', look: o.look || [.6, -.4], mouth: 'flat', night: .45, lit: '#ffd8a8', litK: .35, aL: o.aL ?? -.2, scarf: '#c0503a', hat: '#3f6a5e', rot: o.rot || 0, blush: 0, tear: o.tear || 0 });
  snow(t, 140, [-400, -300, 2800, 1500], .8, 1, 13, 40);
  return { box, he };
}
function endCrankA(cr) { const pre = (() => { X.save(); X.globalAlpha = 0; const r = woodL(END.x + END.u * 6.2, END.gy - END.u * .1, END.u * 3, { crank: cr }); X.restore(); return r.crank; })(); const u = END.u, b = Math.asin(clamp((pre[1] - (END.gy + 1.7 * u - 4.2 * u)) / (2.2 * u), -1, 1)); return .7 - b; }
PBS.D2 = (t, lt, dur) => {
  X.save(); cam(lerp(1060, 1080, lt / dur), lerp(440, 450, lt / dur), lerp(1.9, 2.1, lt / dur));
  // 他的手（back 视角里 +x 那只是 L）够到盒子的摇柄
  const cr = seg(lt, 1.2, 20) * TAU * 6;
  const aC = endCrankA(cr);
  endScene(t, lt, { crank: cr, aL: tw(lt, .4, 1.1, -.4, aC), sound: seg(lt, 1.3, 2), cells: lt * 4 });
  X.restore();
  BLOOM = .5; GRADE = duskGrade(.85, .7);
};

// ===== D3：路灯下走过一个蓝色的身影，侧脸很像她。他站起来；她转过身——不是她。她走进灯光里，不见了 =====
// 从湖上往岸边看：远处是镇子，栈道上的路灯；近处是码头尽头和他
function shoreView(t, o = {}) {
  const dk = .6;
  duskSky(-700, 520, { dk, weather: 'snow', sun: false });
  for (let i = 0; i < 12; i++) building(-500 + i * 260, 520 - 260 - hash(i * 3) * 220, 240, 300 + hash(i * 3) * 220, { col: ['#b89a8a', '#a8a0a8', '#c8a890'][i % 3], seed: i + 20, dk: .85, litK: .5 });
  X.fillStyle = rgba('#c8d0e8', .25); X.fillRect(-1200, -800, 4400, 1600);
  // 栈道（远处，横贯）+ 栏杆 + 路灯
  rect(-1200, 520, 4400, 60, '#3a3a52'); rect(-1200, 512, 4400, 12, '#eef3fa');
  for (let i = -6; i < 16; i++) { const px = i * 150; rect(px - 4, 440, 8, 80, '#1a1a28'); curve([[px - 6, 438], [px, 432], [px + 6, 438]], 6, '#eef3fa'); }
  rect(-1200, 450, 4400, 6, '#1a1a28');
  if (o.lamp) boardLamp(o.lampX || 900, 520, o.lamp, 330);
  // 冰面
  X.fillStyle = lin(0, 580, 0, 1100, [[0, '#6a72a0'], [1, '#3a4270']]); X.fillRect(-1200, 580, 4400, 700);
  for (let i = 0; i < 40; i++) curve([[-600 + hash(i) * 3000, 600 + hash(i * 3) * 400], [-500 + hash(i) * 3000, 610 + hash(i * 3) * 400], [-380 + hash(i) * 3000, 602 + hash(i * 3) * 400]], 2, '#e0e8ff', .3);
  // 码头（近处，朝镜头张开）
  fill(polyP([[700, 580], [1000, 580], [1700, 1300], [-100, 1300]]), '#4a4a64');
  for (let i = 0; i < 16; i++) { const k = Math.pow(i / 16, 1.6), y = lerp(580, 1300, k); line(polyP([[lerp(700, -100, k), y], [lerp(1000, 1700, k), y]]), 2 + k * 3, '#6a6a88', .8); }
  fill(polyP([[700, 580], [1000, 580], [1700, 1300], [-100, 1300]]), '#e8eef8', .45);
}
PBS.D3 = (t, lt, dur) => {
  const u = 30, gyH = 1010, hx = 1300;
  const close = lt > 2.4 && lt < 5.6;
  X.save(); if (close) cam(lerp(856, 864, (lt - 2.4) / 3.2), 455, lerp(4.2, 4.8, (lt - 2.4) / 3.2)); else cam(lerp(960, 940, lt / dur), 560, 1.0);
  // 路灯慢慢变亮，最后吞掉她
  const flare = ease(seg(lt, 5.4, 6.8));
  shoreView(t, { lamp: 1 + flare * 1.5, lampX: 820 });
  // 她：沿远处栈道从左走来，在灯下停住、转身、再走进光里
  const su = 10, sgy = 520, walkK = seg(lt, 0, 2.6), sx = lt < 2.6 ? lerp(300, 850, walkK) : lt < 4.9 ? 850 : lerp(850, 960, seg(lt, 4.9, 7.0));
  const turned = lt > 3.2 && lt < 4.9;
  SHE(sx, sgy, su, { who: 'other', view: turned ? 'front' : 'side', walk: turned ? null : walkPh(sx - 300, su), eyes: turned ? 'open' : 'half', look: turned ? [0, 0] : [0, 0], mouth: turned ? 'o' : 'flat', noFlower: true, scarf: '#5a7a9a', hat: '#ece4d8', pom: '#9db7d4', night: .4, lit: '#ffe0a0', litK: .9, ghost: 1 - flare * .9, blush: 0 });
  // 他：从坐着到站起来、望过去
  const up = ease(seg(lt, 1.0, 1.6)), sitBack = ease(seg(lt, 6.6, 7.4));
  HE(hx, gyH, u, { view: 'q', flip: true, noLegs: up < .5 || sitBack > .5, dy: 1.6 * (1 - up + sitBack), eyes: lt > 3.1 ? 'sad' : 'wide', look: [-1, -.6], mouth: lt > 3.1 ? 'flat' : 'o', aL: -.4, aR: -.4, night: .4, lit: '#ffd8a8', litK: .4, scarf: '#c0503a', hat: '#3f6a5e', blush: 0 });
  woodL(hx + 8 * u, gyH + u * .2, u * 3, { night: .4 });
  snow(t, 150, [-400, -300, 2800, 1500], .8, 1, 21, 30);
  X.restore();
  if (flare > 0 && !close) glow(W * .43, H * .1, 900, '#fff0d0', .5 * flare);
  BLOOM = .5 + flare * .2; GRADE = duskGrade(.85, .7);
};

// ===== D4：他坐回去。纸带又走到头，尾巴在风里抖 =====
PBS.D4 = (t, lt, dur) => {
  X.save(); cam(lerp(1080, 1100, lt / dur), lerp(470, 480, lt / dur), 2.6);
  const cr = (lt < 1.5 ? lt : 1.5 + (1 - Math.exp(-(lt - 1.5) * 1.3)) * .8) * TAU * .9;
  const aC = endCrankA(cr);
  const R = endScene(t, lt, { crank: cr, aL: lt < 3.2 ? aC : tw(lt, 3.2, 4, aC, -.3), sound: lt < 1.5 ? 1 : 0, stripOut: 1 + lt * .2, cells: 30 + lt * 4, eyes: lt > 3 ? 'closed' : 'half', look: [.3, .6], tear: seg(lt, 4.5, 7) });
  // 尾巴：出了缝，被风吹着抖
  if (lt > 1.5) { const sl = R.box.slot, k = Math.sin(t * 9) * 6, kk = Math.sin(t * 13) * 4; stripRibbon([[sl[0] - 2, sl[1] + 2], [sl[0] - 18, sl[1] - 6 + k], [sl[0] - 30, sl[1] + 4 + kk]], 10, 400, 6, { paper: '#d8d0c8' }); }
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.85, .72);
};

// ===== D5：冰湖大远景。对岸铁桥上，一列火车的灯一节节开过去 =====
PBS.D5 = (t, lt, dur) => {
  const k = ease(seg(lt, 0, dur));
  X.save(); cam(lerp(1040, 1000, k), lerp(520, 470, k), lerp(1.2, .85, k));
  lakeNight(t, { winter: true, dk: .7, train: lerp(0, .62, seg(lt, 0, dur)), endLamp: true });
  HE(1030, 652, 9, { view: 'side', noLegs: true, dy: 1.7, night: .5, scarf: '#c0503a', hat: '#3f6a5e' });
  woodL(1030 + 56, 651, 27, { night: .5 });
  snow(t, 200, [-600, -400, 3200, 1800], .8, .9, 33, 30);
  X.restore();
  BLOOM = .5; GRADE = duskGrade(.85, .75);
};

// ===== B1：回到店里。他站在人字梯上，把最后一段纸带挂上铜钩；下梯，顺手拿起踏板上的剪刀 =====
PBS.B1 = (t, lt, dur) => {
  const u = 30, lx = 300, topY = 414;
  X.save(); cam(lerp(560, 640, lt / dur), lerp(480, 560, ease(seg(lt, 3, 6))), lerp(1.3, 1.2, lt / dur));
  shopRoom(t, { dark: .82, lamp: 1, sun: 0, tone: 1.8, season: 'winter', weather: 'snow' });
  ladder(lx, 900, topY);
  // 剪刀放在第一级踏板上
  const step1 = lerp(900, topY, 1 / 6), took = lt > 6.0;
  if (!took) { X.save(); X.translate(lx + 30, step1 - 8); scissors(9, 1, 0); X.restore(); }
  // 下梯：一级一级
  const steps = [topY - 20, lerp(900, topY, 4 / 6), lerp(900, topY, 3 / 6), lerp(900, topY, 2 / 6), step1 + 0, 900];
  const di = clamp((lt - 3.0) / .55, 0, steps.length - 1), i0 = Math.floor(di), fk = di - i0;
  const gy = lt < 3.0 ? topY - 26 : lerp(steps[i0], steps[Math.min(steps.length - 1, i0 + 1)], ease(fk)) - 6 * (i0 < steps.length - 1 ? 1 : 0) - Math.sin(fk * Math.PI) * 14;
  const hook = [430, 218];
  const reach = armFor('front', 'R', u, topY - 26, [hook[0], hook[1] + 6]);
  const hx = lt < 3.0 ? reach.x : lerp(reach.x, lx - 20, ease(seg(lt, 3.0, 3.6))) + (lt > 6.4 ? (lt - 6.4) * 260 : 0);
  // 纸带：到钩子为止已经挂好；最后一段从钩子前一处到他手里（挂上之前跟着手）
  const hung = lt > 2.2;
  drapes(t, 1, { dark: true, cut: hung ? 99 : DRAPES[0].length - 1 });
  const aR = lt < 3.0 ? reach.a + (lt < 2.2 ? Math.sin(lt * 3) * .05 : 0) : lt < 6.0 ? -.4 : tw(lt, 5.6, 6.0, -.4, -1.0);
  const he = HE(hx, gy, u, { eyes: lt < 3 ? 'open' : 'half', look: lt < 3 ? [.5, -1] : lt > 5 ? [.6, .6] : [0, .6], mouth: 'flat', night: .25, lit: '#ffc070', litK: .5, aR, aL: -.4, walk: lt > 6.4 ? walkPh((lt - 6.4) * 260, u) : null });
  if (!hung) { const h = he.hand.R; const prev = DRAPES[0][DRAPES[0].length - 2]; stripRibbon([[prev[0], prev[1]], [lerp(prev[0], h[0], .5), lerp(prev[1], h[1], .5) + 30], [h[0], h[1]]], 24, 300, 11, { paper: '#c8b89a', edge: '#7a6a58' }); }
  if (took) { const h = he.hand.R; X.save(); X.translate(h[0], h[1]); scissors(9, 1, Math.PI / 2); X.restore(); }
  shopBench(t, { dark: .82, lamp: 1, noTea: true });
  benchLamp(1720, PB_DESK - 40, 1, .82);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.8, .75);
};
