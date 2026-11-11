// pb_2.js：副歌一 + 间奏（C1–C7, I1, I2）
// 烟火：从 58.9s 起每两拍一朵（落在拍点上），位置颜色由编号定
const FW_COLS = ['#ffb35c', '#ff8fa8', '#ffe08a', '#9fd8ff', '#ff7a5a', '#c8a0ff'];
function festivalFW(t, t0 = 59.5, t1 = 96, lo = 0) {
  const out = [];
  for (let i = 0; ; i++) {
    const b = BT(Math.ceil((t0 - OFF) / BEAT) + i * 2 + (hash(i * 3) > .7 ? 1 : 0)); if (b > t1) break;
    if (b < t - 3 || b > t + 1.2) continue;
    out.push([b, 300 + hash(i * 7) * 1500, 80 + hash(i * 5) * 200 + lo, 110 + hash(i * 11) * 90, FW_COLS[i % FW_COLS.length], i * 13 + 1]);
  }
  return out;
}
// 最近一朵烟火的颜色和亮度（打在脸上的光）
function fwLight(t, list) { let best = null; for (const f of list) { const k = t - f[0]; if (k >= 0 && k < 2.4) { const a = Math.exp(-k * 1.6); if (!best || a > best[1]) best = [f[4], a]; } } return best || ['#ffb35c', 0]; }
// 码头放大画（人站在码头上时用）
function dockScene(t, o, z = 1.3, cx = 1000, cy = 860) {
  X.save(); X.translate(cx, cy); X.scale(z, z); X.translate(-cx, -cy); lakeNight(t, o); X.restore();
}

// ===== C1：湖边烟火节。灯笼、木栈道、人群；两人并肩走，他抱着小木盒 =====
PBS.C1 = (t, lt, dur) => {
  const u = 22, gy = 990, x = lerp(320, 980, lt / dur);
  const fw = festivalFW(t);
  X.save(); cam(x + 120, 700, 1.3);
  lakeNight(t, { fw, train: null });
  for (let i = 0; i < 6; i++) stall(-500 + i * 520, 880, 240, ['#b8463a', '#2f5a4e', '#c9903a'][i % 3], i);
  crowd(t, 905, 12, 3, 13, '#ffb070');
  // 两人：侧面朝右走，她在里侧（远一点、略小）
  const ph = walkPh(x - 320, u);
  SHE(x + 150, gy - 18, u * .96, { view: 'side', walk: ph + .3, eyes: 'happy', mouth: 'smile', lit: '#ffb070', litK: .6, night: .3, aL: -.2 });
  const he = HE(x, gy, u, { view: 'side', walk: ph, eyes: 'open', look: [.6, -.2], mouth: 'smile', blush: .8, lit: '#ffb070', litK: .6, night: .3, aL: .35 });
  const h = he.hand.L; woodBox(h[0] + u * .9, h[1] + u * 1.2, u * 2.8, { night: .3 });
  X.restore();
  BLOOM = .5; GRADE = duskGrade(.9, .35);
};

// ===== C2：码头上。他把木盒递过去，捧着；她掀开盖子 =====
const DK = { u: 22, gy: 770, he: 880, she: 1225 };
function dockPair(t, lt, o) {
  const { u, gy } = DK, fw = festivalFW(t), L = fwLight(t, fw);
  dockScene(t, { fw, train: o.train, noFront: true }, 1.3);
  // 他：右手托着盒子
  const aH = o.aH ?? .15, hx = o.hx ?? DK.he;
  const he = HE(hx, gy, u, { view: 'q', eyes: o.heEyes || 'open', look: o.heLook || [1, -.2], mouth: o.heMouth || 'smile', blush: o.heBlush ?? .8, aR: aH, aL: -.4, night: .35, lit: L[1] > .05 ? L[0] : '#ffb070', litK: .4 + L[1] * .5 });
  const h = he.hand.R, s = u * 3.2;
  const bx = h[0] + s * .5, by = h[1] + s * .22;
  const box = o.noBox ? null : woodBox(bx, by, s, { lid: o.lid || 0, crank: o.crank || 0, night: .3, sound: o.sound || 0 });
  // 她：右手（朝他那边）去开盖、摇
  let aS = o.aS ?? -.3, sx = o.sx ?? DK.she;
  if (o.sheTo && box) { const tgt = o.sheTo(box, bx, by, s); const pa = Math.asin(clamp(((gy - 4.5 * u) - tgt[1]) / (2.1 * u), -1, 1)); const want = tgt[0] + (5 * u + 2.1 * u * Math.cos(pa)); sx = lerp(sx, want, o.sheK ?? 1); aS = lerp(aS, pa, o.sheK ?? 1); }
  const she = SHE(sx, gy, u, { view: o.sheView || 'q', flip: o.sheFlip ?? true, eyes: o.sheEyes || 'open', look: o.sheLook || [-1, .3], mouth: o.sheMouth || 'smile', aR: aS, aL: -.4, night: .35, lit: L[1] > .05 ? L[0] : '#ffb070', litK: .4 + L[1] * .5, walk: o.sheWalk, rot: o.sheRot || 0 });
  if (o.ticket > 0 && she.hand.R) ticket(she.hand.R[0] - u * .6, she.hand.R[1] - u * .9, u * 2.4, o.ticket);
  X.save(); X.translate(1000, 860); X.scale(1.3, 1.3); X.translate(-1000, -860); lakeFront(t, {}); X.restore();
  return { box, bx, by, s, L };
}
PBS.C2 = (t, lt, dur) => {
  X.save(); cam(lerp(1060, 1050, lt / dur), lerp(560, 600, lt / dur), lerp(1.45, 1.6, lt / dur));
  const offer = tw(lt, .3, 1.4, -.5, .15);
  const lid = tw(lt, 2.6, 3.6, 0, 1), cr = seg(lt, 4.0, 9) * TAU * 3.5;
  dockPair(t, lt, {
    aH: offer, lid, crank: cr, sound: seg(lt, 4.1, 4.6), heEyes: lt > 1.4 ? 'happy' : 'open', heBlush: 1,
    sheTo: (box, bx, by, s) => lt < 3.8 ? [bx + s * .2, by - s * .42 - s * .14 - (lid > .5 ? (lid - .5) * s * .5 : 0)] : box.crank,
    sheK: lt < 1.6 ? 0 : lt < 3.8 ? ease(seg(lt, 1.6, 2.5)) : 1,
    sheEyes: lt > 3.6 ? 'happy' : 'wide', sheMouth: lt > 3.6 ? 'smile' : 'o',
  });
  X.restore();
  BLOOM = .5; GRADE = duskGrade(.9, .35);
};

// ===== C3：她的侧脸。烟火在背后炸开，彩光扫过她的脸；她摇着摇柄，光熄下去，侧脸也暗了 =====
PBS.C3 = (t, lt, dur) => {
  const u = 92, gy = 1250, x = 1320, fw = festivalFW(t), L = fwLight(t, fw);
  const fade = ease(seg(lt, 3.4, dur));
  X.save(); cam(lerp(1080, 1100, lt / dur), 540, 1.0);
  soft(() => { X.save(); X.translate(960, 700); X.scale(1.3, 1.3); X.translate(-960, -700); lakeNight(t, { fw: festivalFW(t, 59.5, 72.5) }); X.restore(); }, 7);
  // 她：侧面朝左（朝他），右手在画外摇；身体随摇柄轻轻晃
  const cr = lt * TAU * .7;
  const lit = L[1] > .05 ? L[0] : '#ffb070', litK = (.35 + L[1] * .65) * (1 - fade * .8);
  SHE(x, gy, u, { view: 'side', flip: true, eyes: lt > 2.6 ? 'half' : 'open', look: [-.4, .2], mouth: lt > 2 ? 'flat' : 'smile', aL: .55 + Math.sin(cr) * .12, night: .35 + fade * .45, lit, litK, rot: Math.sin(cr) * .008, blush: .5 * (1 - fade) });
  // 打在脸上的烟火光（只在受光一侧）
  if (L[1] > .02) glow(x - u * 3, gy - u * 6, u * 6, L[0], .35 * L[1] * (1 - fade));
  X.restore();
  rect(0, 0, W, H, '#05060f', fade * .35);
  BLOOM = .55; GRADE = duskGrade(.9, .4 + fade * .3);
};

// ===== C4：纸带走到头。尾巴从缝里甩出来，摇柄空转了两圈，停了 =====
PBS.C4 = (t, lt, dur) => {
  const cr = (68.7 - 63.8 - 4.0) / 5 * TAU * 3.5 + (lt < 1.0 ? lt * TAU * .7 : 1.0 * TAU * .7 + (1 - Math.exp(-(lt - 1.0) * 1.2)) * TAU * 1.1);
  X.save(); cam(lerp(1060, 1080, lt / dur), lerp(640, 660, lt / dur), 3.0);
  const P = dockPair(t, lt, { aH: .15, lid: 1, crank: cr, sound: lt < 1.0 ? 1 - lt : 0, heEyes: lt > 1.6 ? 'wide' : 'happy', heMouth: lt > 1.6 ? 'o' : 'smile', sheTo: box => box.crank, sheEyes: lt > 1.6 ? 'open' : 'happy' });
  // 纸带：从侧缝出来往下垂；lt≈1.2 尾巴出缝，甩一下，落到码头木板上
  const sl = P.box.slot, s = P.s, tail = clamp((lt - 1.2) / 1.0);
  const drop = 120 + lt * 30;
  if (lt < 1.2) stripRibbon([[sl[0], sl[1]], [sl[0] + s * .25, sl[1] + s * .05], [sl[0] + s * .38, sl[1] + s * .45], [sl[0] + s * .4, sl[1] + drop]], s * .14, 160 + lt * 3, s * .07, { paper: '#e8d8b8' });
  else { const fall = easeIn(tail); stripRibbon([[sl[0] + s * .1 + fall * s * .3, sl[1] + s * .05 + fall * 70], [sl[0] + s * .38, sl[1] + s * .45 + fall * 40], [sl[0] + s * .4, sl[1] + drop + fall * 20]], s * .14, 170, s * .07, { paper: '#e8d8b8' }); }
  X.restore();
  BLOOM = .45; GRADE = duskGrade(.85, .45);
};

// ===== C5：她轻轻笑了一下，合上盖子，把盒子推回他手里。她转头——对岸铁桥上，一列火车正开过去 =====
PBS.C5 = (t, lt, dur) => {
  // 0–1.3 合盖；1.5–2.3 把盒子推回他手里，轻轻摇头；2.5–3.6 拿出一张画着火车的车票；3.8 起转头看对岸开过去的火车
  const tk = ease(seg(lt, 3.6, 5));
  X.save(); cam(lerp(lerp(1050, 1150, ease(seg(lt, 2.5, 3.2))), 1150, tk), lerp(lerp(600, 610, ease(seg(lt, 2.5, 3.2))), 470, tk), lerp(lerp(1.6, 2.1, ease(seg(lt, 2.5, 3.2))), 1.05, tk));
  const lid = tw(lt, .5, 1.2, 1, 0), push = ease(seg(lt, 1.5, 2.3));
  const turn = lt > 3.8, showT = lt > 2.5 && lt < 3.9 ? ease(seg(lt, 2.5, 2.9)) * (1 - seg(lt, 3.6, 3.9)) : 0;
  dockPair(t, lt, {
    aH: lerp(.15, -.25, push), hx: DK.he - push * 18, lid,
    heEyes: lt > 3.0 ? 'sad' : lt > 2.5 ? 'wide' : 'open', heLook: turn ? [1, -.6] : [1, -.1], heMouth: lt > 1.6 ? 'flat' : 'smile', heBlush: .3,
    sheTo: (box, bx, by, s) => lt < 1.3 ? [bx + s * .2, by - s * .42 - s * .14 - (lid > .5 ? (lid - .5) * s * .5 : 0)] : lt < 2.4 ? [bx + s * .5, by - s * .25] : [bx + s * 1.3, by - s * .9],
    sheK: lt < 2.4 ? 1 : lt < 3.6 ? 1 : 1 - ease(seg(lt, 3.6, 4.0)),
    sheEyes: lt < 1.4 ? 'happy' : lt < 2.4 ? 'half' : turn ? 'half' : 'happy', sheMouth: lt < 2.4 ? 'flat' : 'smile', sheFlip: !turn, sheLook: turn ? [1, -.6] : [-1, .3],
    sheRot: lt > 1.5 && lt < 2.4 ? Math.sin((lt - 1.5) * 14) * .04 * (1 - seg(lt, 1.9, 2.4)) : 0,
    ticket: showT,
    train: seg(lt, 3.0, 13),
  });
  X.restore();
  BLOOM = .5; GRADE = duskGrade(.9, .4);
};

// ===== C6：她沿着灯笼走远，回头挥了一次手，被人群吞掉 =====
PBS.C6 = (t, lt, dur) => {
  const u = DK.u, fw = festivalFW(t);
  X.save(); cam(lerp(1150, 1300, lt / dur), 600, lerp(1.3, 1.2, lt / dur));
  dockScene(t, { fw, train: seg(t - 78.2, 3.0, 13) }, 1.3);
  // 他：留在原地，捧着盒子
  const he = HE(DK.he - 18, DK.gy, u, { view: 'q', eyes: 'sad', look: [1, 0], mouth: 'flat', aR: -.25, aL: -.4, night: .4, lit: '#ffb070', litK: .45, blush: 0 });
  const h = he.hand.R, s = u * 3.2; woodBox(h[0] + s * .5, h[1] + s * .22, s, { night: .3 });
  // 她：转身沿码头走回岸上（朝镜头），在栈道口回头挥一次手，再往右走进人群
  const k1 = ease(seg(lt, .2, 1.6)), k2 = seg(lt, 2.5, 4.8);
  const gy = lerp(DK.gy, 940, k1), su = u * lerp(1, 1.12, k1), sx = lerp(DK.she, DK.she + 60, k1) + k2 * 900;
  const back = lt > 1.6 && lt < 2.5, walking = !back && lt > .2;
  SHE(sx, gy, su, { view: back ? 'q' : k2 > 0 ? 'side' : 'front', flip: back, walk: walking ? walkPh(Math.hypot(sx - DK.she, gy - DK.gy), su) : null, eyes: back ? 'happy' : 'half', mouth: back ? 'smile' : 'flat', aR: back ? .9 + Math.sin(lt * 12) * .25 : -.3, aL: -.3, night: .45, lit: '#ffb070', litK: .4 });
  // 前景人群从镜头前走过，把她挡住
  X.restore();
  BLOOM = .5; GRADE = duskGrade(.9, .45);
};

// ===== C7：大远景。最后几朵烟火落尽，码头上一个小小的他 =====
PBS.C7 = (t, lt, dur) => {
  const k = ease(seg(lt, 0, dur)), fw = festivalFW(t, 88, 93);
  X.save(); cam(lerp(1040, 980, k), lerp(640, 560, k), lerp(1.15, .82, k));
  lakeNight(t, { fw, lanterns: 1 - seg(lt, 5, 9) * .7 });
  for (let i = 0; i < 6; i++) stall(-500 + i * 520, 880, 240, ['#b8463a', '#2f5a4e', '#c9903a'][i % 3], i);
  // 码头尽头的他（世界坐标里码头在 700..1300, 620..860）
  HE(1030, 720, 12, { view: 'q', night: .5, lit: '#ffb070', litK: .4, aR: -.2 });
  woodBox(1030 + 85 + 18, 676, 34, { night: .5 });
  X.restore();
  rect(0, 0, W, H, '#05060f', seg(lt, 6, 10) * .3);
  BLOOM = .5; GRADE = duskGrade(.9, .5 + k * .2);
};

// ===== I1：秋天傍晚。店里，墙上的钟——他猛地抬头，抓起木盒冲出门；站台上一路跑到她那扇车窗下，把盒子举起来 =====
// 她坐在第 1 节车厢第 2 扇窗（窗中心 x≈1095）
const WIN_X = -200 + 940 + 60 + 210 + 85;
PBS.I1 = (t, lt, dur) => {
  const u = 26, gy = 905;
  if (lt < 2.2) {
    // 店里：他坐在台后发呆，看了一眼钟，抓起盒子
    const x = 1440, gyH = 768;
    const grab = ease(seg(lt, 1.3, 1.8)), leave = ease(seg(lt, 1.8, 2.2));
    X.save(); cam(lerp(1150, 1120, lt / 2.2), 400, 1.55);
    shopRoom(t, { sun: .9, season: 'autumn', tone: 1.1 });
    wallClock(900, 92, 42, 0, t, 2, .8);
    // 钟的指针压在发车那一刻（画面里只看见他抬头看钟）
    const look = lt > .7;
    const aL = lerp(-.9, -.95, grab), hL = handAt('front', 'L', x - leave * 300, gyH, 30, aL);
    HE(x - leave * 300, gyH, 30, { eyes: look ? 'wide' : 'half', look: look ? [-1, -1] : [-.3, .8], mouth: look ? 'o' : 'flat', aL, aR: -.5, walk: leave > 0 ? walkPh(leave * 300, 30) : null });
    shopBench(t, { sun: .9, noTea: true });
    woodBox(lerp(1235, hL[0] + 30, grab), lerp(PB_DESK - 4, hL[1] + 40, grab), 110, {});
    X.restore();
    BLOOM = .4; GRADE = duskGrade(1, .05);
    return;
  }
  // 站台：从左边跑进来（镜头跟着），在她的窗下停住，举起盒子
  const k = (lt - 2.2) / (dur - 2.2), x = lerp(-250, WIN_X, 1 - Math.pow(1 - clamp(k / .68), 2.2));
  const stop = k > .68, raise = ease(seg(k, .7, .9));
  X.save(); cam(lerp(300, WIN_X - 60, ease(clamp(k / .7))), 600, 1.3);
  platform(t, { pass: [[1, 1]], herEyes: 'half', trainX: 0, doorOpen: 0, dk: .12 });
  const ph = walkPh(x + 250, u, 3.2);
  const he = HE(x, gy, u, { view: stop ? 'q' : 'side', walk: stop ? null : ph, dy: stop ? 0 : -Math.abs(Math.sin(ph * TAU)) * .35, eyes: stop ? 'wide' : 'open', look: stop ? [.2, -1] : [1, -.4], mouth: 'o', aL: stop ? -.3 : .35, aR: stop ? lerp(-.2, 1.25, raise) : -.3, blush: .4 });
  const h = stop ? he.hand.R : he.hand.L;
  if (h) woodBox(h[0] + u * (stop ? -.2 : 1.1), h[1] + u * (stop ? .2 : 1.2), u * 3, {});
  X.restore();
  BLOOM = .4; GRADE = duskGrade(1, .1);
};
// ===== I2：车开了。他举着盒子跟着她的窗跑了几步；她一直低头听歌。车越开越快，他停下来，慢慢放下盒子 =====
PBS.I2 = (t, lt, dur) => {
  const u = 26, gy = 905;
  // 车往左开：前 3 秒慢慢加速（他跟得上），之后越来越快
  const trainX = -(Math.pow(lt, 2.1) * 34 + (lt > 3 ? Math.pow(lt - 3, 2.4) * 60 : 0));
  const follow = Math.min(trainX, -(Math.pow(Math.min(lt, 2.8), 2.1) * 34)) ;
  const run = lt < 2.8, slow = ease(seg(lt, 2.8, 3.8));
  const x = WIN_X + (lt < 2.8 ? trainX : -(Math.pow(2.8, 2.1) * 34) - (1 - Math.pow(1 - seg(lt, 2.8, 3.8), 2)) * 60);
  X.save(); cam(lerp(WIN_X - 60, x - 40, ease(seg(lt, 0, 2))), 600, lerp(1.3, 1.1, ease(seg(lt, 3.5, 7))));
  platform(t, { pass: [[1, 1]], herEyes: 'half', trainX, dk: .12 + seg(lt, 3, 7) * .25 });
  const ph = walkPh(WIN_X - x, u, 3.0), moving = lt < 3.8;
  const lower = ease(seg(lt, 4.6, 6.2));
  const he = HE(x, gy, u, { view: moving ? 'side' : 'q', flip: moving, walk: moving ? ph : null, dy: moving ? -Math.abs(Math.sin(ph * TAU)) * .25 * (1 - slow) : 0, eyes: lt > 4.2 ? 'sad' : 'open', look: lt > 4.2 ? [-.8, .3] : [-.6, -1], mouth: 'flat', aL: moving ? 1.3 - slow * .8 : -.4, aR: moving ? -.3 : lerp(1.0, -.3, lower), blush: 0 });
  const h = moving ? he.hand.L : he.hand.R;
  if (h) woodBox(h[0] + u * (moving ? -1.2 : -.2), h[1] + u * .3, u * 3, {});
  drift(t * 1.4, 22, [-400, 200, 2800, 900], '#d8803a', 31, 1.6);
  X.restore();
  BLOOM = .4; GRADE = duskGrade(1, .2 + seg(lt, 3, 7) * .3);
};
