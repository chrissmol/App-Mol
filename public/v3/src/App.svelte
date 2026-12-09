<script lang="ts">
  import type { User } from 'firebase/auth';
  import { watchProtectedPage } from '../../js/modules/auth.js';
  import Shell from './lib/Shell.svelte';
  import { routeFrom, subFrom } from './lib/route';
  import Overlays from './lib/Overlays.svelte';
  import Hoje from './screens/Hoje.svelte';
  import Treino from './screens/treino/Treino.svelte';
  import Dieta from './screens/dieta/Dieta.svelte';
  import Assistente from './screens/Assistente.svelte';
  import Voce from './screens/Voce.svelte';

  const SCREENS = { hoje: Hoje, treino: Treino, dieta: Dieta, assistente: Assistente, voce: Voce };

  let user = $state<User | null>(null);
  let hash = $state(location.hash);
  const current = $derived(routeFrom(hash));
  const path = $derived(subFrom(hash));

  $effect(() => watchProtectedPage((next: User) => { user = next; }, '/pages/login.html'));
  $effect(() => {
    const sync = () => { hash = location.hash; scrollTo(0, 0); };
    addEventListener('hashchange', sync);
    return () => removeEventListener('hashchange', sync);
  });
  $effect(() => { document.title = `${current === 'voce' ? 'Você' : current[0].toUpperCase() + current.slice(1)} · Mol`; });

  const Screen = $derived(SCREENS[current]);
</script>

{#if user}
  <Shell {current}>
    {#key hash.split('?')[0]}
      <div class="screen">
        {#if current === 'voce'}<Voce {user} {path} />{:else if current === 'treino'}<Treino {user} {path} />{:else}<Screen {user} />{/if}
      </div>
    {/key}
  </Shell>
  <Overlays />
{:else}
  <p class="loading" role="status">Abrindo o Mol…</p>
{/if}

<style>
  .loading { display: grid; place-items: center; min-height: 100dvh; margin: 0; color: var(--on-surface-variant); }
</style>
