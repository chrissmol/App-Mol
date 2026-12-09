import { mount } from 'svelte';
import './lib/tokens.css';
import { applyTheme } from './lib/theme';
import App from './App.svelte';

applyTheme();
// Guarda o convite de instalação do Chrome/Edge para o botão de Ajustes > Dispositivo e app.
addEventListener('beforeinstallprompt', event => { event.preventDefault(); (window as unknown as { __molInstallPrompt: Event }).__molInstallPrompt = event; dispatchEvent(new Event('mol-install-available')); });
mount(App, { target: document.getElementById('app')! });
