import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyLanguage, hasTranslation, resolveLanguagePreference, t, translateTextValue } from '../js/utils/language.js';
import { tr } from '../js/utils/language-preference.js';
import { searchFoodCatalog } from '../js/modules/nutrition.js';

function setupDom() {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'http://localhost/' });
  vi.stubGlobal('window', dom.window);
  vi.stubGlobal('document', dom.window.document);
  vi.stubGlobal('localStorage', dom.window.localStorage);
  vi.stubGlobal('CustomEvent', dom.window.CustomEvent);
  return dom;
}

afterEach(() => vi.unstubAllGlobals());

describe('idioma do aplicativo', () => {
  it('resolve automaticamente o idioma principal do aparelho', () => {
    vi.stubGlobal('navigator', { languages: ['es-MX'], language: 'es-MX' });
    expect(resolveLanguagePreference({ mode: 'system', value: 'pt-BR' })).toBe('es-ES');
  });

  it('permite fixar idioma manualmente', () => {
    vi.stubGlobal('navigator', { languages: ['en-US'], language: 'en-US' });
    expect(resolveLanguagePreference({ mode: 'pt-BR', value: 'pt-BR' })).toBe('pt-BR');
  });



  it('traduz textos adicionados dinamicamente ao DOM', async () => {
    const dom = setupDom();
    vi.stubGlobal('navigator', { languages: ['en-US'], language: 'en-US' });
    applyLanguage({ mode: 'system', value: 'pt-BR' });
    const button = dom.window.document.createElement('button');
    button.textContent = 'Continuar com Google';
    button.setAttribute('aria-label', 'Buscar exercício');
    dom.window.document.body.appendChild(button);
    // Espera ativa (até 2 s) em vez de 60 ms fixos: no CI carregado o observador às vezes demorava mais.
    await vi.waitFor(() => {
      expect(button.textContent).toBe('Continue with Google');
      expect(button.getAttribute('aria-label')).toBe('Search exercise');
    }, { timeout: 2000, interval: 20 });
    dom.window.close();
  });

  it('traduz textos novos e frases com números, em inglês e espanhol', async () => {
    const dom = setupDom();
    vi.stubGlobal('navigator', { languages: ['en-US'], language: 'en-US' });
    dom.window.document.body.innerHTML = '<p id="a">Passo 2 de 5</p><p id="b">Hoje: 178 de 2.400 kcal registradas</p><p id="c">Consumido hoje</p><p id="d">Para calcular sua meta, preencha: sexo, peso atual.</p>';
    applyLanguage({ mode: 'system', value: 'pt-BR' });
    const text = id => dom.window.document.getElementById(id).textContent;
    expect(text('a')).toBe('Step 2 of 5');
    expect(text('b')).toBe('Today: 178 of 2.400 kcal logged');
    expect(text('c')).toBe('Eaten today');
    expect(text('d')).toBe('To calculate your goal, fill in: sex, current weight.');
    applyLanguage({ mode: 'es-ES', value: 'es-ES' });
    expect(text('a')).toBe('Paso 2 de 5');
    expect(text('c')).toBe('Consumido hoy');
    dom.window.close();
  });

  it('aplica lang no html e traduz textos globais marcados', () => {
    const dom = setupDom();
    vi.stubGlobal('navigator', { languages: ['en-US'], language: 'en-US' });
    dom.window.document.body.innerHTML = '<span data-i18n="home">Início</span>';
    applyLanguage({ mode: 'system', value: 'pt-BR' });
    expect(dom.window.document.documentElement.lang).toBe('en-US');
    expect(dom.window.document.querySelector('[data-i18n="home"]').textContent).toBe('Home');
    expect(t('diet', 'Dieta', 'es-ES')).toBe('Dieta');
    dom.window.close();
  });
});

describe('cobertura das telas em inglês e espanhol', () => {
  it('traduz todo texto fixo das páginas HTML', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const root = new URL('../', import.meta.url);
    const files = ['index.html', ...readdirSync(new URL('pages/', root)).map(name => `pages/${name}`)];
    // Marcas, unidades e números iguais em qualquer idioma não precisam de tradução.
    const sameEverywhere = /^(.|Mol|kg|cm|kcal|0 kcal|kg volume|Volume|\+30 s|Meta: [\d.]+ kcal)$/;
    const missing = {};
    for (const code of ['en-US', 'es-ES']) {
      vi.stubGlobal('navigator', { languages: [code], language: code });
      for (const file of files) {
        const dom = new JSDOM(readFileSync(new URL(file, root), 'utf8'), { url: 'http://localhost/' });
        vi.stubGlobal('window', dom.window);
        vi.stubGlobal('document', dom.window.document);
        vi.stubGlobal('localStorage', dom.window.localStorage);
        vi.stubGlobal('CustomEvent', dom.window.CustomEvent);
        const originals = new Map();
        const walker = dom.window.document.createTreeWalker(dom.window.document.body, 4);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const clean = node.nodeValue.replace(/\s+/g, ' ').trim();
          if (!clean || ['SCRIPT', 'STYLE', 'OPTION'].includes(node.parentElement.tagName) || !/[A-Za-zÀ-ÿ]/.test(clean) || sameEverywhere.test(clean)) continue;
          originals.set(node, clean);
        }
        applyLanguage({ mode: 'system', value: 'pt-BR' });
        for (const [node, clean] of originals) {
          // Palavra igual nos dois idiomas (ex.: "Perfil", "Meta") conta se existir no dicionário.
          if (node.nodeValue.replace(/\s+/g, ' ').trim() === clean && !hasTranslation(clean, code)) (missing[`${code} ${file}`] ||= []).push(clean);
        }
        dom.window.close();
      }
      vi.unstubAllGlobals();
    }
    expect(missing).toEqual({});
  });
});

describe('cobertura do app novo (/v3)', () => {
  it('todo texto das telas tem inglês e espanhol', async () => {
    const { scanTexts } = await import('../scripts/i18n-scan.mjs');
    // Não aparecem na tela: ícones, teclas e nomes técnicos; palavras de busca em minúsculas; pedidos escritos para a IA.
    const technical = /^(Enter|Escape|Tab|Home|End|House|Dumbbell|Utensils|Sparkles|User|Play|Pause|Palette|Eye|SlidersHorizontal|Smartphone|ShieldCheck|Info|Circle|CircleCheck|Minus|Notification|MacIntel|PushManager|Content-Type|Bearer \{\}|servidor de lembretes respondeu \{\}|Wikipedia|Open Food Facts|Opcoes|Opcao|Refeicao|HTTP \{\}|(Arrow|Chevron|Trending)\w+|\w+Error|HK\w+|[A-Z]+(_[A-Z]+)*)$|system-ui|var\(--|\brounded|\bfixed |\bbg-|\bpx-|\bshadow-|duration-300|assistant-(msg|entry)|^\{\} \{\} \(\{\} kcal\)$/;
    const forAssistant = /^A pessoa |CONTEXTO DA TELA|use propor_|^PERSONA|^Conteúdo do arquivo|^Objetivo: \{\}\. Treinos|^não informado$|^Meta: \{\} kcal, prot|canal de suporte|^o e-mail \{\}$/;
    // Pedaços de frase: a frase inteira tem tradução.
    const pieces = /^(Você está|para chegar à meta\.|além da meta\.|Próxima: \{\}série \{\} de \{\}\{\})$/;
    const keywordFiles = ['js/modules/exercise-presentation.js', 'js/data/exercicios-data.js', 'js/utils/pet.js'];
    const missing = [];
    for (const [text, files] of scanTexts()) {
      const only = [...files];
      if (technical.test(text) || forAssistant.test(text) || pieces.test(text) || only.every(file => file === 'js/modules/assistant.js')) continue;
      if (/^[a-zà-ÿ]/.test(text) && only.every(file => keywordFiles.includes(file))) continue;
      for (const code of ['en-US', 'es-ES']) if (!hasTranslation(text, code)) missing.push(`${code} ${only[0]}: ${text}`);
    }
    expect(missing).toEqual([]);
  }, 30_000);

  it('traduz o que vem dentro da frase e acompanha a troca de texto', async () => {
    expect(translateTextValue('Supino Reto (Barra)', 'en-US')).toBe('Bench Press (Barbell)');
    expect(translateTextValue('Você está 2 kg além da meta. IMC atual: 24,3.', 'en-US')).toContain('past your goal');
    expect(translateTextValue('Próxima: Supino Reto, série 2 de 4 · 80 kg × 8', 'en-US')).toBe('Next: Bench Press, set 2 of 4 · 80 kg × 8');
    expect(translateTextValue('Queijo da vovó', 'en-US')).toBe('Queijo da vovó');
    expect(translateTextValue('Dieta', 'pt-BR')).toBe('Dieta');
    const dom = setupDom();
    vi.stubGlobal('navigator', { languages: ['en-US'], language: 'en-US' });
    dom.window.document.body.innerHTML = '<p>Supino Reto</p><p data-no-i18n>Supino Reto</p>';
    applyLanguage({ mode: 'en-US', value: 'en-US' });
    const [shown, raw] = dom.window.document.querySelectorAll('p');
    expect(shown.textContent).toBe('Bench Press');
    expect(raw.textContent).toBe('Supino Reto');
    shown.firstChild.nodeValue = 'Remada Baixa';
    await vi.waitFor(() => expect(shown.textContent).toBe('Seated Cable Row'));
    expect(tr('Supino Reto')).toBe('Bench Press');
    expect(searchFoodCatalog('chicken').length).toBeGreaterThan(0);
    applyLanguage({ mode: 'pt-BR', value: 'pt-BR' });
    expect(shown.textContent).toBe('Remada Baixa');
    expect(tr('Supino Reto')).toBe('Supino Reto');
    dom.window.close();
  });
});
