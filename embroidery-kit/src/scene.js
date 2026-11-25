// 图样：青花梅瓶插梅枝、一只红胸小鸟；针脚排期、鸟的戏、相机、绣线字幕、渲染入口
const PAL = {
  branch: ['#47301f', '#5a3c27', '#6e4c30', '#86603d'],
  petal: ['#c46a74', '#d9898f', '#e9b0ab', '#f6dbd2'],
  bud: ['#a8414d', '#c25a63'],
  pollen: ['#d29a35', '#e9c261'], stamen: '#9a3a44',
  back: ['#56463a', '#6b5849', '#82705d', '#9a8771'],
  rust: ['#93401f', '#b2532b', '#c96d3d', '#dd8c58'],
  cream: ['#d9c7a6', '#e8dcc4', '#f4ecdc'],
  indigo: ['#28324b', '#36425f', '#4c5b80', '#6a7aa0'],
  beak: ['#9c7130', '#c49a4c'], eye: '#14110e', hi: '#fbf6ea',
  blue: ['#1b2760', '#283b84', '#3d56a4', '#6c83c2', '#a6b5de'],
  porcelain: ['#dfe1df', '#eaebe7', '#f3f3ef', '#fbfbf7'],
  text: '#22327a'
};
const ST = [], PATTERN = [], GROUP = {};
const outline = (pts, closed = true) => PATTERN.push({ pts, closed });
function group(name, fn) { const i0 = ST.length; fn(); GROUP[name] = [i0, ST.length]; }
const at = (p, dx, dy) => [p[0] + dx, p[1] + dy];
// 横带在瓶身上略往下弯，像绕着圆柱
function bandLine(y, hwFn, cx, inset = 2) { const h = hwFn(y) - inset, out = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1; out.push([cx + u * h, y + 4 * (1 - u * u)]); } return out; }

// ---------- 青花梅瓶 ----------
const VC = -170, VY0 = -120, VS = .78;
const VR = crOpen([[36, -236], [36, -222], [24, -212], [26, -196], [70, -178], [112, -150], [128, -110], [126, -40], [112, 40], [90, 130], [70, 210], [60, 262], [64, 272], [64, 290]]
  .map(([x, y]) => [VC + x * VS, VY0 + (y + 236) * VS]), 6);
const VL = VR.map(([x, y]) => [2 * VC - x, y]);
const VASE = VR.concat(VL.slice().reverse());
function hw(y) {
  for (let i = 1; i < VR.length; i++) if (VR[i][1] >= y) { const a = VR[i - 1], b = VR[i]; return lerp(a[0], b[0], clamp((y - a[1]) / Math.max(1e-6, b[1] - a[1]))) - VC; }
  return VR[VR.length - 1][0] - VC;
}
const MOUTH = [VC, VR[0][1]];
outline(VASE);

group('outline', () => {
  const path = [VL[0], ...VR, ...VL.slice().reverse()];
  ST.push(...stem(path, { len: 9, w: 2.5, seed: 5, col: (s, ri, r1) => pick(PAL.blue, .15, r1, 1) }));
});
group('body', () => {
  const inner = VR.map(([x, y]) => [x - 2.6, clamp(y, VR[0][1] + 2.5, VR[VR.length - 1][1] - 2.5)]);
  const poly = inner.concat(inner.map(([x, y]) => [2 * VC - x, y]).reverse());
  ST.push(...satin(poly, .04, { gap: 2.5, maxLen: 24, w: 3.1, seed: 6, col: (x, y, r1) => pick(PAL.porcelain, clamp(.85 - (x - VC + 60) / 260 - (y - VR[0][1]) / 1600), r1, 1.1) }));
});
// 一朵花：n 片花瓣按 spread 张开
function flower(cx, cy, size, n, rot, spread, palFn, seed, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = rot + (n === 1 ? 0 : (i / (n - 1) - .5) * spread), len = size, wd = size * (o.wd || .78);
    const poly = ellipsePoly(cx + Math.cos(a) * (len * .5 + 2), cy + Math.sin(a) * (len * .5 + 2), len * .56, wd * .5, a, 22);
    outline(poly);
    const tag = o.tagPetal === i ? 'petal' : '';
    ST.push(...satin(poly, a, { gap: 2.3, maxLen: 40, w: 2.8, seed: seed * 10 + i, tag, col: (x, y, r1) => palFn(clamp(Math.hypot(x - cx, y - cy) / (len + 4)), r1) }));
  }
}
// 瓶腹的缠枝牡丹
const PC = [VC, 64];
group('peony', () => {
  flower(PC[0], PC[1], 30, 7, -Math.PI / 2, Math.PI * 1.25, (d, r) => pick(PAL.blue, .05 + d * .75, r, 1.1), 101);
  flower(PC[0], PC[1] + 4, 17, 5, -Math.PI / 2, Math.PI * 1.1, (d, r) => pick(PAL.blue, .25 + d * .55, r, 1), 102);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; ST.push(knot(PC[0] + Math.cos(a) * 3.2, PC[1] + 6 + Math.sin(a) * 3.2, 2.4, PAL.blue[0], '', 110 + i)); }
  const vines = [[[VC - 26, 74], [VC - 52, 50], [VC - 76, 68], [VC - 72, 106], [VC - 50, 124], [VC - 30, 114]],
    [[VC + 26, 52], [VC + 52, 26], [VC + 76, 42], [VC + 78, 82], [VC + 60, 112], [VC + 40, 108]]];
  vines.forEach((v, vi) => {
    const pts = crOpen(v, 8), P = arcPath(pts);
    ST.push(...stem(pts, { len: 8, w: 2.2, seed: 120 + vi, col: (s, ri, r1) => pick(PAL.blue, .3, r1) }));
    [.28, .55, .8].forEach((f, li) => {
      const [x, y, nx, ny] = P.at(P.len * f), side = li % 2 ? 1 : -1, ta = Math.atan2(nx, -ny) + side * .7;
      const leaf = ellipsePoly(x + nx * side * 9, y + ny * side * 9, 10, 4.2, ta, 14); outline(leaf);
      ST.push(...satin(leaf, ta, { gap: 2.1, maxLen: 30, w: 2.5, seed: 130 + vi * 5 + li, col: (xx, yy, r1) => pick(PAL.blue, .45, r1, 1.2) }));
    });
    const e = pts[pts.length - 1];
    flower(e[0], e[1], 8, 5, 0, Math.PI * 2 * .8, (d, r) => pick(PAL.blue, .4 + d * .4, r), 140 + vi);
  });
});
// 颈部弦纹、肩上如意云头、底部莲瓣
group('bands', () => {
  [-100, -86, -28, 194, 268, 282].forEach((y, i) => ST.push(...stem(bandLine(y, hw, VC), { len: 9, w: 2.3, seed: 150 + i, col: (s, ri, r1) => pick(PAL.blue, .15, r1) })));
  [-58, -29, 0, 29, 58].forEach((dx, i) => {
    const cy = -57 + 4 * (1 - (dx / 80) ** 2), cx = VC + dx;
    const ruyi = crClosed([[0, -14], [10, -16], [14, -6], [8, 4], [0, 16], [-8, 4], [-14, -6], [-10, -16]].map(([x, y]) => [cx + x, cy + y]), 5);
    outline(ruyi);
    ST.push(...satin(ruyi, Math.PI / 2, { gap: 2.2, maxLen: 30, w: 2.6, seed: 160 + i, col: (x, y, r1) => pick(PAL.blue, .2 + (y - cy + 16) / 32 * .45, r1) }));
  });
  [-36, -12, 12, 36].forEach((dx, i) => {
    const cx = VC + dx, cy = 232;
    const lotus = crClosed([[0, -27], [9, -14], [11, 6], [0, 16], [-11, 6], [-9, -14]].map(([x, y]) => [cx + x, cy + y]), 5);
    outline(lotus);
    ST.push(...satin(lotus, Math.PI / 2, { gap: 2.2, maxLen: 30, w: 2.6, seed: 170 + i, col: (x, y, r1) => pick(PAL.blue, .75 - (y - cy + 27) / 43 * .6, r1) }));
  });
});

// ---------- 梅枝（梗针）从瓶口长出来 ----------
const BRANCH = crOpen([[-168, -120], [-158, -160], [-128, -196], [-70, -214], [10, -210], [90, -200], [170, -197], [250, -182], [318, -150], [365, -100]], 10);
const TWIG_UP = crOpen([[-70, -213], [-58, -258], [-32, -296], [4, -322]], 10);
const TWIG_L = crOpen([[-162, -150], [-200, -200], [-240, -245], [-262, -262]], 10);
const TWIG_R = crOpen([[318, -150], [350, -82], [360, -24]], 10);
function branchOutline(pts, half, taper) {
  const P = arcPath(pts), L = [], R = [];
  for (let s = 0; s <= P.len; s += 6) { const [x, y, nx, ny] = P.at(s), h = half * taper(s / P.len); L.push([x - nx * h, y - ny * h]); R.push([x + nx * h, y + ny * h]); }
  outline(L, false); outline(R, false);
}
const taperMain = u => 1 - .5 * u, taperTwig = u => 1 - .55 * u;
group('branch', () => {
  ST.push(...stem(BRANCH, { len: 13, w: 3.6, rows: [-7.5, -2.5, 2.5, 7.5], taper: taperMain, seed: 2, col: (s, ri, r1) => pick(PAL.branch, 1 - ri / 3 * .85, r1, 1.1) }));
  branchOutline(BRANCH, 10, taperMain);
  [[TWIG_UP, 3], [TWIG_L, 4], [TWIG_R, 7]].forEach(([tw, sd]) => {
    ST.push(...stem(tw, { len: 11, w: 3.1, rows: [-2.6, 2.6], taper: taperTwig, seed: sd, col: (s, ri, r1) => pick(PAL.branch, .7 - ri * .4, r1, 1.1) }));
    branchOutline(tw, 4.5, taperTwig);
  });
});

// ---------- 梅花 ----------
function blossom(cx, cy, size, rot, seed, tagPetal = -1) {
  flower(cx, cy, size, 5, rot, Math.PI * 2 * .8, (d, r) => pick(PAL.petal, clamp(d * 1.15 - .1), r, 1.2), seed, { tagPetal });
  for (let i = 0; i < 9; i++) {
    const a = rot + .3 + i / 9 * Math.PI * 2, L = size * (.42 + .12 * hash(seed + i)), tip = [cx + Math.cos(a) * L, cy + Math.sin(a) * L];
    ST.push({ kind: 'satin', a: [cx + Math.cos(a) * 3, cy + Math.sin(a) * 3], b: tip, w: 1.1, ang: a, tag: '', col: rgb(PAL.stamen), r: hash(seed * 3 + i) });
    ST.push(knot(tip[0], tip[1], 1.7, PAL.pollen[1], '', seed + i));
  }
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + seed; ST.push(knot(cx + Math.cos(a) * 2.6, cy + Math.sin(a) * 2.6, 2.4, PAL.pollen[0], '', seed * 7 + i)); }
}
function bud(cx, cy, size, rot, seed) {
  const poly = ellipsePoly(cx, cy, size * .55, size * .7, rot, 18); outline(poly);
  ST.push(...satin(poly, rot + Math.PI / 2, { gap: 2.2, maxLen: 30, w: 2.7, seed, col: (x, y, r1) => pick(PAL.bud, (y - cy) / size + .5, r1) }));
  ST.push(knot(cx - Math.sin(rot) * size * .7, cy + Math.cos(rot) * size * .7, 2.6, PAL.branch[2], '', seed));
}
const PECK = [-268, -268];
group('bloss', () => {
  blossom(4, -328, 22, .3, 11); blossom(40, -230, 17, 1.2, 23); blossom(-112, -228, 16, -.4, 29); blossom(362, -16, 20, .9, 37);
  blossom(PECK[0], PECK[1], 18, -.5, 41, 2);
  bud(338, -60, 11, .5, 51); bud(-95, -197, 9, -.6, 53); bud(-24, -298, 10, .3, 55); bud(296, -168, 9, .8, 57);
});
const PETAL = []; for (let i = GROUP.bloss[0]; i < GROUP.bloss[1]; i++) if (ST[i].tag === 'petal') PETAL.push(i);
const PETAL_C = PETAL.reduce((m, i) => [m[0] + (ST[i].a[0] + ST[i].b[0]) / 2 / PETAL.length, m[1] + (ST[i].a[1] + ST[i].b[1]) / 2 / PETAL.length], [0, 0]);

// ---------- 小鸟（局部坐标画好，缩放到枝头） ----------
const BS = .74, B0 = [181.1, -300.2], BM = p => [B0[0] + p[0] * BS, B0[1] + p[1] * BS], BMP = poly => poly.map(BM);
const TAIL = BMP(crClosed([[92, 42], [168, 80], [234, 118], [222, 138], [168, 128], [84, 84]], 6));
const BODY = BMP(crClosed([[-118, -14], [-130, 38], [-108, 92], [-52, 122], [18, 114], [78, 84], [116, 46], [104, 8], [58, -26], [0, -44], [-60, -50], [-100, -38]], 6));
const WING = BMP(crClosed([[-62, -12], [-10, -30], [50, -14], [110, 22], [150, 54], [100, 64], [38, 58], [-22, 42], [-58, 18]], 6));
const HEAD = BMP(ellipsePoly(-105, -76, 54, 50, -.2, 32));
const BEAK = BMP([[-148, -95], [-170, -84], [-193, -76], [-170, -69], [-148, -62]]);
const EYE_C = BM([-123, -86]), EYE = ellipsePoly(EYE_C[0], EYE_C[1], 9.4 * BS, 9.2 * BS, 0, 22);
const LEGS = [[[-60, 112], [-59, 124], [-58, 133]], [[-28, 115], [-26, 126], [-25, 134]]].map(BMP);
const LEG_Y = BM([0, 112])[1];
[TAIL, BODY, WING, HEAD, BEAK, EYE].forEach(p => outline(p)); LEGS.forEach(l => outline(l, false));
const BIRD0 = ST.length;
const local = (wx, wy) => [(wx - B0[0]) / BS, (wy - B0[1]) / BS];
group('tailbody', () => {
  ST.push(...satin(TAIL, .5, { gap: 2.4, maxLen: 20, w: 3, seed: 61, tag: 'tail', col: (wx, wy, r1) => pick(PAL.indigo, .2 + clamp((local(wx, wy)[0] - 90) / 150) * .6, r1, 1) }));
  ST.push(...satin(BODY, .33, { gap: 2.4, maxLen: 16, w: 3, seed: 62, tag: 'body', col: (wx, wy, r1, r2) => {
    const [x, y] = local(wx, wy), front = sstep(30, -110, x), v = (y + 45) / 165;
    const sR = front * sstep(.05, .3, v) * (1 - sstep(.72, .95, v)) * 1.25 + (r1 - .5) * .35;
    const sC = sstep(.58, .92, v) * (1 - front * .4) + (r2 - .5) * .35;
    const sB = .55 * (1 - sstep(.3, .62, v)) + .3 * (1 - front) * (1 - sstep(.5, .85, v)) + (hash(r1 * 99) - .5) * .35;
    if (sR >= sC && sR >= sB) return pick(PAL.rust, 1 - clamp((v - .1) / .6), r2);
    if (sC >= sB) return pick(PAL.cream, clamp((v - .55) / .4), r2);
    return pick(PAL.back, .8 - v, r2);
  } }));
});
group('wing', () => {
  ST.push(...satin(WING, .42, { gap: 2.3, maxLen: 17, w: 3, seed: 63, tag: 'wing', col: (wx, wy, r1) => {
    const [x, y] = local(wx, wy), u = clamp(((x + 62) * .87 + (y + 12) * .42) / 220);
    return u < .3 + (r1 - .5) * .12 ? pick(PAL.back, .6, r1) : pick(PAL.indigo, 1.15 - u, r1, 1);
  } }));
  [[[-30, -2], [20, -6], [72, 8]], [[-8, 12], [50, 24], [108, 42], [143, 53]], [[18, 42], [66, 49], [112, 58]]].forEach((l, i) =>
    ST.push(...stem(crOpen(BMP(l), 10), { len: 7, w: 1.7, seed: 70 + i, tag: 'wing', col: (s, ri, r1) => pick(PAL.cream, .5, r1) })));
  ST.push(...stem(crOpen(BMP([[112, 64], [168, 98], [216, 126]]), 10), { len: 8, w: 1.7, seed: 74, tag: 'tail', col: () => PAL.indigo[3] }));
  LEGS.forEach((l, i) => {
    ST.push(...stem(l, { len: 7, w: 2.3, seed: 80 + i, tag: 'leg', col: () => PAL.branch[1] }));
    const f = l[2];
    [[-9, 2], [7, 3], [-3, 4.5]].forEach(([dx, dy], k) => ST.push({ kind: 'satin', a: f, b: [f[0] + dx, f[1] + dy], w: 2, ang: Math.atan2(dy, dx), tag: 'leg', col: rgb(PAL.branch[0]), r: hash(i * 5 + k) }));
  });
});
group('head', () => {
  ST.push(...satin(HEAD, .12, { gap: 2.3, maxLen: 14, w: 2.9, seed: 64, tag: 'head', col: (wx, wy, r1, r2) => {
    const [x, y] = local(wx, wy), front = sstep(-92, -150, x), lower = sstep(-92, -52, y);
    const sR = .95 * front + .55 * lower - .38 + (r1 - .5) * .35, sB = .42 - .25 * lower + (r2 - .5) * .35;
    return sR > sB ? pick(PAL.rust, .55 + front * .35 - lower * .3, r2) : pick(PAL.back, clamp((y + 128) / 80) * .8, r2);
  } }));
  ST.push(...satin(BEAK, .03, { gap: 2, maxLen: 40, w: 2.6, seed: 65, tag: 'beak', col: (x, y) => y < BM([0, -79])[1] ? PAL.beak[1] : PAL.beak[0] }));
});
group('eye', () => {
  ST.push(...satin(EYE, 1.15, { gap: 2, maxLen: 30, w: 2.6, seed: 67, tag: 'eye', col: () => PAL.eye }));
  ST.push(knot(EYE_C[0] - 2.3, EYE_C[1] - 2.4, 1.9, PAL.hi, 'eye', 3));
});
const N = ST.length;
// 笑眼：眼睛压扁以后叠一道弯的黑线
const SMILE = [[-134, -83], [-129, -91], [-122, -93.5], [-115, -88]].map(BM);

// ---------- 针脚排期：每段对一句词 ----------
const SLOWN = 14, O = GROUP.outline;
const SEG = [
  [6.6, 13.9, O[0], O[0] + SLOWN, 'lin'], [13.9, 21.8, O[0] + SLOWN, O[1], 'in'],
  [22.0, 26.1, ...GROUP.body, 'io'], [26.2, 30.6, ...GROUP.peony, 'io'], [30.7, 35.1, ...GROUP.bands, 'io'],
  [35.2, 39.5, ...GROUP.branch, 'io'], [39.6, 43.9, ...GROUP.bloss, 'io'],
  [44.0, 48.4, ...GROUP.tailbody, 'io'], [48.5, 50.8, ...GROUP.wing, 'io'], [50.9, 55.1, ...GROUP.head, 'io'],
  [55.4, 56.9, ...GROUP.eye, 'lin']
];
const EASE = { lin: u => u, in: u => .12 * u + .88 * u * u, io: u => u * u * (3 - 2 * u) };
const T_SNAP = 57.36;
function prog(t) {
  let n = 0;
  for (const [a, b, i0, i1, e] of SEG) { if (t < a) break; n = i0 + (i1 - i0) * EASE[e](clamp((t - a) / (b - a))); }
  return n;
}

// ---------- 鸟的戏 ----------
const HOME = BM([-20, 40]), FOOT2C = [22 * BS, -94 * BS];
const RING_A = -115 / 180 * Math.PI, RING_ROT = -.436, RING_F = [458 * Math.cos(RING_A), 458 * Math.sin(RING_A)];
const RING = at(RING_F, FOOT2C[0] * Math.cos(RING_ROT) - FOOT2C[1] * Math.sin(RING_ROT), FOOT2C[0] * Math.sin(RING_ROT) + FOOT2C[1] * Math.cos(RING_ROT));
const PERCH = at([VC + 10, MOUTH[1]], ...FOOT2C);
const POS = [[0, ...HOME], [61.8, ...HOME], [62.6, HOME[0], HOME[1] - 6], [63.2, 150, -320], [64.0, 30, -390], [64.8, -290, -262], [65.6, -350, 0], [66.4, -272, 250],
  [67.2, -60, 335], [68.0, 72, 140], [68.8, -40, -110], [69.6, ...PERCH], [70.75, ...PERCH], [71.4, -170, -330], [72.1, ...RING], [75.1, ...RING],
  [75.9, -430, -640], [76.8, -950, -960], [87.9, -1050, -720], [88.7, -320, -470], [89.4, 120, -320], [89.9, HOME[0] + 16, HOME[1] - 5], [90.4, ...HOME], [95, ...HOME]];
const same = (a, b) => a && b && Math.abs(a[1] - b[1]) < .01 && Math.abs(a[2] - b[2]) < .01;
function posAt(t) {
  let i = 0; while (i + 2 < POS.length && t >= POS[i + 1][0]) i++;
  const p1 = POS[i], p2 = POS[i + 1];
  if (same(p1, p2) || t <= p1[0]) return [p1[1], p1[2]];
  if (t >= p2[0]) return [p2[1], p2[2]];
  const p0 = POS[i - 1] || p1, p3 = POS[i + 2] || p2, sr = !POS[i - 1] || same(p0, p1), er = !POS[i + 2] || same(p2, p3);
  let u = (t - p1[0]) / (p2[0] - p1[0]);
  u = sr && er ? easeIO(u) : sr ? u * u : er ? 1 - (1 - u) * (1 - u) : u;
  return cr([p0[1], p0[2]], [p1[1], p1[2]], [p2[1], p2[2]], [p3[1], p3[2]], u);
}
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i + 1 < keys.length; i++) if (t < keys[i + 1][0]) return lerp(keys[i][1], keys[i + 1][1], easeIO((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0])));
  return keys[keys.length - 1][1];
}
const SC = [[61.8, 1], [62.6, 1.07], [63.2, 1.1], [69.6, 1], [70.75, 1], [71.4, 1.06], [72.1, 1], [75.1, 1], [76.8, 1.75], [87.9, 1.7], [89.4, 1.1], [90.4, 1]];
const LIFT = [[61.8, 0], [62.6, 1], [69.6, 1], [70, .55], [70.75, .55], [71, 1], [72.1, 1], [72.4, .55], [75.1, .55], [75.4, 1], [89.9, 1], [90.4, 0]];
const ROT = [[71.4, 0], [72.1, RING_ROT], [75.1, RING_ROT], [75.6, 0]];
const FLIPS = [[66.3, -1], [68.1, 1], [80, -1], [89.95, 1]];
const FLY = [[62.9, 69.6], [70.75, 72.1], [75.1, 77.2], [87.9, 89.95]];
const BLINK = [58.3, 61.0, 73.2, 74.6, 89.0];
const bump = (t, a, b) => t < a || t > b ? 0 : Math.sin((t - a) / (b - a) * Math.PI);
function birdState(t) {
  const S = { ox: 0, oy: 0, rot: 0, sc: 1, lift: 0, alt: 0, head: 0, wing: 0, eyeS: 1, legs: 1, flip: 1, smile: 0 };
  if (t < T_SNAP) return S;
  const [x, y] = posAt(t), [, y2] = posAt(t + .03);
  S.ox = x - HOME[0]; S.oy = y - HOME[1];
  S.sc = track(SC, t) * (1 + .03 * Math.exp(-(t - T_SNAP) * 7) * Math.sin((t - T_SNAP) * 38));
  S.alt = Math.max(0, track(SC, t) - 1.1) / .65;
  S.lift = track(LIFT, t);
  let f = 1; for (const [tk, v] of FLIPS) f = lerp(f, v, sstep(tk, tk + .22, t));
  S.flip = Math.abs(f) < .06 ? (f < 0 ? -.06 : .06) : f;
  let fly = 0; for (const [a, b] of FLY) fly = Math.max(fly, sstep(a - .05, a + .15, t) * (1 - sstep(b - .15, b, t)));
  const vy = (y2 - y) / .03;
  S.rot = track(ROT, t) + fly * clamp(-vy / 1100, -.35, .35) * Math.sign(S.flip);
  S.wing = -.16 * S.lift * (1 - fly) + fly * (-.5 + .62 * Math.sin((t - 62.9) * Math.PI * 2 * 7));
  S.legs = 1 - .6 * fly;
  S.smile = sstep(90.55, 90.85, t);
  S.eyeS = 1 - .88 * Math.max(S.smile, ...BLINK.map(b => bump(t, b, b + .2)));
  S.head = -.24 * bump(t, 58.9, 59.5) + .14 * bump(t, 59.45, 60.4) - .45 * bump(t, 69.95, 70.4) - .22 * sstep(72.5, 72.9, t) * (1 - sstep(74.7, 75.0, t)) - .1 * S.smile;
  return S;
}
const P_HEAD = BM([-92, -42]), P_WING = BM([-55, -14]);
const rotAround = (p, c, a) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
function birdXf(p, tag, S) {
  let q = p;
  if (tag === 'eye') q = [q[0], EYE_C[1] + (q[1] - EYE_C[1]) * S.eyeS];
  if (tag === 'head' || tag === 'beak' || tag === 'eye' || tag === 'smile') q = rotAround(q, P_HEAD, S.head);
  if (tag === 'wing') q = rotAround(q, P_WING, S.wing);
  if (tag === 'leg') q = [q[0], LEG_Y + (q[1] - LEG_Y) * S.legs];
  const dx = (q[0] - HOME[0]) * S.sc * S.flip, dy = (q[1] - HOME[1]) * S.sc, s = Math.sin(S.rot), k = Math.cos(S.rot);
  return [HOME[0] + dx * k - dy * s + S.ox, HOME[1] + dx * s + dy * k + S.oy];
}
// 啄掉的那片花瓣：飘到瓶子左边的布上
const T_PETAL = 70.25, PETAL_LAND = [-330, 150];
function petalXf(p, t) {
  const u = clamp((t - T_PETAL) / 3.6), e = 1 - (1 - u) * (1 - u);
  const cx = lerp(PETAL_C[0], PETAL_LAND[0], u) + 26 * Math.sin(u * Math.PI * 3) * (1 - u), cy = lerp(PETAL_C[1], PETAL_LAND[1], e);
  const r = 2.4 * u + .5 * Math.sin(u * 9) * (1 - u), q = rotAround(p, PETAL_C, r);
  return [q[0] - PETAL_C[0] + cx, q[1] - PETAL_C[1] + cy];
}

// ---------- 针 ----------
function needleState(t, n) {
  let j = -1; for (let i = 0; i < SEG.length; i++) if (t >= SEG[i][0]) j = i;
  if (j < 0) { const u = sstep(4.6, 6.6, t), a = ST[0].a; return { show: t > 4.6, E: [a[0] + (1 - u) * 420, a[1] - (1 - u) * 520], d: 0, h: 16 + (1 - u) * 40, from: null, col: ST[0].col }; }
  const [, b, i0, i1] = SEG[j];
  if (t < b) {
    const k = clamp(Math.floor(n), i0, i1 - 1), p = n - k, s = ST[k];
    if (s.kind === 'knot') {
      if (p < .6) { const ang = p / .6 * 9; return { show: true, E: [s.a[0] + Math.cos(ang) * 4, s.a[1] + Math.sin(ang) * 4], d: 0, h: 7, from: s.a, col: s.col }; }
      return { show: true, E: s.a, d: .6 * clamp((p - .6) / .26), h: 0, from: p < .86 ? s.a : null, col: s.col };
    }
    if (p < .12) return { show: true, E: s.a, d: .6 * (1 - p / .12), h: 0, from: s.a, col: s.col };
    if (p < .62) { const u = easeIO((p - .12) / .5); return { show: true, E: [lerp(s.a[0], s.b[0], u), lerp(s.a[1], s.b[1], u)], d: 0, h: 16 * Math.sin(u * Math.PI), from: s.a, col: s.col }; }
    return { show: true, E: s.b, d: .6 * clamp((p - .62) / .24), h: 0, from: p < .86 ? s.a : null, col: s.col };
  }
  const last = ST[i1 - 1];
  if (j + 1 < SEG.length) {
    const nx = ST[SEG[j + 1][2]], u = easeIO(clamp((t - b) / (SEG[j + 1][0] - b))), A = last.b, B = nx.a;
    return { show: true, E: [lerp(A[0], B[0], u), lerp(A[1], B[1], u)], d: 0, h: 26 * Math.sin(u * Math.PI) + 4, from: A, col: nx.col };
  }
  const E0 = last.a, col = last.col;
  if (t < T_SNAP) { const u = easeIO(clamp((t - b) / (T_SNAP - b))); return { show: true, E: [E0[0] + 70 * u, E0[1] - 92 * u], d: 0, h: 30 * u, from: E0, taut: true, col }; }
  const u = (t - T_SNAP) / .7;
  return { show: u < 1, E: [E0[0] + 70 + 700 * u * u, E0[1] - 92 - 900 * u * u], d: 0, h: 30 + 30 * u, from: null, snapped: true, col };
}
function threadPts(A, B, sag) {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, mx = (A[0] + B[0]) / 2 + (-dy / L) * sag, my = (A[1] + B[1]) / 2 + (dx / L) * sag, out = [];
  for (let i = 0; i <= 14; i++) { const u = i / 14, v = 1 - u; out.push([v * v * A[0] + 2 * v * u * mx + u * u * B[0], v * v * A[1] + 2 * v * u * my + u * u * B[1]]); }
  return out;
}

// ---------- 相机 [秒, cx, cy, z] ----------
const CAM = [[0, 0, -10, .97], [4.6, -20, -20, 1.04], [6.4, -170, -122, 4.0], [13.9, -170, -118, 3.8], [17.5, -170, 70, 1.75], [21.8, -170, 85, 1.65],
  [26.1, -170, 40, 1.9], [30.6, -170, 70, 1.85], [35.0, -170, 95, 1.5], [39.4, 40, -190, 1.45], [43.9, 40, -205, 1.35],
  [48.4, 160, -275, 2.1], [50.8, 150, -292, 2.3], [55.1, EYE_C[0], EYE_C[1], 4.2], [57.36, EYE_C[0], EYE_C[1], 4.4], [61.7, 105, -335, 3.0],
  [63.0, 40, -200, 1.5], [64.2, -40, 0, 1.08], [68.8, -60, 0, 1.08], [69.7, -175, -215, 2.2], [70.75, -185, -222, 2.3],
  [72.2, -150, -330, 1.45], [74.9, -120, -320, 1.3], [75.7, 0, -30, .95], [79.5, 0, -30, .95], [87.6, HOME[0], HOME[1], 2.1],
  [88.2, 120, -300, 1.7], [90.4, 140, -310, 2.2], [92.2, 112, -330, 3.0], [95, 108, -334, 3.15]];
// 主歌每句：前半句镜头贴近跟着正在绣的地方走，后半句拉开看这一句绣出了什么
const mixCam = (A, B, w) => [lerp(A[0], B[0], w), lerp(A[1], B[1], w), Math.exp(lerp(Math.log(A[2]), Math.log(B[2]), w))];
const VERSE = [2, 3, 4, 5, 6, 7, 8, 9], FOLLOW_Z = 3.1;
const REVEAL = VERSE.map(j => {
  const [, , i0, i1] = SEG[j];
  if (j === 9) return [EYE_C[0], EYE_C[1], 4.2];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = i0; i < i1; i++) for (const p of [ST[i].a, ST[i].b]) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  return [(x0 + x1) / 2, (y0 + y1) / 2, clamp(Math.min(W / (x1 - x0 + 520), H / (y1 - y0 + 300)), 1.15, 2.4)];
});
function followAt(t, j) {
  const [, , i0, i1] = SEG[j], n = prog(t), a = Math.max(i0, Math.floor(n - 70)), b = Math.min(i1 - 1, Math.ceil(n + 30));
  let x = 0, y = 0, c = 0;
  for (let i = a; i <= b; i++) { x += ST[i].a[0] + ST[i].b[0]; y += ST[i].a[1] + ST[i].b[1]; c += 2; }
  return [x / c, y / c, FOLLOW_Z];
}
function cam(t) {
  if (t < SEG[2][0] || t >= SEG[9][1]) return baseCam(t);
  let v = 0; while (v + 1 < VERSE.length && t >= SEG[VERSE[v + 1]][0]) v++;
  const j = VERSE[v], [a, b] = SEG[j], R = REVEAL[v];
  if (t >= b) return R;
  const prev = v ? REVEAL[v - 1] : baseCam(a), u = (t - a) / (b - a);
  // 跟拍的位置取前后几十针的平均，再往回拖一点，镜头不会跟着针抖
  const F = mixCam(followAt(Math.max(a, t - .35), j), followAt(t, j), .5);
  return mixCam(mixCam(prev, F, sstep(0, .16, u)), R, sstep(.5, .82, u));
}
function baseCam(t) {
  let i = 0; while (i + 1 < CAM.length - 1 && t >= CAM[i + 1][0]) i++;
  const a = CAM[i], b = CAM[i + 1], u = easeIO(clamp((t - a[0]) / (b[0] - a[0])));
  return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u))];
}
const FADE = t => Math.max(1 - t / 1.5, sstep(93.2, 95, t));
const WARM = t => sstep(77, 88, t);

// ---------- 绣线字幕：竖排、从右往左读，放在主体的另一侧，唱到哪个字绣哪个字 ----------
const TEXT_COL = rgb(PAL.text), CH_SIZE = 64, CH_STEP = 70, COL_GAP = 86, EDGE = 165;
let SUBS = [];
function buildSubs() {
  SUBS = LYRICS.map((ln, li) => {
    const cols = [[]];
    ln.chars.forEach(([c, tt], k) => {
      if (!c.trim()) { cols.push([]); return; }
      const next = (ln.chars.slice(k + 1).find(([cc]) => cc.trim()) || [0, ln.end])[1];
      cols[cols.length - 1].push({ t: tt, dur: clamp(next - tt, .12, .5), st: glyphStitches(c, CH_SIZE, .5 + (hash(li * 31 + k) - .5) * .3, li * 100 + k) });
    });
    const t0 = ln.t - .1, t1 = li + 1 < LYRICS.length ? LYRICS[li + 1].t - .15 : 93.2, nc = cols.length, m = Math.max(...cols.map(c => c.length));
    const bw = (nc - 1) * COL_GAP + CH_SIZE, bh = (m - 1) * CH_STEP + CH_SIZE + (nc > 1 ? CH_STEP * .5 : 0);
    const [rx, ry] = findSpot(t0, t1 + .3, bw, bh);
    // 第一列在最右
    const x0 = rx + bw - CH_SIZE / 2, items = [];
    cols.forEach((col, ci) => { const x = x0 - ci * COL_GAP, y0 = ry + CH_SIZE / 2 + ci * CH_STEP * .5; col.forEach((it, k) => items.push({ ...it, x, y: y0 + k * CH_STEP })); });
    const ys = items.map(i => i.y);
    return { t0, t1, items, box: [x0 - (nc - 1) * COL_GAP, Math.min(...ys), x0, Math.max(...ys)] };
  });
}
// 这句唱的整段时间里，画面上有东西的格子（绣好的和将要绣的、绷子圈、铜螺丝、飞着的鸟、掉落的花瓣、针）一律不能压
const GC = 16, GW = W / GC, GH = Math.ceil(H / GC);
let OCC_PTS = null;
function occPoints() {
  if (OCC_PTS) return OCC_PTS;
  const pts = [];
  ST.forEach(s => { pts.push(s.a, s.b, [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2]); });
  PATTERN.forEach(p => p.pts.forEach(q => pts.push(q)));
  for (let a = 0; a < 1440; a++) { const r = a / 1440 * Math.PI * 2; [R_IN - 6, (R_IN + R_OUT) / 2, R_OUT + 10].forEach(R => pts.push([Math.cos(r) * R, Math.sin(r) * R])); }
  for (let x = -40; x <= 60; x += 6) for (let y = -R_OUT - 50; y <= -R_OUT; y += 6) pts.push([x, y]);
  const box = (x, y, rot, x0, y0, x1, y1) => { for (let u = x0; u <= x1; u += 8) for (let v = y0; v <= y1; v += 8) pts.push([x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]); };
  PROPS.spools.forEach(([x, y, r]) => box(x, y, r, -60, -34, 60, 160));
  box(...PROPS.scissors, -82, -42, 122, 42);
  return OCC_PTS = pts;
}
function findSpot(t0, t1, bw, bh) {
  const occ = new Uint8Array(GW * GH), mark = (sx, sy) => {
    const gx = Math.floor(sx / GC), gy = Math.floor(sy / GC);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = gx + dx, y = gy + dy; if (x >= 0 && y >= 0 && x < GW && y < GH) occ[y * GW + x] = 1; }
  };
  const stat = occPoints();
  for (let t = t0; t <= t1; t += .2) {
    const [cx, cy, z] = cam(t), P = p => mark(W / 2 + (p[0] - cx) * z, H / 2 + (p[1] - cy) * z), S = birdState(t);
    stat.forEach(P);
    if (t >= T_SNAP) for (let i = BIRD0; i < N; i += 2) { P(birdXf(ST[i].a, ST[i].tag, S)); P(birdXf(ST[i].b, ST[i].tag, S)); }
    if (t >= T_PETAL) PETAL.forEach(i => P(petalXf(ST[i].a, t)));
    const nd = needleState(t, prog(t));
    if (nd.show) { const e = needleGeom(nd.E, nd.d).eye; for (let u = 0; u <= 1; u += .1) P([lerp(nd.E[0], e[0], u), lerp(nd.E[1], e[1], u)]); }
  }
  const sum = new Int32Array((GW + 1) * (GH + 1));
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) sum[(y + 1) * (GW + 1) + x + 1] = occ[y * GW + x] + sum[y * (GW + 1) + x + 1] + sum[(y + 1) * (GW + 1) + x] - sum[y * (GW + 1) + x];
  const cnt = (x0, y0, x1, y1) => sum[y1 * (GW + 1) + x1] - sum[y0 * (GW + 1) + x1] - sum[y1 * (GW + 1) + x0] + sum[y0 * (GW + 1) + x0];
  let best = null;
  for (let y = 40; y + bh <= H - 40; y += 8) for (let x = 50; x + bw <= W - 50; x += 8) {
    const gx0 = Math.max(0, Math.floor((x - 18) / GC)), gy0 = Math.max(0, Math.floor((y - 18) / GC)), gx1 = Math.min(GW, Math.ceil((x + bw + 18) / GC)), gy1 = Math.min(GH, Math.ceil((y + bh + 18) / GC));
    const hit = cnt(gx0, gy0, gx1, gy1), edge = Math.min(x - 50, W - 50 - (x + bw)), score = hit * 1e6 + edge + Math.abs(y + bh / 2 - H / 2) * .4;
    if (!best || score < best[2]) best = [x, y, score];
  }
  return best;
}
function drawSubs(t) {
  for (const L of SUBS) {
    if (t < L.t0 || t > L.t1 + .3) continue;
    X.globalAlpha = 1 - sstep(L.t1, L.t1 + .3, t); X.lineCap = 'round';
    for (const it of L.items) {
      const cnt = Math.floor(it.st.length * clamp((t - it.t) / it.dur));
      for (let i = 0; i < cnt; i++) drawGlyphStitch(X, it.st[i], it.x, it.y, TEXT_COL);
    }
  }
  X.globalAlpha = 1;
}

// ---------- 渲染 ----------
function renderFrame(t) {
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none';
  X.fillStyle = '#2a1f17'; X.fillRect(0, 0, W, H);
  const [cx, cy, z] = cam(t), M = [z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z];
  X.setTransform(...M);
  X.imageSmoothingQuality = 'high'; X.drawImage(z < 2.3 ? fabSmall : fabC, WB.x0, WB.y0, WB.x1 - WB.x0, WB.y1 - WB.y0);
  const n = prog(t), k = Math.floor(n), done = Math.min(N, k + (n - k >= .86 ? 1 : 0)), S = birdState(t);
  const away = t < 61.8 ? 0 : t < 62.6 ? sstep(61.8, 62.6, t) : 1 - sstep(89.9, 90.4, t), petalGone = t >= T_PETAL;
  // 针眼
  X.fillStyle = 'rgba(66,46,28,.5)';
  for (let i = 0; i < done; i++) { const s = ST[i]; if (s.kind !== 'knot') { X.fillRect(s.a[0] - .7, s.a[1] - .7, 1.4, 1.4); X.fillRect(s.b[0] - .7, s.b[1] - .7, 1.4, 1.4); } }
  // 鸟离开后布上的压痕
  if (away > 0) {
    X.strokeStyle = `rgba(120,92,62,${(.09 * away).toFixed(3)})`; X.lineCap = 'round';
    for (let i = BIRD0; i < done; i++) { const s = ST[i]; if (s.kind !== 'knot') { X.lineWidth = s.w * .8; strokeLine(X, s.a, s.b); } }
  }
  for (let i = 0; i < Math.min(done, BIRD0); i++) { const s = ST[i]; if (!(petalGone && s.tag === 'petal')) drawStitch(X, s, s.a, s.b); }
  if (petalGone) for (const i of PETAL) { const s = ST[i]; drawStitch(X, s, petalXf(s.a, t), petalXf(s.b, t)); }
  if (S.lift > 0) {
    const sc = shadowC.getContext('2d'); sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, W, H); sc.setTransform(...M);
    sc.strokeStyle = '#000'; sc.lineCap = 'round';
    for (let i = BIRD0; i < done; i++) { const s = ST[i]; sc.lineWidth = s.w * S.sc * 1.1; strokeLine(sc, birdXf(s.a, s.tag, S), birdXf(s.b, s.tag, S)); }
    const off = (S.lift * 14 + S.alt * 70) * z;
    X.setTransform(1, 0, 0, 1, 0, 0); X.filter = `blur(${((2 + S.lift * 5 + S.alt * 12) * z).toFixed(1)}px)`; X.globalAlpha = .42 * S.lift * (1 - S.alt * .7);
    X.drawImage(shadowC, off * .6, off * .8); X.filter = 'none'; X.globalAlpha = 1; X.setTransform(...M);
  }
  for (let i = BIRD0; i < done; i++) { const s = ST[i]; drawStitch(X, s, birdXf(s.a, s.tag, S), birdXf(s.b, s.tag, S), S.sc); }
  if (S.smile > .3) {
    const pts = SMILE.map(p => birdXf(p, 'smile', S)), sm = { kind: 'satin', w: 3.2, col: rgb(PAL.eye), r: .5 };
    for (let i = 0; i + 1 < pts.length; i++) drawStitch(X, sm, pts[i], pts[i + 1], S.sc);
  }
  const nd = needleState(t, n);
  if (nd.snapped) {
    const u = clamp((t - T_SNAP) / .4), A = ST[N - 1].a, tail = 10 * (1 - u);
    if (tail > .5) drawThread(X, [A, [A[0] + tail * .5, A[1] - tail * .6], [A[0] + tail * .9, A[1] - tail * .7 + Math.sin(u * 12) * 2 * (1 - u)]], nd.col, 1.3, 2);
  }
  if (nd.show) {
    const eye = needleGeom(nd.E, nd.d).eye, [ux, uy] = NEEDLE_DIR;
    if (nd.from) drawThread(X, threadPts(nd.from, eye, nd.taut ? 0 : Math.min(16, Math.hypot(eye[0] - nd.from[0], eye[1] - nd.from[1]) * .14)), nd.col, 1.7, nd.h * .5);
    const loose = nd.snapped ? 40 : 22;
    drawThread(X, threadPts(eye, [eye[0] + ux * loose - uy * 6, eye[1] + uy * loose + ux * 6], -8), nd.col, 1.7, nd.h + 10);
    drawNeedle(X, nd.E, nd.d, nd.h);
  }
  // 叶影随风轻晃
  X.globalCompositeOperation = 'multiply'; X.globalAlpha = .6;
  X.drawImage(leafC, WB.x0 + 9 * Math.sin(t * .6) + 4 * Math.sin(t * 1.7), WB.y0 + 6 * Math.sin(t * .45 + 1), WB.x1 - WB.x0, WB.y1 - WB.y0);
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  X.setTransform(1, 0, 0, 1, 0, 0); X.filter = 'none';
  // 傍晚的暖光
  const w = WARM(t);
  if (w > .001) {
    X.globalCompositeOperation = 'multiply'; X.fillStyle = `rgba(255,224,186,${(.6 * w).toFixed(3)})`; X.fillRect(0, 0, W, H);
    X.globalCompositeOperation = 'screen'; const g = X.createRadialGradient(W * .2, H * .1, 50, W * .2, H * .1, W * .9);
    g.addColorStop(0, `rgba(255,186,110,${(.22 * w).toFixed(3)})`); g.addColorStop(1, 'rgba(255,186,110,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
    X.globalCompositeOperation = 'source-over';
  }
  drawSubs(t);
  X.globalCompositeOperation = 'multiply'; X.drawImage(grainC, 0, 0); X.globalCompositeOperation = 'source-over';
  const f = FADE(t); if (f > .001) { X.globalAlpha = f; X.fillStyle = '#1a130e'; X.fillRect(0, 0, W, H); X.globalAlpha = 1; }
}

window.renderAt = async (t, type = 'image/png', q = .92) => { renderFrame(t); return outC.toDataURL(type, q); };
window.renderSheet = async (times, cols = 3, w = 640, crop = null, at = null) => {
  if (at) throw new Error('--crop-at 不支持，用 --crop=x,y,w,h');
  const [, , cw, ch] = crop || [0, 0, W, H], h = Math.round(w * ch / cw), rows = Math.ceil(times.length / cols), sc = document.createElement('canvas');
  sc.width = cols * w; sc.height = rows * h; const c = sc.getContext('2d'), ms = [];
  for (let i = 0; i < times.length; i++) {
    const t0 = performance.now(); renderFrame(times[i]); ms.push(Math.round(performance.now() - t0));
    const x = (i % cols) * w, y = Math.floor(i / cols) * h, [cx, cy] = crop || [0, 0];
    c.drawImage(outC, cx, cy, cw, ch, x, y, w, h); c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(x, y, 84, 24); c.fillStyle = '#fff'; c.font = '15px sans-serif'; c.fillText(times[i].toFixed(2) + 's', x + 6, y + 17);
  }
  return { url: sc.toDataURL('image/jpeg', .9), ms };
};
window.gpuInfo = () => 'canvas2d';
window.addEventListener('load', async () => {
  outC = document.getElementById('out'); outC.width = W; outC.height = H; X = outC.getContext('2d');
  fabC = makeFabric(PATTERN); fabSmall = shrink(fabC, .5); makeLeafShadow(); grainC = makeGrain(); shadowC = document.createElement('canvas'); shadowC.width = W; shadowC.height = H;
  await document.fonts.load(`${CH_SIZE}px 'Ma Shan Zheng'`, [...new Set(LYRICS.flatMap(l => l.chars.map(c => c[0])))].join(''));
  console.log('font ok:', document.fonts.check(`${CH_SIZE}px 'Ma Shan Zheng'`, LYRICS[0].chars[0][0]));
  buildSubs();
  window.SUBLOG = SUBS.map(L => `${L.t0.toFixed(1)} box ${L.box.map(Math.round).join(',')}`);
  console.log(`stitches ${N}, bird from ${BIRD0}`, JSON.stringify(GROUP));
  window.ready = true;
  if (!location.search.includes('render')) {
    const s = document.getElementById('scrub'), lab = document.getElementById('tt'); s.max = DUR;
    const go = () => { const t0 = performance.now(); renderFrame(+s.value); lab.textContent = `${(+s.value).toFixed(2)}s · ${Math.round(performance.now() - t0)} ms`; };
    s.addEventListener('input', go); s.value = +(new URLSearchParams(location.search).get('t') || 0); go();
  }
});
