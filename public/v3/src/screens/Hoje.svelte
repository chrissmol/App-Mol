<script lang="ts">
  import type { User } from 'firebase/auth';
  import PageHeader from '../lib/PageHeader.svelte';
  import Icon from '../lib/Icon.svelte';
  import { addWater, cachedToday, loadToday, type Today, type TodayView } from '../lib/data';
  import Boneco from '../lib/Boneco.svelte';
  import { volumeByMuscleZone } from '../../../js/modules/workout-analytics.js';
  import { muscleMapLegendEntries } from '../../../js/modules/muscle-map.js';
  import { kcal, liters } from '../lib/format';
  import { plural } from '../../../js/utils/plural.js';
  import { activeWorkoutFrom } from '../../../js/utils/active-workout.js';
  import { getLocalItem } from '../../../js/utils/storage.js';
  import { currentWorkout } from './treino/workout.svelte';
  import { workoutOnDay } from '../../../js/modules/food-diary.js';
  import { toast } from '../lib/overlay.svelte';
  import { modules } from '../lib/modules.svelte';
  import { formatWeight } from '../../../js/utils/units.js';
  import { getPet } from '../../../js/utils/pet.js';

  let { user }: { user: User } = $props();
  const firstName = $derived((user.displayName || '').split(' ')[0]);
  // Abre na hora com o último Hoje deste aparelho e atualiza por baixo. Dia e treinos chegam juntos, num carregamento só.
  // svelte-ignore state_referenced_locally (cache só serve para a primeira pintura)
  let today = $state.raw<TodayView | null>(cachedToday(user.uid));
  let failed = $state(false);
  $effect(() => {
    let alive = true;
    loadToday(user.uid, modules.treino && modules.progresso, modules.dieta)
      .then(value => { if (alive) today = value.sessions || !today ? value : { ...value, sessions: today.sessions }; })
      .catch(error => { console.warn('Hoje não atualizado agora:', error.message); failed = true; });
    return () => { alive = false; };
  });
  const weekLine = (state: string) => { const { lines } = getPet(); return state === 'conquista' ? lines.weekGood : state === 'evolucao' ? lines.weekPartial : lines.weekEmpty; };
  let days = $state(7);
  // Treino em andamento (neste app ou no antigo, mesmo rascunho): o cartão vira "Continuar".
  const live = $derived.by(() => {
    const workout = currentWorkout();
    if (workout?.session) return workout.routine(workout.session.routineId)?.nome || 'Treino';
    return activeWorkoutFrom(getLocalItem(`mol-workout-draft-${user.uid}`))?.name;
  });
  // Um copo com um toque, sem abrir a Dieta. Toques seguidos entram na fila, para nenhum copo se perder.
  let water = $state<number | null>(null);
  let queue: Promise<unknown> = Promise.resolve();
  function drink(day: Today) {
    queue = queue.then(async () => {
      const before = water ?? day.waterMl;
      const { ml, saved } = await addWater(user.uid);
      water = ml;
      if (!saved) toast('Sem internet: guardado no aparelho e enviado quando a conexão voltar.');
      else toast(before < day.waterGoalMl && ml >= day.waterGoalMl ? getPet().lines.waterGoal : 'Copo de água somado (250 ml).');
    }).catch(error => { console.error('Água não salva:', error); toast('Não foi possível somar a água. Tente de novo.'); });
  }
  const ring = (eaten: number, goal: number) => Math.min(100, (eaten / goal) * 100);
</script>

<PageHeader title={firstName ? `Olá, ${firstName}` : 'Hoje'} />

{#if today}
  {@const { day, sessions: list, week } = today}
  {@const done = list ? workoutOnDay(list) : ''}
  <div class="grid">
    {#if modules.treino}
    <section class="card workout" aria-labelledby="hoje-treino">
      <h2 id="hoje-treino" class="label"><Icon name="Dumbbell" size={18} />Treino de hoje</h2>
      {#if live}
        <p class="big">{live}</p>
        <p class="muted">Treino em andamento</p>
        <a class="btn-primary" href="#/treino?retomar=1"><Icon name="Play" size={20} />Continuar treino</a>
      {:else if done}
        <!-- Já treinou hoje: o card comemora em vez de pedir para começar de novo. -->
        <p class="big">{done}</p>
        <p class="done"><Icon name="CircleCheck" size={18} />Feito hoje</p>
        <a class="btn-text flush" href="#/voce/historico">Ver no histórico</a>
      {:else if day.routine}
        <p class="big">{day.routine.name}</p>
        <p class="muted num">{plural(day.routine.exercises, 'exercício', 'exercícios')} · cerca de {day.routine.minutes} min</p>
        {#if day.routine.exercises}
          <a class="btn-primary" href="#/treino?rotina={day.routine.id}"><Icon name="Play" size={20} />Começar treino</a>
        {:else}
          <a class="btn-primary" href="#/treino/rotina/{day.routine.id}"><Icon name="Plus" size={20} />Adicionar exercícios</a>
        {/if}
      {:else}
        <p class="muted">Você ainda não tem uma rotina.</p>
        <a class="btn-text flush" href="#/treino">Montar rotina</a>
      {/if}
    </section>
    {/if}

    {#if modules.dieta}
    <a class="card food link" href="#/dieta" aria-labelledby="hoje-comida">
      <h2 id="hoje-comida" class="label"><Icon name="Utensils" size={18} />Comida<span class="chev"><Icon name="ChevronRight" size={18} /></span></h2>
      <!-- Correção 5: o total aparece uma vez só, ao lado do anel. -->
      <div class="ring-row">
        <svg viewBox="0 0 36 36" class="ring" role="img" aria-label="{kcal(day.kcalEaten)} de {kcal(day.kcalGoal)} kcal">
          <circle cx="18" cy="18" r="15.9" pathLength="100" class="track" />
          <circle cx="18" cy="18" r="15.9" pathLength="100" class="fill" opacity={day.kcalEaten > 0 ? 1 : 0} stroke-dasharray="{ring(day.kcalEaten, day.kcalGoal)} 100" />
          <!-- Passou da meta: a segunda volta aparece por cima, mais escura (como no app Fitness). -->
          {#if day.kcalEaten > day.kcalGoal}<circle cx="18" cy="18" r="15.9" pathLength="100" class="over" stroke-dasharray="{ring(day.kcalEaten - day.kcalGoal, day.kcalGoal)} 100" />{/if}
        </svg>
        <p class="value num"><span class="big">{kcal(day.kcalEaten)}</span> <span class="muted">de {kcal(day.kcalGoal)} kcal</span></p>
      </div>
    </a>

    <section class="card water" aria-labelledby="hoje-agua">
      <a class="link" href="#/dieta" aria-labelledby="hoje-agua">
        <h2 id="hoje-agua" class="label"><Icon name="Droplet" size={18} />Água<span class="chev"><Icon name="ChevronRight" size={18} /></span></h2>
      </a>
      <div class="water-row">
        <p class="value num"><span class="big">{liters(water ?? day.waterMl)}</span> <span class="muted">de {liters(day.waterGoalMl)} L</span></p>
        <button class="cup" type="button" aria-label="Somar um copo de água (250 ml)" onclick={() => drink(day)}><Icon name="Plus" size={20} /></button>
      </div>
      <progress max={day.waterGoalMl} value={Math.min(water ?? day.waterMl, day.waterGoalMl)} aria-label="Água do dia"></progress>
    </section>
    {/if}

    {#if week}
    <!-- Resumo automático: aparece no domingo e na segunda. -->
    <a class="card week link" href="#/voce/progresso" aria-labelledby="hoje-semana">
      <h2 id="hoje-semana" class="label"><Icon name="CalendarCheck2" size={18} />Sua semana<span class="chev"><Icon name="ChevronRight" size={18} /></span></h2>
      <p class="line">{weekLine(week.state)}</p>
      <dl>
        <div><dt>Treinos feitos</dt><dd class="num">{week.workouts} de {week.goal}</dd></div>
        <div><dt>Volume</dt><dd class="num">{formatWeight(week.volume)}</dd></div>
        {#if week.mealDays !== null}<div><dt>Dias com refeição</dt><dd class="num">{week.mealDays} de 7</dd></div>{/if}
        {#if week.weightChange !== null}<div><dt>Peso</dt><dd class="num">{formatWeight(week.weightChange, { signDisplay: 'exceptZero' })}</dd></div>{/if}
      </dl>
    </a>
    {/if}

    {#if modules.treino}
    <section class="card muscles" aria-labelledby="hoje-musculos">
      <h2 id="hoje-musculos" class="label"><Icon name="Flame" size={18} />Músculos treinados</h2>
      <div class="segmented" role="group" aria-label="Período">
        {#each [7, 30] as period (period)}
          <button type="button" aria-pressed={days === period} onclick={() => (days = period)}>{period} dias</button>
        {/each}
      </div>
      {#if list}
        {@const scores = volumeByMuscleZone(list, days) as Record<string, number>}
        {@const trained = muscleMapLegendEntries(scores)}
        <Boneco {scores} />
        {#if trained.length}
          <p class="muted">Mais treinados: {trained.map(item => item.label).join(', ')}.</p>
        {:else}
          <p class="muted">Nenhum treino nos últimos {days} dias. Os músculos acendem em verde conforme você treina.</p>
        {/if}
      {:else}
        <p class="muted" role="alert">Não deu para carregar os treinos.</p>
      {/if}
    </section>
    {/if}
  </div>
{:else if failed}
  <p class="card" role="alert">Não deu para carregar o seu dia. Confira a internet e abra de novo.</p>
{:else}
  <div class="skeleton" role="status" aria-label="Carregando o seu dia"><div></div><div></div><div></div></div>
{/if}

<style>
  .grid { display: grid; gap: var(--gutter-md); }
  /* Como nos cards do app Saúde: rótulo pequeno com ícone em cima, número grande em negrito embaixo. */
  .label { display: flex; align-items: center; gap: 6px; margin: 0 0 var(--gutter-sm); color: var(--on-surface-variant); font-size: 0.9375rem; font-weight: 600; }
  .chev { margin-left: auto; display: inline-flex; color: var(--on-surface-variant); opacity: 0.6; }
  .big { margin: 0; font-size: 1.75rem; font-weight: 700; line-height: 2.125rem; letter-spacing: 0.2px; color: var(--on-surface); }
  .value { margin: 0; display: flex; align-items: baseline; gap: 6px; }
  .value .muted { font-size: 0.9375rem; }
  .link { display: block; color: inherit; text-decoration: none; }
  .link:active { transform: scale(0.99); }
  /* Área de toque de 44 px sem mudar o desenho. */
  .water .link { display: block; margin: -10px 0; padding: 10px 0; }
  .water-row { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-sm); }
  .cup { flex: none; width: 44px; height: 44px; border-radius: 9999px; border: 0; display: grid; place-items: center; cursor: pointer; background: var(--primary-tint); color: var(--primary-text); }
  .flush { padding-left: 0; }
  .done { display: flex; align-items: center; gap: 6px; margin: 2px 0 0; color: var(--primary-text); font-weight: 600; }
  .workout .btn-primary { margin-top: var(--gutter-md); }
  .ring-row { display: flex; align-items: center; gap: var(--gutter-md); }
  .ring { width: 64px; height: 64px; transform: rotate(-90deg); flex: none; }
  .ring circle { fill: none; stroke-width: 4; stroke-linecap: round; }
  .track { stroke: var(--outline-variant); }
  .fill { stroke: var(--primary); }
  .over { stroke: var(--on-primary-tint); }
  progress { width: 100%; height: 8px; margin-top: var(--gutter-sm); appearance: none; border: 0; border-radius: 9999px; background: var(--outline-variant); overflow: hidden; }
  progress::-webkit-progress-bar { background: var(--outline-variant); }
  progress::-webkit-progress-value { background: var(--primary); border-radius: 9999px; }
  progress::-moz-progress-bar { background: var(--primary); }
  .line { margin: 0; font-weight: 600; }
  dl { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gutter-md); margin: var(--gutter-md) 0 0; }
  dt { color: var(--on-surface-variant); font-size: 0.8125rem; }
  dd { margin: 0; font-size: 1.0625rem; font-weight: 600; }
  .muscles .segmented { margin: var(--gutter-xs) 0 var(--gutter-sm); }
  .muscles p { margin: var(--gutter-sm) 0 0; }
  @media (min-width: 1024px) {
    .grid { grid-template-columns: 1fr 1fr; }
    .workout { grid-row: span 2; display: flex; flex-direction: column; }
    .workout .btn-primary { margin-top: auto; }
    .muscles, .week { grid-column: 1 / -1; }
    dl { grid-auto-flow: column; grid-auto-columns: 1fr; grid-template-columns: none; }
  }
</style>
