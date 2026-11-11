// 质感试验：春景里跑一段
(() => {
  const SPEED = 620;
  LOOPS.spring = Object.assign(t => {
    LAMP.scroll = 3000 + SPEED * t; LAMP.fire = 1;
    interior(SPRING, c => {
      const cx = LAMP.scroll;
      quad(c, cx - 330, GY + 6, 4.3, HORSE, { ph: t * 2.3, rider: {} });
      quad(c, cx + 760, GY + 6, 3.5, DEER, { ph: t * 1.9 + .3, gait: 'bound' });
    });
  }, { len: 8 });
})();
