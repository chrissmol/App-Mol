// Mesma preferência do app atual (chave mol-accessibility, campo theme): "Aparência" vale nos dois.
const KEY = 'mol-accessibility';
export type ThemePref = 'system' | 'light' | 'dark';

function readPrefs(): Record<string, unknown> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; }
}

export function themePref(): ThemePref {
  const theme = readPrefs().theme;
  return theme === 'light' || theme === 'dark' ? theme : 'system';
}

export const resolveTheme = (pref: ThemePref, prefersDark: boolean) => (pref === 'system' ? (prefersDark ? 'dark' : 'light') : pref);

const darkQuery = () => matchMedia('(prefers-color-scheme: dark)');

export function applyTheme(pref = themePref()) {
  const theme = resolveTheme(pref, darkQuery().matches);
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function setThemePref(pref: ThemePref) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...readPrefs(), theme: pref })); } catch { /* armazenamento bloqueado: vale só nesta abertura */ }
  applyTheme(pref);
}

if (typeof window !== 'undefined') darkQuery().addEventListener('change', () => applyTheme());
