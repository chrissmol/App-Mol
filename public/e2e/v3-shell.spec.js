import { test, expect } from '@playwright/test';

const SCREENS = ['hoje', 'treino', 'dieta', 'assistente', 'voce'];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('__mol_e2e_user', 'true'); localStorage.setItem('mol-consent-at', '2026-12-09T00:00:00.000Z'); });
});

test('Mol novo: telas principais sem voltar, sem rolagem lateral e sem erro @principal', async ({ page }) => {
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

test('Mol novo: botão de menu fica no topo, ao lado do título, sem cobrir nada @principal', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'No PC a navegação é a barra lateral.');
  await page.goto('/v3/#/voce');
  const menu = await page.getByRole('button', { name: 'Abrir menu' }).boundingBox();
  const h1 = await page.locator('main h1').boundingBox();
  expect(menu.y + menu.height).toBeLessThanOrEqual(h1.y);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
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

test('Mol novo: Dieta marca refeição, soma água e adiciona alimento sem sair do visual novo @principal', async ({ page }) => {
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

test('Mol novo: Treino começa, registra série, descansa, troca tipo e finaliza sem sair do visual novo @principal', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/v3/#/treino');
  await expect(page.getByRole('heading', { name: 'Upper' })).toBeVisible();
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.locator('h1')).toHaveText('Upper');
  // No celular o "Como você está hoje?" começa recolhido.
  if (!await page.getByRole('group', { name: 'Energia' }).isVisible()) await page.getByText('Como você está hoje?').click();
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
  await expect(page.getByText('Cuidados e erros para evitar')).toBeVisible();
  await expect(page.getByText('Nesta variação')).toBeVisible();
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
  await expect(page.getByRole('heading', { name: 'Meta da semana' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Volume semanal' })).toBeVisible();
  await page.goto('/v3/#/voce/evolucao/peso');
  await expect(page.getByText('80 kg').first()).toBeVisible();
  for (const tab of ['Medidas', 'Conquistas']) {
    await page.getByRole('tab', { name: tab }).click();
    await expect(page.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true');
  }
  await expect(page.getByText(/desbloqueadas/)).toBeVisible();
  await page.goto('/v3/#/voce/dados');
  await expect(page.getByRole('link', { name: /Peso atual\s*80 kg/ })).toHaveAttribute('href', '#/voce/evolucao/peso?de=dados');
  await page.getByRole('combobox', { name: 'Objetivo' }).selectOption('Hipertrofia');
  await page.getByRole('button', { name: 'Salvar' }).click();
  await expect(page.getByRole('status').filter({ hasText: /Dados salvos|Selecione/ })).toBeVisible();
  for (const path of ['voce/historico', 'voce/progresso', 'voce/evolucao/peso', 'voce/dados']) {
    await page.goto(`/v3/#/${path}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test.describe('Mol novo: entrada sem conta', () => {
  test.beforeEach(async ({ page }) => { await page.addInitScript(() => localStorage.removeItem('__mol_e2e_user')); });
  test('Entrar aparece no visual novo, sem caixa de concordância e com a linha dos Termos', async ({ page }) => {
    await page.goto('/v3/#/hoje');
    await expect(page.getByRole('button', { name: 'Continuar com Google' })).toBeVisible();
    expect(page.url()).toContain('/v3/');
    await expect(page.getByRole('checkbox')).toHaveCount(0);
    await expect(page.getByText('Ao continuar, você concorda com os')).toBeVisible();
  });
});

test('Mol novo: sem concordância neste aparelho, pede os dados de saúde antes de abrir o app', async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem('mol-consent-at'));
  await page.goto('/v3/#/hoje');
  await expect(page.getByRole('heading', { name: 'Seus dados, do seu jeito' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Abrir menu' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Concordo e continuar' }).click();
  await expect(page.getByRole('heading', { name: 'Treino de hoje' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('mol-consent-at'))).toBeTruthy();
});

test('Mol novo: conta nova passa pelas boas-vindas e chega ao plano', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('__mol_e2e_new_user', '1'));
  await page.goto('/v3/#/hoje');
  await expect(page.getByRole('heading', { name: 'Quem vai te acompanhar?' })).toBeVisible();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByRole('heading', { name: 'Para que você vai usar o Mol?' })).toBeVisible();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByText('Ganhar massa').click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByText('Masculino').click();
  await page.locator('input[type=date]').fill('1990-05-10');
  await page.getByPlaceholder('175').fill('178');
  await page.getByPlaceholder('80').fill('82');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByText('Fico em pé').click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByText(/kcal/).first()).toBeVisible();
  await page.getByRole('link', { name: 'Começar a usar o Mol' }).click();
  await expect(page.getByRole('heading', { name: 'Treino de hoje' })).toBeVisible();
});

test('Mol novo: Dieta registra ovo por unidade @principal', async ({ page }) => {
  await page.goto('/v3/#/dieta');
  await page.getByRole('button', { name: /(Registrar|Adicionar) alimento/ }).first().click();
  await page.getByRole('searchbox').fill('ovo');
  await page.getByRole('button', { name: /^Ovo cozido/ }).first().click();
  await expect(page.getByRole('button', { name: 'Unidades' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Quantidade').fill('2');
  await expect(page.getByText(/Essa porção \(100 g\)/)).toBeVisible();
  await page.getByRole('button', { name: /^(Registrar|Adicionar)$/ }).first().click();
  await expect(page.getByText('2 unidades · 100 g', { exact: false }).first()).toBeVisible();
});

test('Mol novo: assistente responde na tela e abre em folha na Dieta e no Treino', async ({ page }) => {
  await page.goto('/v3/#/assistente');
  await page.getByRole('button', { name: 'Como está a minha dieta hoje?' }).click();
  await expect(page.getByRole('button', { name: 'Copiar resposta' })).toBeVisible();
  await page.goto('/v3/#/dieta');
  await page.getByRole('button', { name: 'Ajustar com o assistente' }).click();
  await expect(page.getByRole('dialog', { name: 'Assistente da dieta' })).toBeVisible();
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Montar com o assistente' }).click();
  await expect(page.getByRole('dialog', { name: 'Assistente do treino' })).toBeVisible();
});

// A barra do topo só existe no celular (no PC e na TV a navegação fica na lateral).
test.describe('Mol novo no tamanho de celular', () => {
  test.use({ viewport: { width: 393, height: 852 } });
  test('ao rolar, o topo ganha o título pequeno e o menu continua à mão', async ({ page }) => {
    await page.goto('/v3/#/dieta');
    await expect(page.locator('h1')).toHaveText('Dieta');
    await page.mouse.wheel(0, 500);
    await expect(page.locator('.bar')).toHaveClass(/show/);
    await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeInViewport();
  });

  test('faixa do descanso fica no topo e o conteúdo começa abaixo dela', async ({ page }) => {
    await page.goto('/v3/#/treino');
    await page.getByRole('button', { name: 'Começar' }).click();
    await page.getByLabel(/Carga em kg da série 1/).fill('80');
    await page.getByLabel(/Repetições da série 1/).fill('10');
    const done = page.getByRole('button', { name: 'Concluir série 1' });
    await done.evaluate(el => el.scrollIntoView({ block: 'center' }));
    const before = (await done.boundingBox()).y;
    // Clique direto: o do Playwright às vezes rola a página antes de tocar e estraga a medida.
    await done.evaluate(el => el.click());
    await expect(page.locator('.bar .dock')).toBeVisible();
    // A série tocada continua sob o dedo quando a faixa aparece.
    expect(Math.abs((await done.boundingBox()).y - before)).toBeLessThanOrEqual(4);
    await page.evaluate(() => scrollTo(0, 0));
    const strip = await page.locator('.bar .dock').boundingBox();
    const top = await page.locator('main').evaluate(el => el.firstElementChild.getBoundingClientRect().top);
    expect(strip.y + strip.height).toBeLessThanOrEqual(top);
  });

  test('descanso que começa com a página no topo também não tira a série do lugar', async ({ page }) => {
    await page.goto('/v3/#/treino');
    await page.getByRole('button', { name: 'Começar' }).click();
    const done = page.getByRole('button', { name: 'Concluir série 1' });
    await page.getByLabel(/Carga em kg da série 1/).fill('80');
    await page.getByLabel(/Repetições da série 1/).fill('10');
    await page.evaluate(() => scrollTo(0, 0));
    const before = (await done.boundingBox()).y;
    await done.evaluate(el => el.click());
    await expect(page.locator('.bar .dock')).toBeVisible();
    expect(Math.abs((await done.boundingBox()).y - before)).toBeLessThanOrEqual(4);
  });
});

test('Mol novo: rotina aberta por link direto já mostra o nome e não pede para salvar', async ({ page }) => {
  await page.goto('/v3/#/treino/rotina/routine-upper');
  await expect(page.getByRole('textbox', { name: 'Nome' })).toHaveValue('Upper');
  await expect(page.getByRole('button', { name: 'Salvar detalhes' })).toHaveCount(0);
});

test('Mol novo: modo só dieta esconde o treino no menu, no Hoje e no endereço', async ({ page }) => {
  await page.goto('/v3/#/voce/ajustes/experiencia');
  await page.getByRole('radio', { name: /Só dieta/ }).click();
  await page.goto('/v3/#/treino');
  await expect(page.locator('h1')).toContainText(/Olá|Hoje/);
  await expect(page.getByRole('heading', { name: 'Treino de hoje' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Comida' })).toBeVisible();
  await expect(page.locator('a[href="#/treino"]')).toHaveCount(0);
  await expect(page.locator('a[href="#/dieta"]').first()).toBeAttached();
});

test('Mol novo: link interno só troca de tela depois de soltar (sem botão marcado na foto do voltar)', async ({ page }) => {
  await page.goto('/v3/#/voce');
  const link = page.getByRole('link', { name: /Aparência/ });
  const seen = await link.evaluate(el => new Promise(resolve => {
    const before = location.hash;
    el.click();
    const sync = location.hash;
    addEventListener('hashchange', () => resolve({ before, sync, after: location.hash }), { once: true });
  }));
  expect(seen.sync).toBe(seen.before);
  expect(seen.after).not.toBe(seen.before);
  await expect(page.locator('h1')).toHaveText('Aparência');
});

test('Mol novo: tema que não chegou na conta não é desfeito ao abrir Aparência', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('seeded')) return;
    localStorage.setItem('seeded', '1');
    localStorage.setItem('mol-accessibility', JSON.stringify({ theme: 'dark' }));
    localStorage.setItem('mol-accessibility-pending', '1');
    localStorage.setItem('__mol_e2e_profile', JSON.stringify({ preferenciasAcessibilidade: { theme: 'light' } }));
  });
  await page.goto('/v3/#/voce');
  await page.getByRole('link', { name: /Aparência/ }).click();
  await expect(page.locator('h1')).toHaveText('Aparência');
  await page.waitForTimeout(800);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('__mol_e2e_profile'))).preferenciasAcessibilidade.theme).toBe('dark');
});

test('Mol novo: variações de um exercício abrem na própria lista', async ({ page }) => {
  await page.goto('/v3/#/treino/rotina/routine-upper');
  await page.getByRole('button', { name: 'Adicionar exercício' }).click();
  await page.getByLabel('Buscar exercício').fill('remada');
  const base = page.getByRole('button', { name: /^Remada Baixa/ });
  await expect(base).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('button', { name: 'Adicionar Remada Baixa (Corda)' })).toHaveCount(0);
  await base.click();
  await expect(base).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Adicionar Remada Baixa (Corda)' }).click();
  await expect(page.getByText('Exercício adicionado.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Remada Baixa (Corda)' })).toBeVisible();
});

test('Mol novo: série e exercício saem do treino em andamento pelas folhas', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.locator('h1')).toHaveText('Upper');
  const kinds = page.getByRole('button', { name: /^Tipo da série/ });
  const before = await kinds.count();
  await page.getByRole('button', { name: 'Adicionar série' }).first().click();
  await expect(kinds).toHaveCount(before + 1);
  await page.getByRole('button', { name: 'Tipo da série 2' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: /Excluir série/ }).click();
  await page.getByRole('button', { name: 'Excluir', exact: true }).click();
  await expect(kinds).toHaveCount(before);
  const menus = page.getByRole('button', { name: /^Opções de / });
  const exercises = await menus.count();
  await menus.first().click();
  await page.getByRole('dialog').getByRole('button', { name: /Excluir exercício/ }).click();
  await expect(menus).toHaveCount(exercises - 1);
  expect(errors).toEqual([]);
});

test('Mol novo: Hoje abre na hora com o que já estava no aparelho, zera o dia novo e não relê o histórico a cada troca de tela', async ({ page }) => {
  await page.goto('/v3/#/hoje');
  await expect(page.getByText(/de 2\.400 kcal/)).toBeVisible();
  // Guardado ontem com comida registrada e a rede lenta: abre antes da rede, com o dia zerado.
  await page.evaluate(() => {
    const key = 'mol-today-cache-e2e-user';
    const cache = JSON.parse(localStorage.getItem(key));
    cache.diary = { key: '2020-01-01', diary: { ...cache.diary.diary, aguaMl: 1500 } };
    localStorage.setItem(key, JSON.stringify(cache));
    localStorage.setItem('__mol_e2e_latency', '1500');
  });
  await page.reload();
  await expect(page.locator('.water .big')).toHaveText('0');
  expect(await page.evaluate(() => window.__molReads)).toBeFalsy();
  await expect.poll(() => page.evaluate(() => window.__molReads?.sessoes)).toBe(1);
  await page.evaluate(() => { location.hash = '#/voce'; });
  await expect(page.locator('h1')).toHaveText('Você');
  await page.evaluate(() => { location.hash = '#/hoje'; });
  await expect(page.locator('.water')).toBeVisible();
  // A segunda leitura é a contagem de treinos de "Você" (no banco real é uma contagem, não a lista).
  expect(await page.evaluate(() => window.__molReads.sessoes)).toBeLessThanOrEqual(2);
});

// ---- Fluxos (vistoria de 22/12/2026)
test('Mol novo: voltar do aparelho não começa o treino de novo @principal', async ({ page }) => {
  await page.goto('/v3/#/hoje');
  await page.getByRole('link', { name: /Começar treino/ }).click();
  await expect(page).toHaveURL(/#\/treino\/rotina\/routine-upper$/);
  await page.getByRole('button', { name: 'Cancelar treino' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar treino' }).click();
  await expect(page).toHaveURL(/#\/treino$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/hoje$/);
  await expect(page.getByRole('link', { name: /Começar treino/ })).toBeVisible();
});

test('Mol novo: "voltar" da tela interna anda para trás, sem empilhar', async ({ page }) => {
  await page.goto('/v3/#/hoje');
  await expect(page.getByRole('heading', { name: 'Treino de hoje' })).toBeVisible();
  await page.evaluate(() => { location.hash = '#/voce'; });
  await page.getByRole('link', { name: /Aparência/ }).click();
  await expect(page.locator('h1')).toHaveText('Aparência');
  await page.locator('header a').click();
  await expect(page.locator('h1')).toHaveText('Você');
  await page.goBack();
  await expect(page).toHaveURL(/#\/hoje$/);
});

test('Mol novo: treino em andamento volta sozinho ao reabrir, sem perder a série @principal', async ({ page }) => {
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.getByLabel(/Carga em kg da série 1/).fill('80');
  await page.getByLabel(/Repetições da série 1/).fill('10');
  await page.getByRole('button', { name: 'Concluir série 1' }).click();
  page.on('dialog', dialog => dialog.accept());
  await page.goto('about:blank');
  await page.goto('/v3/#/hoje');
  await expect(page.getByRole('link', { name: 'Continuar treino' })).toBeVisible();
  await page.goto('/v3/#/treino');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('link', { name: /Treino em andamento/ }).first().click();
  await expect(page.getByRole('button', { name: 'Concluir série 1' })).toHaveAttribute('aria-pressed', 'true');
});

test('Mol novo: aviso aparece por cima da folha aberta', async ({ page }) => {
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Nova rotina' }).click();
  await page.getByRole('button', { name: 'Criar e adicionar exercícios' }).click();
  await expect(page.getByText('Dê um nome para a rotina.')).toBeVisible();
  expect(await page.locator('.toast').evaluate(el => el.matches(':popover-open'))).toBe(true);
});

test('Mol novo: rotina nova recebe vários exercícios sem reabrir a biblioteca', async ({ page }) => {
  await page.goto('/v3/#/treino');
  await page.getByRole('button', { name: 'Nova rotina' }).click();
  await page.getByLabel('Nome').fill('Pernas');
  await page.getByRole('button', { name: 'Criar e adicionar exercícios' }).click();
  await expect(page.locator('h1')).toHaveText('Pernas');
  await expect(page.getByRole('button', { name: 'Começar treino' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Adicionar exercício' }).click();
  const sheet = page.getByRole('dialog', { name: 'Adicionar exercício' });
  for (const name of ['abdutora', 'gêmeos em pé']) {
    await sheet.getByLabel('Buscar exercício').fill(name);
    await sheet.getByRole('button', { name: /^Adicionar / }).first().click();
    await expect(sheet.getByText('Adicionado', { exact: true }).first()).toBeVisible();
  }
  await sheet.getByRole('button', { name: 'Concluir · 2 exercícios' }).click();
  await expect(page.locator('article.exercise')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Começar treino' })).toBeVisible();
});

test('Mol novo: carga digitada ao montar a rotina fica guardada', async ({ page }) => {
  await page.goto('/v3/#/treino/rotina/routine-upper');
  const load = page.getByLabel(/Carga em kg da série 1/);
  await load.fill('77');
  await load.blur();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('mol-workout-routines-e2e-user') || '')).toContain('77');
});

test('Mol novo: Dieta volta da porção para a busca, e refeição nova já abre para receber alimentos', async ({ page }) => {
  await page.goto('/v3/#/dieta');
  await page.getByRole('button', { name: /(Registrar|Adicionar) alimento/ }).first().click();
  await page.getByRole('searchbox').fill('arroz');
  await page.getByRole('button', { name: /Arroz branco/ }).first().click();
  await page.getByRole('dialog', { name: 'Porção' }).getByRole('button', { name: 'Voltar' }).click();
  await expect(page.getByRole('searchbox')).toHaveValue('arroz');
  await page.getByRole('dialog').getByRole('button', { name: 'Fechar' }).click();
  await page.getByRole('button', { name: 'Nova refeição' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Jantar', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar refeição' }).click();
  await expect(page.getByRole('dialog', { name: 'Jantar' }).getByRole('button', { name: 'Adicionar alimento' })).toBeVisible();
});

test('Mol novo: água soma direto no Hoje, sem perder toque seguido @principal', async ({ page }) => {
  await page.goto('/v3/#/hoje');
  const cup = page.getByRole('button', { name: /Somar um copo/ });
  await cup.click();
  await cup.click();
  await expect(page.getByText('0,5', { exact: true })).toBeVisible();
  await page.goto('/v3/#/dieta');
  await expect(page.getByText('0,5 L')).toBeVisible();
});

test('Mol novo: assistente e conquistas desligados somem das telas', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mol-app-modules-e2e-user', JSON.stringify({ assistente: false, conquistas: false, progresso: false })));
  await page.goto('/v3/#/treino');
  await expect(page.getByRole('button', { name: 'Modelos prontos' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Montar com o assistente' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Progresso' })).toHaveCount(0);
  await page.goto('/v3/#/voce/evolucao');
  await expect(page.getByRole('tab', { name: 'Medidas' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Conquistas' })).toHaveCount(0);
});

test('Mol novo: boas-vindas incompletas voltam ao passo que falta, sem repetir o peso', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('__mol_e2e_new_user', '1'));
  await page.goto('/v3/#/boas-vindas');
  const next = page.getByRole('button', { name: 'Continuar' });
  for (const title of ['Quem vai te acompanhar?', 'Para que você vai usar o Mol?', 'Qual é o seu objetivo?']) {
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await next.click();
  }
  await page.getByPlaceholder('80').fill('82');
  await next.click();
  await expect(page.getByRole('heading', { name: /rotina fora do treino/ })).toBeVisible();
  await next.click();
  await page.getByRole('button', { name: 'Completar agora' }).click();
  await expect(page.getByRole('heading', { name: 'Sobre você' })).toBeVisible();
  await page.getByText('Masculino').click();
  await page.locator('input[type=date]').fill('1990-05-10');
  await page.getByPlaceholder('175').fill('178');
  await next.click();
  await page.getByText('Fico em pé').click();
  await next.click();
  await expect(page.getByText(/kcal/).first()).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('__mol_e2e_weights')).length)).toBe(1);
});

test('tentar de novo reenvia o pedido daquele erro, não o último', async ({ page }) => {
  await page.goto('/v3/#/assistente');
  const ask = async text => {
    await page.getByLabel('Mensagem para o assistente').fill(text);
    await page.getByRole('button', { name: 'Enviar' }).click();
  };
  await ask('falha-simulada');
  await expect(page.getByRole('button', { name: 'Tentar de novo' })).toBeVisible();
  await ask('oi');
  await expect(page.getByText('Posso ajudar com treino, dieta e o uso do Mol.')).toBeVisible();
  await page.getByRole('button', { name: 'Tentar de novo' }).click();
  const sent = page.locator('.msg.user');
  await expect(sent).toHaveText(['oi', 'falha-simulada']);
});
