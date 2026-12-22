import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('__mol_e2e_user', 'true');
    localStorage.setItem('mol-consent-at', '1');
  });
});

test.describe('aparelho em inglês', () => {
  test.use({ locale: 'en-US' });
  test('o app abre em inglês e a busca acha pelo nome em inglês', async ({ page }) => {
    await page.goto('/v3/#/treino/rotina/routine-upper');
    await page.getByRole('button', { name: 'Add exercise' }).click();
    await page.getByRole('searchbox').fill('lat pulldown');
    await expect(page.getByRole('dialog').getByText('Lat Pulldown', { exact: true })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  });
});

test('trocar o idioma em Ajustes vale na hora e volta para português', async ({ page }) => {
  await page.goto('/v3/#/voce/ajustes/acessibilidade');
  await page.getByRole('radio', { name: 'Español' }).click();
  await expect(page.getByRole('heading', { name: 'Accesibilidad' })).toBeVisible();
  await page.getByRole('radio', { name: 'Portugués' }).click();
  await expect(page.getByRole('heading', { name: 'Acessibilidade' })).toBeVisible();
});

test('a folha de Termos fecha como as outras', async ({ page }) => {
  await page.goto('/v3/#/voce/ajustes/conta');
  await page.getByRole('button', { name: 'Termos de Uso' }).click();
  const sheet = page.getByRole('dialog', { name: 'Termos de Uso' });
  await expect(sheet.getByText('1. Aceitação')).toBeVisible();
  await sheet.getByRole('button', { name: 'Fechar' }).click();
  await expect(sheet).toBeHidden();
});
