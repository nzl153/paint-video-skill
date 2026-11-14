// 《乱跑三人组》主题曲：150 BPM，F 大调，56 秒（140 拍）。冲浪摇滚 + 铜管，串台时换配器。
// 画面的每个事件都卡在这里的拍上（一拍 0.4 秒）。依赖全局 Tone 14.7.77 和 DRSKit 真鼓（tools/drs_build.py 生成的 samples/drs/，?drs= 可换目录）。
const PPQ = 192;

async function buildScore(onLoad) {
  const TR = Tone.getContext().transport; TR.bpm.value = 150;
  let seed = 20261112;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = a => (rnd() * 2 - 1) * a, cl = v => Math.max(.04, Math.min(1, v));
  const NB = 'https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/';
  const GM = 'https://cdn.jsdelivr.net/gh/gleitz/midi-js-soundfonts@gh-pages/FluidR3_GM/';
  const nb = (nm, ns) => { const u = {}; ns.forEach(x => u[x.replace('s', '#')] = x + '.mp3'); return { urls: u, baseUrl: NB + nm + '/' }; };
  const gm = (nm, ns) => { const u = {}; ns.forEach(x => u[x] = x + '.mp3'); return { urls: u, baseUrl: GM + nm + '-mp3/' }; };

  // ---------- 总线 ----------
  const lim = new Tone.Limiter(-3).toDestination(); const pre = new Tone.Gain(Tone.dbToGain(-4)).connect(lim);
  const comp = new Tone.Compressor({ threshold: -16, ratio: 3, attack: .01, release: .2 }).connect(pre);
  const rev = new Tone.Reverb({ decay: 1.6, wet: 1 }); await rev.generate();
  const revIn = new Tone.Filter(300, 'highpass').connect(rev); rev.connect(comp);
  const bus = (db, send = .15, pan = 0) => { const g = new Tone.Gain(Tone.dbToGain(db)); const p = new Tone.Panner(pan); g.connect(p); p.connect(comp); const s = new Tone.Gain(send); g.connect(s); s.connect(revIn); return g; };

  // ---------- 乐器（全部真采样） ----------
  const I = {};
  const smp = (k, opt, db, send, pan, rel = .6) => { I[k] = new Tone.Sampler({ ...opt, release: rel }).connect(bus(db, send, pan)); };
  smp('bass', nb('bass-electric', ['E1', 'G1', 'As1', 'Cs2', 'E2', 'G2', 'As2']), -4, .02, 0, .2);
  smp('gtr', nb('guitar-electric', ['E2', 'A2', 'C3', 'Fs3', 'A3', 'C4', 'Fs4', 'A4', 'C5']), -9, .22, -.25, .3);
  smp('gtr2', nb('guitar-electric', ['E2', 'A2', 'C3', 'Fs3', 'A3', 'C4', 'Fs4', 'A4', 'C5']), -12, .2, .3, .3);
  smp('tpt', nb('trumpet', ['F3', 'A3', 'C4', 'F4', 'G4', 'D5', 'A5', 'C6']), -6, .25, .12, .25);
  smp('tbn', nb('trombone', ['F2', 'As2', 'C3', 'D3', 'F3', 'As3', 'C4', 'F4']), -6, .22, -.12, .3);
  smp('tuba', nb('tuba', ['F1', 'As1', 'F2', 'As2', 'D3', 'F3']), -4, .1, 0, .3);
  smp('sax', nb('saxophone', ['D3', 'F3', 'G3', 'As3', 'C4', 'D4', 'F4', 'A4']), -6, .25, .2, .3);
  smp('clar', nb('clarinet', ['D3', 'F3', 'As3', 'D4', 'F4', 'As4', 'D5', 'F5']), -5, .3, .1, .3);
  smp('piano', nb('piano', ['A1', 'C2', 'Ds2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6']), -6, .18, 0, .5);
  smp('xylo', nb('xylophone', ['G4', 'C5', 'G5', 'C6', 'G6', 'C7']), -2, .25, .15, .6);
  smp('pizz', gm('pizzicato_strings', ['C3', 'E3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5']), 10, .25, -.1, .4);
  smp('trem', gm('tremolo_strings', ['C3', 'E3', 'G3', 'C4', 'E4', 'G4', 'C5']), -10, .3, 0, .8);
  smp('sq', gm('lead_1_square', ['C3', 'E3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6']), 9, .05, 0, .08);
  smp('sqb', gm('lead_1_square', ['C2', 'E2', 'G2', 'C3', 'E3', 'G3']), 6, 0, 0, .05);
  smp('timp', gm('timpani', ['F2', 'A2', 'C3', 'F3']), -3, .3, 0, 1.2);
  smp('ohit', gm('orchestra_hit', ['C4', 'E4', 'G4', 'C5']), -9, .3, 0, .4);
  smp('glock', gm('glockenspiel', ['C5', 'E5', 'G5', 'C6', 'E6', 'G6']), -12, .35, .2, 1);
  smp('rcym', gm('reverse_cymbal', ['C4']), -12, .2, 0, .2);
  await new Promise((ok, no) => document.head.appendChild(Object.assign(document.createElement('script'), { src: 'drs.js', onload: ok, onerror: no })));
  const kit = await drsKit(['kick', 'snare', 'hat', 'hatopen', 'ride', 'rim', 'tom1', 'tom2', 'tom3', 'crash=crashL+crashR'], new URL(new URLSearchParams(location.search).get('drs') || '../samples/drs/', location.href).href);
  const drumBus = bus(-3, .08);
  for (const k in kit) { kit[k].connect(drumBus); I[k] = kit[k]; }
  I.hat.volume.value = -6; I.ride.volume.value = -5; I.rim.volume.value = -4;
  await Tone.loaded(); onLoad && onLoad(1, 1);

  // ---------- 排程 ----------
  const D = d => d * 60 / 150;
  const at = (b, f) => TR.schedule(t => f(t), Math.round(b * PPQ) + 'i');
  const nn = x => x.replace(/^([A-G])s/, '$1#');
  const n = (i, note, b, d, v, lag = 0) => { note = nn(note); const vv = cl(v + R(.05)), j = Math.abs(R(.008)); at(b, t => I[i].triggerAttackRelease(note, D(d), t + lag + j, vv)); };
  const ch = (i, notes, b, d, v, sp = .012) => notes.forEach((x, k) => n(i, x, b, d, v - k * .02, k * sp));
  const dr = (k, b, v) => { const vv = cl(v + R(.06)); at(b, t => I[k].triggerAttackRelease('C4', .5, t, vv)); };
  const mel = (i, list, b0, v = .7, leg = .9) => list.forEach(([b, note, d]) => n(i, note, b0 + b, d * leg, v + (b % 1 === 0 ? .06 : -.04)));

  const CH = { F: ['F3', 'A3', 'C4'], Bb: ['F3', 'As3', 'D4'], C7: ['E3', 'G3', 'As3', 'C4'], Dm: ['D3', 'F3', 'A3'], Gm: ['D3', 'G3', 'As3'], A7: ['E3', 'G3', 'Cs4'] };
  const ROOT = { F: 'F1', Bb: 'As1', C7: 'C2', Dm: 'D2', Gm: 'G1', A7: 'A1' };
  const FIFTH = { F: 'C2', Bb: 'F2', C7: 'G1', Dm: 'A1', Gm: 'D2', A7: 'E2' };
  const up = (x, s) => Tone.Frequency(x.replace(/^([A-G])s/, '$1#')).transpose(s).toNote();

  // 主旋律（一句四小节，拍：音：时值）
  const HOOK = [[0, 'C5', 1], [1, 'F5', 1], [2, 'A5', 1], [3, 'G5', .5], [3.5, 'F5', .5],
    [4, 'D5', 1], [5, 'F5', 1], [6, 'As5', 1.5], [7.5, 'A5', .5],
    [8, 'G5', .5], [8.5, 'E5', .5], [9, 'G5', 1], [10, 'C6', 1], [11, 'As5', .5], [11.5, 'A5', .5],
    [12, 'A5', 1.5], [13.5, 'G5', .5], [14, 'F5', 2]];
  const HOOK_CH = ['F', 'Bb', 'C7', 'F'];
  const low = (list, s) => list.map(([b, x, d]) => [b, up(x, s), d]);

  // 冲浪鼓：底鼓 1、2 后半、3；军鼓 2、4；踩镲八分
  const surfDrums = (b0, bars, v = .75, fill = true) => { for (let k = 0; k < bars; k++) { const b = b0 + k * 4; dr('kick', b, v); dr('kick', b + 1.5, v - .15); dr('kick', b + 2, v - .05); dr('snare', b + 1, v); dr('snare', b + 3, v + .05); for (let i = 0; i < 8; i++) dr('hat', b + i * .5, (i % 2 ? .35 : .5)); if (fill && k === bars - 1) { dr('snare', b + 3.5, v - .1); dr('snare', b + 3.75, v - .05); } } };
  const surfBass = (b0, chords, v = .7) => chords.forEach((c, k) => { const b = b0 + k * 4; [0, 1, 1.5, 2, 3, 3.5].forEach((s, i) => n('bass', i % 3 === 2 ? FIFTH[c] : ROOT[c], b + s, .45, v - (i % 2) * .08)); });
  // 冲浪吉他：十六分颤音拨弦
  const tremolo = (i, note, b, beats, v = .45) => { for (let s = 0; s < beats * 4; s++) n(i, note, b + s / 4, .2, v + (s % 4 === 0 ? .1 : 0)); };
  const stabs = (b0, chords, v = .55) => chords.forEach((c, k) => { const b = b0 + k * 4; ch('tpt', CH[c].map(x => up(x, 12)), b + 1.5, .3, v); ch('tbn', CH[c], b + 1.5, .3, v - .05); ch('tpt', CH[c].map(x => up(x, 12)), b + 3.5, .3, v - .05); });
  const crash = (b, v = .8) => dr('crash', b, v);
  const bigHit = (b, chord = 'F', v = .9) => { crash(b, v); dr('kick', b, v); n('timp', 'F2', b, 1.5, v); n('ohit', 'C4', b, .6, v - .1); ch('tpt', CH[chord].map(x => up(x, 12)), b, 1.2, v - .1); ch('tbn', CH[chord], b, 1.2, v - .1); n('bass', ROOT[chord], b, 1.2, v); };

  // ===== 0–12：电视开机、风、帽子被吹飞 =====
  dr('rim', .1, .7);                                                 // 开电视的「咔」
  for (let i = 0; i < 22; i++) dr('snare', 4 + i * .25, .25 + i * .03); // 军鼓滚奏渐强
  for (let s = 0; s < 22; s++) n('gtr2', 'F4', 4 + s / 4, .2, .2 + s * .02); n('bass', 'F1', 4, 5.5, .6); n('timp', 'F2', 4, 2, .4);
  ['F4', 'G4', 'A4', 'As4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'].forEach((x, i) => n('clar', x, 6.25 + i * .09, .3, .45 + i * .03)); // 风：单簧管往上一抹
  ['C5', 'E5', 'G5', 'C6'].forEach((x, i) => n('xylo', x, 8 + i * .12, .3, .6));              // 帽子飘起
  bigHit(9.8, 'F', .85);                                             // 惊醒
  dr('tom1', 10.5, .7); dr('tom1', 10.75, .6); dr('tom2', 11, .7); dr('tom2', 11.25, .65); dr('tom3', 11.5, .8); dr('tom3', 11.75, .75);

  // ===== 12–36：主歌，三次定格 =====
  const verse = (b0, bars, chords) => { surfDrums(b0, bars, .72, false); surfBass(b0, chords); chords.forEach((c, k) => tremolo('gtr', up(CH[c][2], 12), b0 + k * 4 + 2, 2, .4)); };
  verse(12, 1, ['F']); crash(12, .7);
  ch('gtr2', ['F3', 'C4', 'F4'], 12, .4, .6); ch('gtr2', ['F3', 'C4', 'F4'], 13, .4, .5);
  // 定格 1：斑仔（低音大号 + 长号，憨）
  bigHit(14, 'F', .8);
  mel('tuba', [[0, 'F2', .8], [1, 'C2', .8], [2, 'D2', .4], [2.5, 'E2', .4], [3, 'F2', 1]], 14.4, .8);
  mel('tbn', [[0, 'F3', .8], [1, 'C3', .8], [2, 'D3', .4], [2.5, 'E3', .4], [3, 'F3', 1]], 14.4, .55);
  for (let i = 0; i < 4; i++) dr('hat', 14.4 + i, .3);
  verse(18, 1, ['Bb']); dr('snare', 18, .8);                          // 脸着地后接着追
  mel('gtr', low([[0, 'D5', .5], [.5, 'F5', .5], [1, 'As5', 1], [2, 'A5', .5], [2.5, 'F5', .5], [3, 'D5', 1]], -12), 18, .6);
  // 阿飞出场：萨克斯一段懒洋洋的蓝调
  surfDrums(20, 1, .6, false); surfBass(20, ['C7']);
  mel('sax', [[0, 'C4', .5], [.5, 'Ds4', .5], [1, 'F4', .5], [1.5, 'G4', .5]], 20, .55);
  bigHit(22, 'C7', .75);
  mel('sax', [[0, 'As4', .75], [.75, 'G4', .25], [1, 'F4', .5], [1.5, 'Ds4', .5], [2, 'F4', 1.5]], 22.4, .65);
  dr('ride', 22.4, .4); dr('ride', 23.4, .35); dr('ride', 24.4, .4); dr('ride', 25.4, .35);
  // 被撞
  bigHit(26, 'Dm', .85); dr('tom3', 26.25, .7);
  verse(26.5, 1, ['Dm']);
  // 豆豆出场：坐着系鞋带（轻），看见人跑过（拨弦），起跑（小号号角）
  surfBass(30.5, ['Gm'], .55); surfDrums(30.5, 1, .55, false);
  ch('pizz', ['D4', 'G4', 'As4'], 28.5, .3, .5); ch('pizz', ['D4', 'G4', 'As4'], 29.5, .3, .45);
  bigHit(31, 'F', .85);
  mel('tpt', [[0, 'C5', .4], [.5, 'F5', .4], [1, 'A5', .4], [1.5, 'C6', 2]], 31.4, .75);
  for (let i = 0; i < 12; i++) dr('snare', 32.6 + i * .2, .15 + i * .04);

  // ===== 36–48：副歌，全员狂奔 =====
  crash(36, .9); surfDrums(36, 2, .85); surfBass(36, HOOK_CH.slice(0, 2), .8); surfBass(44, ['C7', 'C7'], .75);
  mel('tpt', HOOK.slice(0, 9), 36, .8); mel('sax', low(HOOK.slice(0, 9), -12), 36, .55, .85);
  stabs(36, ['F', 'Bb'], .5);
  HOOK_CH.slice(0, 2).forEach((c, k) => tremolo('gtr', up(CH[c][1], 12), 36 + k * 4, 4, .35));
  // 电器行：帽子钻进电视，全员往上爬
  surfDrums(44, 1, .8, false);
  mel('tpt', [[0, 'G5', .5], [.5, 'A5', .5], [1, 'As5', .5], [1.5, 'C6', .5], [2, 'D6', .5], [2.5, 'E6', .5], [3, 'F6', 1]], 44, .75);
  n('rcym', 'C4', 45, 3, .7);
  for (let i = 0; i < 16; i++) dr('snare', 46 + i * .125, .3 + i * .04);

  // ===== 48–58：黑白台 · 拉格泰姆 =====
  const STRIDE = ['F', 'F', 'Bb', 'Bb', 'C7', 'C7', 'F', 'F', 'C7', 'F'];
  for (let k = 0; k < 10; k++) { const b = 48 + k, c = STRIDE[k]; n('piano', up(ROOT[c], 12), b, .45, .65); ch('piano', CH[c].map(x => up(x, 12)), b + .5, .35, .5, .006); }
  mel('clar', [[0, 'C5', .5], [.5, 'Cs5', .5], [1, 'D5', .5], [1.5, 'F5', 1], [2.5, 'D5', .5], [3, 'F5', .5], [3.5, 'A5', 1.5],
    [5, 'G5', .33], [5.33, 'Gs5', .33], [5.66, 'A5', .33], [6, 'As5', 1], [7, 'A5', .5], [7.5, 'F5', .5]], 48, .6);
  // 光圈收拢：单簧管往下滑
  ['C6', 'A5', 'F5', 'D5', 'C5', 'A4', 'F4'].forEach((x, i) => n('clar', x, 56 + i * .25, .3, .55 - i * .04));
  dr('rim', 57.6, .6);

  // ===== 58–68：漫画台 · 大乐队 =====
  crash(58, .85);
  for (let b = 58; b < 66; b++) { dr('ride', b, .5); dr('ride', b + .66, .35); if (b % 2) dr('snare', b, .45); dr('kick', b, .4); }
  const WALK = ['F1', 'A1', 'C2', 'D2', 'As1', 'D2', 'F2', 'D2'];
  WALK.forEach((x, i) => n('bass', x, 58 + i, .9, .7));
  mel('tpt', HOOK.slice(0, 9), 58, .85); mel('tbn', low(HOOK.slice(0, 9), -12), 58, .6); mel('sax', low(HOOK.slice(0, 9), -5), 58, .5);
  [60.5, 61.5, 63.5, 64.5].forEach(b => ch('tbn', ['F3', 'A3', 'C4'], b, .3, .55));
  bigHit(66, 'F', .95); dr('tom1', 66.5, .7); dr('tom3', 67, .8); dr('snare', 67.5, .7);   // 撞破格子

  // ===== 68–78：设定稿台 · 拨弦 + 木琴 =====
  for (let k = 0; k < 2; k++) HOOK_CH.forEach((c, j) => { const b = 68 + k * 4 + j; if (b < 76) { n('pizz', up(ROOT[c], 24), b, .3, .6); ch('pizz', CH[c].map(x => up(x, 12)), b + .5, .2, .4); } });
  mel('xylo', HOOK.slice(0, 12).map(([b, x, d]) => [b * .75, x, d * .6]), 68, .55);
  for (let b = 68; b < 76; b++) { dr('kick', b, .5); dr('rim', b + .5, .4); dr('hat', b, .3); dr('hat', b + .5, .25); if (b % 2) dr('snare', b, .3); }
  for (let k = 0; k < 2; k++) HOOK_CH.forEach((c, j) => { const b = 68 + k * 4 + j; if (b < 76) n('bass', ROOT[c], b, .4, .55); });
  // 掉下纸边：木琴一路滑下去，定音鼓接住
  ['C7', 'A6', 'G6', 'E6', 'C6', 'A5', 'G5', 'E5', 'C5', 'A4', 'G4'].forEach((x, i) => n('xylo', x, 75.8 + i * .12, .2, .6));
  n('timp', 'C3', 77.2, 1, .6);

  // ===== 78–88：8-bit 台 · 方波 =====
  for (let b = 78; b < 87; b += .5) n('sqb', ['F2', 'C3', 'F3', 'C3'][Math.round((b - 78) * 2) % 4], b, .4, .55);
  mel('sq', HOOK.slice(0, 13), 78, .6, .8);
  for (let b = 78; b < 86; b++) { dr('kick', b, .6); if (b % 2) dr('snare', b, .55); dr('hat', b + .5, .35); }
  ['C4', 'E4', 'G4', 'C5', 'E5', 'G5'].forEach((x, i) => n('sq', x, 80.5 + i * .08, .1, .6));   // 起跳「嘟～」
  ['F4', 'A4', 'C5', 'F5', 'A5', 'C6', 'F6'].forEach((x, i) => n('sq', x, 86.6 + i * .1, .12, .55)); // 钻进出口
  n('rcym', 'C4', 85.5, 2.5, .6);

  // ===== 88–92：冲出电视 =====
  bigHit(88, 'F', 1); dr('tom3', 88.5, .8); dr('tom2', 89, .7);
  surfDrums(89, 1, .8, true); surfBass(89, ['F']); tremolo('gtr', 'F4', 89, 3, .45);

  // ===== 92–104：拔河，一拍一拽，越来越紧 =====
  ['F', 'Gb', 'G', 'Ab'].forEach((nt, k) => {
    const b = 92 + k * 3, bn = { F: 'F1', Gb: 'Fs1', G: 'G1', Ab: 'Gs1' }[nt];
    for (let i = 0; i < 3; i++) { dr('kick', b + i, .7 + k * .05); n('bass', bn, b + i, .5, .75); n('tbn', up(bn, 24), b + i, .3, .5 + k * .05); }
    n('trem', up(bn, 36), b, 3, .4 + k * .08); n('trem', up(bn, 39), b, 3, .35 + k * .08);
  });
  for (let i = 0; i < 24; i++) dr('snare', 98 + i * .25, .2 + i * .025);
  for (let i = 0; i < 16; i++) n('timp', 'C3', 100 + i * .19, .2, .3 + i * .04);
  n('trem', 'C5', 100, 3, .7); n('trem', 'Cs5', 100, 3, .6);
  // 崩！扣子飞出去
  dr('rim', 103, 1); n('xylo', 'C7', 103, .2, .9); crash(103, .6);
  // 撞成一堆
  bigHit(105.1, 'Dm', 1); dr('tom3', 105.4, .8); dr('tom2', 105.6, .7); dr('tom1', 105.8, .6);
  // 帽子落在斑仔头上：叮！再来一小段得意的萨克斯
  n('glock', 'C6', 109, 1.5, .8); n('xylo', 'G6', 109, .5, .6);
  mel('sax', [[0, 'F4', .5], [.5, 'A4', .5], [1, 'C5', 1]], 109.5, .6);
  dr('tom1', 111, .6); dr('tom2', 111.25, .65); dr('tom3', 111.5, .7); dr('snare', 111.75, .75);

  // ===== 112–140：亮相、片名、叹气、再追 =====
  crash(112, .85); surfDrums(112, 1, .8, false); surfBass(112, ['F']); stabs(112, ['F'], .6);
  mel('tpt', HOOK.slice(0, 5), 112, .8);
  bigHit(116, 'F', 1); n('timp', 'C3', 116.5, 1, .8);                  // 片名砸下来
  surfDrums(116.5, 0, .8); for (let i = 0; i < 6; i++) dr('hat', 117 + i * .5, .35);
  mel('tpt', [[0, 'A5', .5], [.5, 'As5', .5], [1, 'C6', .5]], 117.5, .6);
  bigHit(119, 'C7', .8); ['C6', 'E6', 'G6', 'C7'].forEach((x, i) => n('xylo', x, 119.1 + i * .08, .3, .7));   // 又把帽子弹飞
  n('trem', 'E4', 119.5, 4, .35); n('trem', 'As4', 119.5, 4, .3);
  // 叹气：长号「哇哇哇哇——」
  mel('tbn', [[0, 'As3', .9], [1, 'A3', .9], [2, 'Gs3', .9], [3, 'G3', 2.6]], 124, .7, .95);
  n('tuba', 'G2', 127, 1.4, .55);
  // 再追！最后一句主旋律加速收尾
  crash(128, .9); surfDrums(128, 2, .9); surfBass(128, ['F', 'C7'], .85);
  mel('tpt', HOOK.slice(9), 128 - 8, .85); mel('sax', low(HOOK.slice(9), -12), 128 - 8, .6);
  stabs(128, ['F', 'C7'], .55); tremolo('gtr', 'A4', 128, 4, .45); tremolo('gtr', 'G4', 132, 4, .45);
  // 「哒哒！」
  dr('snare', 135.5, .9); ch('tpt', ['C5', 'F5', 'A5'], 135.5, .3, .85); ch('tbn', ['F3', 'C4'], 135.5, .3, .8);
  bigHit(136, 'F', 1); n('timp', 'F2', 136, 3, .8); ch('tpt', ['C5', 'F5', 'A5', 'C6'], 136, 3, .8); ch('gtr2', ['F2', 'C3', 'F3', 'A3', 'C4'], 136, 3.5, .7, .03);
  dr('crash', 136, 1);

  return { lim };
}
