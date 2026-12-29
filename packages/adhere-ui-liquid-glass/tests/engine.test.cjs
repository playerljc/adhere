const assert = require('node:assert/strict');
const test = require('node:test');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { LiquidGlassProvider } = require('../lib');
const { useGlassTokens } = require('../lib/theme/context');
const { SPRINGS, MIRROR, COHESION, resolvePhysics, stepSpring, rubberBand, smooth } =
  require('../lib/liquid-glass/engine');
const { resolveFace, resolveOptics, faceOf, tuneFace, FROSTED } = require('../lib/liquid-glass/glass-surface');
const { createAdapting } = require('../lib/liquid-glass/glass-adapt');
const { createTabBarMotion } = require('../lib/liquid-glass/glass-tab-bar-motion');
const { resolveGather, gatherPage } = require('../lib/liquid-glass/glass-gather');
const { sweepPage } = require('../lib/liquid-glass/glass-sweep');
const { tunedWave, duration, waveFront, makeParticles, lightStyle, particleAt } =
  require('../lib/liquid-glass/glass-wave-model');

test('视图按所属组件合并主题，渲染层覆盖单个字段时保留同组参数，兄弟作用域相互隔离', () => {
  const values = [];
  function Read() {
    const button = useGlassTokens('GlassButton');
    const layer = useGlassTokens('GlassLayer', undefined, button);
    values.push({ id: layer.scopeId, mode: layer.mode, ...resolvePhysics(layer.glassPhysics) });
    return null;
  }
  const h = React.createElement;
  const outer = {
    token: { glassPhysics: { springs: { press: { omega: 25, zeta: 0.4 } }, light: { on: false } } },
    components: { GlassButton: { glassPhysics: { springs: { press: { omega: 36 } } } } },
  };
  const inner = {
    token: { mode: 'dark', glassPhysics: { light: { on: true } } },
    components: { GlassLayer: { glassPhysics: { springs: { press: { zeta: 0.7 } } } } },
  };
  renderToStaticMarkup(h(LiquidGlassProvider, { theme: outer },
    h(Read), h(LiquidGlassProvider, { theme: inner }, h(Read)),
    h(LiquidGlassProvider, { theme: { inherit: false } }, h(Read)), h(Read)));
  const [outside, inside, independent, sibling] = values;
  assert.ok(outside.id && inside.id);
  assert.notEqual(outside.id, inside.id);
  assert.equal(inside.mode, 'dark');
  assert.equal(outside.light.on, false);
  assert.equal(inside.light.on, true);
  assert.deepEqual(outside.springs.press, { omega: 36, zeta: 0.4 });
  assert.deepEqual(inside.springs.press, { omega: 36, zeta: 0.7 });
  assert.deepEqual(independent.springs, SPRINGS);
  assert.deepEqual(outside, sibling);
});

test('异常值回退、倒置阈值恢复有序、合法零值生效且共享默认值不变', () => {
  const a = resolvePhysics({
    springs: { press: { omega: 69 } },
    mirror: { under: 0.9, underFull: 0.18 },
    cohesion: { reachMin: 99, reachMax: 20 },
    light: { sizeMin: 200, sizeMax: 1 },
  });
  const b = resolvePhysics({
    springs: { press: { omega: NaN, zeta: 0 } },
    pull: { release: Infinity, resistance: 0 },
    glow: { hold: 0 },
  });
  assert.equal(a.springs.press.omega, 69);
  assert.ok(a.mirror.underFull > a.mirror.under);
  assert.equal(a.cohesion.reachMax, 99);
  assert.equal(a.light.sizeMax, 200);
  assert.deepEqual(b.springs.press, { omega: 16, zeta: 0.05 });
  assert.equal(b.pull.release, 0.5);
  assert.equal(b.glow.hold, 0);
  assert.equal(rubberBand(30, 20, b.pull.resistance), 0);
  assert.equal(smooth(0, 0, 0), 1);
  assert.equal(SPRINGS.press.omega, 16);
  assert.equal(MIRROR.underFull, 0.24);
  assert.equal(COHESION.reachMax, 6);
});

test('弹簧在欠阻尼、临界阻尼、过阻尼和非法输入下均能反向并收敛', () => {
  for (const zeta of [0, 0.35, 1, 1.01, 2, NaN, Infinity]) {
    const position = { x: 0, v: 0 };
    const spring = { omega: 16, zeta };
    for (let frame = 0; frame < 5; frame++) stepSpring(position, 80, spring, 1 / 60);
    assert.ok(position.x > 0);
    for (let frame = 0; frame < 1400; frame++) {
      if (!stepSpring(position, -10, spring, 1 / 60)) break;
      assert.ok(Number.isFinite(position.x) && Number.isFinite(position.v));
    }
    assert.deepEqual(position, { x: -10, v: 0 });
  }
});

test('切换标签时更换主题保留位置，新的放大倍率立即生效并停止逐帧绘制', () => {
  let tokens = { glassPhysics: { tabBar: { near: 0, magnify: 0.27, settle: { response: 0, damping: 0 } } } };
  const size = { w: 260, h: 50, slots: [{ x: 60, w: 100 }, { x: 190, w: 100 }] };
  const bar = createTabBarMotion(size, 0, () => tokens);
  assert.equal(bar.step(1 / 60).magnify, 0.27);
  bar.select(1);
  const moved = bar.step(1 / 60);
  assert.ok(Number.isFinite(moved.lens.x) && moved.lens.x !== 60);
  tokens = { glassPhysics: { tabBar: { magnify: 0.42 } } };
  let frame = bar.step(0);
  assert.equal(frame.magnify, 0.42);
  assert.equal(frame.lens.x, moved.lens.x);
  for (let i = 0; i < 600 && frame.moving; i++) frame = bar.step(1 / 60);
  assert.equal(frame.moving, false);
  assert.equal(frame.lens.x, 190);
});

test('表面亮暗参数和显式光学值优先，适应速度为零时不会产生非法数值', () => {
  const theme = resolveFace({
    frosted: { dark: { gamma: 0 }, frost: 8 },
    panelDark: { controls: { color: '#ff0000' } },
  });
  assert.equal(theme.FROSTED.frost, 8);
  assert.equal(FROSTED.frost, 10);
  assert.ok(theme.FROSTED.dark.gamma > 0);
  assert.deepEqual(theme.PANEL_DARK.controls.rgb, [1, 0, 0]);
  const face = faceOf('frosted', 150, 48, true, false, 0.5, theme);
  const optics = resolveOptics({
    glassRefraction: 1.75, glassShadow: 0,
    optics: { borderAlpha: 0.3, bendMode: 'bezel' },
  }, { borderAlpha: 0.7 });
  assert.equal(optics.refraction, 3.5);
  assert.equal(optics.borderAlpha, 0.7);
  assert.equal(resolveOptics({}, { bendMode: 'bezel', refraction: -2 }).refraction, -2);
  tuneFace(face, optics, 12);
  assert.equal(face.frost, 12);
  assert.equal(face.shadow.alpha, 0);
  assert.equal(FROSTED.shadow.control.alpha, 0.012);
  const adapting = createAdapting(true, false, { settle: { clear: 0, fade: 0, hold: 0 } });
  for (const luma of [0.95, 0.05]) {
    adapting.read({ luma, contrast: 0, bright: luma, detail: 0.35 });
    for (let i = 0; i < 120 && adapting.step(1 / 60, false); i++) {}
    assert.equal(adapting.step(1 / 60, false), false);
    adapting.apply(face);
    assert.ok(Number.isFinite(face.dim) && Number.isFinite(face.frost));
  }
});

test('聚拢时长以毫秒计，关闭动效不依赖浏览器或 WebGL，也不提前触发路由', () => {
  const gather = resolveGather({
    glassPhysics: { gather: { run: 0, release: 2000, tight: -1, in: 0, reach: Infinity } },
  });
  assert.equal(gather.run, 1);
  assert.equal(gather.release, 2000);
  assert.equal(gather.in, 0);
  assert.ok(gather.tight > 0 && Number.isFinite(gather.reach));
  const at = { x: 1, y: 1 };
  const tokens = { motion: false };
  assert.equal(gatherPage(at, { glassTokens: tokens }), null);
  assert.equal(sweepPage({ at, work: Promise.resolve(), change: () => assert.fail() }, tokens), false);
});

test('各方向波形保留负时序，限制粒子分配，传播和粒子坐标保持有限', () => {
  for (const type of ['center', 'horizontal', 'vertical']) {
    const wave = tunedWave(type, {
      travel: 0, anticipation: 0, linger: -0.7, particleCount: 1e10, particleLife: NaN, blurBehind: -1,
    });
    assert.equal(wave.linger, -0.7);
    assert.ok(duration(wave) > 0 && wave.travel > 0);
    const particles = makeParticles(wave);
    assert.equal(particles.length, 1024);
    assert.equal(lightStyle(wave, { colour: 0 }).strength, 0);
    const source = { x: 0, y: 0, w: 8, h: 10 };
    for (const time of [0, 0.5, 1]) {
      const front = waveFront(time, source, 600, 400, wave);
      const spot = particleAt(particles[0], front, source, wave);
      for (const [key, value] of [...Object.entries(front), ...Object.entries(spot)]) {
        if (typeof value === 'number') assert.ok(Number.isFinite(value), key);
      }
    }
  }
});
