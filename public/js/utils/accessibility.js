import { watchAuthState } from '../modules/auth.js';
import { auth, getDb } from '../config/firebase-config.js';
import { withTimeout } from './timeout.js';

const STORAGE_KEY = 'mol-accessibility';
const PROFILE_FIELD = 'preferenciasAcessibilidade';
// Marca mudança feita neste aparelho que ainda não chegou na conta: a conta velha não pode desfazer o tema.
const PENDING_KEY = 'mol-accessibility-pending';
const setPending = on => { try { on ? localStorage.setItem(PENDING_KEY, '1') : localStorage.removeItem(PENDING_KEY); } catch { /* sem armazenamento */ } };
const hasPending = () => { try { return localStorage.getItem(PENDING_KEY) === '1'; } catch { return false; } };
const languageDefaults = { mode: 'system', value: 'pt-BR' };
const defaults = { theme: 'system', visualStyle: 'classic', density: 'comfortable', cardStyle: 'elevated', dashboardLayout: 'automatic', sound: true, vibration: true, animations: true, contrast: false, largeText: false, reduceMotion: false, language: languageDefaults, units: 'metric' };

function normalizeLanguage(value = {}) {
  const source = value && typeof value === 'object' ? value : {};
  const mode = ['system', 'pt-BR', 'en-US', 'es-ES'].includes(source.mode) ? source.mode : 'system';
  const language = ['pt-BR', 'en-US', 'es-ES'].includes(source.value) ? source.value : languageDefaults.value;
  return { mode, value: language };
}

export function normalizeAccessibility(value = {}) {
  const legacyTheme = value.theme === '' ? 'dark' : value.theme;
  return {
    theme: ['system', 'dark', 'light'].includes(legacyTheme) ? legacyTheme : defaults.theme,
    visualStyle: ['classic', 'gamer', 'cave'].includes(value.visualStyle) ? value.visualStyle : defaults.visualStyle,
    density: ['comfortable', 'compact'].includes(value.density) ? value.density : defaults.density,
    cardStyle: ['discreet', 'elevated', 'neon'].includes(value.cardStyle) ? value.cardStyle : defaults.cardStyle,
    dashboardLayout: ['automatic', 'custom'].includes(value.dashboardLayout) ? value.dashboardLayout : defaults.dashboardLayout,
    sound: value.sound !== false,
    vibration: value.vibration !== false,
    animations: value.animations !== false,
    contrast: value.contrast === true,
    largeText: value.largeText === true,
    reduceMotion: value.reduceMotion === true,
    language: normalizeLanguage(value.language),
    units: value.units === 'imperial' ? 'imperial' : 'metric'
  };
}

export function getAccessibilityPreferences() {
  try { return normalizeAccessibility(JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')); }
  catch { return { ...defaults }; }
}

export function applyAccessibilityPreferences(value, { cache = true } = {}) {
  const preferences = normalizeAccessibility(value);
  if (cache) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); }
    catch (error) { console.warn('Preferências de acessibilidade não armazenadas neste dispositivo:', error.message); }
  }
  if (window.MolTheme) {
    window.MolTheme.apply(preferences);
  } else {
    const resolvedTheme = preferences.theme === 'system'
      ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : preferences.theme;
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.dataset.visualStyle = preferences.visualStyle;
    document.documentElement.dataset.density = preferences.density;
    document.documentElement.dataset.cardStyle = preferences.cardStyle;
    document.documentElement.dataset.dashboardLayout = preferences.dashboardLayout;
    document.documentElement.dataset.highContrast = preferences.contrast ? 'true' : 'false';
    document.documentElement.dataset.largeText = preferences.largeText ? 'true' : 'false';
    document.documentElement.dataset.reduceMotion = preferences.reduceMotion ? 'true' : 'false';
    document.documentElement.style.colorScheme = resolvedTheme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolvedTheme === 'light' ? '#f4f7f5' : '#070a08');
    document.body.dataset.theme = resolvedTheme;
    document.body.dataset.visualStyle = preferences.visualStyle;
    document.body.dataset.density = preferences.density;
    document.body.dataset.cardStyle = preferences.cardStyle;
    document.body.dataset.highContrast = document.documentElement.dataset.highContrast;
    document.body.dataset.reduceMotion = document.documentElement.dataset.reduceMotion;
  }
  return preferences;
}

export async function syncAccessibilityForUser(user) {
  if (!user) return applyAccessibilityPreferences(getAccessibilityPreferences());
  const { doc, getDoc, setDoc } = await import('firebase/firestore');
  const reference = doc(await getDb(), 'users', user.uid);
  const snapshot = await withTimeout(getDoc(reference), 'As preferências de acessibilidade');
  const remote = snapshot.data()?.[PROFILE_FIELD];
  if (remote && !hasPending()) return applyAccessibilityPreferences(remote);
  const local = getAccessibilityPreferences();
  await setDoc(reference, { [PROFILE_FIELD]: local }, { merge: true });
  setPending(false);
  return applyAccessibilityPreferences(local);
}

export async function saveAccessibilityPreferences(value, user = auth.currentUser) {
  const preferences = applyAccessibilityPreferences(value);
  if (user) {
    setPending(true);
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(await getDb(), 'users', user.uid), { [PROFILE_FIELD]: preferences }, { merge: true });
    setPending(false);
  }
  return preferences;
}

export function reapplyStoredAccessibilityPreferences() {
  return applyAccessibilityPreferences(getAccessibilityPreferences(), { cache: false });
}

export function initializeAccessibility() {
  reapplyStoredAccessibilityPreferences();
  if (!window.MolTheme && !window.__molAccessibilityMediaListener) {
    window.__molAccessibilityMediaListener = true;
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
      const preferences = getAccessibilityPreferences();
      if (preferences.theme === 'system') applyAccessibilityPreferences(preferences, { cache: false });
    });
  }
  if (!window.MolTheme && !window.__molAccessibilityLifecycleListener) {
    window.__molAccessibilityLifecycleListener = true;
    // O Safari restaura páginas pelo BFCache ao voltar com o gesto lateral.
    // Nessa restauração os módulos não executam novamente, então o tema salvo
    // precisa ser reaplicado quando a página volta a ficar visível.
    window.addEventListener('pageshow', reapplyStoredAccessibilityPreferences);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) reapplyStoredAccessibilityPreferences();
    });
    window.addEventListener('storage', event => {
      if (event.key === STORAGE_KEY) reapplyStoredAccessibilityPreferences();
    });
  }
  if (!window.__molAccessibilityAuthListener) {
    window.__molAccessibilityAuthListener = true;
    watchAuthState( user => {
      if (user) syncAccessibilityForUser(user).catch(error => console.warn('Preferências de acessibilidade não sincronizadas:', error.message));
    });
  }
}
