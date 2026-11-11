// 布景样张
LOOPS.pbsets = t => {
  const i = Math.floor(t);
  X.save(); cam(960, 540, 1);
  if (i === 0) { shopRoom(t, { sun: 1 }); shopBench(t, {}); benchLamp(1720, PB_DESK - 40, 0); }
  if (i === 1) shopFront(t, {});
  if (i === 2) shopFront(t, { weather: 'rain', dk: .2 });
  if (i === 3) shopFront(t, { season: 'winter', dk: .8 });
  if (i === 4) tramInside(t, { season: 'spring' });
  if (i === 5) tramStop(t, { weather: 'rain', dk: .1 });
  if (i === 6) { lakeNight(t, { fw: [[t - .8, 700, 150, 160, '#ffb35c', 3], [t - .3, 1300, 220, 120, '#ff8fa8', 7]], train: .5 }); stall(-300, 860, 260, '#b8463a', 1); }
  if (i === 7) lakeNight(t, { winter: true });
  if (i === 8) platform(t, { pass: [[1, 1]] });
  if (i === 9) { duskSky(0, 1080, {}); tram(960, 800, 1, { pass: [[.3, 'she', 'side'], [.45, 'he', 'side', true]] }); blueBox(500, 1000, 300, { lid: 1, sound: 1 }); woodBox(1400, 1000, 300, {}); }
  X.restore();
  GRADE = duskGrade(1, i === 3 || i === 7 ? .7 : 0);
};
LOOPS.pbsets.len = 10;
LOOPS.pbcast = t => {
  X.save(); cam(960, 540, 1);
  shopRoom(t, { sun: 1 });
  const lit = '#ffc890';
  clawdCel(420, 980, 30, { who: 'he', view: 'front', mouth: 'smile', lit, litK: .8 });
  clawdCel(860, 980, 30, { who: 'she', view: 'q', flip: true, eyes: 'happy', mouth: 'smile', lit, litK: .8 });
  clawdCel(1250, 980, 30, { who: 'he', view: 'side', lit, litK: .8 });
  clawdCel(1620, 980, 30, { who: 'she', view: 'front', eyes: 'sad', mouth: 'flat', lit, litK: .8 });
  X.restore(); GRADE = duskGrade(1, 0);
};
LOOPS.pbcast.len = 1;
LOOPS.hat = t => {
  X.save(); cam(960, 540, 1); tramStop(t, { weather: 'snow', dk: .45 });
  HE(520, 900, 44, { view: 'q', scarf: '#c0503a', hat: '#3f6a5e', night: .3, blush: .3 });
  HE(1000, 900, 44, { view: 'side', scarf: '#c0503a', hat: '#3f6a5e', night: .3 });
  SHE(1460, 900, 44, { who: 'other', view: 'front', noFlower: true, scarf: '#5a7a9a', hat: '#ece4d8', pom: '#9db7d4', night: .3, blush: 0 });
  X.restore(); GRADE = duskGrade(1, .55);
};
LOOPS.hat.len = 1;
