<script lang="ts">
  import type { User } from 'firebase/auth';
  import { confirmAction } from '../../lib/overlay.svelte';
  import { workoutFor } from './workout.svelte';
  import RoutineList from './RoutineList.svelte';
  import RoutineView from './RoutineView.svelte';
  import SummarySheet from './SummarySheet.svelte';

  let { user, path = [] }: { user: User; path?: string[] } = $props();

  // svelte-ignore state_referenced_locally (a tela é recriada ao trocar de conta)
  const workout = workoutFor(user.uid);
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  // Vindo do Hoje com "Começar"/"Continuar": espera decidir em vez de mostrar a lista e pular para a sessão.
  let routing = $state(Boolean(params.get('rotina') || params.get('retomar')));

  // Atalhos que vêm de fora (Hoje, lembretes, app antigo): ?rotina=<id> começa, ?retomar=1 volta, ?acao=nova cria.
  $effect(() => {
    void (async () => {
      const draft = await workout.load();
      if (draft) {
        const resume = params.get('retomar') === '1' || await confirmAction({ title: 'Retomar treino?', message: `"${draft.nomeRotina || 'Treino'}" ficou em andamento.`, confirmText: 'Retomar' });
        if (resume) { workout.resume(draft); location.hash = `#/treino/rotina/${draft.rotinaId}`; return; }
        workout.dropDraft();
      }
      const requested = params.get('rotina');
      if (requested && workout.routine(requested)) location.hash = `#/treino/rotina/${workout.start(requested)}`;
      else if (params.get('retomar') === '1' && workout.session) location.hash = `#/treino/rotina/${workout.session.routineId}`;
      else routing = false;
    })().catch(() => { routing = false; });
  });
</script>

{#if path[0] === 'rotina' && path[1]}
  <RoutineView {workout} id={path[1]} />
{:else if routing}
  <div class="skeleton" role="status" aria-label="Abrindo o treino"><div></div><div></div></div>
{:else}
  <RoutineList {workout} create={params.get('acao') === 'nova'} />
{/if}

{#if workout.summary}
  <SummarySheet {workout} onclose={() => { workout.summary = null; }} />
{/if}
