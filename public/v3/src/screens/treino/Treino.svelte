<script lang="ts">
  import type { User } from 'firebase/auth';
  import { confirmAction } from '../../lib/overlay.svelte';
  import { replaceHash } from '../../lib/route';
  import { getLocalItem } from '../../../../js/utils/storage.js';
  import { activeWorkoutFrom } from '../../../../js/utils/active-workout.js';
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

  // O atalho sai do caminho do voltar (replaceHash): voltar para ele começava o treino de novo.
  // Atalhos que vêm de fora (Hoje, lembretes, app antigo): ?rotina=<id> começa, ?retomar=1 volta, ?acao=nova cria.
  $effect(() => {
    void (async () => {
      const draft = await workout.load();
      if (draft) {
        // Treino de hoje volta sozinho (o cartão "Treino em andamento" aparece na lista). Só pergunta se ficou parado há muito
        // tempo, e recusar não apaga nada: quem quer jogar fora usa "Cancelar treino".
        const recent = activeWorkoutFrom(getLocalItem(`mol-workout-draft-${user.uid}`));
        if (recent || params.get('retomar') === '1' || await confirmAction({ title: 'Retomar treino?', message: `"${draft.nomeRotina || 'Treino'}" ficou pela metade. Suas séries continuam guardadas.`, confirmText: 'Retomar', cancelText: 'Agora não' })) workout.resume(draft);
      }
      const requested = params.get('rotina');
      if (requested && workout.routine(requested)) replaceHash(`#/treino/rotina/${workout.start(requested)}`);
      else if (params.get('retomar') === '1' && workout.session) replaceHash(`#/treino/rotina/${workout.session.routineId}`);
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
