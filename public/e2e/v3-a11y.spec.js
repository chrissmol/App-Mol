import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const axeSource = await readFile(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');
const ROUTES = ['hoje', 'treino', 'dieta', 'assistente', 'voce', 'voce/historico', 'voce/progresso', 'voce/evolucao', 'voce/evolucao/peso', 'voce/dados', 'voce/ajustes/aparencia', 'voce/ajustes/acessibilidade', 'voce/ajustes/conta'];

const login = (page, extra = {}) => page.addInitScript(prefs => {
  localStorage.setItem('__mol_e2e_user', 'true');
  localStorage.setItem('mol-consent-at', '2026-12-09T00:00:00.000Z');
  localStorage.setItem('mol-accessibility', JSON.stringify(prefs));
}, extra);

for (const theme of ['light', 'dark']) {
  test(`Mol novo: leitor de tela e contraste sem falha séria em todas as telas (${theme})`, async ({ page }) => {
    await login(page, { theme });
    for (const route of ROUTES) {
      await page.goto(`/v3/#/${route}`);
      await expect(page.locator('h1')).toBeVisible();
      await page.waitForTimeout(400);
      await page.addScriptTag({ content: axeSource });
      const { violations } = await page.evaluate(() => window.axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
      const serious = violations.filter(item => ['serious', 'critical'].includes(item.impact)).map(item => ({ id: item.id, nodes: item.nodes.map(node => node.target.join(' ')) }));
      expect(serious, route).toEqual([]);
    }
  });
}

test('Mol novo: marcar série dá um toque de vibração, e nenhum com a vibração desligada', async ({ page }) => {
  await page.addInitScript(() => { window.__buzz = []; navigator.vibrate = pattern => { window.__buzz.push(pattern); return true; }; });
  await login(page, { vibration: true });
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.getByLabel(/Carga em kg da série 1/).fill('80');
  await page.getByLabel(/Repetições da série 1/).fill('10');
  await page.getByRole('button', { name: 'Concluir série 1' }).click();
  await expect.poll(() => page.evaluate(() => window.__buzz.length)).toBeGreaterThan(0);

  await page.evaluate(() => { localStorage.setItem('mol-accessibility', JSON.stringify({ vibration: false })); window.__buzz = []; });
  await page.getByRole('button', { name: /série 1/ }).first().click();
  expect(await page.evaluate(() => window.__buzz)).toEqual([]);
});

test('Mol novo: texto maior do iPhone aumenta o app junto, sem rolagem lateral', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Só o toque segue o tamanho de texto do sistema.');
  // O Chromium não conhece a fonte do sistema da Apple: simula o Safari com o texto em "XXL" (21 px).
  await page.addInitScript(() => {
    const desc = Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype, 'font');
    Object.defineProperty(CSSStyleDeclaration.prototype, 'font', { configurable: true, get() { return this.__apple ? '-apple-system-body' : desc.get.call(this); }, set(value) { if (value === '-apple-system-body') { this.__apple = true; this.fontSize = '21px'; } else desc.set.call(this, value); } });
  });
  await login(page);
  await page.goto('/v3/#/hoje');
  await expect(page.locator('h1')).toBeVisible();
  const root = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  expect(root).toBeCloseTo(16 * 21 / 17, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
