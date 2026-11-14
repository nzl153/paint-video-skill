// 片头通用零件：红帽子、雪花屏、贴纸描边、定格大头照、落叶
(() => {
  const L = window.LIB = {};
  const BGL = '#2b2233'; // 布景描边

  // ---------- 红帽子（单独飞的那顶） ----------
  // (x,y) 帽子中心，s 大小（像素/单位），rot 转角，stretch 横向拉长（拔河用）
  L.cap = (x, y, s, rot = 0, flip = 1, stretch = 1, button = true) => {
    push(); X.translate(x, y); X.rotate(rot); X.scale(s * flip * stretch, s);
    part(smooth([[.9, .15], [2.4, .1], [2.45, .38], [.9, .4]]), '#a8301f');
    const dome = smooth([[-1.25, .45], [-1.05, -.45], [0, -.85], [1.05, -.45], [1.25, .45]]);
    part(dome, '#d4422f', '#a8301f', [.25, .15]);
    inl([[-.75, -.5], [-.15, -.78]], .14, '#f07a64');
    inl([[0, -.8], [.05, .4]]);
    if (button) part(circP(0, -.85, .16), '#a8301f', null, undefined, INL);
    pop();
  };

  // ---------- 雪花屏：低分辨率噪点放大，按帧号定种子 ----------
  let NZ, NZX;
  L.noise = (t, a = 1, tint = null) => {
    if (!NZ) { NZ = document.createElement('canvas'); NZ.width = 240; NZ.height = 135; NZX = NZ.getContext('2d'); }
    const img = NZX.createImageData(240, 135), d = img.data, f = Math.floor(t * 24);
    for (let i = 0; i < 240 * 135; i++) {
      const v = hash(i * 1.37 + f * 9173.1) * 255, r = Math.floor(i / 240);
      const band = 1 - .25 * Math.max(0, Math.sin(r * .2 + f));
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v * band; d[i * 4 + 3] = 255;
    }
    NZX.putImageData(img, 0, 0);
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.imageSmoothingEnabled = false; X.drawImage(NZ, 0, 0, OW, OH); X.imageSmoothingEnabled = true;
    if (tint) { X.globalCompositeOperation = 'multiply'; X.fillStyle = tint; X.fillRect(0, 0, OW, OH); }
    X.restore();
  };
  // 扫描线 + 屏幕暗角（电视画面感）
  L.scan = (a = .12) => {
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
    X.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < OH; y += 4 * SC) X.fillRect(0, y, OW, 1.5 * SC);
    X.fillStyle = rad(OW / 2, OH / 2, OH * .45, OH * 1.05, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); X.fillRect(0, 0, OW, OH);
    X.restore();
  };

  // ---------- 贴纸：fn 画的东西整体加白边 + 投影 ----------
  let S1, S1X, S2, S2X;
  L.sticker = (fn, ow = 12, sh = [16, 18]) => {
    if (!S1) { S1 = document.createElement('canvas'); S1.width = OW; S1.height = OH; S1X = S1.getContext('2d'); S2 = document.createElement('canvas'); S2.width = OW; S2.height = OH; S2X = S2.getContext('2d'); }
    const M = X.getTransform(), keep = X;
    S1X.setTransform(1, 0, 0, 1, 0, 0); S1X.clearRect(0, 0, OW, OH); S1X.setTransform(M);
    X = S1X; try { fn(); } finally { X = keep; }
    S2X.setTransform(1, 0, 0, 1, 0, 0); S2X.globalCompositeOperation = 'source-over'; S2X.clearRect(0, 0, OW, OH);
    S2X.drawImage(S1, 0, 0); S2X.globalCompositeOperation = 'source-in'; S2X.fillStyle = '#fffaf0'; S2X.fillRect(0, 0, OW, OH); S2X.globalCompositeOperation = 'source-over';
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
    const n = 16, r = ow * SC;
    X.filter = 'brightness(0)'; X.globalAlpha = .32;
    for (let i = 0; i < n; i++) X.drawImage(S2, Math.cos(i / n * TAU) * r + sh[0] * SC, Math.sin(i / n * TAU) * r + sh[1] * SC);
    X.filter = 'none'; X.globalAlpha = 1;
    for (let i = 0; i < n; i++) X.drawImage(S2, Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r);
    // 白边外再压一圈黑线：先画放大一圈的黑，再盖白
    X.drawImage(S1, 0, 0);
    X.restore();
  };

  // ---------- 定格背景：放射线 + 网点 + 斜色带 ----------
  L.burst = (cx, cy, c1, c2, k) => {
    rect(0, 0, W, H, c1);
    push(); X.translate(cx, cy); X.rotate(k * .25);
    const n = 22;
    for (let i = 0; i < n; i += 2) {
      const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, p = new Path2D();
      p.moveTo(0, 0); p.lineTo(Math.cos(a0) * 2600, Math.sin(a0) * 2600); p.lineTo(Math.cos(a1) * 2600, Math.sin(a1) * 2600); p.closePath();
      flat(p, c2);
    }
    pop();
    // 网点：越往角落越大
    X.fillStyle = mix(c1, '#2b2233', .18);
    for (let y = 0; y < H + 30; y += 30) for (let x = (y / 30) % 2 ? 15 : 0; x < W + 30; x += 30) {
      const d = Math.hypot(x - cx, y - cy) / 1100, r = clamp(d - .35, 0, 1) * 9;
      if (r > .4) { X.beginPath(); X.arc(x, y, r, 0, TAU); X.fill(); }
    }
  };

  // ---------- 名字：立体块状字，弹进来 ----------
  L.nameplate = (text, x, y, k, col, size = 170, rot = -.08) => {
    const a = clamp(k / .22), sc = a < 1 ? lerp(2.4, 1, backOut(a)) : 1 + Math.sin((k - .22) * 6) * .01;
    if (k <= 0) return;
    push(); X.translate(x, y); X.rotate(rot); X.scale(sc, sc);
    const al = clamp(a * 3); X.globalAlpha = al;
    X.font = `900 ${size}px "Microsoft YaHei", "PingFang SC", sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle';
    X.lineJoin = 'round';
    // 斜色带
    const tw = X.measureText(text).width;
    X.save(); X.rotate(.02); rect(-tw / 2 - 70, -size * .42, tw + 140, size * .84, '#2b2233', al); rect(-tw / 2 - 60, -size * .36, tw + 120, size * .72, col[1], al); X.restore(); X.globalAlpha = al;
    for (let i = 14; i > 0; i--) { X.fillStyle = '#2b2233'; X.fillText(text, i * 1.2, i * 1.3); }
    X.lineWidth = 26; X.strokeStyle = '#2b2233'; X.strokeText(text, 0, 0);
    X.lineWidth = 12; X.strokeStyle = '#fffaf0'; X.strokeText(text, 0, 0);
    X.fillStyle = col[0]; X.fillText(text, 0, 0);
    // 字面上一道高光
    X.save(); X.beginPath(); X.rect(-tw, -size, tw * 2, size * .62); X.clip(); X.fillStyle = 'rgba(255,255,255,.28)'; X.fillText(text, 0, 0); X.restore();
    pop(); X.globalAlpha = 1;
  };

  // ---------- 定格大头照 ----------
  // lt 镜头内时间；f0 定格开始；scene(at) 按动作时间画整个镜头；hero() 在同一相机下画定格的角色
  // o = { name, col:[字色,色带色], bg:[底,放射], cx, cy（角色在画面上的中心，像素）, nx, ny（名字位置） }
  const FZ = 1.6, OUT = .28;
  L.actionT = (lt, f0) => lt < f0 ? lt : lt < f0 + FZ ? f0 : lt - FZ;
  L.freeze = (lt, f0, scene, hero, o) => {
    if (lt < f0 || lt >= f0 + FZ + OUT) { scene(L.actionT(lt, f0)); return; }
    const card = () => {
      const k = (lt - f0) / FZ, z = 1 + .08 * easeOut(clamp(k / .15)) + .02 * k;
      L.burst(o.cx, o.cy, o.bg[0], o.bg[1], k);
      // 镜头推到角色身上：画面上的 (fx,fy) 放大 zoom 倍后落到 (cx,cy)
      const Z = (o.zoom || 1) * z; push(); X.translate(o.cx, o.cy); X.scale(Z, Z); X.translate(-(o.fx ?? o.cx), -(o.fy ?? o.cy));
      L.sticker(hero, 13);
      pop();
      L.nameplate(o.name, o.nx, o.ny, lt - f0 - .1, o.col);
      if (lt - f0 < 2 / 24) rect(0, 0, W, H, '#fffaf0', lt - f0 < 1 / 24 ? .9 : .4);
    };
    if (lt < f0 + FZ) { card(); return; }
    // 出场：画面接着动，卡片沿斜线被撕走
    scene(L.actionT(lt, f0));
    const k = easeIn((lt - f0 - FZ) / OUT), off = k * 2600;
    push(); X.beginPath(); X.moveTo(off - 400, 0); X.lineTo(W + 600, 0); X.lineTo(W + 600, H); X.lineTo(off - 900, H); X.closePath(); X.clip();
    card(); pop();
    // 撕口：一条白边
    push(); X.beginPath(); X.moveTo(off - 400, 0); X.lineTo(off - 900, H); X.lineWidth = 22; X.strokeStyle = '#fffaf0'; X.stroke(); X.lineWidth = 6; X.strokeStyle = BGL; X.stroke(); pop();
  };

  // ---------- 落叶（风） ----------
  L.leaves = (t, t0, x0, y0, n = 9, speed = 900) => {
    for (let i = 0; i < n; i++) {
      const lt = t - t0 - hash(i) * .5; if (lt < 0) continue;
      const x = x0 + lt * speed * (.8 + hash(i + 3) * .4), y = y0 + hash(i + 7) * 300 + Math.sin(lt * 5 + i) * 40 - lt * 60;
      push(); X.translate(x, y); X.rotate(lt * 6 * (hash(i + 9) - .5) * 2 + i);
      const p = smooth([[-22, 0], [0, -11], [22, 0], [0, 11]]);
      part(p, i % 3 ? '#e9a23b' : '#d9573a', null, undefined, 2.2); curve([[-18, 0], [18, 0]], 2, BGL);
      pop();
    }
  };
  // 风线：一道道弧
  L.windLines = (t, t0, y0, n = 4) => {
    for (let i = 0; i < n; i++) {
      const lt = t - t0 - i * .12; if (lt < 0 || lt > .9) continue;
      const x = -300 + lt * 2600, y = y0 + i * 70, a = Math.sin(clamp(lt / .9) * Math.PI);
      curve([[x - 260, y + 10], [x - 120, y], [x, y + 6], [x + 60, y - 30], [x + 20, y - 60], [x - 20, y - 40]], 5, '#fffaf0', a * .85);
    }
  };
})();

// ---------- 镜头系统 ----------
(() => {
  const L = window.LIB;
  const EASE = { lin: k => k, io: ease, out: easeOut, in: easeIn, snap: backOut,
    // 急停：冲过头一点再弹回（手持摄影跟不上的感觉）
    over: k => { k = clamp(k); return 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * .06 * (1 - k); } };
  // keys: [[t, cx, cy, z, rot, ease], ...]，ease 写在「到达这一帧」的那个关键帧上
  L.keys = (lt, keys) => {
    if (lt <= keys[0][0]) return keys[0].slice(1, 5);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (lt <= b[0]) { const k = (EASE[b[5] || 'io'])((lt - a[0]) / (b[0] - a[0])); return [1, 2, 3, 4].map(j => lerp(a[j], b[j], k)); }
    }
    return keys[keys.length - 1].slice(1, 5);
  };
  // 抖动：hits = [[t0, 幅度(像素), 时长]]，按时间衰减
  L.shake = (lt, hits) => {
    let x = 0, y = 0, r = 0;
    for (const [t0, a, d] of hits) {
      const k = (lt - t0) / d; if (k < 0 || k > 1) continue;
      const f = a * Math.pow(1 - k, 2), s = (lt - t0) * 38;
      x += noise1(s + t0 * 7) * f; y += noise1(s + 50 + t0 * 3) * f * .8; r += noise1(s + 90) * f * .0006;
    }
    return [x, y, r];
  };
  // 把 [cx,cy,z,rot] 和抖动合起来套上相机
  L.cam = (c, sh = [0, 0, 0]) => { cam(c[0] - sh[0] / c[2], c[1] - sh[1] / c[2], c[2], c[3] + sh[2]); };
  // 世界点 → 画面点（不含抖动）
  L.toScreen = (c, wx, wy) => { const dx = (wx - c[0]) * c[2], dy = (wy - c[1]) * c[2], co = Math.cos(c[3]), si = Math.sin(c[3]); return [W / 2 + dx * co - dy * si, H / 2 + dx * si + dy * co]; };

  // 甩镜拖影：把已经画好的一帧沿 dx 方向抹开
  let SM, SMX;
  L.smear = (dx, dy = 0, n = 12) => {
    if (Math.hypot(dx, dy) < 2) return;
    { const m = Math.hypot(dx, dy), cap = 240; if (m > cap) { dx *= cap / m; dy *= cap / m; } }
    if (!SM) { SM = document.createElement('canvas'); SM.width = OW; SM.height = OH; SMX = SM.getContext('2d'); }
    SMX.setTransform(1, 0, 0, 1, 0, 0); SMX.clearRect(0, 0, OW, OH); SMX.drawImage(outC, 0, 0);
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 1; i < n; i++) { const k = i / (n - 1) - .5; X.globalAlpha = 1 / (i + 1); X.drawImage(SM, k * dx * SC, k * dy * SC); }
    X.restore();
    // 速度线
    const a = clamp(Math.hypot(dx, dy) / 400) * .5;
    for (let i = 0; i < 18; i++) { const y = hash(i + Math.floor(T * 24) * 3) * H, x = hash(i * 7 + Math.floor(T * 24)) * W; rect(x - 300, y, 600 * clamp(Math.abs(dx) / 300), 3, '#fffaf0', a); }
  };
  // 这一帧相机的速度（像素/秒），给拖影用
  L.camVel = (lt, keys) => { const d = 1 / 48, a = L.keys(lt - d, keys), b = L.keys(lt + d, keys); return [(b[0] - a[0]) * b[2] / (2 * d), (b[1] - a[1]) * b[2] / (2 * d)]; };
  // 速度够快才抹：每秒 1500 像素以上开始
  L.autoSmear = (lt, keys) => { const [vx, vy] = L.camVel(lt, keys), k = 1 / 24; const s = Math.max(0, Math.hypot(vx, vy) - 1500) / Math.hypot(vx, vy || 1e-6); L.smear(-vx * k * s, -vy * k * s); };
})();

// ---------- 画风后处理：整层画完再统一改 ----------
(() => {
  const L = window.LIB, POOL = {};
  const cv = (k, w = OW, h = OH) => { if (!POOL[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; POOL[k] = [c, c.getContext('2d', { willReadFrequently: true })]; } return POOL[k]; };
  // 把 fn 画进一张离屏层（沿用当前变换），返回那张 canvas
  L.layer = (key, fn) => {
    const [c, cx] = cv(key), Mt = X.getTransform(), keep = X;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.filter = 'none'; cx.clearRect(0, 0, OW, OH); cx.setTransform(Mt);
    X = cx; try { fn(); } finally { X = keep; }
    return c;
  };
  L.blit = (c, filter = 'none', a = 1, dx = 0, dy = 0, comp = 'source-over') => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.filter = filter; X.globalAlpha = a; X.globalCompositeOperation = comp; X.drawImage(c, dx * SC, dy * SC); X.restore(); };
  // 线稿化：深色描边 → 白线，其余变成淡淡的蓝；wipeX（画面像素）左边保留原色（正在上色）
  L.toLine = (c, wipeX = -1, line = [240, 248, 255]) => {
    const [d, dx] = cv('lineT');
    const g = c.getContext('2d').getImageData(0, 0, OW, OH), p = g.data, wx = wipeX * SC;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] < 10) continue;
      const x = (i / 4) % OW;
      if (x < wx) continue;
      const r = p[i], gg = p[i + 1], b = p[i + 2], lum = r * .3 + gg * .59 + b * .11;
      const red = r > 170 && gg < 110 && b < 100; // 帽子保留红色
      if (red) continue;
      if (lum < 70) { p[i] = line[0]; p[i + 1] = line[1]; p[i + 2] = line[2]; p[i + 3] = 255; }
      else { p[i] = 200; p[i + 1] = 225; p[i + 2] = 255; p[i + 3] = 46; }
    }
    dx.putImageData(g, 0, 0); return d;
  };
  // 像素化 + 减色：f 是一个像素块多大
  L.pixel = (c, f = 8, levels = 5) => {
    const w = Math.ceil(OW / f / SC * SC), h = Math.ceil(OH / f), [s, sx] = cv('pix' + f, Math.ceil(OW / f), Math.ceil(OH / f));
    sx.imageSmoothingEnabled = false; sx.clearRect(0, 0, s.width, s.height); sx.drawImage(c, 0, 0, s.width, s.height);
    if (levels) { const g = sx.getImageData(0, 0, s.width, s.height), p = g.data, q = 255 / (levels - 1); for (let i = 0; i < p.length; i += 4) { p[i] = Math.round(p[i] / q) * q; p[i + 1] = Math.round(p[i + 1] / q) * q; p[i + 2] = Math.round(p[i + 2] / q) * q; p[i + 3] = p[i + 3] > 100 ? 255 : 0; } sx.putImageData(g, 0, 0); }
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false; X.drawImage(s, 0, 0, OW, OH); X.imageSmoothingEnabled = true; X.restore();
  };
  // 老胶片：颗粒、划痕、暗角、闪烁
  L.film = (t, a = 1) => {
    const f = Math.floor(t * 24);
    L.noise(t, .10 * a);
    for (let i = 0; i < 3; i++) if (hash(f * 3 + i) > .55) { const x = hash(f * 7 + i) * W; rect(x, 0, 2 + hash(i + f) * 2, H, hash(f + i * 9) > .5 ? '#fffaf0' : '#1a1814', .35 * a); }
    for (let i = 0; i < 6; i++) if (hash(f * 5 + i * 13) > .8) fill(circP(hash(f + i * 3) * W, hash(f * 2 + i) * H, 2 + hash(i * f) * 5), '#1a1814', .5 * a);
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = rad(OW / 2, OH / 2, OH * .35, OH * .95, [[0, 'rgba(0,0,0,0)'], [1, `rgba(10,8,5,${.65 * a})`]]); X.fillRect(0, 0, OW, OH); X.restore();
  };
  // 光圈：以 (x,y) 为圆心，半径 r 之外涂黑
  L.iris = (x, y, r) => { const p = new Path2D(); p.rect(-50, -50, W + 100, H + 100); p.arc(x, y, Math.max(0, r), 0, TAU); X.fillStyle = '#0d0b09'; X.fill(p, 'evenodd'); };
  // 网点：整屏一层小圆点（漫画印刷）
  L.dots = (c, a, step = 14, r = 3.2, comp = 'multiply') => { X.save(); X.globalAlpha = a; X.globalCompositeOperation = comp; X.fillStyle = c; for (let y = 0; y < H + step; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < W + step; x += step) { X.beginPath(); X.arc(x, y, r, 0, TAU); X.fill(); } X.restore(); };
})();
