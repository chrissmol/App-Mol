// Idioma escolhido, sem os dicionários: quem usa em português não baixa as traduções.
export const STORAGE_KEY = 'mol-accessibility';

export const supportedLanguages = [
  { code: 'pt-BR', label: 'Português', shortLabel: 'PT' },
  { code: 'en-US', label: 'English', shortLabel: 'EN' },
  { code: 'es-ES', label: 'Español', shortLabel: 'ES' }
];

const languageSet = new Set(supportedLanguages.map(language => language.code));

export function closestSupported(language) {
  const normalized = String(language || '').trim();
  if (languageSet.has(normalized)) return normalized;
  const base = normalized.toLocaleLowerCase('en-US').split('-')[0];
  if (base === 'en') return 'en-US';
  if (base === 'es') return 'es-ES';
  return 'pt-BR';
}

export function readAccessibilityLanguage() {
  try {
    const preferences = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const language = preferences?.language || {};
    return {
      mode: ['system', ...languageSet].includes(language.mode) ? language.mode : 'system',
      value: languageSet.has(language.value) ? language.value : 'pt-BR'
    };
  } catch {
    return { mode: 'system', value: 'pt-BR' };
  }
}

export function resolveLanguagePreference(preference = readAccessibilityLanguage()) {
  if (preference.mode && preference.mode !== 'system') return closestSupported(preference.mode);
  return closestSupported(navigator.languages?.[0] || navigator.language || preference.value);
}

let translator = null;
let active = 'pt-BR';

/** Idioma ligado agora, para datas e números. */
export const locale = () => active;
/** Traduz texto que não passa pela tela (compartilhar, imagem, notificação, busca). Em português devolve igual. */
export const tr = value => (translator ? translator(value) : value);
export function setTranslator(language, translate) { active = language; translator = language === 'pt-BR' ? null : translate; }
