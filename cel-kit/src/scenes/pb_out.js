// pb_out.js：外景（黄昏质感版）——店外街口、电车、车厢、电车站、湖边烟火节/冬湖、火车站台
// 通用：太阳低在左边；o.dk 0..1 入夜（蓝调时刻）；o.weather 'rain'|'snow'

// 黄昏的天：上紫蓝下橙，太阳和云
function duskSky(y0, y1, o = {}) {
  const dk = o.dk ?? 0, wet = o.weather === 'rain', sn = o.weather === 'snow';
  const top = mix(mix('#4a4c8e', '#1a1e44', dk), '#5a6078', wet ? .5 : 0), mid = mix(mix('#b07aa0', '#3a3a6e', dk), '#8a8098', wet ? .5 : 0), low = mix(mix('#f6a070', '#8a5a7a', dk), '#b8a0a0', wet ? .55 : 0), hz = mix(mix('#ffd6a0', '#e09a7a', dk), '#d8c8c0', wet ? .5 : 0);
  X.fillStyle = lin(0, y0, 0, y1, [[0, top], [.45, mid], [.8, low], [1, hz]]); X.fillRect(-3000, y0 - 3000, 9000, y1 - y0 + 6000);
  if (dk > .4) stars(90, 3, (dk - .4) * 1.2, y0 + (y1 - y0) * .5);
  if (o.sun !== false && !wet && !sn) { const [sx, sy] = o.sunAt || [200, y1 - 60]; glow(sx, sy, 900, '#ffb060', .7 * (1 - dk)); glow(sx, sy, 220, '#fff0c0', .8 * (1 - dk)); fill(circP(sx, sy, 46), '#fff6dc', 1 - dk); }
  if (!sn) for (const [cx, cy, w, h, sd] of o.clouds || [[700, y0 + (y1 - y0) * .35, 1100, 70, 3], [1500, y0 + (y1 - y0) * .2, 900, 50, 9], [200, y0 + (y1 - y0) * .55, 800, 40, 15]]) streakCloud(cx, cy, w, h, sd, dk, wet);
}
// 黄昏的条状云：暗紫的云身，底边被落日烧亮
function streakCloud(cx, cy, w, h, seed, dk = 0, wet = false) {
  const body = mix(mix('#8a6a9a', '#3a3a6a', dk), '#8a8098', wet ? .5 : 0), lit = mix(mix('#ffb890', '#8a6a8a', dk), '#c8b0b0', wet ? .5 : 0), hot = mix('#ffe0b0', '#9a7a9a', dk);
  soft(() => { for (let i = 0; i < 9; i++) { const x = cx + (hash(seed + i) - .5) * w, y = cy + (hash(seed + i * 3) - .5) * h * .8, rw = w * (.18 + hash(seed + i * 5) * .25), rh = h * (.35 + hash(seed + i * 7) * .4); fill(ellP(x, y, rw, rh), body, .85); } }, h * .25);
  soft(() => { for (let i = 0; i < 9; i++) { const x = cx + (hash(seed + i) - .5) * w, y = cy + (hash(seed + i * 3) - .5) * h * .8, rw = w * (.18 + hash(seed + i * 5) * .25), rh = h * (.35 + hash(seed + i * 7) * .4); fill(ellP(x - rw * .05, y + rh * .55, rw * .85, rh * .32), lit, .9); fill(ellP(x - rw * .2, y + rh * .7, rw * .4, rh * .14), hot, .7 * (1 - dk)); } }, h * .12);
}
// 一栋楼（正面），砖墙/抹灰，窗（有的亮），阳台、空调、晾衣。左边亮边
function building(x, y, w, h, o = {}) {
  const dk = o.dk ?? 0, col = mix(o.col || '#c99a7a', '#2a2a44', dk * .7), sh = mix(col, '#2a1a3a', .35), lit = o.rim ?? (1 - dk);
  rect(x, y, w, h, col);
  if (o.brick) { X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); for (let r = 0, yy = y; yy < y + h; yy += 18, r++) { rect(x, yy, w, 2, sh, .35); for (let xx = x + (r % 2) * 22; xx < x + w; xx += 44) rect(xx, yy, 2, 18, sh, .3); } X.restore(); }
  X.fillStyle = lin(x, 0, x + w, 0, [[0, rgba('#000000', 0)], [1, rgba('#2a1a3a', .35)]]); X.fillRect(x, y, w, h);
  rect(x - 10, y - 16, w + 20, 18, mix(col, '#000000', .25)); rect(x - 10, y - 16, w + 20, 4, mix(col, '#ffffff', .2));
  const cols = o.cols || Math.max(2, Math.floor(w / 130)), rows = o.rows || Math.max(2, Math.floor(h / 170));
  const ww = w / cols * .5, wh = Math.min(110, h / rows * .55);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + (c + .25) * w / cols, wy = y + 40 + r * h / rows, on = hash((o.seed || 1) * 7 + r * 5 + c) < (o.litK ?? (.25 + dk * .5));
    fill(rrP(wx - 6, wy - 6, ww + 12, wh + 14, 3), mix(col, '#000000', .2));
    rect(wx, wy, ww, wh, on ? '#ffc878' : mix('#5a5a7a', '#141a30', dk));
    if (on) glow(wx + ww / 2, wy + wh / 2, ww * 1.4, '#ffb060', .35);
    else fill(polyP([[wx, wy], [wx + ww * .4, wy], [wx, wy + wh * .7]]), mix('#ffb890', '#3a4a7a', dk), .35);
    fill(rrP(wx + 2, wy + 2, ww * .3, wh - 4, 2), on ? '#f0a060' : mix('#b88a8a', '#2a2a4a', dk), .8); // 窗帘
    rect(wx + ww / 2 - 2, wy, 4, wh, mix(col, '#ffffff', .25)); rect(wx - 8, wy + wh, ww + 16, 8, mix(col, '#ffffff', .2));
    const k = hash((o.seed || 1) * 3 + r * 11 + c);
    if (k > .75) { rect(wx - 14, wy + wh * .55, ww + 28, wh * .45 + 8, mix('#5a4a5a', '#141428', dk), .9); for (let b = 0; b < 6; b++) rect(wx - 10 + b * (ww + 20) / 6, wy + wh * .55, 3, wh * .45 + 8, mix('#8a7a8a', '#2a2a40', dk)); } // 阳台栏杆
    else if (k > .6) { fill(rrP(wx + ww + 10, wy + wh * .4, 46, 34, 3), mix('#d8d4cc', '#2a2c40', dk)); line(circP(wx + ww + 33, wy + wh * .4 + 17, 11), 2, mix('#8a8680', '#141828', dk)); }
    else if (k > .5) { fill(rrP(wx - 4, wy + wh, ww + 8, 16, 3), mix('#8a5a3a', '#1a1424', dk)); for (let f = 0; f < 5; f++) fill(circP(wx + 6 + f * ww / 5, wy + wh - 4, 7), mix(['#e86a6a', '#f2c44a', '#ffffff'][f % 3], '#2a2a40', dk * .7)); }
  }
  if (lit > 0) rect(x, y, 5, h, '#ffd0a0', .6 * lit);
}
// 电线：一组下垂的线 + 电线杆
function wires(pts, sag, col, n = 3, gap = 10, a = .8) { for (let i = 0; i < n; i++) curve([[pts[0][0], pts[0][1] + i * gap], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2 + sag + i * gap], [pts[1][0], pts[1][1] + i * gap]], 2, col, a); }
// 地面上的长影子（从物体底部往右下拉）：base = [[x0,y],[x1,y]]，len 长度，dir 斜率
function longShadow(x0, x1, y, len, a = .35, dir = .25) { shadowShape(polyP([[x0, y], [x1, y], [x1 + len, y + len * dir], [x0 + len, y + len * dir]]), a, 8); }

// ---------- 店外街口 ----------
function shopFront(t, o = {}) {
  const dk = o.dk ?? 0, wet = o.weather === 'rain', sn = o.weather === 'snow' || o.season === 'winter', lit = o.lit ?? clamp(dk * 1.5 + (wet ? .4 : 0));
  const D = c => mix(c, '#1a1e38', dk * .7);
  duskSky(-700, 620, { dk, weather: o.weather, sunAt: [-80, 520] });
  // 远景天际线（空气透视）
  for (let i = 0; i < 16; i++) { const bx = -900 + i * 230, bh = 260 + hash(i * 7) * 380; rect(bx, 600 - bh, 200, bh, mix(D('#9a7a9a'), '#c8a0b0', .35)); }
  // 中景：两侧的楼
  building(-520, 60, 560, 860, { col: '#c99a7a', brick: true, seed: 3, dk });
  building(40, 160, 600, 760, { col: '#d8b89a', seed: 5, dk, cols: 4 });
  building(1360, 100, 640, 820, { col: '#a8a0a8', seed: 9, dk, brick: true });
  building(2000, 40, 600, 880, { col: '#c99a7a', seed: 11, dk });
  // 店所在的两层小楼
  const hw = D('#e6cfae');
  rect(640, 200, 720, 720, hw); rect(630, 186, 740, 22, D('#8a5a3a')); grime(640, 200, 720, 400, D('#8a6a5a'), 7, 6, .12);
  // 二楼：一扇窗 + 花箱（他住楼上）
  const home = dk > .4 && !o.homeDark;
  rect(780, 260, 200, 150, home ? '#ffc878' : D('#6a6a8a')); if (home) glow(880, 335, 220, '#ffb060', .4);
  fill(polyP([[780, 260], [860, 260], [780, 360]]), '#ffc8a0', .3 * (1 - dk));
  rect(876, 260, 8, 150, hw); line(rrP(774, 254, 212, 162, 3), 8, D('#f6ead6'));
  fill(rrP(764, 410, 232, 26, 4), D('#8a5a3a')); for (let i = 0; i < 9; i++) clump(784 + i * 24, 404, 16, 90 + i, sn ? palTo(LEAF.day, '#c8d0e0', .6) : LEAF.day, [-.6, -.6]);
  for (let i = 0; i < 6; i++) fill(circP(790 + i * 38, 398, 7), ['#e86a6a', '#ffffff', '#f2c44a'][i % 3]);
  rect(1080, 260, 180, 150, home && dk > .5 ? '#ffc878' : D('#6a6a8a')); line(rrP(1074, 254, 192, 162, 3), 8, D('#f6ead6')); rect(1166, 260, 8, 150, hw);
  // 一楼店面
  const sf = D('#2f5a4e'), sfLt = D('#4a7a6a');
  rect(660, 470, 680, 450, sf); rect(660, 462, 680, 18, sfLt); woodGrain(660, 480, 680, 440, D('#1e3e36'), 41, 8, .3, true);
  // 橱窗：里面暖光、几只八音盒、一盏小灯
  const gx = 700, gy = 540, gw = 330, gh = 300;
  X.save(); X.beginPath(); X.rect(gx, gy, gw, gh); X.clip();
  X.fillStyle = lin(0, gy, 0, gy + gh, [[0, mix(mix('#c9905a', '#1a1e34', dk * .85), '#ffb060', lit)], [1, mix(mix('#7a4a2a', '#10121e', dk * .85), '#c9703a', lit)]]); X.fillRect(gx, gy, gw, gh);
  for (let r = 0; r < 2; r++) { rect(gx, gy + 140 + r * 130, gw, 10, '#5a3420'); for (let i = 0; i < 4; i++) shelfBox(gx + 50 + i * 78, gy + 140 + r * 130, 52, 41 + i * 5 + r * 13, 0, lit, 0); }
  glow(gx + gw / 2, gy + 60, 260, '#ffd090', (.5 + .4 * lit) * (1 - dk * (1 - lit)));
  // 玻璃上倒映的天
  fill(polyP([[gx, gy], [gx + gw * .55, gy], [gx, gy + gh * .9]]), '#ffc8a0', .22 * (1 - dk)); fill(polyP([[gx + gw * .62, gy], [gx + gw * .72, gy], [gx + gw * .2, gy + gh], [gx + gw * .1, gy + gh]]), '#ffffff', .12);
  X.restore();
  line(rrP(gx, gy, gw, gh, 2), 10, sfLt); rect(gx - 10, gy + gh, gw + 20, 18, D('#1e3e36'));
  if (lit) glow(gx + gw / 2, gy + gh / 2, 420, '#ffb060', .35 * lit);
  // 门（玻璃格）
  const dx = 1080, dw = 200; rect(dx, 520, dw, 400, D('#1e3e36')); X.save(); X.beginPath(); X.rect(dx + 24, 544, dw - 48, 230); X.clip(); X.fillStyle = lin(0, 544, 0, 774, [[0, mix(mix('#a8805a', '#1a1e34', dk * .85), '#ffb060', lit)], [1, mix(mix('#6a4a2a', '#10121e', dk * .85), '#c9703a', lit)]]); X.fillRect(dx, 544, dw, 230); X.restore();
  rect(dx + dw / 2 - 4, 544, 8, 230, sfLt); line(rrP(dx + 24, 544, dw - 48, 230, 2), 6, sfLt); fill(circP(dx + dw - 30, 800, 8), '#e9c46a');
  if (o.doorOpen) { fill(polyP([[dx, 520], [dx + dw * (1 - o.doorOpen * .7), 530], [dx + dw * (1 - o.doorOpen * .7), 910], [dx, 920]]), D('#24483e')); }
  // 招牌：木板上一只八音盒的图案
  fill(rrP(700, 476, 600, 54, 6), D('#1e3e36')); for (let i = 0; i < 5; i++) { fill(ellP(830 + i * 80, 503, 9, 7, -.4), '#e9c46a'); rect(837 + i * 80, 482, 3, 22, '#e9c46a'); }
  // 雨棚
  const aw = polyP([[650, 450], [1350, 450], [1400, 540], [600, 540]]);
  fill(aw, D('#f2e2c6')); X.save(); X.clip(aw); for (let i = 0; i < 18; i++) fill(polyP([[650 + i * 39, 450], [670 + i * 39, 450], [624 + i * 44.5, 540], [604 + i * 44.5, 540]]), D('#b8463a')); X.fillStyle = lin(0, 450, 0, 540, [[0, rgba('#000000', 0)], [1, rgba('#000000', .25)]]); X.fillRect(600, 450, 800, 90); X.restore();
  for (let i = 0; i < 18; i++) fill(smooth([[600 + i * 44.5, 540], [622 + i * 44.5, 560], [645 + i * 44.5, 540]]), i % 2 ? D('#b8463a') : D('#f2e2c6'));
  shadowShape(polyP([[660, 560], [1340, 560], [1340, 620], [660, 620]]), .4, 14);
  if (sn) curve([[640, 448], [1000, 440], [1360, 448]], 14, mix('#ffffff', '#9aa8c8', dk));
  // 挂出来的圆招牌
  rect(1340, 380, 90, 8, D('#2a2a2a')); fill(circP(1430, 440, 54), D('#e9c46a')); line(circP(1430, 440, 54), 6, D('#5a3a1a'));
  fill(rrP(1404, 440, 54, 30, 4), D('#7a4a2a')); fill(polyP([[1404, 440], [1414, 410], [1468, 410], [1458, 440]]), D('#9a6a3a')); fill(circP(1462, 452, 5), D('#3a2a18'));
  if (lit) glow(1430, 440, 160, '#ffcf7a', .35 * lit);
  // 门口的盆栽和一辆靠着的自行车
  for (const px of [1040, 1310]) { fill(rrP(px - 26, 860, 52, 60, 6), D('#b8604a')); clump(px, 830, 46, px, sn ? palTo(LEAF.day, '#d0d8e8', .6) : LEAF.day, [-.6, -.5]); }
  for (const [wx] of [[470], [600]]) line(circP(wx, 880, 42), 6, D('#2a2a30'));
  line(polyP([[470, 880], [530, 820], [600, 880], [540, 880], [470, 880]]), 6, D('#5a8a8a')); line(polyP([[530, 820], [520, 800], [545, 798]]), 5, D('#2a2a30')); line(polyP([[575, 830], [580, 810]]), 5, D('#2a2a30'));
  // 人行道（方砖）
  X.fillStyle = lin(0, 920, 0, 990, [[0, D('#c8a890')], [1, D('#a88878')]]); X.fillRect(-1000, 920, 4000, 70);
  for (let i = 0; i < 50; i++) rect(-1000 + i * 80, 920, 2, 70, D('#8a6a5a'), .5); rect(-1000, 952, 4000, 2, D('#8a6a5a'), .4);
  rect(-1000, 986, 4000, 12, D('#e0c8b0'));
  // 长影子：店、楼、自行车、站牌往右拉
  if (!wet && !sn && dk < .6) { longShadow(640, 1360, 920, 300, .35 * (1 - dk), .12); longShadow(470, 610, 920, 200, .3); }
  // 电线杆 + 电车线
  const pc = D('#3a2a3a');
  taper([[300, 990], [300, 120]], 20, pc); rect(240, 160, 120, 10, pc); rect(256, 200, 88, 8, pc);
  wires([[-400, 180], [2400, 230]], 60, pc, 2, 14, .7); wires([[300, 200], [2400, 140]], 40, pc, 1, 0, .5);
  // 路灯（亮了）
  for (const lx of [-120, 1640]) { line(polyP([[lx, 1000], [lx, 600]]), 10, pc); curve([[lx, 600], [lx + 20, 570], [lx + 64, 566]], 8, pc); fill(ellP(lx + 70, 574, 26, 11), dk > .2 || wet ? '#fff0c8' : '#e8d8c0'); if (dk > .2 || wet) { glow(lx + 70, 580, 320, '#ffd28a', .5); fill(polyP([[lx + 48, 584], [lx + 92, 584], [lx + 260, 1000], [lx - 120, 1000]]), '#ffe0a0', .06); } }
  // 站牌（右）
  const px = 1560; line(polyP([[px, 990], [px, 640]]), 10, D('#3a4a4a')); fill(circP(px, 620, 38), D('#e9c46a')); line(circP(px, 620, 38), 5, '#2a2a2a'); fill(rrP(px - 20, 606, 40, 26, 5), D('#2f5a4e'));
  // 马路 + 轨道
  X.fillStyle = lin(0, 998, 0, 1400, [[0, D('#5a4a5a')], [1, D('#2a2232')]]); X.fillRect(-1000, 998, 4000, 600);
  for (const off of [0, 70, 230, 300]) { curve([[-600, 1030 + off], [600, 1020 + off * .9], [1500, 1030 + off * .8], [2600, 1060 + off * .6]], 7, D('#3a3040')); curve([[-600, 1027 + off], [600, 1017 + off * .9], [1500, 1027 + off * .8], [2600, 1057 + off * .6]], 3, mix('#ffc890', '#8a9ac8', dk), .9); }
  if (wet) { // 积水倒影：橱窗暖光、路灯、天
    X.save(); X.globalAlpha = .4; X.translate(0, 1000 * 2 - 20); X.scale(1, -1); X.beginPath(); X.rect(-1000, 0, 4000, 1000); X.clip(); rect(gx, gy, gw, gh, '#ffb060', .6); glow(gx + gw / 2, gy + gh / 2, 300, '#ffb060', .4); X.restore();
    for (let i = 0; i < 12; i++) fill(ellP(-200 + hash(i * 3) * 2400, 1060 + hash(i * 5) * 280, 120 + hash(i) * 200, 14), '#c8b0c8', .18);
    splashes(t, 50, [-200, 1000, 2400, 300], .5, 3); rain(t, 280, [-300, -200, 2600, 1400], .45, 46, 2);
    for (let i = 0; i < 16; i++) { const ph = (t * 1.4 + hash(i)) % 1; fill(circP(612 + i * 46, 560 + ph * 420, 3), '#dbe8f2', .7 * (1 - ph)); }
  }
  if (sn) { X.fillStyle = rgba('#e8eef8', .75 - dk * .3); X.fillRect(-1000, 916, 4000, 16); for (let i = 0; i < 36; i++) fill(ellP(-300 + hash(i * 3) * 2600, 1010 + hash(i * 5) * 300, 60 + hash(i) * 160, 12), mix('#eef3fa', '#8a98c0', dk), .5); snow(t, 220, [-400, -400, 2800, 1700], .85, 1, 5); }
}

// ---------- 电车（侧面）----------
// (x, y) = 车底中点（铁轨面），s 缩放（1 = 车长 1100px）。o.lit 车里亮灯；o.pass 乘客 [[相对x(0..1), who, view, flip, eyes, ear]]；o.dk
function tram(x, y, s, o = {}) {
  const dk = o.dk ?? (o.tone >= 1.4 ? .8 : 0), D = c => mix(c, '#1a1e38', dk * .6), L = 1100 * s, Hh = 360 * s, bx = x - L / 2, by = y - Hh - 30 * s;
  const cream = D('#f2e2c0'), green = D('#2f6a56'), red = D('#b8463a'), ln = '#1a1a22';
  line(polyP([[x - L * .1, by - 20 * s], [x + L * .22, by - 170 * s]]), 6 * s, '#2a2a30'); fill(rrP(x + L * .2, by - 178 * s, 40 * s, 12 * s, 4 * s), '#2a2a30');
  fill(rrP(bx + 60 * s, by - 26 * s, L - 120 * s, 30 * s, 12 * s), D('#a8a090'));
  cel(rrP(bx, by, L, Hh, 46 * s), { base: cream, shade: D('#d0bc98'), L: [0, -10 * s], line: ln, lw: 4 * s, rim: dk < .5 ? rgba('#ffd8a8', .9) : null, rimW: 8 * s });
  X.save(); X.clip(rrP(bx, by, L, Hh, 46 * s)); rect(bx, by + Hh * .56, L, Hh * .5, green); rect(bx, by + Hh * .53, L, 12 * s, red); rect(bx, by + Hh * .56, L, 6 * s, D('#4a8a72'));
  for (let i = 0; i < 12; i++) fill(circP(bx + 40 * s + i * 90 * s, by + Hh * .62, 4 * s), D('#c9a24a'));
  X.restore(); line(rrP(bx, by, L, Hh, 46 * s), 4 * s, ln);
  const nw = 7, ww = (L - 140 * s) / nw;
  for (let i = 0; i < nw; i++) {
    const wx = bx + 70 * s + i * ww + 8 * s, wy = by + 44 * s, w = ww - 16 * s, h = Hh * .4;
    X.save(); X.beginPath(); X.roundRect(wx, wy, w, h, 12 * s); X.clip();
    X.fillStyle = lin(0, wy, 0, wy + h, o.lit ? [[0, '#ffd8a0'], [1, '#e8a060']] : [[0, D('#c8a8b8')], [1, D('#8a7a98')]]); X.fillRect(wx, wy, w, h);
    const p = (o.pass || []).find(q => Math.abs(q[0] - (i + .5) / nw) < .5 / nw);
    if (p) clawdCel(wx + w / 2, wy + h + 46 * s, 14 * s, { who: p[1], view: p[2] || 'side', flip: p[3], night: dk * .4, eyes: p[4] || 'open', ear: p[5], shadow: false, noLegs: true, look: p[6] });
    fill(polyP([[wx + w * .1, wy], [wx + w * .35, wy], [wx, wy + h * .8], [wx, wy + h * .5]]), '#ffffff', .2);
    X.restore(); line(rrP(wx, wy, w, h, 12 * s), 3 * s, ln);
  }
  if (o.lit) glow(x, by + Hh * .3, L * .6, '#ffcf8a', .25);
  fill(circP(bx + 24 * s, by + Hh * .72, 15 * s), dk > .3 ? '#fff6d8' : D('#f0e8d0')); line(circP(bx + 24 * s, by + Hh * .72, 15 * s), 3 * s, ln); if (dk > .3) glow(bx + 24 * s, by + Hh * .72, 180 * s, '#fff0c0', .6);
  rect(bx + 30 * s, y - 44 * s, L - 60 * s, 16 * s, '#2a2a32');
  for (const k of [.17, .3, .7, .83]) { fill(circP(bx + L * k, y - 20 * s, 30 * s), '#22242a'); fill(circP(bx + L * k, y - 20 * s, 12 * s), D('#8a8a90')); }
}

// ---------- 车厢里（正面：一排长座椅，背后是窗）----------
// 窗外景物往左滚；夕阳光斑从窗户落在座椅、地板上并跟着移动
function tramInside(t, o = {}) {
  const dk = o.dk ?? 0, sc = o.scroll ?? t * 320, D = c => mix(c, '#1a1e38', dk * .75);
  const wall = D('#ecd8b4');
  X.fillStyle = lin(0, -200, 0, 1100, [[0, D('#b89a78')], [.35, wall], [1, D('#c8aa86')]]); X.fillRect(-1200, -800, 4400, 2200);
  const wins = []; for (let i = -2; i < 6; i++) wins.push([-60 + i * 430, 150, 380, 370]);
  X.save(); X.beginPath(); for (const [x, y, w, h] of wins) X.roundRect(x, y, w, h, 30); X.clip();
  duskSky(-100, 560, { dk, weather: o.weather, sun: false, clouds: [[((900 - sc * .05) % 2600 + 2600) % 2600 - 400, 240, 1200, 60, 5]] });
  glow(((300 - sc * .08) % 3000 + 3000) % 3000 - 600, 470, 600, '#ffb060', .6 * (1 - dk));
  const far = mix(D('#9a7a9a'), '#d0a0a8', .3), mid = D('#6a4a6a');
  if (o.scene === 'lake') { X.fillStyle = lin(0, 400, 0, 600, [[0, D('#f0a888')], [1, D('#8a6a9a')]]); X.fillRect(-1200, 400, 4400, 300); for (let i = 0; i < 40; i++) rect(((hash(i) * 3000 - sc * .3) % 3000 + 3000) % 3000 - 600, 410 + hash(i * 3) * 120, 80 + hash(i * 5) * 160, 3, '#fff0d0', .45); }
  for (let i = 0; i < 24; i++) { const bx = ((i * 260 - sc * .3) % 6240 + 6240) % 6240 - 1200, bh = 140 + hash(i * 7) * 220; rect(bx, (o.scene === 'lake' ? 400 : 540) - bh, 210, bh, far); for (let k = 0; k < 4; k++) if (hash(i * 5 + k) > .6) rect(bx + 30 + k * 40, (o.scene === 'lake' ? 400 : 540) - bh + 30, 20, 16, '#ffc878', .8); }
  if (o.scene !== 'lake') for (let i = 0; i < 18; i++) { const bx = ((i * 420 - sc) % 7560 + 7560) % 7560 - 1500; line(polyP([[bx, 560], [bx, 240]]), 12, mid); curve([[bx, 280], [bx + 230, 310], [bx + 420, 280]], 2, mid); }
  if (o.season) for (let i = 0; i < 10; i++) { const bx = ((i * 640 - sc * .8) % 6400 + 6400) % 6400 - 1200; clump(bx, 480, 100, 30 + i, o.season === 'autumn' ? palTo(AUT, '#ff9a6a', .15) : o.season === 'winter' ? palTo(LEAF.day, '#c8d0e8', .7) : palTo(SPR, '#ff9a6a', .15), [-.7, -.3]); }
  if (o.weather === 'snow') { X.fillStyle = rgba('#c8d0e8', .3); X.fillRect(-1200, -200, 4400, 900); snow(t, 120, [-400, 100, 2800, 500], .9, .8, 4, -260); }
  if (o.weather === 'rain') rain(t, 90, [-400, 100, 2800, 500], .4, 30, 6, .6);
  X.restore();
  for (const [x, y, w, h] of wins) { line(rrP(x - 6, y - 6, w + 12, h + 12, 34), 16, D('#b8946a')); line(rrP(x, y, w, h, 30), 4, D('#6a4a3a')); fill(polyP([[x + 40, y + 10], [x + 100, y + 10], [x + 30, y + 220], [x, y + 220]]), '#ffffff', .1); rect(x + 10, y + h * .45, w - 20, 8, D('#c8b088')); }
  // 扶杆 + 吊环
  rect(-1200, 64, 4400, 12, D('#d8d0c0')); rect(-1200, 64, 4400, 3, '#ffffff', .5);
  for (let i = -4; i < 14; i++) { const hx = i * 210 + 60, sw = Math.sin(t * 2.1 + i * .5) * .08 + (o.brake || 0) * .3; X.save(); X.translate(hx, 76); X.rotate(sw); fill(rrP(-5, 0, 10, 70, 5), D('#e8e0d0')); line(circP(0, 92, 20), 8, D('#f4ece0')); line(circP(0, 92, 20), 2, D('#8a8070')); X.restore(); }
  // 座椅
  const seat = D('#3f6a5a'), seatLt = D('#5a8a76');
  fill(rrP(-1200, 560, 4400, 170, 30), seat); for (let i = -6; i < 16; i++) { line(polyP([[i * 220, 580], [i * 220, 720]]), 3, mix(seat, '#000000', .3), .6); }
  X.save(); X.beginPath(); X.rect(-1200, 560, 4400, 170); X.clip(); for (let i = -60; i < 120; i++) fill(circP(i * 40 + (i % 2) * 20, 590 + (Math.abs(i) % 4) * 36, 4), seatLt, .3); X.restore();
  rect(-1200, 552, 4400, 16, seatLt); fill(rrP(-1200, 728, 4400, 70, 20), seatLt); rect(-1200, 728, 4400, 6, '#ffffff', .2); rect(-1200, 798, 4400, 300, D('#2a3a34'));
  X.fillStyle = lin(0, 880, 0, 1100, [[0, D('#7a6a58')], [1, D('#4a3e34')]]); X.fillRect(-1200, 880, 4400, 400);
  for (let i = 0; i < 30; i++) rect(-1200 + i * 160, 880, 3, 400, D('#5a4a3e'), .5);
  // 夕阳从对面窗户斜进来：落在座椅和地板上的光斑，随车走
  if (dk < .8 && o.weather !== 'rain') {
    const a = .5 * (1 - dk) * (o.weather === 'snow' ? .5 : 1);
    for (let i = -1; i < 7; i++) { const x0 = ((i * 430 - sc * .02 + Math.sin(t * .7) * 20) % 3440 + 3440) % 3440 - 600; paneLight([[x0, 590], [x0 + 300, 590], [x0 + 420, 790], [x0 + 120, 790]], 1, 2, DUSK.sun, a, .05, 6); paneLight([[x0 + 140, 900], [x0 + 440, 900], [x0 + 560, 1100], [x0 + 260, 1100]], 1, 1, DUSK.sun, a * .8, .03, 8); }
    // 电线杆的影子一闪一闪扫过
    const ph = (sc * .01) % 1; if (ph < .12) shadowShape(polyP([[ph * 16000 - 600, 0], [ph * 16000 - 520, 0], [ph * 16000 - 200, 1100], [ph * 16000 - 280, 1100]]), .3, 10);
  }
}

// ---------- 电车站 ----------
function tramStop(t, o = {}) {
  const dk = o.dk ?? 0, sn = o.weather === 'snow', wet = o.weather === 'rain', D = c => mix(c, '#1a1e38', dk * .7);
  duskSky(-500, 640, { dk, weather: o.weather, sunAt: [1700, 600], clouds: [[600, 200, 1300, 80, 13], [1500, 80, 900, 50, 17]] });
  for (let i = 0; i < 14; i++) { const bx = -700 + i * 240, bh = 280 + hash(i * 3 + 7) * 300; rect(bx, 640 - bh, 220, bh, mix(D('#9a7a9a'), '#d0a0a8', .35)); for (let k = 0; k < 8; k++) if (hash(i * 9 + k) > (dk > .3 ? .4 : .75)) rect(bx + 24 + (k % 2) * 100, 640 - bh + 30 + Math.floor(k / 2) * 70, 60, 40, '#ffc878', .7); }
  // 对街的树（逆光，亮边在右）
  for (let i = 0; i < 7; i++) { const tx = -260 + i * 380; branch([[tx, 660], [tx + 8, 520], [tx - 10, 420]], 28, 12, { col: D('#4a3030'), sh: D('#2a1a20'), lt: '#ffc890', seed: i }); if (!sn) clump(tx, 400, 120, 50 + i, palTo(o.season === 'autumn' ? AUT : SPR, '#9a5a7a', .25 + dk * .4), [.7, -.4]); else curve([[tx - 60, 420], [tx, 400], [tx + 50, 430]], 8, '#ffffff'); }
  // 路 + 轨道
  X.fillStyle = lin(0, 640, 0, 800, [[0, D('#6a5a6a')], [1, D('#4a3a4a')]]); X.fillRect(-1200, 640, 4400, 160);
  for (const yy of [690, 740]) { rect(-1200, yy, 4400, 6, D('#3a3040')); rect(-1200, yy, 4400, 2, '#ffc890', .7 * (1 - dk)); }
  // 人行道（前景）
  X.fillStyle = lin(0, 790, 0, 1100, [[0, D('#b89a8a')], [1, D('#8a6a6a')]]); X.fillRect(-1200, 790, 4400, 500);
  for (let i = 0; i < 24; i++) line(polyP([[-1200 + i * 200, 800], [-1500 + i * 240, 1100]]), 2, D('#6a4a4a'), .35); for (let j = 0; j < 4; j++) rect(-1200, 840 + j * j * 22, 4400, 2, D('#6a4a4a'), .3);
  rect(-1200, 786, 4400, 10, D('#e0c0a8'));
  // 站亭
  const g = D('#2f5a4e'), gl = D('#4a7a6a');
  fill(polyP([[540, 296], [1520, 296], [1580, 340], [480, 340]]), g); rect(480, 336, 1100, 14, mix(g, '#000000', .3)); curve([[544, 298], [1516, 298]], 3, '#ffc890', .7 * (1 - dk));
  rect(560, 350, 16, 520, g); rect(1484, 350, 16, 520, g); rect(560, 350, 4, 520, gl);
  // 广告板：画着一束烟火（伏笔）
  fill(rrP(1180, 396, 290, 370, 6), D('#e8d6be')); X.save(); X.beginPath(); X.rect(1196, 412, 258, 338); X.clip(); X.fillStyle = lin(0, 412, 0, 750, [[0, '#1a2050'], [1, '#6a3a5a']]); X.fillRect(1196, 412, 258, 338); firework(3, 1.2, 1330, 540, 90, '#ffb35c', 3); firework(3, 1.4, 1250, 630, 50, '#ff8fa8', 5); for (let i = 0; i < 6; i++) fill(ellP(1220 + i * 40, 700, 10, 7), ['#ff8a5a', '#ffd06a'][i % 2]); rect(1196, 712, 258, 38, '#0e1426'); X.restore(); line(rrP(1180, 396, 290, 370, 6), 5, g);
  glow(1325, 580, 260, '#fff0d0', .15);
  fill(rrP(700, 760, 420, 26, 8), D('#8a5a38')); rect(700, 760, 420, 6, D('#b8804e')); rect(722, 786, 12, 84, g); rect(1086, 786, 12, 84, g);
  fill(polyP([[576, 350], [1180, 350], [1180, 760], [576, 760]]), D('#d8e0ea'), .1);
  longShadow(480, 1580, 870, -260, .3 * (1 - dk) * (wet ? 0 : 1), -.02);
  // 站牌
  line(polyP([[400, 880], [400, 450]]), 11, g); fill(circP(400, 430, 42), D('#e9c46a')); line(circP(400, 430, 42), 5, '#2a2a2a'); fill(rrP(378, 416, 44, 28, 5), g);
  if (wet) { X.fillStyle = rgba('#8a8aa8', .2); X.fillRect(-1200, -800, 4400, 2000); rain(t, 280, [-300, -100, 2600, 1300], .5, 44, 2); splashes(t, 50, [-200, 800, 2400, 280], .5, 8); for (let i = 0; i < 20; i++) { const ph = (t * 1.5 + hash(i)) % 1; fill(circP(510 + i * 53, 352 + ph * 440, 3), '#dbe8f2', .7 * (1 - ph)); } for (let i = 0; i < 10; i++) fill(ellP(-200 + hash(i * 3) * 2400, 860 + hash(i * 5) * 200, 140 + hash(i) * 200, 14), '#e0c8d8', .2); }
  if (sn) { curve([[480, 292], [1030, 284], [1585, 294]], 16, mix('#ffffff', '#9aa8c8', dk)); X.fillStyle = rgba('#eef3fa', .8 - dk * .3); X.fillRect(-1200, 786, 4400, 22); for (let i = 0; i < 24; i++) fill(ellP(-300 + hash(i * 3) * 2600, 860 + hash(i * 5) * 220, 80 + hash(i) * 120, 12), mix('#eef3fa', '#8a98c0', dk), .5); snow(t, 220, [-300, -200, 2600, 1300], .9, 1, 6); }
}

// ---------- 湖边：烟火节（暮色）/ 冬湖（蓝调）----------
// 码头从 x 700..1300 往湖里伸；栈道在 y 860 一线
function lakeNight(t, o = {}) {
  const wi = o.winter, dk = o.dk ?? (wi ? .6 : .55), shoreY = 470;
  duskSky(-700, shoreY, { dk, sun: false, weather: wi ? 'snow' : null, clouds: wi ? [] : [[300, 160, 1200, 70, 21], [1500, 60, 900, 50, 23]] });
  glow(-100, shoreY, 900, '#ff9a60', .5 * (1 - dk) + (wi ? 0 : .2));
  if (wi) snow(t * .6, 70, [-600, -600, 3200, 1100], .5, .6, 31);
  // 火车：在桥上从右往左开，下了桥继续沿岸开，被对岸的楼挡住（先画，楼后画）
  if (o.train != null) { const by0 = 380, tx = lerp(3400, -1400, o.train); for (let k = 0; k < 9; k++) { const cx = tx + k * 150; if (cx < -1700 || cx > 3700) continue; const ty = cx < 1100 ? lerp(by0, shoreY - 40, clamp((1100 - cx) / 300)) : by0; rect(cx, ty - 46, 140, 40, '#2a3050'); for (let j = 0; j < 4; j++) rect(cx + 10 + j * 32, ty - 40, 22, 16, '#ffe6a8', .95); glow(cx + 70, ty - 30, 100, '#ffd28a', .3); } }
  // 对岸城市剪影 + 灯
  for (let i = 0; i < 30; i++) { const bx = -1000 + i * 150 + hash(i) * 40, bh = 40 + hash(i * 3) * 160; rect(bx, shoreY - bh, 110 + hash(i * 5) * 50, bh, mix('#2a2240', '#1a1e3a', dk)); for (let k = 0; k < 6; k++) if (hash(i * 11 + k) > .45) rect(bx + 12 + (k % 3) * 30, shoreY - bh + 14 + Math.floor(k / 3) * 30, 12, 10, '#ffcf7a', .85); }
  X.fillStyle = lin(0, shoreY - 120, 0, shoreY, [[0, rgba('#ffb0a0', 0)], [1, rgba('#ffb0a0', wi ? .15 : .25)]]); X.fillRect(-1600, shoreY - 120, 5200, 120);
  rect(-1600, shoreY - 6, 5200, 12, '#1a1630');
  // 铁桥
  const by = 380, bc = mix('#2a2240', '#1a1e3a', dk);
  rect(1100, by, 2400, 14, bc); for (let i = 0; i < 24; i++) { const x0 = 1100 + i * 100; line(polyP([[x0, by], [x0 + 50, by - 60], [x0 + 100, by]]), 4, bc); }
  rect(1100, by - 64, 2400, 6, bc); for (let i = 0; i < 4; i++) rect(1180 + i * 600, by + 14, 30, shoreY - by - 14, bc);
  for (let i = 0; i < 12; i++) fill(circP(1150 + i * 200, by - 2, 4), '#ffe0a0', .9);
  // 水 / 冰
  X.fillStyle = lin(0, shoreY, 0, 1000, wi ? [[0, '#8a90b8'], [1, '#3a4270']] : [[0, '#d88a8a'], [.4, '#6a5a90'], [1, '#1e2450']]); X.fillRect(-1600, shoreY + 6, 5200, 900);
  if (!wi) { for (let i = 0; i < 90; i++) { const y = shoreY + 10 + Math.pow(i / 90, 1.6) * 460, w = 40 + hash(i) * 220; rect(-600 + hash(i * 3) * 3200 + Math.sin(t * .6 + i) * 10, y, w, 2, i % 3 ? '#ffcf9a' : '#ffffff', .3); } }
  else { for (let i = 0; i < 50; i++) curve([[-600 + hash(i) * 3000, shoreY + 30 + hash(i * 3) * 400], [-500 + hash(i) * 3000, shoreY + 40 + hash(i * 3) * 400], [-380 + hash(i) * 3000, shoreY + 32 + hash(i * 3) * 400]], 2, '#e0e8ff', .35); for (let i = 0; i < 14; i++) fill(ellP(-400 + hash(i * 7) * 2800, shoreY + 60 + hash(i * 9) * 360, 120 + hash(i) * 200, 10), '#f0f4ff', .25); }
  // 烟火 + 倒影（倒影压扁、拉长、变淡）
  for (const f of (o.fw || [])) { firework(t, ...f); if (!wi) soft(() => { X.beginPath(); X.rect(-1600, shoreY + 6, 5200, 900); X.clip(); X.translate(0, shoreY + 6); X.scale(1, -.45); X.translate(0, -(shoreY + 6)); firework(t, ...f); }, 6, .35, 'screen'); }
  if (o.fwGlow) glow(o.fwGlow[0], o.fwGlow[1], 1400, o.fwGlow[2], o.fwGlow[3]);
  // 码头
  const dc = wi ? '#4a4a64' : '#4a2e30', dcLt = wi ? '#6a6a88' : '#7a4a40';
  fill(polyP([[700, 860], [1300, 860], [1210, 620], [880, 620]]), dc);
  for (let i = 0; i < 14; i++) { const k = i / 14, y = lerp(860, 620, k); line(polyP([[lerp(700, 880, k), y], [lerp(1300, 1210, k), y]]), 2.5, dcLt, .8); }
  for (const [px, py, h] of [[720, 860, 60], [1280, 860, 60], [890, 620, 30], [1200, 620, 30]]) { rect(px - 9, py - h, 18, h + 20, '#24181c'); rect(px - 9, py - h, 4, h + 20, '#ffb890', wi ? 0 : .4); }
  if (wi) fill(polyP([[700, 860], [1300, 860], [1210, 620], [880, 620]]), '#e8eef8', .5);
  // 码头尽头一盏小灯
  line(polyP([[1190, 620], [1190, 520]]), 5, '#1a1418'); fill(ellP(1190, 514, 12, 9), wi && !o.endLamp ? '#8a8aa0' : '#fff0c8'); if (!wi || o.endLamp) glow(1190, 516, 200, '#ffd28a', .6);
  if (!o.noFront) lakeFront(t, o);
}
function lakeFront(t, o = {}) {
  const wi = o.winter;
  // 前景栈道
  fill(polyP([[-1600, 860], [3600, 860], [3600, 1300], [-1600, 1300]]), wi ? '#34364c' : '#3a2a30');
  for (let i = 0; i < 40; i++) line(polyP([[-1600 + i * 140, 860], [-1700 + i * 150, 1300]]), 3, wi ? '#44465e' : '#4a3438', .9);
  rect(-1600, 852, 5200, 12, wi ? '#5a5c78' : '#5a3a3a'); rect(-1600, 852, 5200, 3, '#ffc0a0', wi ? .2 : .5);
  if (wi) { X.fillStyle = rgba('#eef3fa', .75); X.fillRect(-1600, 852, 5200, 16); for (let i = 0; i < 20; i++) fill(ellP(-1400 + hash(i * 3) * 4800, 900 + hash(i * 5) * 300, 80 + hash(i) * 160, 12), '#eef3fa', .4); }
  // 灯笼串
  for (let i = -6; i < 16; i++) {
    const px = i * 260; if (px > 640 && px < 1360) continue;
    rect(px - 7, 560, 14, 300, '#1a1418'); rect(px - 7, 560, 3, 300, '#ffb890', wi ? .15 : .4);
    if (wi) curve([[px - 12, 556], [px, 548], [px + 12, 556]], 8, '#eef3fa');
    curve([[px, 572], [px + 130, 632], [px + 260, 572]], 2, wi ? '#8a8aa0' : '#1a1418');
    for (let k = 0; k < 5; k++) {
      const s = (k + .5) / 5, lx = px + s * 260, ly = 572 + Math.sin(s * Math.PI) * 60 + Math.sin(t * 1.2 + i + k) * 2;
      const on = wi ? 0 : (o.lanterns ?? 1), col = ['#ff8a5a', '#ffd06a', '#ff6a7a'][(i + k + 9) % 3];
      if (on) glow(lx, ly + 10, 100, col, .5 * on);
      const p = ellP(lx, ly + 12, 13, 17); cel(p, { base: on ? col : '#5a5a70', shade: on ? mix(col, '#a03020', .3) : '#4a4a5e', L: [4, 0], line: '#2a1a1a', lw: 2 });
      if (on) fill(ellP(lx - 3, ly + 8, 4, 8), '#fff6d8', .7 * on);
      if (wi) fill(ellP(lx, ly - 2, 12, 5), '#eef3fa', .9);
    }
  }
}
// 烟火节的人群：远近几层暗色的 Clawd
function crowd(t, y, n, seed, scale, lit) {
  for (let i = 0; i < n; i++) {
    const x = -300 + hash(seed + i) * 2600 + Math.sin(t * .3 + i) * 12, u = scale * (.85 + hash(seed + i * 3) * .3);
    clawdCel(x, y + hash(seed + i * 5) * 20, u, { who: hash(seed + i * 7) > .5 ? 'he' : 'she', view: hash(seed + i * 9) > .5 ? 'back' : 'q', flip: hash(seed + i * 11) > .5, night: .9, shadow: false, walk: hash(seed + i) > .6 ? t * 1.2 + i : null, lit, litK: .6, blush: 0 });
  }
}
// 烟火节的小摊：布篷 + 暖灯
function stall(x, y, w, col, seed) {
  rect(x, y - 160, w, 160, '#3a2428'); fill(rrP(x + 10, y - 150, w - 20, 70, 4), '#ffb060', .8); glow(x + w / 2, y - 110, w, '#ffb060', .5);
  for (let i = 0; i < 4; i++) fill(circP(x + 30 + i * (w - 60) / 3, y - 90, 10), ['#ffe0a0', '#ff8a5a'][i % 2]);
  const aw = polyP([[x - 20, y - 160], [x + w + 20, y - 160], [x + w, y - 220], [x, y - 220]]); fill(aw, col); X.save(); X.clip(aw); for (let i = 0; i < 8; i++) rect(x - 20 + i * (w + 40) / 8, y - 220, (w + 40) / 16, 60, '#f6e6d0', .8); X.restore();
  rect(x - 4, y - 160, 8, 160, '#1a1418'); rect(x + w - 4, y - 160, 8, 160, '#1a1418');
}

// ---------- 火车站台（秋天傍晚）----------
function platform(t, o = {}) {
  const dk = o.dk ?? .1, D = c => mix(c, '#1a1e38', dk * .7);
  duskSky(-500, 620, { dk, sunAt: [-200, 560], clouds: [[1300, 260, 1300, 80, 21], [500, 120, 900, 50, 25]] });
  for (let i = 0; i < 9; i++) clump(-200 + i * 300, 380 + hash(i) * 40, 160, 60 + i, palTo(AUT, '#c86a5a', .2), [-.7, -.3]);
  // 火车
  const tx = o.trainX ?? -(o.leave ? easeIn(o.leave) * 3400 : 0);
  X.save(); X.translate(tx, 0);
  for (let k = -1; k < 4; k++) {
    const cx = -200 + k * 940;
    cel(rrP(cx, 250, 920, 420, 34), { base: D('#e8e4e0'), shade: D('#c0b8b8'), L: [0, -10], line: '#1a2030', lw: 4, rim: rgba('#ffd0a0', .8 * (1 - dk)), rimW: 8 });
    X.save(); X.clip(rrP(cx, 250, 920, 420, 34)); rect(cx, 530, 920, 70, D('#2f4a7a')); rect(cx, 518, 920, 10, D('#d85a3a')); X.fillStyle = lin(cx, 0, cx + 920, 0, [[0, rgba('#ffc890', .3)], [.5, rgba('#ffc890', 0)]]); X.fillRect(cx, 250, 920, 420); X.restore();
    for (let j = 0; j < 4; j++) {
      const wx = cx + 60 + j * 210, wy = 310;
      X.save(); X.beginPath(); X.roundRect(wx, wy, 170, 150, 16); X.clip();
      X.fillStyle = lin(0, wy, 0, wy + 150, [[0, D('#a8b0c8')], [1, D('#6a7090')]]); X.fillRect(wx, wy, 170, 150);
      const p = (o.pass || []).find(q => q[0] === k && q[1] === j);
      if (p) { clawdCel(wx + 85, wy + 196, 18, { who: 'she', view: 'q', flip: true, eyes: o.herEyes || 'half', look: [0, .9], ear: 'R', mouth: 'flat', shadow: false, noLegs: true, blush: .2 }); line(smooth([[wx + 85 - 18 * 5.05, wy + 196 - 18 * 5.8], [wx + 60, wy + 150], [wx + 70, wy + 160]], false), 2, '#f3efe6', .9); }
      fill(polyP([[wx, wy], [wx + 90, wy], [wx, wy + 120]]), '#ffd8b0', .35);
      X.restore(); line(rrP(wx, wy, 170, 150, 16), 4, '#1a2030');
    }
    const dw = 70 * (1 - (o.doorOpen ?? 0)); rect(cx + 840, 300, 60, 350, D('#cfd6e0')); line(rrP(cx + 840, 300, 60, 350, 4), 3, '#1a2030');
  }
  X.restore();
  // 雨棚柱、顶
  fill(polyP([[-1200, 30], [3200, 30], [3200, 84], [-1200, 104]]), D('#4a5058')); rect(-1200, 100, 4400, 10, D('#2a2e36'));
  for (let i = -3; i < 12; i++) { rect(i * 420 - 11, 104, 22, 650, D('#3a4048')); rect(i * 420 - 11, 104, 5, 650, '#ffc890', .5 * (1 - dk)); }
  // 站台 + 柱子的长影子
  X.fillStyle = lin(0, 700, 0, 1100, [[0, D('#c0a088')], [1, D('#8a6a5a')]]); X.fillRect(-1200, 700, 4400, 500);
  rect(-1200, 700, 4400, 26, D('#e9c46a')); for (let i = 0; i < 60; i++) rect(-1200 + i * 80, 704, 40, 18, '#2a2a2a', .25);
  for (let i = 0; i < 20; i++) line(polyP([[-1200 + i * 260, 740], [-1500 + i * 300, 1100]]), 2, D('#6a4a3a'), .35);
  for (let i = -3; i < 12; i++) shadowShape(polyP([[i * 420 - 11, 750], [i * 420 + 11, 750], [i * 420 + 360, 1100], [i * 420 + 300, 1100]]), .35 * (1 - dk), 6);
  paneLight([[-1200, 726], [3200, 726], [3200, 1100], [-1200, 1100]], 1, 1, DUSK.sun, .15 * (1 - dk), 0, 2);
  drift(t, 14, [-200, -100, 2400, 1200], '#e8903a', 17, 1.3);
}
