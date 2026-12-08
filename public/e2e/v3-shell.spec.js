import { test, expect } from '@playwright/test';

const SCREENS = ['hoje', 'treino', 'dieta', 'assistente', 'voce'];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('__mol_e2e_user', 'true'));
});

test('Mol novo: telas principais sem voltar, sem rolagem lateral e sem erro', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const screen of SCREENS) {
    await page.goto(`/v3/#/${screen}`);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByRole('link', { name: /^Hoje$/ }).and(page.locator('header a'))).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), screen).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test('Mol novo: total de calorias aparece uma vez só', async ({ page }) => {
  await page.goto('/v3/#/hoje');
  await expect(page.getByText(/de 2\.400 kcal/)).toHaveCount(1);
});

test('Mol novo: botão de enviar do assistente fica dentro da tela', async ({ page }) => {
  await page.goto('/v3/#/assistente');
  const send = await page.getByRole('button', { name: 'Enviar' }).boundingBox();
  const width = page.viewportSize().width;
  expect(send.x + send.width).toBeLessThanOrEqual(width);
});

test('Mol novo: modo escuro escolhido em Você vale ao abrir de novo', async ({ page }) => {
  await page.goto('/v3/#/voce');
  await page.getByRole('radio', { name: 'Escuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('Mol novo: no fim da rolagem o botão flutuante não cobre nada', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'No PC a navegação é a barra lateral.');
  await page.goto('/v3/#/voce');
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const fab = await page.getByRole('button', { name: 'Abrir menu' }).boundingBox();
  const last = await page.locator('main .group').last().boundingBox();
  expect(last.y + last.height).toBeLessThanOrEqual(fab.y);
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Dieta' }).click();
  await expect(page.locator('h1')).toHaveText('Dieta');
});
