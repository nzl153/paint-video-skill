// 《一圈》配乐：3/4 拍圆舞曲，D 大调，高潮升到 E 大调。时间全部来自 ../src/tempo.js 的 barT()，和画面共用一张表。
// 乐器全用真采样（VSCO2 管弦乐 + 钢琴/竖琴/八音盒）。带 ?stem=组名 时只出这一组的干声，交给混音台。
// 依赖全局 Tone（14.7.77）、tempo.js。不用走带：每个音直接排在离线上下文的绝对秒数上。

const STEM = new URLSearchParams(location.search).get('stem');
const TAIL = 5;

async function buildScore(onLoad) {
  let seed = 20261110;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = a => (rnd() * 2 - 1) * a, cl = v => Math.max(0.04, Math.min(1, v));
  const TP = (x, s) => s ? Tone.Frequency(x).transpose(s).toNote() : x;
  const midi = x => Tone.Frequency(x).toMidi();
  const NB = 'https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/';
  const GM = 'https://cdn.jsdelivr.net/gh/gleitz/midi-js-soundfonts@gh-pages/FluidR3_GM/';
  const VS = 'https://cdn.jsdelivr.net/gh/sgossner/VSCO-2-CE@master/';
  const nb = (nm, ns) => { const u = {}; ns.forEach(x => u[x.replace('s', '#')] = x + '.mp3'); return { urls: u, baseUrl: NB + nm + '/' }; };
  const gm = (nm, ns) => { const u = {}; ns.forEach(x => u[x] = x + '.mp3'); return { urls: u, baseUrl: GM + nm + '-mp3/' }; };
  // VSCO2：除了独奏小提琴，文件名都比实际音高低一个八度（calib 量过）
  const vs = (dir, file, ns, oct = 1) => { const u = {}; ns.forEach(x => u[TP(x, 12 * oct)] = file(x).replace(/#/g, '%23')); return { urls: u, baseUrl: VS + dir.replace(/ /g, '%20') + '/' }; };

  // ---------- 总线 ----------
  const dest = Tone.getDestination();
  let bus, revIn;
  if (STEM) { bus = new Tone.Gain(0.5).connect(dest); revIn = null; }
  else {
    const lim = new Tone.Limiter(-1).connect(dest);
    const master = new Tone.Compressor({ threshold: -16, ratio: 2, attack: 0.03, release: 0.3 }).connect(lim);
    bus = new Tone.Gain(0.8).connect(master);
    const rev = new Tone.Reverb({ decay: 3.2, preDelay: 0.03, wet: 1 }); await rev.generate(); rev.connect(bus);
    revIn = new Tone.Filter(260, 'highpass').connect(rev);
  }
  const I = {}, G = {}; let total = 0, done = 0;
  const dummy = { triggerAttackRelease() {} };
  // 一件乐器：名字、所属分轨组、采样配置、音量(dB)、混响发送、声像、release、attack
  function inst(name, grp, cfg, vol, send, pan, rel = 1, att = 0) {
    if (STEM && STEM !== grp) { I[name] = dummy; G[name] = { gain: { setValueAtTime() {}, linearRampToValueAtTime() {} } }; return; }
    total++;
    const s = new Tone.Sampler(Object.assign({ release: rel, attack: att, onload: () => { done++; onLoad && onLoad(done, total); } }, cfg));
    s.volume.value = vol; const g = new Tone.Gain(1), p = new Tone.Panner(pan); s.connect(g); g.connect(p); p.connect(bus);
    if (revIn) { const r = new Tone.Gain(send); p.connect(r); r.connect(revIn); }
    I[name] = s; G[name] = g;
  }
  const VN = ['G2', 'A2', 'B2', 'D3', 'F#3', 'A3', 'C4', 'E4', 'G4', 'B4'], VA = ['C2', 'E2', 'G2', 'B2', 'D3', 'F3', 'A3', 'C4', 'E4'], VC = ['E1', 'G1', 'B1', 'D2', 'F2', 'A2', 'C3', 'E3', 'G3'];
  const VCP = ['C1', 'E1', 'G1', 'B1', 'D2', 'F2', 'A2', 'C3', 'E3', 'G3', 'B3', 'D4'], VAP = ['C2', 'E2', 'G2', 'B2', 'D3', 'F3', 'A3', 'C4', 'E4', 'G4'];
  inst('piano', 'keys', nb('piano', ['A1', 'C2', 'Ds2', 'Fs2', 'A2', 'C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4', 'C5', 'Ds5', 'Fs5', 'A5', 'C6', 'Ds6']), -5, 0.32, -0.1, 1.8);
  inst('harp', 'keys', nb('harp', ['A2', 'C3', 'E3', 'G3', 'B3', 'D4', 'F4', 'A4', 'C5', 'E5', 'G5', 'B5', 'D6']), -7, 0.4, 0.32, 1.8);
  inst('mbox', 'keys', gm('music_box', ['C5', 'Eb5', 'Gb5', 'A5', 'C6', 'Eb6', 'Gb6', 'A6']), -11, 0.5, 0.18, 1.6);
  inst('timp', 'perc', gm('timpani', ['A1', 'D2', 'G2']), -3, 0.35, 0.05, 2.5);
  inst('rcym', 'perc', gm('reverse_cymbal', ['C3', 'C4']), -15, 0.5, 0, 0.5);
  inst('vsolo', 'solo', vs('Strings/Solo Violin/Arco Vib', x => `LLVln_ArcoVib_${x}_f.wav`, ['G3', 'A3', 'C4', 'E4', 'G4', 'A4', 'C5', 'E5', 'G5', 'A5', 'C6'], 0), -1, 0.36, 0.1, 0.5, 0.03);
  inst('vc', 'solo', vs('Strings/Cello Section/susvib', x => `susvib_${x}_v3_1.wav`, VC), -3, 0.34, -0.22, 0.8, 0.05);
  inst('vsec', 'strings', vs('Strings/Violin Section/susVib', x => `VlnEns_susVib_${x}_v1.wav`, VN), -3, 0.5, -0.3, 0.9, 0.1);
  inst('vla', 'strings', vs('Strings/Viola Section/susvib', x => `ViolaEns_susvib_${x}_v1_1.wav`, VA), -3, 0.5, 0.12, 0.9, 0.1);
  inst('vcs', 'strings', vs('Strings/Cello Section/susvib', x => `susvib_${x}_v1_1.wav`, VC), -3, 0.5, 0.3, 0.9, 0.1);
  inst('tv', 'strings', vs('Strings/Violin Section/Trem', x => `VlnEns_Trem_${x}_v1.wav`, VN), 1, 0.45, -0.25, 0.7, 0.08);
  inst('tva', 'strings', vs('Strings/Viola Section/trem', x => `Violas_trem_${x}_v1_rr1.wav`, VA), 1, 0.45, 0.15, 0.7, 0.08);
  inst('tvc', 'strings', vs('Strings/Cello Section/trem', x => `trem_${x}_v1_1.wav`, VC), 1, 0.45, 0.28, 0.7, 0.08);
  inst('pzv', 'pizz', vs('Strings/Violin Section/Pizz', x => `VlnEns_Pizz_${x}_v2_rr1.wav`, VN), -5, 0.35, -0.3, 0.5);
  inst('pza', 'pizz', vs('Strings/Viola Section/pizz', x => `ViolaEns_pizz_${x}_v2_rr1.wav`, VAP), -4, 0.35, 0.15, 0.5);
  inst('pzc', 'pizz', vs('Strings/Cello Section/pizzT', x => `pizzT_${x}_v2_RR1.wav`, VCP), -2, 0.3, 0.25, 0.8);
  inst('spc', 'pizz', vs('Strings/Cello Section/spic', x => `spic_${x}_v2_RR1.wav`, VCP), -4, 0.32, 0.25, 0.3);
  inst('spa', 'pizz', vs('Strings/Viola Section/spic', x => `Violas_spic_${x}_v2_rr1.wav`, ['C2', 'E2', 'G2', 'B2', 'D3', 'F3', 'A3', 'C4', 'E4', 'G4', 'B4']), -6, 0.32, 0.12, 0.3);
  inst('clar', 'winds', vs('Woodwinds/Clarinet/susLong', x => `DCClar_susLong_${x}_v2_rr1_sum.wav`, ['D2', 'F2', 'A#2', 'D3', 'F3', 'A#3', 'D4', 'F4', 'A#4', 'D5', 'F#5']), -6, 0.42, -0.15, 0.5, 0.04);
  inst('flute', 'winds', vs('Woodwinds/Flute/susvib', x => `LDFlute_susvib_${x}_v1_1.wav`, ['C3', 'E3', 'A3', 'C4', 'E4', 'A4', 'C5', 'E5', 'A5', 'C6']), -8, 0.45, 0.2, 0.5, 0.04);
  inst('horn', 'winds', vs('Brass/F Horn/sus', x => `MOHorn_sus_${x}_${['D4', 'F4'].includes(x) ? 'v1' : 'v2'}_1.wav`, ['C1', 'D#1', 'G1', 'A#1', 'D2', 'F2', 'A2', 'C3', 'D4', 'F4']), -3, 0.48, -0.25, 1.2, 0.1);
  await Tone.loaded();

  // ---------- 排音 ----------
  // n(乐器, 音, 小节, 拍, 时值(拍), 力度, 提前或拖后(秒), 抖动)
  const n = (i, note, bar, beat, d, v, lag = 0, jit = 0.012) => {
    const t0 = barT(bar, beat), t1 = barT(bar, beat + d), t = Math.max(0, t0 + lag + Math.abs(R(jit)));
    I[i].triggerAttackRelease(note, Math.max(0.05, t1 - t0), t, cl(v + R(0.04)));
  };
  // 旋律：arr = [[小节, 拍, 音, 时值], …]，力度按 4 小节一句走弧线；leg 是相邻音重叠的拍数（假连弓）
  function mel(i, arr, bar0, o = {}) {
    const v = o.v ?? 0.7, tr = o.tr || 0, lag = o.lag ?? 0.028;
    arr.forEach(([b, bt, x, d], k) => {
      const ph = ((b % 4) * 3 + bt) / 12, arc = 0.84 + 0.24 * Math.sin(Math.PI * Math.min(1, ph + 0.12));
      const last = k === arr.length - 1 || arr[k + 1][0] * 3 + arr[k + 1][1] > b * 3 + bt + d + 0.01;
      n(i, TP(x, tr), bar0 + b, bt, d + (o.leg && !last ? o.leg : 0) - (last ? 0.25 : 0), v * arc * (o.shape ? o.shape(b) : 1), lag);
    });
  }
  // 和弦表（D 大调里写，tr 移调）
  const CH = {
    D: ['D2', 'A3', 'D4', 'F#4'], G: ['G2', 'B3', 'D4', 'G4'], A7: ['A2', 'G3', 'C#4', 'E4'], A: ['A2', 'A3', 'C#4', 'E4'], Bm: ['B1', 'B3', 'D4', 'F#4'],
    'D/F#': ['F#2', 'A3', 'D4', 'F#4'], Em: ['E2', 'G3', 'B3', 'E4'], 'F#7': ['F#2', 'A#3', 'C#4', 'E4'], 'F#': ['F#2', 'A#3', 'C#4', 'F#4'], 'F#m': ['F#2', 'A3', 'C#4', 'F#4'],
    'F#sus': ['F#2', 'B3', 'C#4', 'F#4'], 'Bm/A': ['A2', 'B3', 'D4', 'F#4'], A7sus: ['A2', 'G3', 'D4', 'E4'], Asus: ['A2', 'A3', 'D4', 'E4'], B7: ['B1', 'A3', 'D#4', 'F#4'], Gm: ['G2', 'A#3', 'D4', 'G4'], Dadd9: ['D2', 'A3', 'E4', 'F#4'],
  };
  const ch = (name, tr = 0) => CH[name].map(x => TP(x, tr));
  // 嘭恰恰：大提琴拨低音在第一拍，中提琴拨和弦在二三拍
  function oom(name, bar, v, o = {}) {
    const c = ch(name, o.tr);
    n('pzc', c[0], bar, 0, 1, v + 0.08, 0, 0.006); if (o.low) n('pzc', TP(c[0], 12), bar, 0, 1, v - 0.1, 0.004, 0.004);
    for (const bt of [1, 2]) c.slice(1).forEach((x, k) => n(o.hi ? 'pzv' : 'pza', o.hi ? TP(x, 12) : x, bar, bt, 0.6, v - 0.12 - (bt === 2 ? 0.04 : 0) - k * 0.01, k * 0.006, 0.006));
    if (o.harp) c.forEach((x, k) => n('harp', TP(x, k ? 12 : 12), bar, 0, 2.5, v - 0.2, k * 0.035, 0.004));
  }
  // 弦乐铺底：按音区分给大、中、小提琴组，提前一点触发（弦乐组起音慢）
  function pad(name, bar, bars, v, o = {}) {
    const c = ch(name, o.tr), notes = [TP(c[0], 12), ...c.slice(1), ...(o.top ? [TP(c[o.top], 12)] : [])];
    notes.forEach(x => { const m = midi(x); n(o.trem ? (m < 50 ? 'tvc' : m < 60 ? 'tva' : 'tv') : (m < 50 ? 'vcs' : m < 60 ? 'vla' : 'vsec'), x, bar, 0, bars * 3 + 0.3, v, -0.11, 0.004); });
  }
  const gliss = (notes, bar, beat, step, v) => notes.forEach((x, k) => n('harp', x, bar, beat + k * step, 1.5, v + k * 0.01, 0, 0.003));
  const gain = (name, bar, beat, val, beats = 0) => { const g = G[name].gain, t0 = barT(bar, beat); if (beats > 0) { g.setValueAtTime(g._last ?? 1, t0); g.linearRampToValueAtTime(val, barT(bar, beat + beats)); } else g.setValueAtTime(val, t0); g._last = val; };
  const roll = (note, bar, beat, beats, v0, v1) => { const N = Math.round(beats * 5); for (let k = 0; k < N; k++) n('timp', note, bar, beat + k * beats / N, 0.4, lerp(v0, v1, k / (N - 1)), 0, 0.004); };
  const lerp = (a, b, k) => a + (b - a) * k;

  // ---------- 主题：16 小节，四句。每句开头三个上行的音是「转起来」 ----------
  const TH = [
    [0, 0, 'D5', 1], [0, 1, 'F#5', 1], [0, 2, 'A5', 1], [1, 0, 'B5', 2], [1, 2, 'A5', 1], [2, 0, 'G5', 2], [2, 2, 'E5', 1], [3, 0, 'F#5', 3],
    [4, 0, 'D5', 1], [4, 1, 'F#5', 1], [4, 2, 'A5', 1], [5, 0, 'D6', 2], [5, 2, 'C#6', 1], [6, 0, 'B5', 1], [6, 1, 'A5', 1], [6, 2, 'G5', 1], [7, 0, 'A5', 3],
    [8, 0, 'B4', 1], [8, 1, 'D5', 1], [8, 2, 'F#5', 1], [9, 0, 'B5', 2], [9, 2, 'A5', 1], [10, 0, 'G5', 2], [10, 2, 'F#5', 1], [11, 0, 'E5', 3],
    [12, 0, 'E5', 1], [12, 1, 'G5', 1], [12, 2, 'B5', 1], [13, 0, 'A5', 2], [13, 2, 'G5', 1], [14, 0, 'F#5', 1], [14, 1, 'E5', 1], [14, 2, 'C#5', 1], [15, 0, 'D5', 3]];
  const TH_CH = ['D', 'G', 'A7', 'D', 'D', 'Bm', 'G', 'A', 'Bm', 'G', 'D/F#', 'Em', 'Em', 'A7', 'A7', 'D'];
  const P1 = TH.filter(x => x[0] < 4);
  // 对旋律（单簧管 / 圆号）：主旋律拉长音时动一动
  const CT = [[0, 0, 'F#4', 3], [1, 0, 'G4', 3], [2, 0, 'G4', 3], [3, 0, 'A4', 1], [3, 1, 'B4', 1], [3, 2, 'D5', 1], [4, 0, 'F#4', 3], [5, 0, 'F#4', 3], [6, 0, 'D5', 3], [7, 0, 'E5', 1], [7, 1, 'D5', 1], [7, 2, 'C#5', 1],
    [8, 0, 'F#4', 3], [9, 0, 'G4', 3], [10, 0, 'A4', 3], [11, 0, 'B4', 1], [11, 1, 'A4', 1], [11, 2, 'G4', 1], [12, 0, 'G4', 3], [13, 0, 'G4', 3], [14, 0, 'G4', 3], [15, 0, 'F#4', 1], [15, 1, 'A4', 1], [15, 2, 'D5', 1]];
  const FILL = CT.filter(x => x[3] === 1);

  // ===== 引子（8 小节，渐快）：黑里一点火。八音盒一个音一个音地亮，轮子转起来时弹出主题第一句 =====
  let B = BAR.intro;
  pad('D', B, 4, 0.5); n('vc', 'D3', B, 0, 11, 0.4);
  n('mbox', 'A5', B, 0, 3, 0.62); n('mbox', 'F#5', B + 1, 0, 2, 0.5); n('mbox', 'D5', B + 1, 2, 1.5, 0.46); n('mbox', 'E5', B + 2, 0.5, 2.5, 0.5);
  ['D3', 'A3', 'D4', 'F#4', 'A4'].forEach((x, k) => n('harp', x, B + 2, 0 + k * 0.16, 3, 0.4 + k * 0.02, 0, 0.003));
  n('mbox', 'D5', B + 3, 0, 1, 0.5); n('mbox', 'F#5', B + 3, 1, 1, 0.54); n('mbox', 'A5', B + 3, 2, 1, 0.6);
  mel('mbox', P1, B + 4, { v: 0.7, tr: 12, lag: 0 });
  ['D', 'G', 'A7', 'D'].forEach((c, k) => { pad(c, B + 4 + k, 1, 0.42 + k * 0.03); const h = ch(c); [TP(h[0], 12), h[1], h[2], h[3], TP(h[2], 12), h[3]].forEach((x, j) => n('harp', TP(x, j > 3 ? 0 : 0), B + 4 + k, j * 0.5, 1.2, 0.36 + k * 0.02, 0, 0.005)); });
  n('pzc', 'D2', B + 7, 0, 1, 0.5); n('pzc', 'A2', B + 7, 2, 1, 0.46);

  // ===== 灯壁（4 小节）：嘭恰恰起来，单簧管探个头 =====
  B = BAR.shade;
  ['D', 'D', 'A7', 'A7'].forEach((c, k) => oom(c, B + k, 0.52 + k * 0.02, { harp: k % 2 === 0 }));
  mel('clar', [[1, 0, 'A4', 3], [2, 0, 'G4', 2], [2, 2, 'E4', 1], [3, 0, 'A4', 2.5]], B, { v: 0.52, leg: 0.1 });
  pad('D', B, 2, 0.34); pad('A7', B + 2, 2, 0.36);

  // ===== 春（16 小节）：主题第一遍，独奏小提琴。长音处长笛应一句 =====
  B = BAR.spring;
  mel('vsolo', TH, B, { v: 0.68, leg: 0.14 });
  TH_CH.forEach((c, k) => { oom(c, B + k, 0.5 + (k > 7 ? 0.04 : 0), { harp: k % 4 === 0 }); if (k >= 8) pad(c, B + k, 1, 0.34); });
  mel('flute', FILL, B, { v: 0.5, tr: 12, leg: 0.08, lag: 0.02 });
  [0, 4, 8, 12].forEach(k => n('mbox', TP(ch(TH_CH[k])[3], 24), B + k, 0, 2, 0.3));

  // ===== 夏（16 小节）：第二遍更满。后半场雷雨：转向 b 小调，震音、定音鼓 =====
  B = BAR.summer;
  const SU = TH.filter(x => x[0] < 8).concat([
    [8, 0, 'B4', 1], [8, 1, 'D5', 1], [8, 2, 'F#5', 1], [9, 0, 'B5', 2], [9, 2, 'A5', 1], [10, 0, 'G5', 2], [10, 2, 'E5', 1], [11, 0, 'F#5', 3],
    [12, 0, 'B4', 1], [12, 1, 'D5', 1], [12, 2, 'F#5', 1], [13, 0, 'D6', 2], [13, 2, 'C#6', 1], [14, 0, 'E6', 2], [14, 2, 'C#6', 1], [15, 0, 'C#6', 3]]);
  const SU_CH = ['D', 'G', 'A7', 'D', 'D', 'Bm', 'G', 'A', 'Bm', 'G', 'Em', 'F#7', 'Bm', 'G', 'A', 'F#'];
  mel('vsolo', SU, B, { v: 0.76, leg: 0.14 }); mel('vsec', SU.filter(x => x[0] >= 4), B, { v: 0.5, leg: 0.2, lag: -0.08 });
  mel('clar', CT.filter(x => x[0] < 8), B, { v: 0.56, leg: 0.1, lag: 0.02 });
  SU_CH.forEach((c, k) => { oom(c, B + k, 0.56, { low: k >= 8, harp: k % 2 === 0 }); pad(c, B + k, 1, k < 8 ? 0.44 : 0.5); if (k >= 8) pad(c, B + k, 1, 0.42 + (k - 8) * 0.02, { trem: true }); });
  n('horn', 'B3', B + 8, 0, 6, 0.5); n('horn', 'E3', B + 10, 0, 3, 0.5); n('horn', 'F#3', B + 11, 0, 3, 0.56); n('horn', 'B3', B + 12, 0, 6, 0.56); n('horn', 'A3', B + 14, 0, 3, 0.58); n('horn', 'A#3', B + 15, 0, 3, 0.62);
  n('rcym', 'C4', B + 7, 1.2, 1.8, 0.5); n('timp', 'B1', B + 8, 0, 3, 0.8); roll('F#2', B + 11, 1, 2, 0.3, 0.6); n('timp', 'B1', B + 12, 0, 3, 0.86); n('timp', 'B1', B + 12, 1.5, 2, 0.5); roll('F#2', B + 15, 0, 3, 0.3, 0.75);
  n('rcym', 'C4', B + 15, 1.2, 1.8, 0.6);

  // ===== 秋（14 + 2 小节）：b 小调，急。大提琴跳弓八分音符在底下跑；第 9 小节高八度再来，是全曲前半的顶 =====
  B = BAR.autumn;
  const AU = [[0, 0, 'B4', 1], [0, 1, 'D5', 1], [0, 2, 'F#5', 1], [1, 0, 'G5', 2], [1, 2, 'F#5', 1], [2, 0, 'E5', 2], [2, 2, 'C#5', 1], [3, 0, 'F#5', 3],
    [4, 0, 'B4', 1], [4, 1, 'D5', 1], [4, 2, 'F#5', 1], [5, 0, 'B5', 2], [5, 2, 'G5', 1], [6, 0, 'E5', 1], [6, 1, 'G5', 1], [6, 2, 'B5', 1], [7, 0, 'A#5', 3],
    [8, 0, 'B5', 1], [8, 1, 'D6', 1], [8, 2, 'F#6', 1], [9, 0, 'G6', 2], [9, 2, 'F#6', 1], [10, 0, 'F#6', 1], [10, 1, 'E6', 1], [10, 2, 'D6', 1], [11, 0, 'E6', 2], [11, 2, 'C#6', 1],
    [12, 0, 'B5', 2], [12, 2, 'G5', 1], [13, 0, 'D6', 1], [13, 1, 'B5', 1], [13, 2, 'G5', 1], [14, 0, 'F#5', 3], [15, 0, 'F#5', 3]];
  const AU_CH = ['Bm', 'G', 'A', 'F#m', 'Bm', 'G', 'Em', 'F#', 'Bm', 'G', 'D', 'A', 'Em', 'G', 'F#sus', 'F#'];
  mel('vsolo', AU, B, { v: 0.82, leg: 0.12 }); mel('vsec', AU, B, { v: 0.56, leg: 0.2, lag: -0.08, shape: b => b >= 8 ? 1.2 : 1 });
  mel('flute', AU.filter(x => x[0] >= 8 && x[0] < 14), B, { v: 0.5, leg: 0.08 });
  AU_CH.forEach((c, k) => {
    const h = ch(c), r = TP(h[0], 12), f = TP(h[0], 19), dens = k < 14 ? 6 : 3;
    for (let j = 0; j < dens; j++) n('spc', [r, r, f, r, f, r][j], B + k, j * 3 / dens, 0.3, (j % 2 ? 0.42 : 0.58) + (k >= 8 ? 0.06 : 0) - (k >= 14 ? 0.12 : 0), 0, 0.006);
    if (k < 14) for (const bt of [1, 2]) h.slice(1).forEach(x => n('spa', x, B + k, bt, 0.3, 0.42 + (k >= 8 ? 0.06 : 0), 0, 0.006));
    pad(c, B + k, 1, k >= 8 ? 0.56 : 0.46, { trem: true }); if (k >= 8) pad(c, B + k, 1, 0.5, { top: 3 });
    n('pzc', h[0], B + k, 0, 1, 0.62);
  });
  [[0, 'B3', 6], [2, 'A3', 3], [3, 'F#3', 3], [4, 'B3', 6], [6, 'G3', 3], [7, 'F#3', 3], [8, 'D4', 3], [9, 'B3', 3], [10, 'A3', 3], [11, 'A3', 3], [12, 'G3', 6], [14, 'F#3', 6]].forEach(([k, x, d]) => n('horn', x, B + k, 0, d, k >= 8 ? 0.66 : 0.52));
  n('timp', 'B1', B, 0, 3, 0.66); n('timp', 'B1', B + 4, 0, 3, 0.66); roll('F#2', B + 7, 0, 3, 0.3, 0.8); n('rcym', 'C4', B + 7, 1.2, 1.8, 0.62);
  n('timp', 'B1', B + 8, 0, 3, 0.95); n('timp', 'B1', B + 10, 0, 3, 0.6); n('timp', 'A1', B + 11, 0, 3, 0.6); n('timp', 'E2', B + 12, 0, 3, 0.56); n('timp', 'F#2', B + 14, 0, 4, 0.5);
  gliss(['B4', 'D5', 'F#5', 'B5', 'D6', 'F#6'], B + 7, 2.2, 0.12, 0.44);

  // ===== 冬（8 小节，越来越慢）：只剩钢琴和大提琴。主题拉宽了、往下走 =====
  B = BAR.winter;
  const WI_CH = ['Bm', 'Bm/A', 'G', 'G', 'Em', 'Em', 'A7sus', 'A'];
  mel('vc', [[0, 0, 'B3', 2], [0, 2, 'D4', 1], [1, 0, 'F#4', 3], [2, 0, 'G4', 2], [2, 2, 'F#4', 1], [3, 0, 'E4', 3], [4, 0, 'E4', 2], [4, 2, 'G4', 1], [5, 0, 'B4', 3], [6, 0, 'A4', 2], [6, 2, 'G4', 1], [7, 0, 'E4', 3]], B, { v: 0.62, leg: 0.15 });
  WI_CH.forEach((c, k) => { const h = ch(c); n('piano', h[0], B + k, 0, 3, 0.46 - k * 0.02); h.slice(1).forEach((x, j) => n('piano', x, B + k, 0, 2.6, 0.3 - k * 0.012, 0.03 + j * 0.03, 0.004)); pad(c, B + k, 1, 0.3 - k * 0.012); });
  [[0, 'F#5'], [1, 'D5'], [2, 'B4'], [4, 'G4'], [6, 'E4']].forEach(([k, x]) => n('piano', x, B + k, 2, 2, 0.34 - k * 0.02));

  // ===== 停住（2 小节）：一层空五度接着，不断。钢琴落一个高音 =====
  B = BAR.still;
  n('vcs', 'A2', B - 1, 2, 9.5, 0.3, -0.1); n('vla', 'E3', B - 1, 2, 9.5, 0.28, -0.1); n('piano', 'E5', B, 0, 4, 0.3); n('piano', 'A4', B + 1, 1, 3, 0.22);

  // ===== 回来（6 小节，渐快渐强）：八音盒把第一句轻轻弹回来；碰到的那一下竖琴刮上去，然后一路推进高潮 =====
  B = BAR.ret;
  mel('mbox', P1, B, { v: 0.5, tr: 12, lag: 0 });
  ['D', 'G', 'A7', 'D', 'Asus', 'B7'].forEach((c, k) => { pad(c, B + k, 1, 0.3 + k * 0.07, { top: k >= 4 ? 3 : 0 }); if (k < 4) ch(c).forEach((x, j) => n('harp', TP(x, 12), B + k, 0, 2.5, 0.3 + k * 0.03, j * 0.05, 0.004)); if (k >= 4) pad(c, B + k, 1, 0.5 + (k - 4) * 0.12, { trem: true }); });
  mel('vsolo', [[2, 0, 'A5', 6], [4, 0, 'B5', 3], [5, 0, 'D#6', 3]], B, { v: 0.6, leg: 0.15 });
  gliss(['A3', 'D4', 'E4', 'A4', 'D5', 'E5', 'A5', 'D6', 'E6', 'A6'], B + 4, 0, 0.09, 0.44);
  n('horn', 'E3', B + 4, 0, 3, 0.5); n('horn', 'F#3', B + 5, 0, 3, 0.66); n('pzc', 'A2', B + 4, 0, 2, 0.6); n('pzc', 'B1', B + 5, 0, 2, 0.66);
  roll('B1', B + 5, 0, 3, 0.25, 0.95); n('rcym', 'C4', B + 5, 1.2, 1.8, 0.7);
  gliss(['B4', 'D#5', 'F#5', 'A5', 'B5', 'D#6', 'F#6'], B + 5, 1.9, 0.14, 0.5);

  // ===== 高潮（16 小节，E 大调）：全片唯一的最高点。弦乐齐奏主题，圆号走对旋律，定音鼓、竖琴 =====
  B = BAR.climax; const U = 2;
  mel('vsec', TH, B, { v: 0.86, tr: U, leg: 0.2, lag: -0.08 }); mel('vsec', TH, B, { v: 0.74, tr: U + 12, leg: 0.2, lag: -0.08 });
  mel('vsolo', TH, B, { v: 0.9, tr: U + 12, leg: 0.14 }); mel('flute', TH, B, { v: 0.56, tr: U + 12, leg: 0.08, lag: 0.01 });
  mel('horn', CT, B, { v: 0.72, tr: U, leg: 0.1, lag: -0.03 }); mel('clar', CT, B, { v: 0.5, tr: U + 12, leg: 0.1 });
  TH_CH.forEach((c, k) => {
    oom(c, B + k, 0.66, { tr: U, low: true, hi: true, harp: true }); pad(c, B + k, 1, 0.66, { tr: U, top: 2 }); pad(c, B + k, 1, 0.5, { tr: U, trem: true });
    n('vc', TP(ch(c, U)[0], 12), B + k, 0, 3.2, 0.7, -0.05);
    if (k % 4 === 0) n('timp', k % 8 === 0 ? 'E2' : 'B1', B + k, 0, 3, k === 0 ? 1 : 0.8);
  });
  n('timp', 'E2', B, 0.02, 3, 0.8); gliss(['E4', 'G#4', 'B4', 'E5', 'G#5', 'B5', 'E6'], B + 3, 2, 0.13, 0.46); gliss(['C#4', 'E4', 'G#4', 'C#5', 'E5', 'G#5', 'C#6'], B + 7, 2, 0.13, 0.46);
  roll('B1', B + 13, 0, 6, 0.3, 0.85); n('timp', 'E2', B + 15, 0, 4, 0.95); n('rcym', 'C4', B + 14, 1.2, 1.8, 0.6);
  gliss(['E3', 'B3', 'E4', 'G#4', 'B4', 'E5', 'G#5', 'B5', 'E6', 'G#6'], B + 15, 0, 0.07, 0.5);

  // ===== 尾声（8 小节，渐慢）：八音盒把开头那一句原样弹回来。借一个小下属带点苦，最后停在加九和弦上，三个上行的音没弹完——还在转 =====
  B = BAR.coda;
  mel('mbox', P1, B, { v: 0.6, tr: U + 12, lag: 0 });
  ['D', 'G', 'A7', 'D', 'G', 'Gm', 'Dadd9', 'Dadd9'].forEach((c, k) => { if (k < 6) pad(c, B + k, 1, 0.42 - k * 0.02, { tr: U }); if (k < 6) ch(c, U).forEach((x, j) => n('harp', TP(x, j ? 12 : 12), B + k, 0, 2.6, 0.36 - k * 0.02, j * 0.07, 0.004)); });
  pad('Dadd9', B + 6, 2.4, 0.34, { tr: U });
  mel('vsolo', [[4, 0, 'B5', 3], [5, 0, 'C6', 3], [6, 0, 'B5', 6]], B, { v: 0.46, leg: 0.15 });
  n('piano', 'E2', B + 6, 0, 6, 0.36); n('piano', 'B2', B + 6, 0.5, 5, 0.26);
  n('mbox', 'E6', B + 6, 0, 1, 0.5); n('mbox', 'G#6', B + 6, 1, 1, 0.46); n('mbox', 'B6', B + 6, 2, 4, 0.5); n('mbox', 'F#6', B + 7, 2, 3, 0.36);

  // ---------- 各组音量随段落走（弦乐铺底和震音） ----------
  const S = BAR;
  for (const g of ['vsec', 'vla', 'vcs']) { gain(g, 0, 0, 0.8); gain(g, S.spring + 8, 0, 0.9, 3); gain(g, S.summer, 0, 1.0, 3); gain(g, S.summer + 8, 0, 1.15, 6); gain(g, S.autumn + 8, 0, 1.3, 3); gain(g, S.rit, 0, 0.8, 6); gain(g, S.winter, 0, 0.7, 3); gain(g, S.ret, 0, 0.6, 1); gain(g, S.ret + 3, 0, 1.3, 9); gain(g, S.climax, 0, 1.5, 1); gain(g, S.climax + 15, 0, 1.0, 6); gain(g, S.coda + 2, 0, 0.75, 9); }
  for (const g of ['tv', 'tva', 'tvc']) { gain(g, 0, 0, 0.7); gain(g, S.summer + 8, 0, 1.0, 12); gain(g, S.autumn, 0, 0.9, 1); gain(g, S.autumn + 6, 0, 1.4, 6); gain(g, S.rit, 0, 0.4, 6); gain(g, S.ret + 4, 0, 0.5, 0.1); gain(g, S.ret + 4, 0.2, 1.5, 5.5); gain(g, S.climax, 0, 0.9, 1); }
  if (!STEM) { const g = bus.gain; g.setValueAtTime(0.8, 0); g.setValueAtTime(0.8, barT(S.climax, -0.5)); g.linearRampToValueAtTime(1.0, barT(S.climax, 0.3)); g.setValueAtTime(1.0, barT(S.coda)); g.linearRampToValueAtTime(0.8, barT(S.coda + 2)); }
  return { seconds: SONG_LEN + TAIL };
}
