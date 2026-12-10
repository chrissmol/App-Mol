import { describe, expect, it } from 'vitest';
import { cardAllowed, isPageAllowed, normalizeAppModules, presetFromModules } from '../js/utils/app-modules.js';

describe('módulos do aplicativo', () => {
  it('nunca desliga treino e dieta juntos e ignora módulos desconhecidos', () => {
    expect(normalizeAppModules({ treino: false, dieta: true }).treino).toBe(false);
    expect(normalizeAppModules({ treino: false, dieta: false, lixo: true })).toEqual({
      treino: true,
      dieta: false,
      progresso: true,
      evolucao: true,
      conquistas: true,
      assistente: true,
    });
  });

  it('identifica presets principais', () => {
    expect(presetFromModules({ treino: true, dieta: true, progresso: true, evolucao: true, conquistas: true })).toBe('complete');
    expect(presetFromModules({ treino: true, dieta: false })).toBe('training');
    expect(presetFromModules({ treino: false, dieta: true, progresso: false })).toBe('diet');
    expect(presetFromModules({ treino: true, dieta: true, progresso: false })).toBe('custom');
  });

  it('bloqueia páginas e cards conforme módulos desligados', () => {
    const modules = normalizeAppModules({ dieta: false, progresso: false, evolucao: false });
    expect(isPageAllowed('treino.html', modules)).toBe(true);
    expect(isPageAllowed('dieta.html', modules)).toBe(false);
    expect(isPageAllowed('historico.html', modules)).toBe(false);
    expect(cardAllowed('today-card', modules)).toBe(true);
    expect(cardAllowed('next-meal-card', modules)).toBe(false);
    expect(cardAllowed('weight-card', modules)).toBe(false);
    const diet = normalizeAppModules({ treino: false });
    expect(isPageAllowed('treino.html', diet)).toBe(false);
    expect(cardAllowed('today-card', diet)).toBe(false);
  });
});
