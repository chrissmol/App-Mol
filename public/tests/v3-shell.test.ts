import { describe, expect, it } from 'vitest';
import { routeFrom } from '../v3/src/lib/route';
import { resolveTheme } from '../v3/src/lib/theme';

describe('Mol novo (/v3)', () => {
  it('lê a tela do endereço e cai em Hoje quando não conhece', () => {
    expect(routeFrom('#/dieta')).toBe('dieta');
    expect(routeFrom('#/voce?x=1')).toBe('voce');
    expect(routeFrom('')).toBe('hoje');
    expect(routeFrom('#/qualquer')).toBe('hoje');
  });

  it('modo automático segue o aparelho; escolha manual vence', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});
