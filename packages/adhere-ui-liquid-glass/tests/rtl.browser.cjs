const assert = require('node:assert/strict');

// 接收已打开示例站点的 Playwright Page，允许复用宿主的浏览器和依赖。
async function checkDirection(page) {
  const selector = page.locator('select[aria-label="示例方向"]');
  const cssDirection = (element) => element.evaluate((el) => getComputedStyle(el).direction);
  const visit = async (id) => {
    await page.evaluate((name) => {
      window.location.hash = name;
    }, id);
    const root = page.locator('main[data-example="' + id + '"]');
    await root.locator('.lg-lab, .lg-stage').first().waitFor();
    return root;
  };
  const host = await visit('LiquidGlassProvider');
  const samples = host.locator('.lg-direction-sample');
  const settings = host.locator('.lg-direction-settings');
  const language = settings.getByLabel('方向示例语言');
  const documentSettings = () =>
    page.evaluate(() => [
      document.documentElement.dir,
      document.body.dir,
      document.documentElement.style.fontSize,
    ]);
  const before = await documentSettings();
  const expectDirections = async (...expected) => {
    await page.waitForFunction(
      (dirs) =>
        Array.from(
          document.querySelectorAll('.lg-direction-sample'),
          (node) => node.dataset.direction,
        ).join() === dirs.join(),
      expected,
    );
    assert.deepEqual(
      await samples.evaluateAll((items) =>
        items.map((item) => getComputedStyle(item.querySelector('input')).direction),
      ),
      expected,
    );
  };
  await selector.selectOption('');
  await language.selectOption('ar_EG');
  await settings.getByLabel('Antd 方向').selectOption('ltr');
  await expectDirections('ltr', 'rtl', 'ltr');
  const input = samples.first().getByLabel('继承输入');
  await input.fill('مرحبا 2026');
  await settings.getByLabel('语言优先').check();
  await expectDirections('rtl', 'rtl', 'ltr');
  await settings.getByLabel('深色主题').check();
  await settings.getByLabel('紧凑布局').check();
  await settings.getByLabel('尺寸模式').selectOption('breakpoints');
  await samples.first().locator('output').filter({ hasNotText: 'px' }).waitFor();
  assert.equal(await samples.first().getAttribute('data-mode'), 'dark');
  assert.equal(await input.inputValue(), 'مرحبا 2026');
  await settings.getByLabel('滑动确认固定 LTR').check();
  assert.equal(await cssDirection(samples.first().locator('[data-glass-value]')), 'ltr');
  await settings.getByLabel('增加方向容器').check();
  await expectDirections('rtl', 'rtl', 'ltr');
  await language.selectOption('zh_CN');
  await expectDirections('ltr', 'ltr', 'ltr');
  assert.deepEqual(await documentSettings(), before);

  const slider = (await visit('RangeSlider')).getByRole('slider').first();
  const value = async () => Number(await slider.inputValue());
  for (const dir of ['rtl', 'ltr']) {
    await selector.selectOption(dir);
    assert.equal(await cssDirection(slider), dir);
    const start = await value();
    await slider.press('ArrowRight');
    assert.equal(await value(), start + (dir === 'rtl' ? -1 : 1));
    await slider.press('ArrowLeft');
    assert.equal(await value(), start);
  }

  const trigger = (await visit('GlassMenuContent')).getByRole('button', { name: '向上打开' });
  await trigger.click();
  const menu = page.locator('[role="menu"][data-open]').first();
  await menu.waitFor();
  const original = await menu.elementHandle();
  for (const dir of ['ltr', 'rtl', 'ltr']) {
    // 程序化切向，不把焦点移出已打开的浮层。
    await selector.evaluate((el, next) => {
      el.value = next;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, dir);
    await page.waitForFunction(
      ({ panel, anchor, direction }) => {
        const side = direction === 'rtl' ? 'right' : 'left';
        return (
          getComputedStyle(panel).direction === direction &&
          Math.abs(panel.getBoundingClientRect()[side] - anchor.getBoundingClientRect()[side]) < 3
        );
      },
      { panel: original, anchor: await trigger.elementHandle(), direction: dir },
    );
    assert.ok(await original.evaluate((el) => el.isConnected));
  }
  await page.keyboard.press('Escape');
  await menu.waitFor({ state: 'hidden' });

  const sweep = await visit('sweepPage');
  await selector.selectOption('rtl');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    for (const [edge, scene] of [
      ['start', '暮色'],
      ['end', '晴空'],
    ]) {
      await sweep.getByLabel('转场起点').selectOption(edge);
      await sweep.getByRole('button', { name: /^切换到/ }).click();
      await sweep.getByText(scene, { exact: true }).waitFor();
    }
  } finally {
    await page.emulateMedia({ reducedMotion: null });
  }
}

module.exports = checkDirection;

if (require.main === module) {
  (async () => {
    const url = process.argv[2];
    assert.ok(url, '请提供 npm run e2e 的示例地址');
    const { chromium } = require('playwright');
    const browser = await chromium.launch({ channel: 'chrome' });
    try {
      const page = await browser.newPage({ viewport: { width: 1320, height: 920 } });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(url);
      await checkDirection(page);
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  })().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
