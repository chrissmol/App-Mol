<script lang="ts">
  import { doc, setDoc } from 'firebase/firestore';
  import Icon from '../../lib/Icon.svelte';
  import Bars from './Bars.svelte';
  import MonthCalendar from './MonthCalendar.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { shortDate, type Doc } from './data';
  import { getDb } from '../../../../js/config/firebase-config.js';
  import { sessionsByDay } from '../../../../js/modules/history-analytics.js';
  import { exerciseNames, exerciseProgress, sessionMetrics, workoutDate } from '../../../../js/modules/workout-analytics.js';
  import { removeSessionItems } from '../../../../js/utils/storage.js';
  import { formatWeight } from '../../../../js/utils/units.js';
  import { plural } from '../../../../js/utils/plural.js';

  type Stats = { weekly: number; streak: number; sessions: number; series: number; weeklyVolume: { start: Date; kg: number }[] };
  let { uid, sessions, stats, goal, ongoal }: { uid: string; sessions: Doc[]; stats: Stats; goal: number; ongoal: (value: number) => void } = $props();

  let busy = $state(false);
  let month = $state(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  let day = $state<number | null>(null);
  let exercise = $state('');

  const percent = $derived(Math.min(100, Math.round((stats.weekly / goal) * 100)));
  const counts = $derived(sessionsByDay(sessions, month) as Map<number, number>);
  const daySummary = $derived.by(() => {
    if (!day) return 'Toque num dia com treino para ver o resumo.';
    const list = sessions.filter(session => { const date = workoutDate(session); return date && date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth() && date.getDate() === day; });
    const sets = list.reduce((sum, session) => sum + sessionMetrics(session).sets, 0);
    const kg = list.reduce((sum, session) => sum + sessionMetrics(session).volume, 0);
    return `${day} de ${month.toLocaleDateString('pt-BR', { month: 'long' })} · ${plural(list.length, 'treino', 'treinos')} · ${plural(sets, 'série', 'séries')} · ${formatWeight(Math.round(kg))}`;
  });
  const weeks = $derived(stats.weeklyVolume);
  const volumeText = $derived.by(() => {
    const before = weeks.slice(0, -1).filter(week => week.kg > 0);
    const average = before.length ? Math.round(before.reduce((sum, week) => sum + week.kg, 0) / before.length) : 0;
    return Math.max(...weeks.map(week => week.kg)) ? `Esta semana: ${formatWeight(weeks.at(-1)!.kg)}${average ? ` · média das anteriores: ${formatWeight(average)}` : ''}.` : 'Conclua séries com carga para ver o volume.';
  });
  const names = $derived(exerciseNames(sessions) as string[]);
  const chosen = $derived(names.includes(exercise) ? exercise : names[0] ?? '');
  const points = $derived(chosen ? (exerciseProgress(sessions, chosen) as { date: Date; kg: number; oneRM: number }[]) : []);
  const unit = (value: number) => (value ? formatWeight(value) : '—');

  async function change(step: number) {
    const next = Math.max(1, Math.min(7, goal + step));
    if (next === goal) return;
    const previous = goal;
    ongoal(next);
    busy = true;
    try {
      await setDoc(doc(await getDb(), 'users', uid), { metaSemanal: next }, { merge: true });
      removeSessionItems(`mol-profile-cache-${uid}`);
      toast('Meta semanal atualizada.');
    } catch {
      ongoal(previous);
      toast('Não foi possível atualizar a meta.');
    } finally { busy = false; }
  }
</script>

<div class="layout">
  <div class="col">
    <section class="card">
      <div class="goal-head">
        <div><h2>Meta da semana</h2><p class="muted">{stats.weekly} de {plural(goal, 'treino', 'treinos')}</p></div>
        <div class="stepper" role="group" aria-label="Treinos por semana">
          <button type="button" aria-label="Diminuir meta" disabled={busy || goal <= 1} onclick={() => change(-1)}><Icon name="Minus" size={18} /></button>
          <span class="num" aria-live="polite">{goal}×</span>
          <button type="button" aria-label="Aumentar meta" disabled={busy || goal >= 7} onclick={() => change(1)}><Icon name="Plus" size={18} /></button>
        </div>
      </div>
      <div class="track" role="progressbar" aria-label="Meta da semana" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent}><span style:width="{percent}%"></span></div>
      <p class="muted">{stats.weekly >= goal ? 'Meta da semana concluída. Mantenha o ritmo.' : `${goal - stats.weekly === 1 ? 'Falta' : 'Faltam'} ${plural(goal - stats.weekly, 'treino', 'treinos')} nesta semana.`}</p>
      <div class="trio">
        <div><p class="num strong">{plural(stats.streak, 'semana', 'semanas')}</p><p class="muted">sequência</p></div>
        <div><p class="num strong">{stats.sessions}</p><p class="muted">treinos</p></div>
        <div><p class="num strong">{stats.series}</p><p class="muted">séries feitas</p></div>
      </div>
    </section>

    <section class="card">
      <MonthCalendar {month} {counts} selected={day} onselect={value => { day = day === value ? null : value; }} onmonth={step => { month = new Date(month.getFullYear(), month.getMonth() + step, 1); day = null; }} />
      <p class="muted center" aria-live="polite">{daySummary}</p>
    </section>
  </div>

  <div class="col">
    <section class="card">
      <h2>Volume semanal</h2>
      <p class="muted">{volumeText}</p>
      <div class="chart">
        <Bars label="Volume das últimas 8 semanas: {weeks.map(week => formatWeight(week.kg)).join(', ')}" points={weeks.map((week, i) => ({ value: week.kg, title: formatWeight(week.kg), strong: i === weeks.length - 1 }))} />
        <p class="muted ticks">{#each weeks as week, i (i)}<span>{week.start.getDate()}/{week.start.getMonth() + 1}</span>{/each}</p>
      </div>
    </section>

    <section class="card">
      <h2>Carga e 1RM</h2>
      {#if names.length}
        <label class="select"><span class="sr-only">Exercício</span>
          <select value={chosen} onchange={event => { exercise = (event.currentTarget as HTMLSelectElement).value; }}>
            {#each names as name (name)}<option value={name}>{name}</option>{/each}
          </select>
          <Icon name="ChevronDown" size={18} />
        </label>
        <div class="trio">
          <div><p class="num strong">{unit(Math.max(0, ...points.map(point => point.kg)))}</p><p class="muted">maior carga</p></div>
          <div><p class="num strong">{unit(Math.max(0, ...points.map(point => point.oneRM)))}</p><p class="muted">melhor 1RM</p></div>
          <div><p class="num strong">{points.length}</p><p class="muted">treinos</p></div>
        </div>
        {#if points.length > 1}
          {@const shown = points.slice(-12)}
          <Bars relative height={96} label="1RM estimado: de {formatWeight(shown[0].oneRM || shown[0].kg)} para {formatWeight(shown.at(-1)!.oneRM || shown.at(-1)!.kg)} em {shown.length} treinos"
            points={shown.map((point, i) => ({ value: point.oneRM || point.kg, title: `${point.date.toLocaleDateString('pt-BR')}: ${unit(point.kg)}, 1RM ${unit(point.oneRM)}`, strong: i === shown.length - 1 }))} />
          <p class="muted ends"><span>{shortDate(shown[0].date)}</span><span>{shortDate(shown.at(-1)!.date)}</span></p>
          <p class="muted">Último treino: {unit(points.at(-1)!.kg)}, {formatWeight(points.at(-1)!.oneRM - points[0].oneRM, { signDisplay: 'always', maximumFractionDigits: 1 })} de 1RM desde o primeiro.</p>
        {:else}
          <p class="muted">O gráfico aparece depois de 2 treinos deste exercício.</p>
        {/if}
      {:else}
        <p class="muted">Sem exercícios registrados ainda.</p>
      {/if}
    </section>
  </div>
</div>

<style>
  .layout, .col { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--gutter-lg); align-content: start; }
  p { margin: 0; }
  .goal-head { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-md); }
  .goal-head h2 { margin: 0; }
  .stepper { display: flex; align-items: center; gap: var(--gutter-xs); padding: 2px; border-radius: 10px; background: var(--outline-variant); }
  .stepper button { display: grid; place-items: center; width: 44px; height: 36px; border: 0; border-radius: 8px; background: var(--card); color: var(--primary-text); cursor: pointer; }
  .stepper button:disabled { color: var(--on-surface-variant); opacity: 0.5; cursor: default; }
  .stepper span { min-width: 32px; text-align: center; font-weight: 600; }
  .track { height: 8px; margin: var(--gutter-md) 0 var(--gutter-sm); border-radius: 9999px; background: var(--outline-variant); overflow: hidden; }
  .track span { display: block; height: 100%; border-radius: inherit; background: var(--primary); transition: width 400ms var(--ease-sheet); }
  .trio { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gutter-sm); margin-top: var(--gutter-md); text-align: center; }
  .strong { font-weight: 600; font-size: 1.0625rem; }
  .center { text-align: center; margin-top: var(--gutter-md); }
  .chart { margin-top: var(--gutter-md); }
  .ticks { display: flex; justify-content: space-between; gap: 4px; margin-top: 6px; font-size: 0.6875rem; }
  .ticks span { flex: 1; text-align: center; }
  .ends { display: flex; justify-content: space-between; margin: 6px 0 var(--gutter-sm); }
  .select { position: relative; display: flex; align-items: center; margin-bottom: var(--gutter-xs); color: var(--primary-text); }
  .select select { appearance: none; -webkit-appearance: none; width: 100%; min-height: 44px; padding: 0 40px 0 var(--gutter-md); border: 1px solid var(--outline); border-radius: var(--r); background: var(--surface); color: var(--on-surface); cursor: pointer; }
  .select :global(svg) { position: absolute; right: var(--gutter-md); pointer-events: none; }
  @media (min-width: 1024px) { .layout { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } }
</style>
