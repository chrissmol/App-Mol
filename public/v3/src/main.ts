import { mount } from 'svelte';
import './lib/tokens.css';
import { applyTheme } from './lib/theme';
import App from './App.svelte';

applyTheme();
// Contorno de foco só para teclado e controle da TV: no toque ele some (no iPhone aparecia depois de tocar).
const root = document.documentElement;
addEventListener('pointerdown', () => { root.dataset.input = 'touch'; }, true);
addEventListener('keydown', () => { delete root.dataset.input; }, true);
// Guarda o convite de instalação do Chrome/Edge para o botão de Ajustes > Dispositivo e app.
addEventListener('beforeinstallprompt', event => { event.preventDefault(); (window as unknown as { __molInstallPrompt: Event }).__molInstallPrompt = event; dispatchEvent(new Event('mol-install-available')); });
mount(App, { target: document.getElementById('app')! });
