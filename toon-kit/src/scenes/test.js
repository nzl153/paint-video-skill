// 样张：街景、定格卡
(() => {
  const { A, B, Cc } = window.CAST, S = window.STREET, L = window.LIB;
  const spots = [S.LOC.bench, S.LOC.wall, S.LOC.hydrant, S.LOC.shop];
  LOOPS.street = t => {
    BLOOM = 0; const cx = spots[Math.min(3, Math.floor(t))] + 100, cy = 560;
    push(); cam(cx, cy, 1); S.draw(cx, cy, t); pop();
  };
  LOOPS.street.len = 4;
  LOOPS.fz = t => {
    BLOOM = 0; const cx = S.LOC.bench + 200, cy = 560;
    const scene = at => { push(); cam(cx, cy, 1); S.draw(cx, cy, t); toon(B, S.LOC.bench + 260, S.GY - 160, 40, { view: 'side', dir: 1, lean: .9, legN: [-40, -60], legF: [-60, -95], armN: [150, 160], armF: [130, 150], handN: 'open', handF: 'open', expr: 'shock', look: [1, -.5], noCap: true, ph: .3 }); L.cap(S.LOC.bench + 560, S.GY - 420, 30, .4); pop(); };
    const hero = () => { push(); cam(cx, cy, 1); toon(B, S.LOC.bench + 260, S.GY - 160, 40, { view: 'side', dir: 1, lean: .9, legN: [-40, -60], legF: [-60, -95], armN: [150, 160], armF: [130, 150], handN: 'open', handF: 'open', expr: 'shock', look: [1, -.5], noCap: true, ph: .3 }); pop(); };
    L.freeze(t, .5, scene, hero, { name: '斑仔', col: ['#f4c35a', '#e2553f'], bg: ['#f3c55c', '#f6d47e'], cx: 1000, cy: 400, nx: 1350, ny: 820 });
  };
  LOOPS.fz.len = 3;
})();
