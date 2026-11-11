// pb_shop.js：店里（正面大全景），黄昏质感版
// 布局：门 120..360；大窗 440..900 × 150..560；货架 990..1840；工作台台面 y = PB_DESK（x 900..2100）；地板从 y 860 起
// o.sun 0..1 夕阳从窗斜照进来；o.dark 0..1 入夜；o.lamp 台灯；o.room 吊灯；o.weather 'rain'|'snow'；o.season
const PB_DESK = 730;

function shopRoom(t, o = {}) {
  const dk = o.dark ?? 0, lamp = o.lamp ?? 0, sun = (o.sun ?? 1) * (1 - dk) * (o.weather === 'rain' ? .45 : o.weather === 'snow' ? .55 : 1);
  const D = (c, k = 1) => mix(c, '#141826', dk * k * .82);
  // ---- 墙 ----
  const wall = D('#e2c9a4'), wallSh = D('#b8946e');
  X.fillStyle = lin(0, -300, 0, 900, [[0, D('#8a6a58')], [.35, wallSh], [.7, wall], [1, D('#c9a682')]]); X.fillRect(-1200, -800, 4400, 2200);
  wallpaper(-1200, 30, 4400, 530, D('#a8805e'), .28);
  grime(-1200, 30, 4400, 530, D('#6a4a3a'), 3, 14, .1);
  // 墙角往里暗（左右两端）
  X.fillStyle = lin(-300, 0, 500, 0, [[0, rgba('#2a1a20', .45)], [1, rgba('#2a1a20', 0)]]); X.fillRect(-1200, -800, 1700, 2200);
  // 木墙裙
  const wood = D('#7a4a2e'), woodLt = D('#a8724a'), woodDk = D('#4a2a1a');
  rect(-1200, 560, 4400, 320, wood); rect(-1200, 552, 4400, 16, woodLt); rect(-1200, 568, 4400, 6, woodDk);
  for (let x = -1200; x < 3200; x += 150) { fill(rrP(x + 14, 596, 122, 230, 4), D('#6a3e24')); line(rrP(x + 14, 596, 122, 230, 4), 2, woodDk, .7); curve([[x + 16, 598], [x + 134, 598]], 2, woodLt, .6); woodGrain(x + 14, 596, 122, 230, woodDk, x, 5, .25, true); }
  // 天花板 + 横梁
  rect(-1200, -800, 4400, 820, D('#5a3e30')); rect(-1200, -20, 4400, 44, D('#6a4428')); rect(-1200, 20, 4400, 10, woodDk);
  woodGrain(-1200, -20, 4400, 40, woodDk, 7, 4, .4);
  // ---- 门 ----
  const dx = 120, dy = 100, dw = 240, dh = 760;
  rect(dx - 22, dy - 22, dw + 44, dh + 22, D('#5a3420')); rect(dx - 22, dy - 22, 6, dh + 22, D('#8a5a38'));
  fill(rrP(dx, dy, dw, dh, 4), D('#7a4a2e')); woodGrain(dx, dy, dw, dh, woodDk, 11, 8, .3, true);
  X.save(); X.beginPath(); X.rect(dx + 24, dy + 24, dw - 48, 380); X.clip(); streetView(t, o, [dx - 260, dy - 60, 760, 520], 2); X.restore();
  // 门上的纱帘（下半截，透光的蕾丝）
  X.save(); X.beginPath(); X.rect(dx + 24, dy + 24, dw - 48, 380); X.clip();
  const lace = smooth([[dx + 20, dy + 262], [dx + 60, dy + 254], [dx + 100, dy + 262], [dx + 140, dy + 254], [dx + 180, dy + 262], [dx + 222, dy + 254], [dx + 222, dy + 410], [dx + 20, dy + 410]]);
  fill(lace, D('#fbf2e2'), .38); for (let i = 0; i < 8; i++) curve([[dx + 34 + i * 26, dy + 262], [dx + 37 + i * 26, dy + 330], [dx + 34 + i * 26, dy + 404]], 2, D('#fbf2e2'), .35);
  for (let i = 0; i < 9; i++) line(circP(dx + 32 + i * 23, dy + 270, 6), 1.5, D('#fbf2e2'), .6);
  X.restore();
  line(rrP(dx + 24, dy + 24, dw - 48, 380, 2), 6, woodDk);
  fill(rrP(dx + 40, dy + 450, dw - 80, 260, 4), D('#6a3e24')); line(rrP(dx + 40, dy + 450, dw - 80, 260, 4), 2, woodDk, .7);
  fill(circP(dx + dw - 36, dy + 420, 11), D('#e9c46a')); fill(circP(dx + dw - 39, dy + 416, 4), '#fff6d8', .7 * (1 - dk));
  // 门上挂的木牌：画一只八音盒和音符
  line(polyP([[dx + 80, dy + 60], [dx + 120, dy + 34], [dx + 160, dy + 60]]), 2, D('#3a2418'));
  fill(rrP(dx + 70, dy + 60, 100, 60, 8), D('#c99a62')); line(rrP(dx + 70, dy + 60, 100, 60, 8), 3, woodDk);
  fill(ellP(dx + 108, dy + 96, 8, 6, -.4), woodDk); rect(dx + 114, dy + 72, 3, 24, woodDk); fill(ellP(dx + 136, dy + 100, 8, 6, -.4), woodDk); rect(dx + 142, dy + 76, 3, 24, woodDk); rect(dx + 114, dy + 72, 31, 4, woodDk);
  // 门铃
  const bt = o.bellT ?? 99, bw = Math.sin(bt * 18) * Math.exp(-bt * 2.5) * .6;
  X.save(); X.translate(dx + dw / 2, dy - 22); X.rotate(bw);
  line(polyP([[0, 0], [0, 26]]), 2, D('#3a3030'));
  cel(smooth([[-16, 52], [-12, 30], [0, 22], [12, 30], [16, 52]]), { base: D('#e9c46a'), shade: D('#b8923a'), L: [-3, -2], line: D('#5a4210'), lw: 2, rim: sun > .2 ? rgba('#fff2c0', .8 * sun) : null, rimW: 3 });
  fill(circP(0, 54, 4), D('#5a4210')); X.restore();
  // ---- 大窗 ----
  const W0 = [440, 150, 460, 410];
  X.save(); X.beginPath(); X.rect(...W0); X.clip();
  if (o.winFn) o.winFn(W0); else streetView(t, o, W0, 1);
  X.restore();
  // 窗框（厚，有阴影面）
  const fr = D('#efe0c4'), frSh = D('#b8a07c');
  rect(W0[0] - 22, W0[1] - 22, W0[2] + 44, 22, fr); rect(W0[0] - 22, W0[1] - 22, W0[2] + 44, 6, frSh);
  rect(W0[0] - 22, W0[1], 22, W0[3], fr); rect(W0[0] + W0[2], W0[1], 22, W0[3], frSh);
  rect(W0[0] + W0[2] / 2 - 6, W0[1], 12, W0[3], fr); rect(W0[0], W0[1] + W0[3] * .45 - 5, W0[2], 10, fr);
  rect(W0[0] - 34, W0[1] + W0[3], W0[2] + 68, 26, fr); rect(W0[0] - 34, W0[1] + W0[3] + 26, W0[2] + 68, 8, frSh);
  if (!o.noCurtain) { // 两边束起来的布帘
    for (const s of [-1, 1]) {
      const cx = s < 0 ? W0[0] - 40 : W0[0] + W0[2] + 40;
      const cp = smooth([[cx - s * 30, W0[1] - 40], [cx + s * 60, W0[1] - 40], [cx + s * 40, W0[1] + 160], [cx + s * 10, W0[1] + 230], [cx + s * 50, W0[1] + 420], [cx - s * 40, W0[1] + 430], [cx - s * 26, W0[1] + 230], [cx - s * 36, W0[1] + 120]]);
      cel(cp, { base: D('#b8625a'), shade: D('#8a3e3e'), L: [s * 10, 0], line: D('#4a1a1e'), lw: 2 });
      for (let i = 0; i < 3; i++) curve([[cx - s * 20 + s * i * 22, W0[1] - 30], [cx - s * 10 + s * i * 18, W0[1] + 120], [cx + s * i * 10, W0[1] + 230]], 2, D('#6a2a2e'), .5);
      fill(rrP(cx - 30, W0[1] + 222, 60, 16, 6), D('#e9c46a'));
    }
    rect(W0[0] - 80, W0[1] - 48, W0[2] + 160, 10, D('#8a6a3a')); fill(circP(W0[0] - 84, W0[1] - 43, 10), D('#c9a24a')); fill(circP(W0[0] + W0[2] + 84, W0[1] - 43, 10), D('#c9a24a'));
  }
  // 玻璃反光 + 窗台上的东西
  fill(polyP([[W0[0] + 30, W0[1] + 8], [W0[0] + 80, W0[1] + 8], [W0[0] + 10, W0[1] + 160], [W0[0], W0[1] + 160]]), '#ffffff', .12 * (1 - dk * .7));
  const sy = W0[1] + W0[3];
  fill(rrP(486, sy - 54, 60, 54, 8), D('#c9706a')); rect(482, sy - 58, 68, 10, D('#a85048'));
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3; taper([[516, sy - 56], [516 + Math.cos(a) * 40, sy - 56 + Math.sin(a) * 50], [516 + Math.cos(a) * 60, sy - 50 + Math.sin(a) * 76]], 14, D(i % 2 ? '#5a8a4a' : '#7aa85a')); }
  if (!o.noSillBoxes) { shelfBox(680, sy, 74, 13, dk, lamp, sun); shelfBox(830, sy, 66, 29, dk, lamp, sun); }
  // ---- 货架 ----
  const sh0 = 990, sh1 = 1840;
  rect(sh0, 30, sh1 - sh0, 830, D('#3e2618')); woodGrain(sh0, 30, sh1 - sh0, 830, D('#2a180e'), 21, 16, .35, true);
  X.fillStyle = lin(0, 30, 0, 860, [[0, rgba('#000000', .25)], [1, rgba('#000000', 0)]]); X.fillRect(sh0, 30, sh1 - sh0, 830);
  for (const px of [sh0 - 26, sh1]) { rect(px, 20, 26, 850, D('#6a3e24')); rect(px, 20, 6, 850, D('#9a6a42')); woodGrain(px, 20, 26, 850, woodDk, px, 3, .4, true); }
  rect(sh0 - 40, 6, sh1 - sh0 + 80, 26, D('#7a4a2e')); rect(sh0 - 40, 6, sh1 - sh0 + 80, 6, D('#a8724a'));
  for (let r = 0; r < 4; r++) {
    const y = 210 + r * 160;
    if (!o.noShelfItems) for (let i = 0; i < 7; i++) {
      const bx = sh0 + 64 + i * 116 + hash(r * 9 + i) * 18;
      if (o.hideSlot && o.hideSlot[0] === r && o.hideSlot[1] === i) continue;
      shelfBox(bx, y, 60 + hash(r * 5 + i) * 26, r * 31 + i * 7 + 3, dk, lamp * .5, sun * .4);
    }
    // 搁板：前沿亮、底下一道投影
    shadowShape(polyP([[sh0, y + 18], [sh1, y + 18], [sh1, y + 40], [sh0, y + 40]]), .5, 6);
    rect(sh0 - 26, y, sh1 - sh0 + 52, 18, D('#8a5634')); rect(sh0 - 26, y, sh1 - sh0 + 52, 4, D('#c08a5a'));
    // 搁板沿上的小卡片（空白标签）
    for (let i = 0; i < 6; i++) if (hash(r * 7 + i) > .4) fill(rrP(sh0 + 80 + i * 130, y + 4, 26, 10, 2), D('#f6ead6'), .9);
  }
  // 货架顶上：几只大盒子和垂下来的绿萝
  for (let i = 0; i < 4; i++) shelfBox(sh0 + 120 + i * 200, 6, 90 + hash(i + 50) * 30, 77 + i * 3, dk, 0, sun * .3);
  for (let i = 0; i < 3; i++) { const vx = sh0 + 60 + i * 300; for (let k = 0; k < 9; k++) leaf(vx + Math.sin(k * 1.3) * 22, 20 + k * 30, 26, 1.2 + Math.sin(k) * .6, D(k % 2 ? '#5a8a4a' : '#7aa85a')); curve([[vx, 10], [vx + 14, 140], [vx - 6, 280]], 2, D('#3a5a2a'), .8); }
  // ---- 墙上 ----
  wallClock(900, 92, 42, dk, t, 2, sun); wallClock(-40, 250, 36, dk, t, 5, sun);
  // 两个画框（风景小画，没有字）
  for (const [fx, fy, fw, fh, s] of [[-180, 150, 150, 110, 3], [380 - 20, 640 - 590 + 0, 0, 0, 0]]) if (fw) { fill(rrP(fx - 10, fy - 10, fw + 20, fh + 20, 4), D('#8a5a2a')); X.save(); X.beginPath(); X.rect(fx, fy, fw, fh); X.clip(); sky(1, fy, fy + fh); rect(fx, fy + fh * .65, fw, fh * .35, D('#6a8a5a')); fill(circP(fx + fw * .7, fy + fh * .5, 14), '#ffe2a8'); X.restore(); }
  // 吊灯
  pendant(640, 96, o.room ?? 0, dk, 200, sun); pendant(1420, 86, o.room ?? 0, dk, 200, sun);
  // ---- 地板 ----
  const fl = D('#8a5a3a');
  X.fillStyle = lin(0, 860, 0, 1150, [[0, D('#6a4028')], [.3, fl], [1, D('#4a2a1a')]]); X.fillRect(-1200, 860, 4400, 600);
  for (let i = 0; i < 34; i++) { const x0 = -1200 + i * 140; line(polyP([[x0, 860], [960 + (x0 - 960) * 1.7, 1300]]), 2.5, D('#4a2a1a'), .6); }
  for (let j = 0; j < 4; j++) rect(-1200, 880 + j * j * 26, 4400, 2, D('#5a3420'), .4);
  shadowShape(polyP([[-1200, 856], [3200, 856], [3200, 900], [-1200, 900]]), .5, 14);
  // 地毯
  fill(smooth([[200, 960], [880, 940], [920, 1080], [160, 1100]]), D('#8a3a3a')); line(smooth([[214, 966], [870, 948], [906, 1072], [176, 1090]]), 4, D('#e9b46a'), .7);
  // ---- 光 ----
  if (sun > 0) {
    // 窗口投到地板和货架上的光斑（夕阳从左上低低地照进来）
    paneLight([[760, 870], [1300, 870], [1560, 1110], [960, 1110]], 2, 2, DUSK.sun, .5 * sun, .07, 5);
    paneLight([[1180, 300], [1560, 340], [1600, 640], [1220, 600]], 2, 2, DUSK.sun, .42 * sun, .07, 6);
    // 光柱
    beam([[W0[0], W0[1]], [W0[0] + W0[2], W0[1]], [1600, 640], [1560, 1110], [960, 1110], [W0[0], W0[1] + W0[3]]], [W0[0] + 200, W0[1] + 100], [1500, 1000], DUSK.sun, .22 * sun, 26);
    motes(t, [[W0[0], W0[1]], [W0[0] + W0[2], W0[1]], [1600, 640], [1560, 1110], [960, 1110], [W0[0], W0[1] + W0[3]]], [440, 150, 1200, 960], 70, 3, .9 * sun);
    // 门玻璃透进来的一小块
    paneLight([[160, 880], [330, 880], [420, 1000], [220, 1000]], 1, 1, DUSK.sun, .25 * sun, .02, 6);
  }
  if (lamp > 0) glow(o.lampX ?? 1700, 560, 1100, '#ffb35c', .22 * lamp);
  if (dk > .3 && !lamp) glow(670, 360, 700, '#6a8ac8', .12 * dk); // 窗外的冷光
}

// 工作台：画在人物之后（挡住下半身）
function shopBench(t, o = {}) {
  const dk = o.dark ?? 0, lamp = o.lamp ?? 0, sun = (o.sun ?? 1) * (1 - dk), x0 = o.x0 ?? 900, x1 = o.x1 ?? 2100, y = PB_DESK;
  const D = (c, k = 1) => mix(c, '#141826', dk * k * .82 * (1 - lamp * .25));
  // 台面：厚木板，有木纹、磨亮的前沿
  fill(polyP([[x0, y - 64], [x1, y - 64], [x1, y], [x0, y]]), D('#a8703e'));
  woodGrain(x0, y - 64, x1 - x0, 64, D('#6a4024'), 31, 6, .45);
  X.fillStyle = lin(0, y - 64, 0, y, [[0, rgba('#000000', .18)], [1, rgba('#000000', 0)]]); X.fillRect(x0, y - 64, x1 - x0, 64);
  rect(x0, y - 4, x1 - x0, 14, D('#d8a06a')); rect(x0, y + 10, x1 - x0, 6, D('#4a2814'));
  // 前挡板 + 抽屉
  X.fillStyle = lin(0, y, 0, 1100, [[0, D('#7a4a28')], [1, D('#3a2214')]]); X.fillRect(x0, y + 16, x1 - x0, 600);
  for (let i = 0; i < 4; i++) {
    const dxx = x0 + 40 + i * 290;
    fill(rrP(dxx, y + 50, 250, 110, 6), D('#8a5630')); line(rrP(dxx, y + 50, 250, 110, 6), 2, D('#3a2214')); woodGrain(dxx, y + 50, 250, 110, D('#4a2a16'), i * 7, 5, .3);
    curve([[dxx + 6, y + 54], [dxx + 244, y + 54]], 2, D('#b8804e'), .7);
    fill(rrP(dxx + 100, y + 96, 50, 14, 7), D('#e9c46a')); fill(rrP(dxx + 104, y + 98, 20, 4, 2), '#fff6d8', .6 * (1 - dk));
    fill(rrP(dxx + 20, y + 180, 210, 150, 6), D('#7a4a28')); line(rrP(dxx + 20, y + 180, 210, 150, 6), 2, D('#3a2214'));
  }
  if (lamp > 0) { X.save(); X.beginPath(); X.rect(x0, y - 64, x1 - x0, 80); X.clip(); glow(o.lampX ?? 1700, y - 30, 640, '#ffc070', .55 * lamp); X.restore(); }
  if (sun > 0 && !o.noSun) { X.save(); X.beginPath(); X.rect(x0, y - 64, x1 - x0, 80); X.clip(); paneLight([[x0 + 80, y - 64], [x0 + 420, y - 64], [x0 + 470, y + 10], [x0 + 110, y + 10]], 2, 1, DUSK.sun, .5 * sun, .06, 4); X.restore(); }
  if (o.bare) return;
  // 台面上：工具卷布、镊子、螺丝刀、齿轮、弹簧、一杯冒热气的茶
  const tc = D('#b8c0c8');
  fill(rrP(x0 + 90, y - 50, 300, 36, 6), D('#6a7a5a')); for (let i = 0; i < 6; i++) { rect(x0 + 110 + i * 46, y - 56, 8, 30, tc); rect(x0 + 108 + i * 46, y - 36, 12, 16, D(['#c0392b', '#2a5a8a', '#c9a24a'][i % 3])); }
  for (let i = 0; i < 5; i++) { const gx = x0 + 470 + i * 34, gy = y - 26 - (i % 2) * 8, gr = 9 + (i % 3) * 4; fill(circP(gx + 2, gy + 4, gr), '#000000', .25); fill(circP(gx, gy, gr), D('#e9c46a')); fill(circP(gx, gy, gr * .35), D('#a8703e')); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + i; rect(gx + Math.cos(a) * gr - 2, gy + Math.sin(a) * gr * .6 - 2, 4, 4, D('#c9a24a')); } fill(circP(gx - gr * .3, gy - gr * .4, gr * .2), '#fff6d8', .6 * (1 - dk)); }
  if (!o.noTea) {
    const cx = o.teaX ?? x1 - 180;
    fill(ellP(cx + 6, y - 20, 46, 10), '#000000', .25);
    cel(rrP(cx - 34, y - 86, 68, 64, 10), { base: D('#eef2f6'), shade: D('#c0c8d4'), L: [-6, 0], line: D('#3a3a48'), lw: 2.5 });
    line(ellP(cx + 42, y - 56, 14, 18), 7, D('#eef2f6')); line(ellP(cx + 42, y - 56, 14, 18), 2, D('#3a3a48'));
    fill(ellP(cx, y - 84, 30, 7), D('#8a4a24'));
    for (let i = 0; i < 2; i++) { const ph = (t * .35 + i * .5) % 1; curve([[cx - 8 + i * 14, y - 92 - ph * 20], [cx + Math.sin(t * 2 + i) * 14, y - 120 - ph * 50], [cx - 4 + i * 8, y - 150 - ph * 70]], 4, '#ffffff', .25 * Math.sin(ph * Math.PI)); }
  }
}
// 台灯（铜色），x 底座，y 桌面；on 亮度；f 1 = 灯头朝左
function benchLamp(x, y, on = 1, dk = 0, f = 1) {
  const D = c => mix(c, '#141826', dk * .7 * (1 - on * .4));
  X.save(); X.translate(x, y); X.scale(f, 1);
  fill(ellP(-20, 6, 80, 14), '#000000', .25);
  fill(ellP(0, 0, 60, 14), D('#8a6a2a')); fill(ellP(0, -6, 56, 12), D('#c9a24a')); fill(ellP(-14, -9, 22, 4), '#fff2c0', .5);
  taper([[0, -6], [24, -150], [-30, -250]], 12, D('#8a6a2a')); curve([[2, -10], [24, -150], [-28, -248]], 2, D('#e9cf7a'), .7);
  fill(circP(24, -150, 8), D('#c9a24a'));
  const head = polyP([[-10, -270], [-120, -246], [-150, -190], [-70, -200]]);
  cel(head, { base: D('#2f5a4e'), shade: D('#1e3e36'), L: [6, -6], line: '#0e1a16', lw: 3 });
  curve([[-14, -266], [-112, -244]], 3, D('#5a8a7a'), .8);
  X.restore();
  if (on > 0) { fill(ellP(x - 108 * f, y - 196, 32, 9, -.35 * f), '#fff6d8', on); glow(x - 100 * f, y - 190, 240, '#ffc46e', .8 * on); glow(x - 110 * f, y - 110, 560, '#ffb35c', .3 * on); }
  return [x - 108 * f, y - 196];
}
// 窗外的街：黄昏低太阳，对街的楼背光，电车线，站牌。depth 1 = 大窗（近一点）2 = 门玻璃
function streetView(t, o, box, depth = 1) {
  const [x, y, w, h] = box, dk = o.dark ?? 0, wet = o.weather === 'rain', sn = o.weather === 'snow' || o.season === 'winter';
  const tone = o.tone ?? (dk > .5 ? 1.7 : 1);
  sky(tone, y - 120, y + h);
  if (tone < 1.4) { // 低太阳 + 一抹云
    glow(x + w * .3, y + h * .6, w * 1.4, '#ffb46a', wet ? .35 : .9); glow(x + w * .3, y + h * .6, w * .35, '#fff0c8', wet ? .2 : .7);
    fill(circP(x + w * .3, y + h * .6, 30), '#fff6dc', wet ? .4 : 1);
    cloud(x + w * .75, y + h * .4, w * .9, h * .3, 17, { towers: 2, lit: '#ffd8a8', mid: '#f0a88a', sh: '#b07a90', sh2: '#7a5a80', L: [.6, -.5] });
  } else stars(30, 9, .5, y + h * .5);
  if (wet) { X.fillStyle = rgba('#7a7a98', .45); X.fillRect(x, y, w, h); }
  if (sn) { X.fillStyle = rgba('#b8c4dc', .3); X.fillRect(x, y, w, h); }
  // 对街的楼：背光剪影 + 亮边
  const bl = mix(TC(tone, '#8a7a9a', '#6a5a7a', '#141c34'), '#3a2a4a', .2);
  for (let i = 0; i < 5; i++) {
    const bx = x - 40 + i * 120 + hash(i * 3) * 30, bh = 150 + hash(i * 3 + 1) * 140, bw = 110;
    rect(bx, y + h - bh - 60, bw, bh, bl); rect(bx - 6, y + h - bh - 70, bw + 12, 12, mix(bl, '#000000', .2));
    rect(bx, y + h - bh - 60, 4, bh, '#ffcf9a', tone < 1.4 ? .5 : 0);
    for (let k = 0; k < 6; k++) { const lit = tone >= 1.4 ? hash(i * 9 + k) > .45 : hash(i * 9 + k) > .8; rect(bx + 14 + (k % 2) * 50, y + h - bh - 40 + Math.floor(k / 2) * 44, 30, 26, lit ? '#ffcf7a' : mix(bl, '#000000', .25), lit ? .9 : 1); }
    if (i % 2) { rect(bx + 10, y + h - bh - 6, 30, 20, mix(bl, '#000000', .3)); } // 空调外机
  }
  // 电车线 + 电线上的鸟
  curve([[x - 20, y + h * .3], [x + w / 2, y + h * .36], [x + w + 20, y + h * .3]], 2, '#2a1a2a', .8);
  curve([[x - 20, y + h * .24], [x + w / 2, y + h * .3], [x + w + 20, y + h * .24]], 1.5, '#2a1a2a', .6);
  if (!wet && !sn && depth === 1) for (let i = 0; i < 3; i++) { const bx = x + w * (.55 + i * .07), by = y + h * .35 - 2; fill(ellP(bx, by - 6, 7, 6), '#2a1a2a'); fill(circP(bx + 5, by - 12, 4), '#2a1a2a'); }
  // 人行道和轨道
  rect(x, y + h - 70, w, 70, mix(TC(tone, '#9a8a80', '#7a6a70', '#1a1e2a'), '#3a2a3a', .1));
  for (const yy of [y + h - 40, y + h - 22]) { rect(x, yy, w, 4, '#ffd8a8', tone < 1.4 ? .7 : .2); }
  // 站牌（逆光）
  line(polyP([[x + w * .72, y + h - 70], [x + w * .72, y + h - 230]]), 6, '#2a1a2a');
  fill(circP(x + w * .72, y + h - 240, 22), tone < 1.4 ? '#e9a85a' : '#5a5030'); line(circP(x + w * .72, y + h - 240, 22), 3, '#2a1a2a');
  if (wet) { rain(t, 60, [x, y, w, h], .45, 34, 9); for (let i = 0; i < 10; i++) { const ph = (t * .25 + hash(i)) % 1; fill(ellP(x + hash(i * 5) * w, y + ph * h, 3, 6), '#e8f2fa', .55 * (1 - ph)); } }
  if (sn) snow(t, 50, [x, y, w, h], tone >= 1.4 ? .7 : .9, .8, 11);
  if (o.season === 'autumn') drift(t, 8, [x, y, w, h], '#e0a040', 17, 1.2);
  if (o.tramIn != null) tram(lerp(x + w + 500, x + w * .4, easeOut(o.tramIn)), y + h - 26, .42, { tone, lit: tone >= 1.4 });
  if (o.tramX != null) tram(x + o.tramX, y + h - 26, .42, { dk: clamp((tone - 1) * 1.2), lit: tone >= 1.3 });
}
