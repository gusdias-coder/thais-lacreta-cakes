import { test, expect, devices } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const base = '/thais-lacreta-cakes/';
const routes = [
  '',
  'portfolio/',
  'inspiracoes/',
  'orcamento/',
  'guia/',
  'perguntas-frequentes/',
  'atelier/',
  '404.html',
];
const dir = process.env.EVIDENCE || 'test-results/evidence';
const write = (name, data) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + '/' + name + '.json', JSON.stringify(data, null, 2));
};
const errors = new WeakMap();
test.beforeEach(async ({ page }) => {
  const issues = [];
  errors.set(page, issues);
  page.on('pageerror', (e) => issues.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(msg.text().slice(0, 150));
  });
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push(r.url());
  });
  page.on('request', (req) => {
    if (/^https?:/.test(req.url()) && !req.url().startsWith('http://127.0.0.1:4383/'))
      issues.push(req.url());
  });
});
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]));
const go = async (page, route = '') => {
  await page.goto(base + route);
  await page.evaluate(() => document.fonts.ready);
};
const shot = async (page, name) => {
  await page.screenshot({ path: dir + '/' + name + '.png', scale: 'css', animations: 'disabled' });
};
const fit = async (page) =>
  page.evaluate(() => {
    const bad = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('body');
    for (const el of document.querySelectorAll('h1,h2,h3,button,p,input,summary,a,dd,pre')) {
      const r = el.getBoundingClientRect();
      if (
        !r.width ||
        el.closest('.horizon__track,.sr-only,.skip-link,[aria-hidden=true],.mobile-menu') ||
        el.matches('.sr-only')
      )
        continue;
      if (r.right > innerWidth + 2 || r.left < -2) bad.push(el.outerHTML.slice(0, 90));
    }
    return bad;
  });
for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
  test('rotas ' + width, async ({ page, browserName, browser }) => {
    await page.setViewportSize({ width, height: width <= 360 ? 640 : width <= 430 ? 844 : 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const rows = [];
    for (const route of routes) {
      await go(page, route);
      const scan = await page.evaluate(async () => {
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = 'eager';
            return img.decode().catch(() => {});
          }),
        );
        return {
          h1: document.querySelectorAll('h1').length,
          demo: document.querySelector('.demo-bar')?.innerText.includes('Pexels'),
          robots: document.querySelector('meta[name=robots]')?.content,
          canonical: document.querySelector('[rel=canonical]')?.href,
          og: document.querySelector('meta[property="og:url"]')?.content,
          json: JSON.parse(document.querySelector('[type="application/ld+json"]').textContent).url,
          broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
          links: [...document.links]
            .filter((a) => a.origin === location.origin)
            .map((a) => a.pathname + a.hash),
          ids: [...document.querySelectorAll('[id]')].map((el) => el.id),
          reduced:
            !document.querySelector('.is-pinned') &&
            getComputedStyle(document.querySelector('.veil')).display === 'none',
          externalSend: !!document.querySelector('a[href*="wa.me"],a[href*="whatsapp"]'),
        };
      });
      const target = 'https://gusdias-coder.github.io' + base + route;
      const overflow = await fit(page);
      expect.soft(overflow, route).toEqual([]);
      expect
        .soft(scan, route)
        .toMatchObject({
          h1: 1,
          demo: true,
          robots: expect.stringContaining('noindex'),
          canonical: target,
          og: target,
          json: target,
          broken: [],
          reduced: true,
          externalSend: false,
        });
      if (!route && width <= 430) {
        const box = await page.locator('.hero__actions .btn').boundingBox();
        expect.soft(box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height);
      }
      if (
        browserName === 'chromium' &&
        [390, 1440].includes(width) &&
        ['portfolio/', 'orcamento/'].includes(route)
      ) {
        await page
          .locator(route === 'portfolio/' ? '.filters' : '.quote-sheet')
          .evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().y + scrollY - 94));
        await shot(page, route.slice(0, -1) + '-' + width);
      }
      rows.push({ route, overflow, ...scan });
    }
    const links = new Set(rows.flatMap((r) => r.links));
    const broken = [...links].filter((link) => {
      const [path, id] = link.split('#');
      return !rows.some((r) => base + r.route === path && (!id || r.ids.includes(id)));
    });
    expect.soft(broken).toEqual([]);
    write(browserName + '-' + width, {
      version: browser.version(),
      width,
      links: links.size,
      broken,
      issues: errors.get(page),
      routes: rows.map(({ links, ids, ...r }) => r),
    });
  });
}
test('acessibilidade', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const results = [];
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await go(page, route);
      const { violations, incomplete } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      results.push({
        width,
        route,
        incomplete: incomplete.map((r) => r.id),
        violations: violations.map((v) => [
          v.id,
          v.impact,
          v.nodes.map((n) => [n.target, n.failureSummary]),
        ]),
      });
      write('axe-' + browserName, results);
      expect
        .soft(
          violations.map((v) => v.id),
          route,
        )
        .toEqual([]);
    }
  }
});

test('menu, teclado, filtros e ampliação', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await go(page);
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  const toggle = page.locator('[data-menu-toggle]');
  await toggle.press('Enter');
  await expect(page.locator('[data-menu-close]')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('.mobile-menu__foot a')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.locator('.mobile-menu__nav a[href$="/portfolio/"]').click();
  await page.locator('[data-only-saved]').click();
  await expect(page.locator('[data-portfolio-empty]')).toBeVisible();
  await page.locator('[data-portfolio-clear-empty]').click();
  await page.locator('[data-filter-value=fatias]').click();
  await page.locator('[data-filter-value=minimalista]').click();
  await expect(page.locator('[data-portfolio-empty]')).toBeVisible();
  await page.locator('[data-portfolio-clear]').click();
  await page.locator('[data-filter-value=casamento]').click();
  const opener = page.locator('[data-lightbox-open]').first();
  await opener.press('Enter');
  await expect(page.locator('[data-lightbox]')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-lightbox-counter]')).toHaveText('02 / 05');
  await page.keyboard.press('ArrowLeft');
  await page.locator('[data-zoom]').click();
  expect(
    await page.locator('[data-lightbox-frame]').evaluate((e) => e.scrollWidth > e.clientWidth),
  ).toBeTruthy();
  await page.locator('[data-zoom]').click();
  await page.locator('[data-lightbox-save]').click();
  await expect(page.locator('[data-lightbox-save]')).toHaveAttribute('aria-pressed', 'true');
  if (browserName === 'webkit') {
    await page.locator('.lightbox__body').evaluate((el) => (el.scrollTop = 0));
    await shot(page, 'ampliacao-webkit');
  }
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await page.locator('[data-only-saved]').click();
  await expect(page.locator('[data-work]:visible')).toHaveCount(1);
  await go(page, 'inspiracoes/');
  await expect(page.locator('[data-remove-inspiration]')).toHaveCount(1);
  await page.locator('[data-insp-tab=fatias]').click();
  await expect(page.locator('[data-insp-card]:visible')).toHaveCount(2);
  await page.locator('[data-remove-inspiration]').click();
  await expect(page.locator('[data-saved-panel]')).toBeHidden();
  await go(page, 'perguntas-frequentes/');
  const faq = page.locator('.faq-item').nth(1);
  await faq.locator('summary').press('Enter');
  await expect(faq).toHaveAttribute('open', '');
});

test('movimento, trilho, redimensionamento', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await go(page);
  const track = page.locator('[data-horizon-track]');
  await expect(page.locator('.horizon')).toHaveClass(/is-pinned/);
  await page
    .locator('.horizon')
    .evaluate((el) =>
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 73, behavior: 'instant' }),
    );
  await track.evaluate((t) => t.focus({ preventScroll: true }));
  await expect.poll(() => track.evaluate((e) => e.scrollLeft)).toBeLessThan(3);
  await track.press('ArrowRight');
  await expect.poll(() => track.evaluate((e) => e.scrollLeft)).toBeGreaterThan(50);
  await page.waitForTimeout(900);
  await page.locator('[data-horizon-prev]').click();
  await expect.poll(() => track.evaluate((e) => e.scrollLeft)).toBeLessThan(3);
  await page.evaluate(() => {
    const el = document.querySelector('.horizon');
    scrollTo({
      top: el.getBoundingClientRect().top + scrollY + el.offsetHeight - innerHeight + 35,
      behavior: 'instant',
    });
  });
  await expect(page.locator('[data-horizon-counter]')).toHaveText('05 / 05');
  if (browserName === 'chromium') await shot(page, 'trilho-1440');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.horizon')).not.toHaveClass(/is-pinned/);
  await page.setViewportSize({ width: 360, height: 640 });
  await track.evaluate((e) => (e.scrollLeft = 0));
  await page.locator('[data-horizon-next]').click();
  await expect.poll(() => track.evaluate((e) => e.scrollLeft)).toBeGreaterThan(50);
});

test('pedido completo e privacidade', async ({ page, context, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await go(page, 'portfolio/');
  const saves = page.locator('[data-work] [data-save-inspiration]');
  for (const button of await saves.all()) await button.click();
  await page.reload();
  await expect(page.locator('[data-work] [aria-pressed=true]')).toHaveCount(10);
  await go(page, 'orcamento/');
  const click = (sel) => page.locator(sel).click();
  const select = (sel) => click('label:has(' + sel + ')');
  const next = () => click('.is-active [data-next]');
  const error = async (field) => expect(page.locator('[data-error-for="' + field + '"]')).toBeVisible();
  const step = async (n) => {
    await expect(page.locator('[data-step="' + n + '"]')).toHaveClass(/is-active/);
    expect.soft(await fit(page)).toEqual([]);
  };
  await next();
  await error('occasion');
  await expect(page.locator('[name=occasion]').first()).toBeFocused();
  await select('[value=casamento]');
  await page.fill('#quote-date', '2010-01-01');
  await next();
  await error('date');
  await select('[data-no-date]');
  await next();
  await step(2);
  await page.fill('#quote-city', 'São Paulo');
  for (const n of ['0', '-1', '2.5', '100001']) {
    await page.fill('#quote-guests', n);
    await next();
    await error('guests');
  }
  await page.fill('#quote-guests', '120');
  await next();
  await step(3);
  await next();
  await error('styles');
  await select('[value=nao_sei]');
  await select('[name=styles][value=floral]');
  await expect(page.locator('[value=nao_sei]')).not.toBeChecked();
  await select('[value=marfim]');
  await select('[value=outras]');
  await page.fill('#custom-color', 'Azul teste');
  await select('[value=sem_preferencia]');
  await page.locator('label:has([name=flavors])').first().click();
  await expect(page.locator('[value=sem_preferencia]')).not.toBeChecked();
  await page.fill('#quote-restrictions', 'Restrição fictícia');
  await next();
  await step(4);
  await expect(page.locator('[data-quote-remove-ref]')).toHaveCount(10);
  await click('[data-quote-add-ref=fatia-em-camadas]');
  await expect(page.locator('[data-quote-remove-ref]')).toHaveCount(9);
  await click('[data-quote-add-ref=fatia-em-camadas]');
  await page.fill('#quote-other-references', 'Detalhe fictício');
  await select('[data-extra-check=doces]');
  await select('[data-extra-check=fatias]');
  await page.fill('#extra-qty-doces', '0');
  await next();
  await error('extra-doces');
  await page.fill('#extra-qty-doces', '45');
  await next();
  await step(5);
  await next();
  await error('name');
  await page.fill('#quote-name', 'Pessoa fictícia');
  for (const value of ['a@b', '123', 'abc11987654321']) {
    await page.fill('#quote-contact', value);
    await next();
    await error('contact');
  }
  await page.fill('#quote-contact', 'teste@example.invalid');
  await page.fill('#quote-observations', 'Observação fictícia');
  await next();
  await step(6);
  const output = page.locator('[data-quote-output]');
  for (const word of [
    'três andares',
    'Fatia em camadas',
    'Flores de açúcar em close',
    'Azul teste',
    'evento 2026',
    'aprox. 45',
    'quantidade a definir',
    'teste@example.invalid',
  ])
    await expect(output).toContainText(word);
  await expect(page.locator('[data-whatsapp]')).toBeHidden();
  expect(await page.locator('[data-whatsapp]').getAttribute('href')).toBeNull();
  await click('[data-edit-step="2"]');
  await page.fill('#quote-guests', '125');
  await next();
  await step(6);
  await expect(output).toContainText('125 convidados');
  const tab = await context.newPage();
  await go(tab, 'portfolio/');
  await tab.locator('[data-work] [data-save-inspiration]').first().click();
  await expect(output).not.toContainText('três andares');
  await tab.close();
  await page.bringToFront();
  const summary = await output.innerText();
  await click('[data-copy-quote]');
  await expect(page.locator('[data-quote-feedback]')).toContainText(/copiada|selecionado/);
  const feedback = await page.locator('[data-quote-feedback]').innerText();
  expect.soft(feedback).toMatch(/copiada|selecionado/);
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await click('[data-copy-quote]');
    await expect(page.locator('[data-quote-feedback]')).toContainText('copiada');
    expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r', '')).toBe(
      summary,
    );
  }
  const download = page.waitForEvent('download');
  await click('[data-download-quote]');
  expect(fs.readFileSync(await (await download).path(), 'utf8')).toBe(summary);
  write('pedido-' + browserName, { copy: feedback, download: true, edit: true, favorites: true });
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(
    /fictí|example|Azul teste/i,
  );
  await page.reload();
  await step(4);
  for (const sel of [
    '#quote-name',
    '#quote-contact',
    '#quote-observations',
    '#quote-restrictions',
    '#quote-other-references',
    '#custom-color',
  ])
    await expect(page.locator(sel)).toHaveValue('');
  await expect(page.locator('#quote-guests')).toHaveValue('125');
  await expect(page.locator('[data-quote-remove-ref]')).toHaveCount(9);
  await click('[data-draft-banner] [data-quote-reset]');
  await click('[data-confirm-reset]');
  await step(1);
  expect(await page.evaluate(() => localStorage.getItem('tlc.preview.quote.v1'))).toBeNull();
});

test('toque e orçamento sem armazenamento', async ({ browserName, browser }) => {
  const phone = await browser.newContext({
    ...(browserName === 'webkit' ? devices['iPhone 13'] : {}),
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: browserName !== 'firefox',
    locale: 'pt-BR',
    reducedMotion: 'reduce',
  });
  const page = await phone.newPage();
  const problems = [];
  page.on('pageerror', (err) => problems.push(err.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Armazenamento bloqueado no teste');
      },
    });
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    document.execCommand = () => false;
  });
  await go(page);
  if (browserName === 'webkit') {
    await page.locator('.hero img').evaluate((img) => img.decode());
    await shot(page, 'iphone-13-webkit');
  }
  await page.tap('[data-menu-toggle]');
  await page.tap('.mobile-menu__nav a[href$="/portfolio/"]');
  await page.locator('[data-lightbox-open]').first().tap();
  await page.tap('[data-lightbox-next]');
  await expect(page.locator('[data-lightbox-counter]')).toHaveText('02 / 10');
  await page.locator('[data-lightbox-frame]').evaluate((el) => {
    // WebKit não expõe um construtor Touch. Exercitar o handler com coordenadas sintéticas.
    const fire = (type, key, x) => {
      const ev = new Event(type, { bubbles: true });
      Object.defineProperty(ev, key, { value: [{ clientX: x, clientY: 150 }] });
      el.dispatchEvent(ev);
    };
    fire('touchstart', 'touches', 270);
    fire('touchend', 'changedTouches', 70);
  });
  await expect(page.locator('[data-lightbox-counter]')).toHaveText('03 / 10');
  await page.tap('[data-lightbox-close]');
  await go(page, 'orcamento/');
  await expect(page.locator('[data-storage-warning]')).toBeVisible();
  const next = () => page.tap('.is-active [data-next]');
  await page.tap('label:has([value=aniversario])');
  await page.fill('#quote-date', '2035-12-20');
  await next();
  await page.fill('#quote-city', 'São Paulo');
  await page.fill('#quote-guests', '60');
  await next();
  await page.tap('label:has([value=nao_sei])');
  await next();
  await page.tap('[data-quote-add-ref=classico-tres-andares]');
  await expect(page.locator('[data-quote-remove-ref]')).toHaveCount(1);
  await next();
  await page.tap('.is-active [data-prev]');
  await next();
  await page.fill('#quote-name', 'Teste local');
  await page.fill('#quote-contact', '(11) 90000-0000');
  await next();
  await expect(page.locator('[data-quote-output]')).toContainText('20/12/2035');
  await page.tap('[data-copy-quote]');
  await expect(page.locator('[data-quote-feedback]')).toContainText('selecionado');
  expect(await page.evaluate(() => window.getSelection().toString())).toContain('Teste local');
  expect(problems).toEqual([]);
  await phone.close();
});
test('recursos e imagens responsivas', async ({ page, request }) => {
  const assets = new Set([base + 'robots.txt', base + 'favicon.svg', base + 'og-preview.jpg']);
  for (const route of routes) {
    await go(page, route);
    const found = await page.evaluate(() =>
      [...document.querySelectorAll('[srcset]')].flatMap((el) =>
        el
          .getAttribute('srcset')
          .split(',')
          .map((entry) => entry.trim().split(' ')[0]),
      ),
    );
    found.forEach((path) => assets.add(path));
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toBe('https://gusdias-coder.github.io' + base + 'og-preview.jpg');
  }
  const list = Array.from(assets);
  for (let i = 0; i < list.length; i += 12)
    await Promise.all(
      list.slice(i, i + 12).map(async (path) => {
        expect(path).toMatch(/^\/thais-lacreta-cakes\//);
        const res = await request.get(path);
        expect(res.status(), path).toBe(200);
        await res.dispose();
      }),
    );
  console.log('Recursos e variantes', assets.size);
});
