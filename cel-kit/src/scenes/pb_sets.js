// pb_sets.js：v2 的七处布景（店外、店里、电车、电车站、湖边烟火节、站台、冬湖）
// tone：0 白天 1 黄昏 2 夜；dark 0..1 屋里暗度；lamp 0..1 台灯

// ---------- 小东西 ----------
// 货架上的各式八音盒（seed 决定样式），x,y 底边中点；sun 亮边
function shelfBox(x, y, s, seed, dk = 0, lamp = 0, sun = 0) {
  const kind = Math.floor(hash(seed) * 5), cols = ['#b9844e', '#7b97cf', '#c9706a', '#8aa878', '#e2c27a', '#9a7ab0', '#d9cbb0'];
  const D = c => mix(c, '#141a2c', dk * .65), col = D(cols[Math.floor(hash(seed * 3) * cols.length)]), ln = mix('#3a2418', '#05070c', dk), gold = D('#e9c46a');
  const rim = sun > .05 ? rgba('#ffe0a8', .9 * sun) : null, L = [s * .06, -s * .04];
  fill(ellP(x + s * .1, y - 2, s * .6, s * .07), '#000000', .3);
  if (kind === 0 || kind === 1) { // 方盒
    const w = s * (.8 + hash(seed * 5) * .5), h = s * (.45 + hash(seed * 7) * .3);
    cel(rrP(x - w / 2, y - h, w, h, s * .05), { base: col, shade: mix(col, '#000000', .25), L, line: ln, lw: 2, rim, rimW: 3 });
    rect(x - w / 2, y - h * .3, w, h * .08, gold, .9); fill(rrP(x - s * .06, y - h * .75, s * .12, h * .2, 2), gold);
    if (kind === 1) { const lp = polyP([[x - w / 2, y - h], [x - w / 2 + w * .1, y - h - s * .5], [x + w / 2 + w * .1, y - h - s * .5], [x + w / 2, y - h]]); cel(lp, { base: mix(col, '#ffffff', .15), shade: mix(col, '#000000', .2), L, line: ln, lw: 2 }); fill(polyP([[x - w / 2 + w * .14, y - h - s * .05], [x - w / 2 + w * .2, y - h - s * .44], [x + w / 2 + w * .02, y - h - s * .44], [x + w / 2 - w * .04, y - h - s * .05]]), D('#cfe0f2'), .7); }
  } else if (kind === 2) { // 玻璃罩里转的小人
    cel(rrP(x - s * .45, y - s * .2, s * .9, s * .2, s * .04), { base: D('#7a4a2a'), shade: D('#4a2a16'), L, line: ln, lw: 2, rim, rimW: 3 });
    const dome = smooth([[x - s * .38, y - s * .2], [x - s * .38, y - s * .75], [x, y - s * 1.05], [x + s * .38, y - s * .75], [x + s * .38, y - s * .2]], false);
    fill(dome, D('#cfe6f2'), .3);
    fill(circP(x, y - s * .5, s * .15), col); fill(polyP([[x - s * .2, y - s * .22], [x + s * .2, y - s * .22], [x, y - s * .5]]), D('#f0d0d8'));
    line(dome, 2, D('#a8c0d0'), .8); fill(ellP(x - s * .16, y - s * .72, s * .05, s * .2, -.3), '#ffffff', .5 * (1 - dk * .6));
  } else if (kind === 3) { // 小旋转木马
    fill(ellP(x, y - s * .1, s * .5, s * .12), D('#c9a24a')); line(ellP(x, y - s * .1, s * .5, s * .12), 2, ln);
    for (let i = 0; i < 3; i++) { line(polyP([[x - s * .3 + i * s * .3, y - s * .1], [x - s * .3 + i * s * .3, y - s * .7]]), 2.5, gold); fill(ellP(x - s * .3 + i * s * .3, y - s * .35, s * .08, s * .06), D(cols[(seed + i) % 7])); }
    const rf = polyP([[x - s * .58, y - s * .7], [x + s * .58, y - s * .7], [x, y - s * 1.08]]); cel(rf, { base: col, shade: mix(col, '#000000', .25), L, line: ln, lw: 2, rim, rimW: 3 });
    fill(circP(x, y - s * 1.1, s * .05), gold);
  } else { // 圆筒机芯 + 小喇叭
    cel(rrP(x - s * .5, y - s * .35, s, s * .35, s * .05), { base: col, shade: mix(col, '#000000', .25), L, line: ln, lw: 2, rim, rimW: 3 });
    fill(rrP(x - s * .35, y - s * .3, s * .5, s * .14, s * .07), gold);
    const hp = polyP([[x + s * .2, y - s * .35], [x + s * .5, y - s * .9], [x + s * .72, y - s * .78], [x + s * .3, y - s * .35]]); cel(hp, { base: D('#d9b25a'), shade: D('#a8823a'), L, line: ln, lw: 2, rim, rimW: 3 });
  }
  if (lamp) glow(x - s * .2, y - s * .5, s * .5, '#ffcf8a', .12 * lamp);
}
// 墙上的挂钟
function wallClock(x, y, r, dk = 0, t = 0, seed = 1, sun = 0) {
  const D = c => mix(c, '#141a2c', dk * .7);
  fill(circP(x + 6, y + 8, r * 1.14), '#000000', .25);
  cel(circP(x, y, r * 1.14), { base: D('#7a4a2a'), shade: D('#4a2a16'), L: [r * .1, -r * .1], rim: sun > .05 ? rgba('#ffe0a8', .8 * sun) : null, rimW: 4 });
  fill(circP(x, y, r), D('#f6efe0')); line(circP(x, y, r), 2, D('#3a2418'));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rect(x + Math.cos(a) * r * .8 - 2, y + Math.sin(a) * r * .8 - 2, 4, 4, D('#3a2418')); }
  const hA = hash(seed) * TAU + t * .002, mA = hash(seed * 3) * TAU + t * .02;
  line(polyP([[x, y], [x + Math.cos(hA) * r * .5, y + Math.sin(hA) * r * .5]]), 4, D('#2a1a12'));
  line(polyP([[x, y], [x + Math.cos(mA) * r * .78, y + Math.sin(mA) * r * .78]]), 2.5, D('#2a1a12'));
  fill(ellP(x - r * .35, y - r * .4, r * .25, r * .12, -.6), '#ffffff', .35 * (1 - dk));
}
// 吊灯（灯泡 + 小灯罩），cy 是灯泡位置
function pendant(x, cy, on, dk = 0, len = 300, sun = 0) {
  const D = c => mix(c, '#141a2c', dk * .7);
  line(polyP([[x, cy - len], [x, cy - 30]]), 3, D('#2a2020'));
  const sh = polyP([[x - 38, cy], [x + 38, cy], [x + 16, cy - 36], [x - 16, cy - 36]]);
  cel(sh, { base: D('#2f5a4e'), shade: D('#1e3e36'), L: [8, 0], line: D('#0e1a16'), lw: 2, rim: sun > .05 ? rgba('#ffe0a8', .7 * sun) : null, rimW: 3 });
  fill(ellP(x, cy + 4, 15, 10), on ? '#fff4d0' : D('#e8e0d0'));
  if (on) { glow(x, cy + 6, 170, '#ffcf7a', .55 * on); glow(x, cy + 140, 560, '#ffb35c', .14 * on); }
}

