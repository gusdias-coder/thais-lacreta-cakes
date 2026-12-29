const { chromium } = require('playwright'),
  fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  const [port = '4382', stage = 'depois'] = process.argv.slice(2),
    dir = (process.env.EVIDENCE || 'test-results/evidence') + '/',
    results = [];
  fs.mkdirSync(dir, { recursive: true });
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      deviceScaleFactor: width === 390 ? 2 : 1,
      isMobile: width === 390,
    });
    const session = await page.context().newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 80,
      downloadThroughput: 500000,
      uploadThroughput: 250000,
    });
    await session.send('Emulation.setCPUThrottlingRate', { rate: width === 390 ? 4 : 1 });
    await page.addInitScript(() => {
      window.vitals = { cls: 0, lcp: 0 };
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) vitals.cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          vitals.lcp = e.startTime;
          vitals.element = e.element?.tagName;
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    });
    await page.goto('http://127.0.0.1:' + port + '/thais-lacreta-cakes/');
    await page.waitForTimeout(2700);
    const result = await page.evaluate(() => ({
      ...vitals,
      cta: Math.round(document.querySelector('.hero__actions .btn').getBoundingClientRect().bottom),
      photo: Math.round(document.querySelector('.hero__frame').getBoundingClientRect().top),
      bytes: performance.getEntriesByType('resource').reduce((t, e) => t + e.transferSize, 0),
    }));
    console.log(width, result);
    await page.screenshot({ path: dir + stage + '-' + width + '.png', scale: 'css' });
    if (width === 390) {
      await page.evaluate(() => {
        window.times = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) if (entry.interactionId) times.push(entry.duration);
        }).observe({ type: 'event', durationThreshold: 16, buffered: true });
      });
      for (let i = 0; i < 3; i++) {
        await page.click('[data-menu-toggle]');
        await page.click('[data-menu-close]');
        await page.waitForTimeout(350);
      }
      result.menuEventsMs = await page.evaluate(() => times);
    }
    results.push({ width, ...result });
    await page.close();
  }
  fs.writeFileSync(dir + stage + '.json', JSON.stringify(results, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
