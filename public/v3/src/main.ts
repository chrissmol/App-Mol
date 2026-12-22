import { mount } from 'svelte';
import './lib/tokens.css';
import { applyTheme } from './lib/theme';
import App from './App.svelte';
import { deferHashLinks, trackTrail } from './lib/route';
import { resolveLanguagePreference } from '../../js/utils/language-preference.js';
import { registerServiceWorker } from '../../js/utils/service-worker.js';

applyTheme();
// Contorno de foco só para teclado e controle da TV: no toque ele some (no iPhone aparecia depois de tocar).
const root = document.documentElement;
// Celular já abre como toque: o alerta que pega o foco ao abrir (ex.: Retomar treino?) não mostra contorno.
if (matchMedia('(pointer: coarse)').matches) root.dataset.input = 'touch';
addEventListener('pointerdown', () => { root.dataset.input = 'touch'; }, true);
addEventListener('keydown', () => { delete root.dataset.input; }, true);
// Guarda o convite de instalação do Chrome/Edge para o botão de Ajustes > Dispositivo e app.
addEventListener('beforeinstallprompt', event => { event.preventDefault(); (window as unknown as { __molInstallPrompt: Event }).__molInstallPrompt = event; dispatchEvent(new Event('mol-install-available')); });
trackTrail();
deferHashLinks();
// Abre sem internet e recebe avisos no celular (antes só o app antigo registrava).
registerServiceWorker();
// As traduções só baixam para quem não usa em português. Se falhar (sem internet), o app abre em português.
const translations = resolveLanguagePreference() === 'pt-BR' ? Promise.resolve() : import('../../js/utils/language.js').then(module => module.initializeLanguage());
translations.catch(error => console.warn('Idioma não carregou:', error)).then(() => mount(App, { target: document.getElementById('app')! }));
