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
// Tamanho do Texto do iPhone (Ajustes > Tela e Brilho): o corpo do sistema tem 17 px no padrão. Fora do iPhone a fonte não existe e nada muda.
function followSystemText() {
  // Só no toque: o Safari do Mac também conhece a fonte, mas com 13 px, e encolheria o app no PC.
  if (!matchMedia('(pointer: coarse)').matches) return;
  const probe = document.createElement('span');
  probe.style.font = '-apple-system-body';
  if (!probe.style.font) return;
  document.body.append(probe);
  const size = parseFloat(getComputedStyle(probe).fontSize);
  probe.remove();
  // Até o maior tamanho comum (23 px); os tamanhos gigantes de acessibilidade quebrariam a tela.
  if (size) root.style.setProperty('--system-text', String(Math.min(23, Math.max(15, size)) / 17));
}
followSystemText();
document.addEventListener('visibilitychange', () => { if (!document.hidden) followSystemText(); });
// Guarda o convite de instalação do Chrome/Edge para o botão de Ajustes > Dispositivo e app.
addEventListener('beforeinstallprompt', event => { event.preventDefault(); (window as unknown as { __molInstallPrompt: Event }).__molInstallPrompt = event; dispatchEvent(new Event('mol-install-available')); });
trackTrail();
deferHashLinks();
// Abre sem internet e recebe avisos no celular (antes só o app antigo registrava).
registerServiceWorker();
// As traduções só baixam para quem não usa em português. Se falhar (sem internet), o app abre em português.
const translations = resolveLanguagePreference() === 'pt-BR' ? Promise.resolve() : import('../../js/utils/language.js').then(module => module.initializeLanguage());
translations.catch(error => console.warn('Idioma não carregou:', error)).then(() => mount(App, { target: document.getElementById('app')! }));
