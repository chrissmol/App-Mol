import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('__mol_e2e_user', 'true'); localStorage.setItem('mol-consent-at', '2026-12-09T00:00:00.000Z'); });
});

test('Mol novo: peso e medidas recém-registrados aparecem na hora', async ({ page }) => {
  await page.goto('/v3/#/voce/evolucao/peso');
  await page.getByPlaceholder('Novo peso').fill('81,5');
  await page.waitForTimeout(50);
  await page.getByRole('button', { name: /Registrar|Salvar/ }).first().click();
  await expect(page.getByText('Peso registrado.')).toBeVisible();
  await expect(page.getByText(/81,5 kg/).first()).toBeVisible();
  await page.getByRole('tab', { name: 'Medidas' }).click();
  for (const value of ['80', '79']) {
    await page.getByLabel(/Cintura/).fill(value);
    await page.getByRole('button', { name: /Registrar|Salvar/ }).first().click();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_profile') || '{}').medidasHistorico?.at(-1)?.waist)).toBe(Number(value));
  }
  // A segunda medida não pode apagar a primeira.
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_profile')).medidasHistorico.map(item => item.waist))).toEqual([80, 79]);
});

test('Mol novo: água depois da meia-noite vai para o dia novo, sem copiar o de ontem', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 21, 23, 58) });
  await page.goto('/v3/#/dieta');
  const add = page.getByRole('button', { name: /Somar um copo de água/ });
  const diary = () => page.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_diary') || 'null'));
  await add.click(); await add.click();
  await expect.poll(async () => (await diary())?.aguaMl).toBe(500);
  await page.evaluate(() => localStorage.removeItem('__mol_e2e_diary')); // o dia novo ainda não existe na conta
  await page.clock.setSystemTime(new Date(2026, 11, 22, 0, 3));
  await add.click();
  await expect.poll(async () => { const day = await diary(); return day && [day.data, day.aguaMl]; }).toEqual(['2026-12-22', 250]);
});

test('Mol novo: diário sem internet fica no aparelho e vai para a conta quando ela volta @principal', async ({ page, context }) => {
  await page.goto('/v3/#/dieta');
  const add = page.getByRole('button', { name: /Somar um copo de água/ });
  await expect(add).toBeVisible();
  await context.setOffline(true);
  await add.click();
  await expect(page.getByText(/Sem internet: guardado no aparelho/)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('__mol_e2e_diary'))).toBeNull();
  await context.setOffline(false);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_diary') || 'null')?.aguaMl)).toBe(250);
});

test('Mol novo: treino terminado sem internet entra uma vez só no histórico quando ela volta @principal', async ({ page, context }) => {
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.getByLabel(/Carga em kg da série 1/).fill('80');
  await page.getByLabel(/Repetições da série 1/).fill('10');
  await page.getByRole('button', { name: 'Concluir série 1' }).click();
  await context.setOffline(true);
  await page.getByRole('button', { name: /^Finalizar/ }).click();
  await expect(page.getByRole('dialog', { name: 'Treino concluído' })).toBeVisible();
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_sessions') || '[]').length);
  expect(await saved()).toBe(0);
  await context.setOffline(false);
  await expect.poll(saved).toBe(1);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('mol-pending-sessions')))).toEqual([]);
});

test('Mol novo: cancelar o treino não troca a carga anterior da rotina @principal', async ({ page }) => {
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.getByLabel(/Carga em kg da série 1/).fill('999');
  await page.getByLabel(/Repetições da série 1/).fill('1');
  await page.getByRole('button', { name: 'Concluir série 1' }).click();
  await page.getByRole('button', { name: /Cancelar treino/ }).first().click();
  await page.getByRole('dialog').or(page.getByRole('alertdialog')).getByRole('button', { name: 'Cancelar treino' }).click();
  await expect(page.getByRole('heading', { name: 'Upper' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('mol-workout-routines-e2e-user')).routines[0].exercicios[0].series[0].anteriorKg)).toBe('');
});

test('Mol novo: com rede lenta, começar o treino não pergunta se quer retomar ele mesmo', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('__mol_e2e_latency', '1200'));
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('button', { name: 'Concluir série 1' })).toBeVisible();
  await page.waitForTimeout(1800);
  await expect(page.getByRole('dialog', { name: 'Retomar treino?' })).toHaveCount(0);
});

test('Mol novo: Começar antes de a conta responder retoma o treino interrompido, sem apagar as séries @principal', async ({ page }) => {
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.getByLabel(/Carga em kg da série 1/).fill('93');
  await page.getByLabel(/Repetições da série 1/).fill('7');
  await page.getByRole('button', { name: 'Concluir série 1' }).click();
  await expect.poll(() => page.evaluate(() => Object.entries(localStorage).find(([key]) => key.startsWith('mol-workout-draft-'))?.[1] || '')).toContain('93');
  await page.evaluate(() => localStorage.setItem('__mol_e2e_latency', '1500'));
  await page.goto('/v3/?novo=1#/treino');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByLabel(/Carga em kg da série 1/)).toHaveValue('93');
  await expect(page.getByRole('button', { name: /série 1$/ }).and(page.locator('[aria-pressed="true"]'))).toBeVisible();
});

test('Mol novo: água somada no Hoje sem internet fica guardada e chega na conta @principal', async ({ page, context }) => {
  await page.goto('/v3/#/hoje');
  const add = page.getByRole('button', { name: /copo de água/ });
  await expect(add).toBeVisible();
  const water = () => page.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_diary') || 'null')?.aguaMl);
  await add.click();
  await expect.poll(water).toBe(250);
  await context.setOffline(true);
  await add.click();
  await expect(page.getByText(/Sem internet: guardado no aparelho/)).toBeVisible();
  await expect(page.getByText(/0,5 ?L? de/).or(page.locator('.water .big', { hasText: '0,5' })).first()).toBeVisible();
  expect(await water()).toBe(250);
  await context.setOffline(false);
  await page.reload();
  await expect.poll(water).toBe(500);
});

test('Mol novo: treino feito num aparelho aparece no outro, sem repetir @principal', async ({ page, browser }) => {
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.getByLabel(/Carga em kg da série 1/).fill('77');
  await page.getByLabel(/Repetições da série 1/).fill('9');
  await page.getByRole('button', { name: 'Concluir série 1' }).click();
  await page.getByRole('button', { name: /^Finalizar/ }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_sessions') || '[]').length)).toBe(1);
  // No simulado a "conta" são as chaves __mol_e2e_*: o segundo aparelho recebe só elas, sem nada guardado dele.
  const account = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('__mol_e2e_'))));
  const other = await browser.newContext({ viewport: page.viewportSize(), locale: 'pt-BR' });
  await other.addInitScript(data => { if (!localStorage.getItem('__mol_e2e_user')) { Object.entries(data).forEach(([key, value]) => localStorage.setItem(key, value)); localStorage.setItem('mol-consent-at', '2026-12-09T00:00:00.000Z'); } }, account);
  const second = await other.newPage();
  await second.goto('/v3/#/voce/historico');
  await expect(second.getByText('1 série · 693 kg')).toBeVisible(); // 77 kg x 9
  await second.goto('/v3/#/treino');
  await expect(second.getByRole('button', { name: 'Começar' })).toBeVisible();
  expect(await second.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_sessions')).length)).toBe(1);
  await other.close();
});

test('Mol novo: erro na tela é registrado para o Admin, sem e-mail de quem usa', async ({ page }) => {
  await page.goto('/v3/#/hoje');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_client_errors') || '[]').map(([, row]) => row));
  // O registro liga depois da conta; repete o erro até ele ser guardado.
  await expect.poll(async () => { await page.evaluate(() => setTimeout(() => { throw new Error('falha de teste'); })); return (await saved()).length; }).toBeGreaterThan(0);
  const [error] = await saved();
  expect(error.message).toContain('falha de teste');
  expect(error.mode).toBe('navegador');
  expect(error).not.toHaveProperty('email');
  expect(error.page).toBe('/v3/#/hoje');
});
