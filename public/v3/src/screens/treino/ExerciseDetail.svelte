<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import type { WorkoutState } from './workout.svelte';
  import { rankExerciseSubstitutes } from '../../../../js/modules/workout-coach.js';
  import { detailedExerciseGroup, exerciseEquipment, exerciseGuidance } from '../../../../js/modules/exercise-presentation.js';
  import { exercisePoseFrames, exercisePoseLabel } from '../../../../js/modules/exercise-poses.js';
  import { formatWeight } from '../../../../js/utils/units.js';

  let { workout, name, onclose, onadd }: { workout: WorkoutState; name: string; onclose: () => void; onadd?: () => void } = $props();

  // svelte-ignore state_referenced_locally (a folha mostra um exercício só)
  const exercise = workout.catalog.find(item => item.nome === name) || { nome: name, grupo: 'Outros' };
  const frames = exercisePoseFrames(exercise);
  const guide = exerciseGuidance(exercise);
  // svelte-ignore state_referenced_locally (idem)
  const substitutes = rankExerciseSubstitutes(exercise, workout.catalog, detailedExerciseGroup).slice(0, 3);
  // svelte-ignore state_referenced_locally (idem)
  const history = [...(workout.history.get(name) || [])].slice(0, 6).reverse();
  // O gráfico usa a 1RM estimada: mostra a evolução real mesmo variando carga e repetições.
  const loads = history.map(item => item.kg * (1 + item.reps / 30));
  const max = Math.max(...loads, 1);
  const points = loads.map((load, index) => `${index * (100 / Math.max(loads.length - 1, 1))},${40 - (load / max) * 34}`).join(' ');
  const best = Math.max(0, ...loads);

  // A pose alterna entre início e fim do movimento (parada se a pessoa pediu menos movimento).
  let frame = $state(0);
  $effect(() => {
    if (document.documentElement.dataset.reduceMotion === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => { frame = 1 - frame; }, 900);
    return () => clearInterval(timer);
  });
</script>

<Sheet title={name} {onclose}>
  {#snippet action()}{#if onadd}<button class="btn-text" type="button" onclick={onadd}>Adicionar</button>{/if}{/snippet}
  <div class="pose" role="img" aria-label={exercisePoseLabel(exercise)}>{@html frames[frame]}</div>
  <p class="eyebrow">{detailedExerciseGroup(exercise)} · {exerciseEquipment(exercise)}</p>

  {#if history.length}
    <section class="card chart">
      <h3>Evolução recente</h3>
      <p class="accent num">1RM estimada: {formatWeight(best.toFixed(1))}</p>
      <svg viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" /></svg>
      <p class="muted num">{history.map(item => `${formatWeight(item.kg)} × ${item.reps}`).join(' · ')}</p>
    </section>
  {/if}

  <h3 class="section-title">Execução</h3>
  <p class="text">{guide.execucao}</p>
  <h3 class="section-title">Erros para evitar</h3>
  <p class="text">{guide.erros}</p>
  {#if substitutes.length}
    <h3 class="section-title">Pode trocar por</h3>
    <ul class="group">
      {#each substitutes as item (item.nome)}<li class="row static">{item.nome}</li>{/each}
    </ul>
  {/if}
  {#if onadd}<button class="btn-primary add" type="button" onclick={onadd}>Adicionar à rotina</button>{/if}
</Sheet>

<style>
  .pose { height: 180px; border-radius: var(--r-lg); background: var(--card); padding: var(--gutter-sm); }
  .pose :global(svg) { width: 100%; height: 100%; }
  .eyebrow { margin: var(--gutter-md) 0 0; color: var(--primary-text); font-size: 0.75rem; font-weight: 600; letter-spacing: 0.6px; text-transform: uppercase; }
  .chart { margin-top: var(--gutter-md); color: var(--primary-text); }
  .chart h3 { margin: 0; font-size: 0.9375rem; font-weight: 600; color: var(--on-surface); }
  .chart p { margin: 4px 0; }
  .chart svg { width: 100%; height: 64px; }
  .accent { font-weight: 600; }
  .text { margin: 0 var(--gutter-lg); line-height: 1.5; }
  .static { cursor: default; }
  .add { margin-top: var(--section); }
</style>
