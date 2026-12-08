<script lang="ts">
  import type { User } from 'firebase/auth';
  import { watchProtectedPage } from '../../js/modules/auth.js';
  import Shell from './lib/Shell.svelte';
  import { routeFrom } from './lib/route';
  import Hoje from './screens/Hoje.svelte';
  import Treino from './screens/Treino.svelte';
  import Dieta from './screens/Dieta.svelte';
  import Assistente from './screens/Assistente.svelte';
  import Voce from './screens/Voce.svelte';

  const SCREENS = { hoje: Hoje, treino: Treino, dieta: Dieta, assistente: Assistente, voce: Voce };

  let user = $state<User | null>(null);
  let current = $state(routeFrom(location.hash));

  $effect(() => watchProtectedPage((next: User) => { user = next; }, '/pages/login.html'));
  $effect(() => {
    const sync = () => { current = routeFrom(location.hash); scrollTo(0, 0); };
    addEventListener('hashchange', sync);
    return () => removeEventListener('hashchange', sync);
  });
  $effect(() => { document.title = `${current === 'voce' ? 'Você' : current[0].toUpperCase() + current.slice(1)} · Mol`; });

  const Screen = $derived(SCREENS[current]);
</script>

{#if user}
  <Shell {current}><Screen {user} /></Shell>
{:else}
  <p class="loading" role="status">Abrindo o Mol…</p>
{/if}

<style>
  .loading { display: grid; place-items: center; min-height: 100dvh; margin: 0; color: var(--on-surface-variant); }
</style>
