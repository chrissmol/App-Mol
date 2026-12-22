<script lang="ts">
  import type { User } from 'firebase/auth';
  import { watchAuthState } from '../../js/modules/auth.js';
  import Shell from './lib/Shell.svelte';
  import { replaceHash, routeFrom, subFrom } from './lib/route';
  import { loadModules, routeOn } from './lib/modules.svelte';
  import Overlays from './lib/Overlays.svelte';
  import Hoje from './screens/Hoje.svelte';
  import { fetchProfile } from './screens/voce/data';
  import { getLocalItem, getSessionItem, setSessionItem } from '../../js/utils/storage.js';
  import { startReminderMonitor, syncRemindersForUser } from '../../js/utils/reminders.js';

  // O Hoje vem na abertura; as outras telas baixam sob demanda (o app abre mais leve).
  const SCREENS = {
    treino: () => import('./screens/treino/Treino.svelte'),
    dieta: () => import('./screens/dieta/Dieta.svelte'),
    assistente: () => import('./screens/Assistente.svelte'),
    voce: () => import('./screens/Voce.svelte'),
  };
  const loadLogin = () => import('./screens/entrada/Login.svelte');
  const loadWelcome = () => import('./screens/entrada/BoasVindas.svelte');
  const loadConsent = () => import('./screens/entrada/Consentimento.svelte');

  // undefined = ainda conferindo a conta; null = sem conta (mostra a entrada aqui mesmo, sem página antiga).
  let user = $state<User | null | undefined>(undefined);
  // Dados de saúde só depois do "Concordo" (guardado neste aparelho, como antes era a caixa da entrada).
  let consented = $state(Boolean(getLocalItem('mol-consent-at')));
  let hash = $state(location.hash);
  // Aba desligada pelo modo de uso (ex.: #/treino em só dieta) abre o Hoje.
  const current = $derived(routeOn(routeFrom(hash)) ? routeFrom(hash) : 'hoje');
  const path = $derived(subFrom(hash));
  const welcome = $derived(/^#\/boas-vindas/.test(hash));

  $effect(() => watchAuthState((next: User | null) => { user = next; if (next) loadModules(next.uid); }));
  // Lembretes e registro de erros (página Admin): o app antigo ligava os dois, o novo precisa ligar também.
  $effect(() => {
    if (!user || !consented) return;
    syncRemindersForUser(user).catch(error => console.warn('Lembretes não sincronizados:', error.message)).finally(startReminderMonitor);
    import('../../js/modules/telemetry.js').then(module => module.setupTelemetry()).catch(() => {});
  });
  // Entrar numa tela interna (#/voce → #/voce/historico) desliza como o push do iOS; trocar de aba não anima.
  let push = $state(false);
  const depth = (value: string) => value.split('?')[0].split('/').filter(Boolean).length;
  $effect(() => {
    const sync = () => {
      push = routeFrom(location.hash) === routeFrom(hash) && depth(location.hash) > depth(hash);
      hash = location.hash; scrollTo(0, 0);
    };
    addEventListener('hashchange', sync);
    return () => removeEventListener('hashchange', sync);
  });
  $effect(() => {
    document.title = user === null ? 'Entrar · Mol' : user && !consented ? 'Seus dados · Mol' : welcome ? 'Boas-vindas · Mol' : `${current === 'voce' ? 'Você' : current[0].toUpperCase() + current.slice(1)} · Mol`;
  });
  // Conta nova, sem objetivo nem corpo: boas-vindas antes do Hoje (mesma regra do início antigo). Uma vez por aba.
  $effect(() => {
    if (!user || welcome || !consented) return;
    const uid = user.uid;
    if (getLocalItem(`mol-onboarding-done-${uid}`) || getSessionItem(`mol-onboarding-checked-${uid}`)) return;
    fetchProfile(uid).then(profile => {
      setSessionItem(`mol-onboarding-checked-${uid}`, '1');
      if (!profile.onboardingConcluido && !profile.objetivo && !profile.alturaCm) replaceHash('#/boas-vindas');
    }).catch(() => {});
  });

  // Com o app aberto e parado, adianta as outras telas: trocar de aba continua na hora.
  $effect(() => {
    if (!user) return;
    const timer = setTimeout(() => Object.values(SCREENS).forEach(load => load().catch(() => {})), 1500);
    return () => clearTimeout(timer);
  });
</script>

{#snippet opening()}<div class="skeleton" role="status" aria-label="Abrindo a tela"><div></div><div></div></div>{/snippet}
{#snippet failed()}
  <div class="card empty-state" role="alert">
    <strong>Não deu para abrir esta tela</strong>
    <p>Confira a internet e tente de novo.</p>
    <button class="btn-text" type="button" onclick={() => location.reload()}>Tentar de novo</button>
  </div>
{/snippet}

{#if user === null}
  {#await loadLogin() then { default: Login }}<Login />{:catch}{@render failed()}{/await}
{:else if user && !consented}
  {#await loadConsent() then { default: Consentimento }}<Consentimento onaccept={() => { consented = true; }} />{:catch}{@render failed()}{/await}
{:else if user && welcome}
  {#await loadWelcome() then { default: BoasVindas }}<BoasVindas {user} />{:catch}{@render failed()}{/await}
{:else if user}
  <Shell {current}>
    {#key hash.split('?')[0]}
      <div class="screen" class:push>
        {#if current === 'hoje'}<Hoje {user} />
        {:else}{#await SCREENS[current]()}{@render opening()}{:then { default: Screen }}<Screen {user} {path} />{:catch}{@render failed()}{/await}{/if}
      </div>
    {/key}
  </Shell>
{:else}
  <!-- Abertura como a de um app do iPhone: só a marca, e só se a conta demorar (abrir rápido não pisca nada). -->
  <div class="launch" role="status" aria-label="Abrindo o Mol"><img src="/assets/mol-mark.svg" width="64" height="64" alt="" /></div>
{/if}
<Overlays />

<style>
  .launch { display: grid; place-items: center; min-height: 100dvh; animation: launch-in 300ms 500ms both; }
  @keyframes launch-in { from { opacity: 0; } }
</style>
