<script lang="ts">
  import type { User } from 'firebase/auth';
  import PageHeader from '../lib/PageHeader.svelte';
  import Icon from '../lib/Icon.svelte';
  import { loadToday, loadSessions } from '../lib/data';
  import Boneco from '../lib/Boneco.svelte';
  import { volumeByMuscleZone } from '../../../js/modules/workout-analytics.js';
  import { muscleMapLegendEntries } from '../../../js/modules/muscle-map.js';
  import { kcal, liters } from '../lib/format';
  import { getPet } from '../../../js/utils/pet.js';
  import { plural } from '../../../js/utils/plural.js';
  import { activeWorkoutFrom } from '../../../js/utils/active-workout.js';
  import { getLocalItem } from '../../../js/utils/storage.js';
  import { currentWorkout } from './treino/workout.svelte';

  let { user }: { user: User } = $props();
  const today = $derived(loadToday(user.uid));
  const firstName = $derived((user.displayName || '').split(' ')[0]);
  const sessions = $derived(loadSessions(user.uid));
  let days = $state(7);
  // Treino em andamento (neste app ou no antigo, mesmo rascunho): o cartão vira "Continuar".
  const live = $derived(currentWorkout()?.session ? true : Boolean(activeWorkoutFrom(getLocalItem(`mol-workout-draft-${user.uid}`))));
  const ring = (eaten: number, goal: number) => Math.min(100, (eaten / goal) * 100);
</script>

<PageHeader title={firstName ? `Olá, ${firstName}` : 'Hoje'} />

{#await today}
  <p class="muted" role="status">Carregando o seu dia…</p>
{:then day}
  <div class="grid">
    <section class="card workout" aria-labelledby="hoje-treino">
      <h2 id="hoje-treino">Treino de hoje</h2>
      {#if day.routine}
        <p class="big">{day.routine.name}</p>
        <p class="muted num">{plural(day.routine.exercises, 'exercício', 'exercícios')} · cerca de {day.routine.minutes} min</p>
        <a class="btn-primary" href={live ? '#/treino?retomar=1' : `#/treino?rotina=${day.routine.id}`}><Icon name="Dumbbell" size={20} />{live ? 'Continuar treino' : 'Começar treino'}</a>
      {:else}
        <p class="muted">Você ainda não tem uma rotina.</p>
        <a class="btn-text" href="#/treino">Montar rotina</a>
      {/if}
    </section>

    <section class="card food" aria-labelledby="hoje-comida">
      <h2 id="hoje-comida">Comida</h2>
      <!-- Correção 5: o total aparece uma vez só, dentro do anel. -->
      <div class="ring-row">
        <svg viewBox="0 0 36 36" class="ring" role="img" aria-label="{kcal(day.kcalEaten)} de {kcal(day.kcalGoal)} kcal">
          <circle cx="18" cy="18" r="15.9" pathLength="100" class="track" />
          <circle cx="18" cy="18" r="15.9" pathLength="100" class="fill" opacity={day.kcalEaten > 0 ? 1 : 0} stroke-dasharray="{ring(day.kcalEaten, day.kcalGoal)} 100" />
        </svg>
        <div>
          <p class="big num">{kcal(day.kcalEaten)}</p>
          <p class="muted num">de {kcal(day.kcalGoal)} kcal</p>
        </div>
      </div>
      <a class="btn-text" href="#/dieta">Ver dieta</a>
    </section>

    <section class="card water" aria-labelledby="hoje-agua">
      <h2 id="hoje-agua"><Icon name="Droplet" size={18} /> Água</h2>
      <p class="big num">{liters(day.waterMl)} <span class="muted">de {liters(day.waterGoalMl)} L</span></p>
      <progress max={day.waterGoalMl} value={Math.min(day.waterMl, day.waterGoalMl)} aria-label="Água do dia"></progress>
    </section>

    <section class="card muscles" aria-labelledby="hoje-musculos">
      <h2 id="hoje-musculos">Músculos treinados</h2>
      <div class="chips" role="group" aria-label="Período">
        {#each [7, 30] as period (period)}
          <button type="button" aria-pressed={days === period} onclick={() => (days = period)}>{period} dias</button>
        {/each}
      </div>
      {#await sessions then list}
        {@const scores = volumeByMuscleZone(list, days) as Record<string, number>}
        {@const trained = muscleMapLegendEntries(scores)}
        <Boneco {scores} />
        {#if trained.length}
          <p class="muted">Mais treinados: {trained.map(item => item.label).join(', ')}.</p>
        {:else}
          <p class="muted">Nenhum treino nos últimos {days} dias. Os músculos acendem em verde conforme você treina.</p>
        {/if}
      {:catch}
        <p class="muted" role="alert">Não deu para carregar os treinos.</p>
      {/await}
    </section>

    <p class="tip muted">{getPet().lines.workoutReminder}</p>
  </div>
{:catch}
  <p class="card" role="alert">Não deu para carregar o seu dia. Confira a internet e abra de novo.</p>
{/await}

<style>
  .grid { display: grid; gap: var(--gutter-md); }
  .big { margin: 0; font-size: 1.375rem; font-weight: 600; line-height: 1.75rem; }
  .workout .btn-primary { margin-top: var(--gutter-md); }
  .ring-row { display: flex; align-items: center; gap: var(--gutter-lg); }
  .ring { width: 88px; height: 88px; transform: rotate(-90deg); flex: none; }
  .ring circle { fill: none; stroke-width: 3.2; stroke-linecap: round; }
  .track { stroke: var(--outline-variant); }
  .fill { stroke: var(--primary); }
  h2 { display: flex; align-items: center; gap: var(--gutter-xs); }
  progress { width: 100%; height: 8px; margin-top: var(--gutter-sm); appearance: none; border: 0; border-radius: 9999px; background: var(--outline-variant); overflow: hidden; }
  progress::-webkit-progress-bar { background: var(--outline-variant); }
  progress::-webkit-progress-value { background: var(--primary); border-radius: 9999px; }
  progress::-moz-progress-bar { background: var(--primary); }
  .muscles .chips { margin: var(--gutter-sm) 0; }
  .muscles p { margin: var(--gutter-sm) 0 0; }
  .tip { margin: 0; padding: 0 var(--gutter-xs); }
  /* Correção 9: no PC, duas colunas cheias (treino ocupa a altura toda à esquerda). */
  @media (min-width: 1024px) {
    .grid { grid-template-columns: 1fr 1fr; }
    .workout { grid-row: span 2; display: flex; flex-direction: column; }
    .workout .btn-primary { margin-top: auto; }
    .workout .muted { margin-bottom: var(--gutter-xl); }
    .tip, .muscles { grid-column: 1 / -1; }
  }
</style>
