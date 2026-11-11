// pb_1.js：前奏 + 主歌一（P1–P4, V1–V8）
const PBS = {};
const RIM = '#ffc890', NIGHT = '#6a70b0';
const HE = (x, y, u, o = {}) => clawdCel(x, y, u, { who: 'he', lit: RIM, litK: .75, ...o });
const SHE = (x, y, u, o = {}) => clawdCel(x, y, u, { who: 'she', lit: RIM, litK: .75, ...o });
const WINTER_NIGHT = { dark: .85, lamp: 1, sun: 0, season: 'winter', weather: 'snow', tone: 1.8 };

// 绕满屋子的纸带（现在时）。r 0..1 展开了多少（B1 里一段段抖开）
const DRAPE_HOOKS = [[985, 226], [720, 232], [430, 218], [985, 380], [1850, 385]];
const DRAPES = [
  [[1150, 700], [1060, 560], [992, 400], [985, 226], [920, 300], [850, 334], [780, 296], [720, 232], [640, 300], [560, 334], [480, 286], [430, 218]],
  [[985, 380], [1100, 462], [1250, 494], [1400, 474], [1550, 486], [1700, 452], [1850, 385]],
  [[910, 566], [870, 640], [820, 700], [760, 770], [690, 830], [640, 890], [560, 930], [440, 950]],
  [[1100, 730], [1080, 820], [1020, 900], [880, 962], [700, 990], [560, 962], [600, 924], [760, 944], [820, 1004], [640, 1044], [400, 1010]],
  [[300, 980], [420, 944], [560, 966], [520, 1012], [380, 1022], [260, 1000], [200, 962], [300, 950]],
];
// 墙上的铜钩
function hooks(dk = .8) { for (const [x, y] of DRAPE_HOOKS) { fill(circP(x, y + 6, 6), mix('#c9a24a', '#3a3420', dk * .6)); curve([[x, y + 6], [x, y - 4], [x + 8, y - 8]], 3, mix('#c9a24a', '#3a3420', dk * .6)); } }
// 人字梯：x 中线，y 地面，top 顶级踏板的 y
function ladder(x, y, top, dk = .8) {
  const c = mix('#b8844e', '#2a2026', dk * .7), cs = mix('#7a4a2a', '#1a1418', dk * .7), w0 = 120, w1 = 60;
  for (const s of [-1, 1]) { line(polyP([[x + s * w0, y], [x + s * w1, top - 20]]), 12, cs); line(polyP([[x + s * (w0 - 4), y], [x + s * (w1 - 4), top - 20]]), 6, c); }
  for (let i = 1; i < 6; i++) { const k = i / 6, yy = lerp(y, top, k), w = lerp(w0, w1, k); rect(x - w, yy - 6, w * 2, 12, c); rect(x - w, yy + 4, w * 2, 3, cs); }
  fill(rrP(x - w1 - 10, top - 26, (w1 + 10) * 2, 22, 4), c); line(rrP(x - w1 - 10, top - 26, (w1 + 10) * 2, 22, 4), 2, cs);
}
function drapes(t, r = 1, o = {}) {
  DRAPES.forEach((pts, i) => {
    if (o.only && !o.only.includes(i)) return;
    if (o.cut && i === 0) pts = pts.slice(0, o.cut);
    const k = clamp(r * DRAPES.length - i); if (k <= 0) return;
    const d = densify(pts, 8), n = Math.max(2, Math.floor(d.length * k));
    stripRibbon(d.slice(0, n), o.w || 24, 30 + i * 70, 11, { twist: q => .5 + .5 * Math.sin(q * 14 + i * 2), light: o.light, paper: o.paper || (o.dark ? '#c8b89a' : '#f4ead4'), edge: o.dark ? '#7a6a58' : '#b8a67e', shade: o.dark ? '#8a7a68' : '#d9c9a2' });
  });
  hooks(o.dark ? .8 : 0);
}

// ===== P1：雪夜，电车终点站。空电车开走，露出亮着的店窗 =====
PBS.P1 = (t, lt, dur) => {
  const k = ease(seg(lt, 0, dur));
  X.save(); cam(lerp(980, 930, k), lerp(600, 660, k), lerp(1.0, 1.4, k));
  shopFront(t, { season: 'winter', weather: 'snow', dk: .85, lit: 1 });
  const tx = lerp(820, 3400, easeIn(seg(lt, .6, 5.2)));
  tram(tx, 1064, .95, { dk: .85, lit: true });
  X.restore();
  snow(t * 1.2, 50, [-100, -200, 2100, 1400], .55, 2.4, 9, 40);
  rect(0, 0, W, H, '#000', 1 - ease(seg(lt, 0, 1.6)));
  BLOOM = .45; GRADE = duskGrade(.9, .75);
};

// ===== P2：店里。纸带绕满每个角落，他坐在台灯下 =====
PBS.P2 = (t, lt, dur) => {
  const k = ease(seg(lt, 0, dur));
  X.save(); cam(lerp(820, 1040, k), lerp(520, 540, k), 1.06);
  shopRoom(t, { ...WINTER_NIGHT, hideSlot: [1, 3] });
  woodBox(1408, 370, 92, { night: .5 });
  ladder(300, 900, 414);
  drapes(t, 1, { dark: true });
  HE(1440, 768, 30, { eyes: 'half', look: [0, .7], mouth: 'flat', night: .35, lit: '#ffc070', litK: .6, aL: -.4, aR: -.4 });
  shopBench(t, { ...WINTER_NIGHT, teaX: 1840 });
  benchLamp(1720, PB_DESK - 40, 1, .85);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.8, .8);
};

// ===== P3：他的手。剪刀张开卡在纸带上，没剪下去 =====
PBS.P3 = (t, lt, dur) => {
  const u = 30, x = 1440, gy = 768;
  X.save(); cam(lerp(1450, 1470, lt / dur), 610, 2.5);
  soft(() => { shopRoom(t, { ...WINTER_NIGHT, hideSlot: [1, 3] }); woodBox(1408, 370, 92, { night: .5 }); drapes(t, 1, { dark: true }); }, 7);
  const aL = -.55, aR = -.45 + Math.sin(lt * 9) * .012;
  const hL = handAt('front', 'L', x, gy, u, aL), hR = handAt('front', 'R', x, gy, u, aR);
  HE(x, gy, u, { eyes: 'half', look: [.5, .9], mouth: 'flat', night: .35, lit: '#ffc070', litK: .7, aL, aR });
  // 纸带：从台面左边起，左手拎起来，穿过剪刀口，垂到台面右边
  const cut = [hR[0] - 6, hR[1] - 4];
  stripRibbon([[1040, 716], [1170, 700], [hL[0], hL[1] + 4], [1400, cut[1] - 10], [cut[0], cut[1]], [1760, 690], [1880, 718]], 22, 150, 11, { paper: '#d8c8a8', edge: '#7a6a58', twist: q => .8 + .2 * Math.sin(q * 8) });
  scissors(14, .12 + .04 * Math.sin(lt * 7), 0);
  X.save(); X.translate(hR[0] + 4, hR[1] + 2); X.rotate(Math.PI + .35); scissors(14, .1 + .03 * Math.sin(lt * 7)); X.restore();
  shopBench(t, { ...WINTER_NIGHT, teaX: 1840 });
  benchLamp(1720, PB_DESK - 40, 1, .85);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.8, .8);
};

// ===== P4：他抬头——货架上那只刻着白花的小木盒（她还回来的那只）=====
PBS.P4 = (t, lt, dur) => {
  const k = ease(seg(lt, 0, dur));
  X.save(); cam(1430, lerp(350, 330, k), lerp(2.0, 3.6, k));
  shopRoom(t, { ...WINTER_NIGHT, hideSlot: [1, 3] });
  drapes(t, 1, { dark: true });
  woodBox(1408, 370, 92, { night: .4 });
  glow(1420, 320, 200, '#ffc070', .25 + .1 * Math.sin(lt * 2));
  X.restore();
  BLOOM = .5; GRADE = duskGrade(.8, .8);
};

// ===== V1：春雨黄昏。她护着八音盒沿街跑，钻进雨棚，推门 =====
PBS.V1 = (t, lt, dur) => {
  const u = 18, gy = 922, x = lerp(-120, 1150, seg(lt, 0, 3.8));
  const doorK = ease(seg(lt, 3.3, 4.2));
  X.save(); cam(lerp(560, 980, ease(seg(lt, 0, 4))), 700, 1.45);
  shopFront(t, { weather: 'rain', dk: .2, doorOpen: doorK });
  const walking = lt < 3.8, ph = walkPh(x + 120, u, 2.2);
  const a = .35, hand = handAt('side', 'L', x, gy, u, a);
  if (lt < 4.6) {
    const inK = seg(lt, 4.0, 4.6);
    X.save(); if (inK > 0) { X.beginPath(); X.rect(1080 + 200 * (1 - doorK * .7), 300, 2000, 900); X.rect(-2000, 300, 3080, 900); X.clip(); }
    SHE(x + inK * 60, gy, u, { view: 'side', walk: walking ? ph : null, dy: walking ? -Math.abs(Math.sin(ph * Math.PI * 2)) * .25 : 0, eyes: 'closed', mouth: 'flat', aL: a, lit: '#ffd0a0', litK: .5 });
    blueBox(hand[0] + inK * 60 + u * .8, hand[1] + u * 1.4, u * 3.6, { lid: 0 });
    X.restore();
  }
  X.restore();
  BLOOM = .4; GRADE = duskGrade(1, .15);
};

// 盒子镜像摆放：摇柄朝左，朝着站在左边的她
function boxL(bx, by, s, o) { X.save(); X.translate(bx, 0); X.scale(-1, 1); X.translate(-bx, 0); const r = blueBox(bx, by, s, o); X.restore(); const m = p => p && [2 * bx - p[0], p[1]]; return { crank: m(r.crank), top: m(r.top), teeth: r.teeth && r.teeth.map(m) }; }
// ===== V2：门铃响，她进来，把八音盒放上台面，一摇——小花转了，没声音。他伸手把盒子拉过去 =====
PBS.V2 = (t, lt, dur) => {
  const u = 34, gyS = 905, gyH = 772, s = 92, by = 724, hx = 1290;
  X.save(); cam(lerp(700, 760, lt / dur), 560, 1.38);
  shopRoom(t, { sun: 1, weather: 'rain', bellT: lt });
  // 他伸手能碰到的地方 → 盒子就放在那里
  const sh = gyH - 4.5 * u, reachY = by - s * .48 - 8, aReach = Math.asin(clamp((sh - reachY) / (2.1 * u), -1, 1));
  const contact = handAt('front', 'L', hx, gyH, u, aReach), bx0 = contact[0] - s * .4;
  const aPull = aReach - .38, pull = ease(seg(lt, 3.9, 4.6));
  const aH = lt < 3.9 ? tw(lt, 3.2, 3.85, -.5, aReach) : lerp(aReach, aPull, pull);
  const hH = handAt('front', 'L', hx, gyH, u, aH), bx = lt < 3.9 ? bx0 : hH[0] - s * .4;
  HE(hx, gyH, u, { eyes: lt > .4 ? 'wide' : 'half', look: [-.8, lt > 2 ? .5 : 0], mouth: lt > 3 ? 'flat' : 'o', aL: aH, aR: -.5 });
  shopBench(t, { sun: 1, weather: 'rain' });
  // 她：抱着盒子从门口走到台前 → 放下 → 换手去摇柄
  const hold = [-s * .38, -s * .3]; // 手在盒子左上角
  const putHand = [bx0 + hold[0], by + hold[1]];
  const pl = armFor('q', 'R', u, gyS, putHand);
  const walkK = ease(seg(lt, .2, 1.6)), sx0 = lerp(320, pl.x, walkK);
  const putK = ease(seg(lt, 1.6, 2.2)), cK = ease(seg(lt, 2.2, 2.5)), crankK = seg(lt, 2.5, 3.3);
  const aCarry = -.15, aS0 = lerp(aCarry, pl.a, putK);
  const carryHand = handAt('q', 'R', sx0, gyS, u, aS0);
  let box;
  if (putK < 1) box = boxL(carryHand[0] - hold[0], lerp(carryHand[1] - hold[1] + 26, by, putK), s, { lid: 0 });
  else box = boxL(bx, by, s, { lid: 0, crank: -crankK * TAU * 1.5 + Math.PI, spin: crankK * TAU * 3 });
  // 摇柄：手移过去握住
  let sx = sx0, aS = aS0;
  if (putK >= 1 && lt < 3.4) { const c = box.crank, pa = Math.asin(clamp(((gyS - 4.5 * u) - c[1]) / (2.1 * u), -1, 1)), px = c[0] - (5 * u + 2.1 * u * Math.cos(pa)); sx = lerp(pl.x, px, cK); aS = lerp(pl.a, pa, cK); }
  else if (lt >= 3.4) { sx = lerp(pl.x, pl.x - 30, ease(seg(lt, 3.4, 3.9))); aS = tw(lt, 3.4, 3.8, pl.a, -.3); }
  SHE(sx, gyS, u, { view: 'q', walk: lt < 1.6 ? walkPh(sx0 - 320, u) : null, eyes: lt > 3.3 ? 'sad' : 'open', look: lt > 3.3 ? [1, -.2] : [.4, .4], mouth: lt > 3.3 ? 'frown' : 'smile', aR: aS, lit: '#ffd0a0', litK: .5 });
  // 摇了不响：机芯里卡了一下，冒一小缕灰
  if (crankK > .2 && crankK < 1) for (let i = 0; i < 3; i++) { const ph = (crankK * 3 + i * .33) % 1; fill(circP(box.top[0] + ph * 12, box.top[1] - 10 - ph * 34, 4 * (1 - ph)), '#8a7a6a', .55 * (1 - ph)); }
  // 门口的雨水滴：她身上
  if (lt < 2) for (let i = 0; i < 4; i++) { const ph = (t * 1.5 + hash(i)) % 1; fill(circP(sx - 4 * u + i * 2.6 * u, gyS - 2 * u + ph * 2 * u, 3), '#dbe8f2', .7 * (1 - ph)); }
  X.restore();
  BLOOM = .38; GRADE = duskGrade(1, .2);
};

// ===== V3：台面特写。他掀开盖子，用镊子换上一根新簧片，她凑过来看 =====
PBS.V3 = (t, lt, dur) => {
  const bx = 1105, by = 730, s = 150, u = 34, gyH = 772;
  const zin = ease(seg(lt, 1.0, 1.8)) * (1 - ease(seg(lt, 3.4, 4.2)));
  X.save(); cam(lerp(1110, 1098, zin), lerp(640, 655, zin), lerp(3.1, 5.6, zin));
  soft(() => { shopRoom(t, { sun: 1, weather: 'rain' }); }, 8);
  const lid = tw(lt, .1, .8, 0, 1), inK = ease(seg(lt, 1.4, 3.0)), done = lt > 3.0;
  // 先量一下簧片在哪（不画），好让他的手对准
  const probe = (() => { X.save(); X.globalAlpha = 0; const r = boxL(bx, by, s, { lid: 1, gap: 4 }); X.restore(); return r.teeth[4]; })();
  const off = [34, -24], tgt = armFor('front', 'L', u, gyH, [probe[0] + off[0], probe[1] + off[1]]);
  const aL = lt < 4.0 ? tw(lt, .6, 1.4, -.8, tgt.a + .35) - .35 * inK : tw(lt, 4.0, 4.7, tgt.a, -.8);
  const he = HE(tgt.x, gyH, u, { eyes: 'half', look: [-.9, .9], mouth: done ? 'smile' : 'flat', aL, aR: -.6 });
  shopBench(t, { sun: 1, weather: 'rain', bare: true });
  boxL(bx, by, s, { lid, gap: done ? -1 : 4 });
  // 她在左边凑过来
  SHE(905, 905 - tw(lt, .5, 1.5, 0, 14), u, { view: 'q', eyes: done ? 'happy' : 'wide', look: [1, .6], mouth: done ? 'smile' : 'o', noArms: true, lit: '#ffd0a0', litK: .6 });
  const h = he.hand.L;
  if (h && lt < 4.7) {
    const ang = Math.atan2(-off[1], -off[0]), len = Math.hypot(off[0], off[1]) + 3;
    tweezers(h[0], h[1], len, ang, done ? 0 : 1);
    const tip = [h[0] - off[0] * (len - 3) / len, h[1] - off[1] * (len - 3) / len];
    if (!done) { rect(tip[0] - 1.6, tip[1] - 3, 3.4, 5.5, '#f2d27a'); fill(circP(tip[0], tip[1] - 2.4, 1.3), '#fff6d8'); }
  }
  if (done) glow(probe[0], probe[1], 30, '#ffe8a8', .6 * Math.exp(-(lt - 3) * 2));
  X.restore();
  BLOOM = .4; GRADE = duskGrade(1, .15);
};

// ===== V4：她摇响了，笑了。他在台后偷偷打第一个孔——咔——她回头，他把打孔器藏到台面下 =====
PBS.V4 = (t, lt, dur) => {
  const u = 34, gyS = 905, gyH = 772, bx = 1130, by = 730, s = 96;
  X.save(); cam(lerp(1200, 1230, lt / dur), 560, 1.42);
  shopRoom(t, { sun: 1, weather: 'rain' });
  const turn = lt > 2.75 && lt < 3.9;
  const cr = (turn ? 2.75 : lt < 2.75 ? lt : lt - 1.15) * TAU * .8;
  // 他：两手在台面后沿，左手按着纸带，右手拿打孔器
  const punchT = hits(lt, [2.35]);
  const aL = tw(lt, .9, 1.6, -.5, -.98), aR = lt < 2.8 ? tw(lt, 1.2, 1.9, -.5, -.98) : tw(lt, 2.8, 3.0, -.98, -1.55, easeOut);
  const hx = 1560, hL = handAt('front', 'L', hx, gyH, u, aL), hR = handAt('front', 'R', hx, gyH, u, aR);
  HE(hx, gyH, u, { eyes: turn ? 'wide' : 'open', look: turn ? [-1, 0] : [-1, .3], mouth: turn ? 'wobble' : 'smile', blush: turn ? 1 : .6, aL, aR, sq: punchT < .15 ? .03 : 0 });
  if (lt > .9) stripRibbon([[hL[0] - 40, hL[1] + 4], [hL[0], hL[1] + 2], [lerp(hL[0], hR[0], .5), hL[1] + 3], [hR[0] - 6, hL[1] + 2], [hR[0] + 50, hL[1] + 4]], 14, 4 - (hR[0] - 6 - hL[0] + 40) / 9, 9, { until: lt > 2.35 ? 5 : 4, twist: () => .5 });
  if (lt < 3.0) { X.save(); X.translate(hR[0], hR[1]); punchTool(5, punchT >= 0 && punchT < .12 ? 1 : 0, Math.PI + .5); X.restore(); }
  if (punchT >= 0 && punchT < .4) { const px = hR[0] - 14, py = hR[1] + 4; glow(px, py, 40, '#fff2c0', .8 * (1 - punchT / .4)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; curve([[px + Math.cos(a) * (10 + punchT * 60), py + Math.sin(a) * (10 + punchT * 60)], [px + Math.cos(a) * (18 + punchT * 70), py + Math.sin(a) * (18 + punchT * 70)]], 2.5, '#fff2c0', 1 - punchT / .4); } }
  shopBench(t, { sun: 1, weather: 'rain' });
  const box = boxL(bx, by, s, { lid: 1, crank: -cr + Math.PI, spin: cr * 2, sound: turn ? .2 : 1 });
  // 她：右手握住摇柄（手跟着摇柄转）
  const c = box.crank, pa = Math.asin(clamp(((gyS - 4.5 * u) - c[1]) / (2.1 * u), -1, 1));
  const sx = c[0] - (5 * u + 2.1 * u * Math.cos(pa));
  SHE(turn ? sx : sx, gyS, u, { view: turn ? 'front' : 'q', eyes: turn ? 'wide' : 'happy', look: turn ? [1, 0] : [1, .5], mouth: turn ? 'o' : 'smile', aR: turn ? -.3 : pa, aL: -.3, blush: .7, lit: '#ffd0a0', litK: .55 });
  // 她笑的那一下化成一点光，飘进他的打孔器——这个孔记下的是她
  mote([sx + 1.6 * u, gyS - 6.2 * u], [hR[0] - 14, hR[1] + 4], (lt - 1.85) / .5);
  X.restore();
  BLOOM = .4; GRADE = duskGrade(1, .15);
};

// ===== V5：电车上并排坐。她戴着耳机看窗外，他张嘴想说话，又闭上；手里的纸带空着 =====
PBS.V5 = (t, lt, dur) => {
  const u = 34, gy = 745 + 2 * u;
  X.save(); cam(lerp(940, 980, lt / dur), 600, lerp(1.4, 1.5, lt / dur));
  tramInside(t, { season: 'spring', scroll: t * 300 });
  const say = lt > 1.0 && lt < 2.3;
  const aR = tw(lt, .9, 1.3, -.6, .1) - tw(lt, 2.3, 2.8, 0, .7);
  SHE(1150, gy, u, { view: 'q', eyes: 'half', look: [.6, -.9], mouth: 'flat', ear: 'R', aR: -.6, aL: -.6, blush: .2 });
  // 耳机线垂到她身下（揣在口袋里的播放器）
  const hl = HE(780, gy, u, { view: 'q', eyes: lt > 2.4 ? 'half' : 'open', look: lt > 2.4 ? [0, 1] : [1, -.1], mouth: say ? 'o' : 'flat', aR, aL: -.7 });
  // 他膝上的纸带：从左手垂下来，一段空白
  const hL = hl.hand.L || [700, 780];
  stripRibbon([[hL[0], hL[1]], [hL[0] + 10, hL[1] + 40], [hL[0] + 60, hL[1] + 60], [hL[0] + 130, hL[1] + 50]], 16, 34, 9);
  X.restore();
  BLOOM = .38; GRADE = duskGrade(1, 0);
};

// ===== V6：雨中电车站。他没伞，淋着；她把伞斜过来罩住他。他抬头——背后的手悄悄打了一个孔 =====
PBS.V6 = (t, lt, dur) => {
  const u = 30, gy = 900;
  const sx = lerp(1500, 1010, ease(seg(lt, 0, 1.6))), walking = lt < 1.6;
  const tilt = tw(lt, 1.6, 2.3, -.05, .5);
  X.save(); cam(860, 620, 1.5);
  tramStop(t, { weather: 'rain', dk: .15 });
  // 他：站在站牌旁，缩着
  const look = lt > 2.3;
  HE(760, gy, u, { view: 'q', eyes: look ? 'wide' : 'closed', look: look ? [.6, -1] : [0, 0], mouth: look ? 'o' : 'frown', blush: look ? 1 : .3, aL: -.9, aR: -.5, sq: look ? 0 : .04 });
  // 雨打在他头顶（伞罩过来之后停）
  if (!look) for (let i = 0; i < 6; i++) { const ph = (t * 2 + hash(i)) % 1; fill(circP(700 + i * 22, gy - 8 * u - 4 - ph * 10, 3), '#dbe8f2', .8 * (1 - ph)); }
  // 背后的手：咔
  const p = hits(lt, [3.4]);
  if (p >= 0 && p < .5) { const hp = handAt('q', 'L', 760, gy, u, -.9); glow(hp[0], hp[1], 50, '#fff2c0', .9 * (1 - p / .5)); }
  // 她：打着伞走过来，伞往他那边斜
  const aR = .95, flip = true;
  const sh = SHE(sx, gy, u, { view: 'q', flip, walk: walking ? walkPh(1500 - sx, u) : null, eyes: lt > 2.3 ? 'happy' : 'open', look: [-1, 0], mouth: lt > 2.5 ? 'smile' : 'flat', aR, aL: -.4 });
  const hR = sh.hand.R;
  X.save(); X.translate(hR[0], hR[1]); umbrella(u, u * 6.4, -tilt, '#e9a0a8', 1); X.restore();
  mote([sx - 1.2 * u, gy - 6.2 * u], handAt('q', 'L', 760, gy, u, -.9), (lt - 2.9) / .5);
  X.restore();
  BLOOM = .38; GRADE = duskGrade(1, .1);
};

// ===== V7：夜里他一个孔一个孔地打，纸带越来越长，垂下桌沿 =====
PBS.V7 = (t, lt, dur) => {
  const u = 30, x = 1360, gy = 768, beat = BEAT * 2;
  const n = Math.floor(lt / beat), ph = (lt % beat) / beat;
  X.save(); cam(lerp(1360, 1380, lt / dur), lerp(640, 660, lt / dur), lerp(1.75, 1.95, lt / dur));
  shopRoom(t, { dark: .75, lamp: 1, sun: 0, tone: 1.8 });
  const aL = -1.15, aR = -1.1 + (ph < .2 ? -.08 : 0);
  const hL = handAt('front', 'L', x, gy, u, aL), hR = handAt('front', 'R', x, gy, u, aR);
  HE(x, gy, u, { eyes: 'open', look: [0, .9], mouth: 'smile', night: .2, lit: '#ffc070', litK: .7, aL, aR });
  shopBench(t, { dark: .75, lamp: 1, noTea: true });
  // 纸带：右边垂下桌沿的是打过的，往左穿过两手，接到左边的纸卷
  const cur = 70 + n, hang = 60 + lt * 22;
  const pts = [[hR[0] + 120, PB_DESK + 14 + hang], [hR[0] + 110, PB_DESK + 40], [hR[0] + 80, PB_DESK - 8], [hR[0], hR[1] + 4], [x, PB_DESK - 30], [hL[0], hL[1] + 4], [hL[0] - 60, PB_DESK - 30], [hL[0] - 110, PB_DESK - 30]];
  const len = (() => { const d = densify(pts, 5); let L = 0; for (let i = 1; i < d.length; i++) L += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); return L; })();
  const toPunch = (() => { const d = densify(pts.slice(0, 4), 5); let L = 0; for (let i = 1; i < d.length; i++) L += Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]); return L; })();
  stripRibbon(pts, 18, cur - toPunch / 9 + ph * .3, 9, { until: cur + 1 });
  // 纸卷
  fill(ellP(hL[0] - 120, PB_DESK - 30, 26, 30), '#f4ead4'); for (let i = 1; i < 5; i++) line(ellP(hL[0] - 120, PB_DESK - 30, 26 * i / 5, 30 * i / 5), 1.5, '#b8a67e');
  X.save(); X.translate(hR[0], hR[1]); punchTool(4.4, ph < .15 ? 1 : 0, -.2); X.restore();
  if (ph < .25) glow(hR[0] + 6, hR[1], 30, '#fff2c0', .7 * (1 - ph / .25));
  benchLamp(1700, PB_DESK - 40, 1, .75);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.8, .55);
};

// ===== V8：他给她做一只小木盒，盖上刻她发夹那朵花，纸带卷进去。抬头：墙上贴着烟火节的画 =====
PBS.V8 = (t, lt, dur) => {
  const u = 30, gy = 768, bx = 1172, by = 726, s = 150;
  const up = ease(seg(lt, 3.6, 5.0));
  X.save(); cam(lerp(1250, 1290, up), lerp(640, 380, up), lerp(2.3, 2.0, up));
  shopRoom(t, { dark: .75, lamp: 1, sun: 0, tone: 1.8 });
  // 贴在货架侧板上的海报：画着烟火和湖
  X.save(); X.translate(1240, 250); X.rotate(-.03);
  fill(rrP(-4, -4, 188, 248, 3), '#000000', .3); fill(rrP(-8, -8, 188, 248, 3), '#efe2c8');
  X.beginPath(); X.rect(4, 4, 164, 200); X.clip(); X.fillStyle = lin(0, 0, 0, 204, [[0, '#1a2050'], [.7, '#7a4a6a'], [1, '#e89a6a']]); X.fillRect(4, 4, 164, 200);
  firework(3, 1.3, 86, 70, 50, '#ffb35c', 3); firework(3, 1.5, 130, 110, 28, '#ff8fa8', 5); rect(4, 160, 164, 44, '#2a1a3a'); for (let i = 0; i < 6; i++) fill(ellP(16 + i * 28, 156, 6, 8), ['#ff8a5a', '#ffd06a'][i % 2]);
  X.restore(); fill(circP(1326, 246, 5), '#c0392b');
  // 他：左手先把盖子按下，再握刀刻花（刀尖跟着手）
  const lidK = lt < 1.6 ? tw(lt, .4, 1.4, 1, 0) : 0, carve = ease(seg(lt, 1.6, 3.5));
  const hx = 1380, base = -.29, wig = (lt > 1.6 && lt < 3.5) ? Math.sin(lt * 9) * .05 : 0;
  const aL = lt < 1.6 ? tw(lt, 0, .4, -.4, base + .25) - tw(lt, .4, 1.4, 0, .25) : lt < 3.6 ? base + wig : tw(lt, 3.6, 4.0, base, -.5);
  const hL = handAt('front', 'L', hx, gy, u, aL);
  HE(hx, gy, u, { eyes: lt > 3.7 ? 'open' : 'half', look: lt > 3.7 ? [-.2, -1] : [-.6, .9], mouth: 'smile', night: .2, lit: '#ffc070', litK: .7, aL, aR: -.5 });
  shopBench(t, { dark: .75, lamp: 1, noTea: true });
  woodBox(bx, by, s, { lid: lidK, carve, night: .2 });
  if (lt > 1.5 && lt < 3.7) { knife(hL[0], hL[1], 30, 2.2 + wig * 3); for (let i = 0; i < 3; i++) { const ph = (lt * 2 + i * .3) % 1; fill(circP(hL[0] + 4 + ph * 14, hL[1] + 6 - ph * 16, 1.6), '#e8c890', (1 - ph) * (lt < 3.5 ? 1 : 0)); } }
  benchLamp(1720, PB_DESK - 40, 1, .75);
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.8, .55);
};
