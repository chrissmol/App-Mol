<script lang="ts">
  import type { User } from 'firebase/auth';
  import { deleteUser } from 'firebase/auth';
  import { clearIndexedDbPersistence, doc, getDoc, setDoc, terminate, waitForPendingWrites } from 'firebase/firestore';
  import PageHeader from '../../lib/PageHeader.svelte';
  import Icon from '../../lib/Icon.svelte';
  import { applyTheme } from '../../lib/theme';
  import { askPassword, confirmAction, openLegal, toast } from '../../lib/overlay.svelte';
  import { getDb } from '../../../../js/config/firebase-config.js';
  import { logout } from '../../../../js/modules/auth.js';
  import { accountErrorMessage, clearTemporaryData, deleteUserData, exportUserData, isIosDevice, isStandalone, reauthenticate, updateApplication } from '../../../../js/modules/account.js';
  import { getAccessibilityPreferences, saveAccessibilityPreferences, syncAccessibilityForUser } from '../../../../js/utils/accessibility.js';
  import { MODULE_DEFINITIONS, MODULE_PRESETS, normalizeAppModules, presetFromModules, saveAppModules, syncAppModulesForUser } from '../../../../js/utils/app-modules.js';
  import { getReminderPreferences, requestReminderPermission, saveReminderPreferences, sendTestReminder, syncRemindersForUser } from '../../../../js/utils/reminders.js';
  import { isTrustedDevice, setTrustedDevice } from '../../../../js/utils/offline.js';
  import { clearUserCaches, removeLocalItemsWithPrefix } from '../../../../js/utils/storage.js';
  import { resolveLanguagePreference, supportedLanguages } from '../../../../js/utils/language-preference.js';
  import { PETS, getPet, petAvatarSrc, petId, rememberPet } from '../../../../js/utils/pet.js';

  let { user, section, label }: { user: User; section: string; label: string } = $props();

  type Prefs = ReturnType<typeof getAccessibilityPreferences>;
  type Modules = Record<string, boolean>;

  // ---- Aparência, acessibilidade e retorno sensorial: mesma preferência (users.preferenciasAcessibilidade) do app atual.
  let prefs = $state<Prefs>(getAccessibilityPreferences());
  async function setPref<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    prefs = { ...prefs, [key]: value };
    try { prefs = await saveAccessibilityPreferences(prefs); }
    catch { /* sem internet: vale neste aparelho e sobe na próxima troca */ }
    applyTheme();
  }

  const STYLES = [
    { id: 'classic', label: 'Clássico', hint: 'Limpo, com o verde como assinatura.' },
    { id: 'gamer', label: 'Gamer neon', hint: 'Mais brilho e contraste, bom à noite.' },
    { id: 'cave', label: 'Caveira', hint: 'Mais escuro e seco, sem trocar o verde.' },
  ] as const;
  const LANGUAGES = [{ code: 'system', label: 'Do aparelho' }, ...supportedLanguages] as { code: string; label: string }[];
  async function setLanguage(code: string) {
    const before = resolveLanguagePreference();
    await setPref('language', { mode: code, value: code === 'system' ? prefs.language.value : code } as Prefs['language']);
    // As traduções entram na abertura do app.
    if (resolveLanguagePreference() !== before) location.reload();
  }

  // ---- Experiência
  let pet = $state(getPet().id);
  let memory = $state<string[]>([]);
  let modules = $state<Modules>(normalizeAppModules());
  let customOpen = $state(false);
  const preset = $derived(customOpen ? 'custom' : presetFromModules(modules));
  const PRESETS = [
    { id: 'complete', label: 'Treino e dieta', hint: 'Tudo o que o Mol tem.' },
    { id: 'training', label: 'Só treino', hint: 'Esconde a dieta e o que é de alimentação.' },
    { id: 'diet', label: 'Só dieta', hint: 'Esconde o treino e o que é de academia.' },
    { id: 'custom', label: 'Personalizado', hint: 'Você escolhe o que aparece.' },
  ] as const;

  async function choosePet(id: string) {
    const previous = pet;
    pet = id; rememberPet(id);
    try { await setDoc(doc(await getDb(), 'users', user.uid), { assistentePet: id }, { merge: true }); }
    catch { pet = previous; rememberPet(previous); toast('Não deu para salvar o pet. Confira a internet.'); }
  }
  async function clearMemory() {
    if (!await confirmAction({ title: 'Apagar memória?', message: 'O assistente esquece o que você pediu para ele lembrar.', confirmText: 'Apagar', danger: true })) return;
    try { await setDoc(doc(await getDb(), 'users', user.uid), { assistenteMemoria: [] }, { merge: true }); memory = []; toast('Memória do assistente apagada.'); }
    catch { toast('Não foi possível apagar agora.'); }
  }
  async function setModules(next: Modules) {
    modules = normalizeAppModules(next);
    try { modules = await saveAppModules(modules); }
    catch { toast('Aplicado neste aparelho. A conta atualiza quando voltar a internet.'); }
  }
  function choosePreset(id: (typeof PRESETS)[number]['id']) {
    customOpen = id === 'custom';
    if (id !== 'custom') setModules({ ...MODULE_PRESETS[id] });
  }

  // ---- Dispositivo e app
  let trusted = $state(isTrustedDevice());
  let trustedBusy = $state(false);
  let reminders = $state(getReminderPreferences());
  let installed = $state(isStandalone());
  let canPrompt = $state(Boolean((window as unknown as { __molInstallPrompt?: unknown }).__molInstallPrompt));
  const ios = isIosDevice();

  async function toggleTrusted(enabled: boolean) {
    trustedBusy = true;
    try {
      if (enabled) {
        if (!setTrustedDevice(true)) throw new Error('Armazenamento local indisponível.');
        toast('Modo offline ligado. Reiniciando o Mol…');
      } else {
        if (!navigator.onLine) throw new Error('Conecte-se à internet antes de remover os dados offline deste aparelho.');
        const db = await getDb();
        await waitForPendingWrites(db);
        await terminate(db);
        await clearIndexedDbPersistence(db);
        setTrustedDevice(false);
        toast('Dados offline removidos. Reiniciando…');
      }
      setTimeout(() => location.reload(), 600);
    } catch (error) {
      trusted = isTrustedDevice(); trustedBusy = false;
      toast((error as Error).message || 'Não foi possível mudar o modo offline.');
    }
  }
  async function toggleReminders(enabled: boolean) {
    try { if (enabled) await requestReminderPermission(); }
    catch (error) { enabled = false; toast((error as Error).message || 'Não foi possível ligar os lembretes.'); }
    saveReminderPreferences({ ...reminders, enabled });
    reminders = getReminderPreferences();
  }
  function setTime(key: 'workoutTime' | 'mealTime', value: string) {
    saveReminderPreferences({ ...reminders, [key]: value });
    reminders = getReminderPreferences();
  }
  async function testReminder() {
    try { await sendTestReminder(); toast('Lembrete enviado.'); }
    catch (error) { toast((error as Error).message || 'Não foi possível enviar o lembrete.'); }
  }
  async function install() {
    const prompt = (window as unknown as { __molInstallPrompt?: { prompt: () => Promise<void> } | null }).__molInstallPrompt;
    if (ios && !prompt) return toast('No Safari: Compartilhar > Adicionar à Tela de Início.');
    if (!prompt) return toast('Use o ícone de instalar na barra de endereço do navegador.');
    try { await prompt.prompt(); (window as unknown as { __molInstallPrompt: null }).__molInstallPrompt = null; canPrompt = false; }
    catch { toast('Não foi possível abrir a instalação agora.'); }
  }
  async function refresh() {
    if (!await confirmAction({ title: 'Atualizar o Mol?', message: 'Busca a versão mais nova e recarrega. Seus dados e ajustes ficam.', confirmText: 'Atualizar' })) return;
    try { await updateApplication(); } catch (error) { toast((error as Error).message || 'Não foi possível atualizar.'); }
  }
  async function clearTemp() {
    if (!await confirmAction({ title: 'Limpar temporários?', message: 'Remove caches deste aparelho. Treinos, dieta, conta e ajustes ficam.', confirmText: 'Limpar' })) return;
    clearTemporaryData();
    toast('Dados temporários limpos.');
  }

  // ---- Conta
  let busy = $state('');
  async function exportData() {
    busy = 'export';
    try { await exportUserData(await getDb(), user); toast('Dados exportados.'); }
    catch (error) { toast(accountErrorMessage(error, 'Não foi possível exportar seus dados.')); }
    finally { busy = ''; }
  }
  async function signOut() {
    if (!await confirmAction({ title: 'Sair desta conta?', message: 'Você vai precisar entrar de novo para ver seus dados.', confirmText: 'Sair' })) return;
    clearUserCaches();
    await logout();
    location.replace('/v3/');
  }
  async function removeAccount() {
    if (!await confirmAction({ title: 'Excluir conta?', message: 'Perfil, treinos, sessões, pesos, dieta e diário serão apagados para sempre.', confirmText: 'Excluir', danger: true })) return;
    busy = 'delete';
    try {
      await reauthenticate(user, askPassword);
      await deleteUserData(await getDb(), user);
      await deleteUser(user);
      removeLocalItemsWithPrefix('mol-');
      location.replace('/v3/');
    } catch (error) {
      busy = '';
      if ((error as Error)?.message !== 'Exclusão cancelada.') toast(accountErrorMessage(error, 'Não foi possível excluir a conta.'));
    }
  }

  // O que está na conta vence o que está neste aparelho (outro aparelho pode ter mudado).
  $effect(() => {
    const language = resolveLanguagePreference();
    syncAccessibilityForUser(user).then(value => { prefs = value; applyTheme(); if (resolveLanguagePreference() !== language) location.reload(); }).catch(() => {});
    syncAppModulesForUser(user).then(value => { modules = value; }).catch(() => {});
    syncRemindersForUser(user).then(value => { reminders = value; }).catch(() => {});
    getDb().then(db => getDoc(doc(db, 'users', user.uid))).then(snap => {
      const data = snap.data() || {};
      if (data.assistentePet && data.assistentePet !== pet) { pet = petId(data.assistentePet); rememberPet(pet); }
      memory = Array.isArray(data.assistenteMemoria) ? data.assistenteMemoria.filter((item: unknown) => typeof item === 'string') : [];
    }).catch(() => {});
    const onInstall = () => { canPrompt = true; };
    const onInstalled = () => { installed = true; toast('Mol instalado neste aparelho.'); };
    addEventListener('mol-install-available', onInstall);
    addEventListener('appinstalled', onInstalled);
    return () => { removeEventListener('mol-install-available', onInstall); removeEventListener('appinstalled', onInstalled); };
  });
</script>

{#snippet radio(checked: boolean, text: string, choose: () => void, hint = '')}
  <li role="none">
    <button class="row" type="button" role="radio" aria-checked={checked} onclick={choose}>
      {#if hint}<span class="stack"><span>{text}</span><small>{hint}</small></span>{:else}<span>{text}</span>{/if}
      <span class="trail">{#if checked}<Icon name="Check" size={20} />{/if}</span>
    </button>
  </li>
{/snippet}

{#snippet toggle(id: string, text: string, checked: boolean, change: (on: boolean) => void, hint = '', disabled = false)}
  <li>
    <label class="row" for={id}>
      {#if hint}<span class="stack"><span>{text}</span><small>{hint}</small></span>{:else}<span>{text}</span>{/if}
      <input {id} class="switch" type="checkbox" role="switch" {checked} {disabled} onchange={event => change(event.currentTarget.checked)} />
    </label>
  </li>
{/snippet}

<PageHeader title={label} eyebrow="" back={{ label: 'Você', href: '#/voce' }} />

{#if section === 'aparencia'}
  <h2 class="section-title">Tema</h2>
  <ul class="group" role="radiogroup" aria-label="Tema">
    {@render radio(prefs.theme === 'system', 'Automático', () => setPref('theme', 'system'), 'Segue o claro ou escuro do aparelho')}
    {@render radio(prefs.theme === 'light', 'Claro', () => setPref('theme', 'light'))}
    {@render radio(prefs.theme === 'dark', 'Escuro', () => setPref('theme', 'dark'))}
  </ul>
  <h2 class="section-title">Estilo visual</h2>
  <ul class="group" role="radiogroup" aria-label="Estilo visual">
    {#each STYLES as item (item.id)}{@render radio(prefs.visualStyle === item.id, item.label, () => setPref('visualStyle', item.id), item.hint)}{/each}
  </ul>
  <h2 class="section-title">Densidade</h2>
  <ul class="group" role="radiogroup" aria-label="Densidade">
    {@render radio(prefs.density === 'comfortable', 'Confortável', () => setPref('density', 'comfortable'))}
    {@render radio(prefs.density === 'compact', 'Compacta', () => setPref('density', 'compact'), 'Mais itens na tela')}
  </ul>
  <h2 class="section-title">Cards</h2>
  <ul class="group" role="radiogroup" aria-label="Estilo dos cards">
    {@render radio(prefs.cardStyle === 'discreet', 'Discreto', () => setPref('cardStyle', 'discreet'), 'Linha fina, sem sombra')}
    {@render radio(prefs.cardStyle === 'elevated', 'Elevado', () => setPref('cardStyle', 'elevated'), 'Sombra leve')}
    {@render radio(prefs.cardStyle === 'neon', 'Neon', () => setPref('cardStyle', 'neon'), 'Contorno verde iluminado')}
  </ul>
  <h2 class="section-title">Organização do início</h2>
  <ul class="group" role="radiogroup" aria-label="Organização do início">
    {@render radio(prefs.dashboardLayout === 'automatic', 'Automática', () => setPref('dashboardLayout', 'automatic'), 'O Mol escolhe a ordem pelo seu dia')}
    {@render radio(prefs.dashboardLayout === 'custom', 'Personalizada', () => setPref('dashboardLayout', 'custom'), 'Você escolhe a ordem')}
  </ul>
  <p class="section-note">Tudo aqui vale neste aparelho e nos outros em que você entrar com a mesma conta.</p>

{:else if section === 'acessibilidade'}
  <h2 class="section-title">Leitura</h2>
  <ul class="group">
    {@render toggle('pref-contrast', 'Contraste elevado', prefs.contrast, on => setPref('contrast', on), 'Textos secundários e linhas mais fortes')}
    {@render toggle('pref-large', 'Texto ampliado', prefs.largeText, on => setPref('largeText', on), 'Aumenta todos os textos do app')}
    {@render toggle('pref-motion', 'Reduzir movimento', prefs.reduceMotion, on => setPref('reduceMotion', on), 'Tira animações e transições')}
  </ul>
  <h2 class="section-title">Idioma</h2>
  <ul class="group" role="radiogroup" aria-label="Idioma">
    {#each LANGUAGES as item (item.code)}{@render radio(prefs.language.mode === item.code, item.label, () => setLanguage(item.code))}{/each}
  </ul>
  <h2 class="section-title">Unidades</h2>
  <ul class="group" role="radiogroup" aria-label="Unidades">
    {@render radio(prefs.units === 'metric', 'Quilos e centímetros', () => setPref('units', 'metric'))}
    {@render radio(prefs.units === 'imperial', 'Libras e polegadas', () => setPref('units', 'imperial'))}
  </ul>

{:else if section === 'experiencia'}
  <h2 class="section-title">Quem te acompanha</h2>
  <ul class="group" role="radiogroup" aria-label="Pet">
    {#each Object.values(PETS) as item (item.id)}
      <li role="none">
        <button class="row" type="button" role="radio" aria-checked={pet === item.id} onclick={() => choosePet(item.id)}>
          <span class="pet"><img src={petAvatarSrc(item)} alt="" width="32" height="32" />{item.id === 'nenhum' ? 'Sem pet' : item.name}</span>
          <span class="trail">{#if pet === item.id}<Icon name="Check" size={20} />{/if}</span>
        </button>
      </li>
    {/each}
  </ul>
  <p class="section-note">Todos sabem e fazem as mesmas coisas. Escolha quem você prefere ver.</p>

  {#if memory.length}
    <h2 class="section-title">O que o assistente lembra</h2>
    <ul class="group">
      {#each memory as item, index (index)}<li><p class="row">{item}</p></li>{/each}
      <li><button class="row danger" type="button" onclick={clearMemory}><span>Apagar memória</span></button></li>
    </ul>
  {/if}

  <h2 class="section-title">No treino</h2>
  <ul class="group">
    {@render toggle('pref-animations', 'Animações', prefs.animations, on => setPref('animations', on))}
    {@render toggle('pref-sound', 'Sons', prefs.sound, on => setPref('sound', on))}
    {@render toggle('pref-vibration', 'Vibração', prefs.vibration, on => setPref('vibration', on))}
  </ul>

  <h2 class="section-title">O que aparece no app</h2>
  <ul class="group" role="radiogroup" aria-label="Modo de uso">
    {#each PRESETS as item (item.id)}{@render radio(preset === item.id, item.label, () => choosePreset(item.id), item.hint)}{/each}
  </ul>
  {#if preset === 'custom'}
    <ul class="group spaced">
      {#each MODULE_DEFINITIONS as item (item.id)}
        {@render toggle(`module-${item.id}`, item.label, modules[item.id] !== false, on => setModules({ ...modules, [item.id]: on }), item.description)}
      {/each}
    </ul>
  {/if}

{:else if section === 'dispositivo'}
  <h2 class="section-title">Neste aparelho</h2>
  <ul class="group">
    {@render toggle('device-offline', 'Disponível sem internet', trusted, on => { trusted = on; toggleTrusted(on); }, 'Guarda seus dados aqui. Ligue só em aparelho pessoal.', trustedBusy)}
    {@render toggle('device-reminders', 'Lembretes', reminders.enabled, toggleReminders, ios && !installed ? 'No iPhone, instale na Tela de Início para receber.' : 'Saem com o Mol aberto, no horário ou até 1 hora depois.')}
    {#if reminders.enabled}
      <li><label class="row" for="time-workout"><span>Treino</span><input id="time-workout" class="field num" type="time" value={reminders.workoutTime} onchange={event => setTime('workoutTime', event.currentTarget.value)} /></label></li>
      <li><label class="row" for="time-meal"><span>Refeição</span><input id="time-meal" class="field num" type="time" value={reminders.mealTime} onchange={event => setTime('mealTime', event.currentTarget.value)} /></label></li>
      <li><button class="row link" type="button" onclick={testReminder}><span>Enviar lembrete de teste</span><span class="trail"><Icon name="Bell" size={18} /></span></button></li>
    {/if}
  </ul>
  {#if reminders.enabled}<p class="section-note">Com dias marcados nas rotinas, o aviso de treino só sai nesses dias e usa o horário da rotina, se ela tiver um.</p>{/if}

  <h2 class="section-title">Aplicativo</h2>
  <ul class="group">
    {#if !installed}
      <li>
        <button class="row link" type="button" onclick={install}>
          <span class="stack">
            <span>{ios ? 'Adicionar à Tela de Início' : canPrompt ? 'Instalar o Mol' : 'Como instalar o Mol'}</span>
            <small>{ios ? 'No Safari: Compartilhar > Adicionar à Tela de Início.' : 'Abre em tela cheia e mais rápido na academia.'}</small>
          </span>
          <span class="trail"><Icon name="Download" size={18} /></span>
        </button>
      </li>
    {/if}
    <li><button class="row link" type="button" onclick={refresh}><span>Atualizar o Mol</span><span class="trail"><Icon name="RefreshCw" size={18} /></span></button></li>
    <li><button class="row link" type="button" onclick={clearTemp}><span>Limpar dados temporários</span><span class="trail"><Icon name="Trash2" size={18} /></span></button></li>
  </ul>
  {#if installed}<p class="section-note">O Mol já está instalado neste aparelho.</p>{/if}

{:else if section === 'conta'}
  <h2 class="section-title">Conta conectada</h2>
  <ul class="group">
    <li><p class="row"><span class="email">{user.email || user.displayName || 'Conta conectada'}</span></p></li>
    <li><button class="row link" type="button" disabled={busy === 'export'} onclick={exportData}><span>{busy === 'export' ? 'Exportando…' : 'Exportar meus dados'}</span><span class="trail"><Icon name="Download" size={18} /></span></button></li>
  </ul>
  <p class="section-note">Baixa um arquivo com perfil, treinos, sessões, pesos e dieta.</p>

  <h2 class="section-title">Documentos</h2>
  <ul class="group">
    <li><button class="row" type="button" onclick={() => openLegal('terms')}><span>Termos de Uso</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
    <li><button class="row" type="button" onclick={() => openLegal('privacy')}><span>Política de Privacidade</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
  </ul>

  <ul class="group spaced">
    <li><button class="row link" type="button" onclick={signOut}><span>Sair desta conta</span><span class="trail"><Icon name="LogOut" size={18} /></span></button></li>
    <li><button class="row danger" type="button" disabled={busy === 'delete'} onclick={removeAccount}><span>{busy === 'delete' ? 'Excluindo…' : 'Excluir conta e dados'}</span><span class="trail"><Icon name="Trash2" size={18} /></span></button></li>
  </ul>
  <p class="section-note">Excluir apaga perfil, treinos, sessões, pesos e dieta para sempre.</p>
{/if}

<style>
  .pet { display: inline-flex; align-items: center; gap: var(--gutter-md); }
  .pet img { border-radius: 9999px; }
  .link { color: var(--primary-text); }
  .spaced { margin-top: var(--gutter-xl); }
  p.row { margin: 0; cursor: default; }
  .email { overflow-wrap: anywhere; }
</style>
