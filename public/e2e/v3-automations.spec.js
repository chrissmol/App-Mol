import { test, expect } from '@playwright/test';

// Automações do Mol novo: lembretes, resumo da semana e séries já preenchidas.
const prepare = (page, extra = {}) => page.addInitScript(items => {
  localStorage.setItem('__mol_e2e_user', 'true');
  localStorage.setItem('mol-consent-at', '2026-12-09T00:00:00.000Z');
  Object.entries(items).forEach(([key, value]) => { if (localStorage.getItem(key) === null) localStorage.setItem(key, value); });
}, extra);
const session = (day, series) => ({
  userId: 'e2e-user', nomeRotina: 'Upper', volumeTotal: 1500, concluidoEm: `${day}T12:00:00`,
  exercicios: [{ nome: 'Rosca Direta (Polia)', grupo: 'Bíceps', series }],
});
const done = { tipo: 'N', kg: 20, reps: 10, rir: '2', concluida: true };

test('lembrete de treino sai no dia da rotina, uma vez só', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 20, 18, 5) });
  await page.addInitScript(() => {
    window.__sent = [];
    const Fake = function Notification(title, options) { window.__sent.push(options.body); };
    Fake.permission = 'granted';
    window.Notification = Fake;
  });
  await prepare(page, {
    'mol-reminders': JSON.stringify({ enabled: true, workoutTime: '18:00', mealTime: '12:00' }),
    'mol-workout-routines-e2e-user': JSON.stringify({ routines: [{ id: 'routine-upper', nome: 'Upper', horario: '', diasSemana: [0], exercicios: [] }] }),
  });
  await page.goto('/v3/#/hoje');
  await expect.poll(() => page.evaluate(() => window.__sent.length)).toBe(1);
  expect(await page.evaluate(() => window.__sent[0])).toContain('Hoje é Upper.');
  await page.clock.runFor(120_000);
  expect(await page.evaluate(() => window.__sent.length)).toBe(1);
});

test('resumo da semana aparece no domingo e some na terça', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 20, 10, 0) });
  await prepare(page, { __mol_e2e_sessions: JSON.stringify([['s1', session('2026-12-16', [done])], ['s2', session('2026-12-18', [done])]]) });
  await page.goto('/v3/#/hoje');
  const card = page.getByRole('link', { name: 'Sua semana' });
  await expect(card).toContainText('2 de 3');
  await expect(card).toContainText('3.000 kg');
  await page.clock.setSystemTime(new Date(2026, 11, 22, 10, 0));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Treino de hoje' })).toBeVisible();
  await expect(card).toHaveCount(0);
});

test('exercício já feito entra com o mesmo número de séries da última vez', async ({ page }) => {
  await prepare(page, { __mol_e2e_sessions: JSON.stringify([['s1', session('2026-12-16', [done, done, done])]]) });
  await page.goto('/v3/#/treino/rotina/routine-upper');
  await expect(page.getByRole('textbox', { name: 'Nome' })).toHaveValue('Upper');
  const sets = page.getByRole('button', { name: /^Tipo da série/ });
  const before = await sets.count();
  await page.getByRole('button', { name: 'Adicionar exercício' }).click();
  await page.getByLabel('Buscar exercício').fill('rosca direta');
  await page.getByRole('button', { name: /^Rosca Direta/ }).first().click();
  await page.getByRole('button', { name: 'Adicionar Rosca Direta (Polia)' }).click();
  await expect(page.getByText('Exercício adicionado.')).toBeVisible();
  await expect(sets).toHaveCount(before + 3);
});
