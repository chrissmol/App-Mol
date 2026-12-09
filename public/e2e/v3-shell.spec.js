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

test('Mol novo: modo escuro escolhido em Ajustes vale ao abrir de novo', async ({ page }) => {
  await page.goto('/v3/#/voce');
  await page.getByRole('link', { name: /Aparência/ }).click();
  await expect(page.locator('h1')).toHaveText('Aparência');
  await page.getByRole('radio', { name: 'Escuro', exact: true }).click();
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

test('Mol novo: todos os Ajustes abrem no visual novo, sem ir para a página antiga', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/v3/#/voce');
  for (const name of ['Aparência', 'Acessibilidade', 'Experiência', 'Dispositivo e app', 'Conta']) {
    await page.getByRole('link', { name: new RegExp(`^${name}`) }).click();
    await expect(page.locator('h1')).toHaveText(name);
    expect(page.url()).toContain('/v3/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0);
    await page.getByRole('link', { name: 'Você' }).and(page.locator('header a')).click();
    await expect(page.locator('h1')).toHaveText('Você');
  }
  expect(errors).toEqual([]);
});

test('Mol novo: texto ampliado em Acessibilidade aumenta a fonte', async ({ page }) => {
  await page.goto('/v3/#/voce/ajustes/acessibilidade');
  await page.getByRole('switch', { name: /Texto ampliado/ }).check();
  await expect(page.locator('html')).toHaveAttribute('data-large-text', 'true');
});

test('Mol novo: Sair pede confirmação no alerta novo', async ({ page }) => {
  await page.goto('/v3/#/voce/ajustes/conta');
  await page.getByRole('button', { name: 'Sair desta conta' }).click();
  await expect(page.getByRole('dialog', { name: 'Sair desta conta?' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.locator('h1')).toHaveText('Conta');
});

test('Mol novo: Dieta marca refeição, soma água e adiciona alimento sem sair do visual novo', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/v3/#/dieta');
  await expect(page.locator('h1')).toHaveText('Dieta');
  await page.getByRole('button', { name: /^Comi: Café/ }).click();
  await expect(page.getByRole('button', { name: /^Comi: Café/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /Somar um copo/ }).click();
  await expect(page.getByText('0,25 L')).toBeVisible();
  await page.getByRole('button', { name: /^08:00 Café/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Adicionar alimento' }).click();
  await page.getByRole('searchbox').fill('arroz');
  await page.getByRole('button', { name: /Arroz branco/ }).first().click();
  await page.getByRole('button', { name: 'Adicionar à refeição' }).click();
  await expect(page.getByRole('dialog', { name: 'Café da manhã' }).getByText(/Arroz branco/).first()).toBeVisible();
  expect(page.url()).toContain('/v3/');
  expect(errors).toEqual([]);
});

test('Mol novo: Treino começa, registra série, descansa, troca tipo e finaliza sem sair do visual novo', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/v3/#/treino');
  await expect(page.getByRole('heading', { name: 'Upper' })).toBeVisible();
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.locator('h1')).toHaveText('Upper');
  await page.getByRole('group', { name: 'Energia' }).getByRole('button', { name: 'Alta' }).click();
  await expect(page.getByRole('group', { name: 'Energia' }).getByRole('button', { name: 'Alta' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel(/Carga em kg da série 1/).fill('80');
  await page.getByLabel(/Repetições da série 1/).fill('10');
  await page.getByRole('button', { name: 'Concluir série 1' }).click();
  await expect(page.getByRole('button', { name: 'Concluir série 1' })).toHaveAttribute('aria-pressed', 'true');
  const rest = page.getByRole('button', { name: /^Descanso:/ }).first();
  await expect(rest).toBeVisible();
  const before = await rest.getAttribute('aria-label');
  await expect(rest).not.toHaveAttribute('aria-label', before ?? '', { timeout: 3000 });
  // Série nova vira drop set pela folha de tipo e abre o editor do método.
  await page.getByRole('button', { name: 'Adicionar série' }).click();
  await page.getByRole('button', { name: 'Tipo da série 2' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Drop set/ }).click();
  await expect(page.getByRole('dialog', { name: 'Drop set' })).toBeVisible();
  await page.getByRole('dialog', { name: 'Drop set' }).getByRole('button', { name: 'Fechar' }).click();
  // Sair e voltar: o treino continua (cartão na lista).
  await page.getByRole('link', { name: 'Treino', exact: true }).first().click();
  await expect(page.getByText('Treino em andamento').first()).toBeVisible();
  await page.getByRole('link', { name: /Treino em andamento/ }).first().click();
  await page.getByRole('button', { name: /^Finalizar/ }).click();
  await page.getByRole('button', { name: 'Finalizar assim' }).click();
  await expect(page.getByRole('dialog', { name: 'Treino concluído' })).toBeVisible();
  expect(page.url()).toContain('/v3/');
  expect(errors).toEqual([]);
});

test('Mol novo: biblioteca do Treino busca, mostra como fazer e adiciona exercício', async ({ page }) => {
  await page.goto('/v3/#/treino/rotina/routine-upper');
  await page.getByRole('button', { name: 'Adicionar exercício' }).click();
  await page.getByLabel('Buscar exercício').fill('rosca direta');
  await page.getByRole('button', { name: /Como fazer Rosca/ }).first().click();
  await expect(page.getByText('Erros para evitar')).toBeVisible();
  await page.getByRole('button', { name: 'Adicionar à rotina' }).click();
  await expect(page.getByText('Exercício adicionado.')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Rosca/ })).toBeVisible();
});

test('Mol novo: Você abre Evolução, Histórico, Progresso e Dados pessoais no visual novo', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    const day = n => new Date(Date.now() - n * 86400000).toISOString();
    const session = (n, kg) => ({ nomeRotina: 'Upper', rotinaId: 'routine-upper', concluidoEm: day(n), exercicios: [{ nome: 'Supino reto', grupo: 'Peito', series: [{ kg, reps: 8, concluida: true }] }] });
    localStorage.setItem('__mol_e2e_sessions', JSON.stringify([['a', session(1, 80)], ['b', session(8, 70)]]));
    localStorage.setItem('__mol_e2e_weights', JSON.stringify([['w1', { pesoKg: 82, registradoEm: day(9) }], ['w2', { pesoKg: 80, registradoEm: day(1) }]]));
  });
  await page.goto('/v3/#/voce');
  await page.getByRole('link', { name: /Histórico/ }).click();
  await expect(page.getByRole('heading', { name: 'Histórico', level: 1 })).toBeVisible();
  await page.locator('summary').first().click();
  await expect(page.getByRole('link', { name: 'Treinar de novo' })).toHaveAttribute('href', '#/treino?rotina=routine-upper');
  await page.goto('/v3/#/voce/progresso');
  await expect(page.getByText('Supino reto').first()).toBeVisible();
  await page.goto('/v3/#/voce/evolucao/peso');
  await expect(page.getByText('80 kg').first()).toBeVisible();
  for (const tab of ['Medidas', 'Treino', 'Conquistas']) {
    await page.getByRole('tab', { name: tab }).click();
    await expect(page.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true');
  }
  await expect(page.getByText(/desbloqueadas/)).toBeVisible();
  await page.goto('/v3/#/voce/dados');
  await page.getByRole('combobox', { name: 'Objetivo' }).selectOption('Hipertrofia');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('status').filter({ hasText: /Dados salvos|Selecione/ })).toBeVisible();
  for (const path of ['voce/historico', 'voce/progresso', 'voce/evolucao/peso', 'voce/dados']) {
    await page.goto(`/v3/#/${path}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
