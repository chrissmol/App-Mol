// Fotografa as telas do Mol (Firebase simulado) no iPhone, PC e TV e lista problemas visuais.
// Uso (em public/, com o app simulado rodando na 4173): node ../.claude/skills/mol-conferir-telas/conferir.cjs [tela...]
// Tela do Mol novo: v3/#/dieta. Página antiga: pages/dieta.html.
// Fotos e relatorio em /tmp/mol-telas/. Sai com codigo 1 se achar problema.
const { chromium } = require('playwright');
const fs = require('node:fs');

const BASE = process.env.MOL_URL || 'http://127.0.0.1:4173';
const OUT = process.env.MOL_OUT || '/tmp/mol-telas';
const ALL = ['hoje', 'treino', 'treino/rotina/routine-upper', 'dieta', 'assistente', 'voce', 'voce/historico', 'voce/progresso', 'voce/evolucao/peso', 'voce/dados', 'voce/ajustes/aparencia', 'voce/ajustes/dispositivo', 'voce/ajustes/conta'].map(screen => `v3/#/${screen}`);
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
const sizes = {
  iphone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  pc: { viewport: { width: 1440, height: 900 } },
  tv: { viewport: { width: 1920, height: 1080 } },
};

// Roda dentro da pagina: elementos de acao cortados, fora da tela ou cobertos por algo fixo/flutuante.
function inspect() {
  const W = innerWidth;
  const problems = [];
  const visible = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  const label = el => (el.innerText || el.getAttribute('aria-label') || el.id || el.className || '').toString().trim().replace(/\s+/g, ' ').slice(0, 40);
  if (document.documentElement.scrollWidth > W + 1) problems.push('rolagem horizontal na pagina');
  const floating = [...document.querySelectorAll('body *')].filter(el => ['fixed', 'sticky'].includes(getComputedStyle(el).position) && visible(el) && el.getBoundingClientRect().height < innerHeight * 0.5);
  const actions = [...document.querySelectorAll('button, a[href], [role=button], input, select, textarea')].filter(visible);
  // Rola ate o fim: o que estiver embaixo de um flutuante no fim da pagina nunca fica acessivel.
  scrollTo(0, document.documentElement.scrollHeight);
  for (const el of actions) {
    const r = el.getBoundingClientRect();
    const t = label(el);
    if (el.closest('[class*="scroll"], [class*="carousel"], [class*="chips"]') === null && (r.right > W + 1 || r.left < -1)) problems.push(`fora da tela: ${t}`);
    if (!['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible') problems.push(`texto cortado: ${t}`);
    if (r.height < 44 && r.width < 44 && !['INPUT', 'SELECT'].includes(el.tagName)) problems.push(`toque pequeno (${Math.round(r.width)}x${Math.round(r.height)}): ${t}`);
    for (const f of floating) {
      if (f.contains(el) || el.contains(f)) continue;
      const fr = f.getBoundingClientRect();
      if (fr.top <= 0) continue; // barra do topo: no fim da página o conteúdo passa por baixo dela, basta rolar
      const overlap = Math.max(0, Math.min(r.right, fr.right) - Math.max(r.left, fr.left)) * Math.max(0, Math.min(r.bottom, fr.bottom) - Math.max(r.top, fr.top));
      if (overlap > r.width * r.height * 0.2) problems.push(`coberto por flutuante (${label(f) || f.tagName}): ${t}`);
    }
  }
  scrollTo(0, 0);
  return [...new Set(problems)];
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const report = {};
  await Promise.all(Object.entries(sizes).map(async ([size, opts]) => {
    const ctx = await browser.newContext({ ...opts, locale: 'pt-BR', deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${BASE}/pages/login.html`);
    await page.evaluate(() => { localStorage.setItem('__mol_e2e_user', 'true'); localStorage.setItem('mol-consent-at', new Date().toISOString()); });
    for (const p of pages) {
      await page.goto(`${BASE}/${p}`);
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(800);
      const name = `${size}-${p.replace(/^(v3\/#\/|pages\/)/, '').replace('.html', '').replaceAll('/', '-')}`;
      await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
      const problems = [...(await page.evaluate(inspect)), ...errors.splice(0).map(e => `erro JS: ${e}`)];
      if (problems.length) report[name] = problems;
    }
    await ctx.close();
  }));
  await browser.close();
  fs.writeFileSync(`${OUT}/relatorio.json`, JSON.stringify(report, null, 2));
  const n = Object.values(report).flat().length;
  for (const [k, v] of Object.entries(report)) console.log(`${k}:\n  - ${v.join('\n  - ')}`);
  console.log(n ? `${n} problema(s). Fotos em ${OUT}` : `Nenhum problema. Fotos em ${OUT}`);
  process.exit(n ? 1 : 0);
})();
