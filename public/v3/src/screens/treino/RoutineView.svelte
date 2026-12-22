<script lang="ts">
  import PageHeader from '../../lib/PageHeader.svelte';
  import Icon from '../../lib/Icon.svelte';
  import Sheet from '../../lib/Sheet.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { WEEKDAYS, type Checkin, type WorkoutState } from './workout.svelte';
  import ExerciseCard from './ExerciseCard.svelte';
  import ExerciseMenu from './ExerciseMenu.svelte';
  import SetTypeSheet from './SetTypeSheet.svelte';
  import MethodSheet from './MethodSheet.svelte';
  import LibrarySheet from './LibrarySheet.svelte';
  import ExerciseDetail from './ExerciseDetail.svelte';
  import { CHECKIN_OPTIONS } from '../../../../js/modules/workout-flow.js';
  import { workoutTotals } from '../../../../js/modules/workout-session.js';
  import { completedSets, muscleZoneScores } from '../../../../js/modules/workout-analytics.js';
  import Boneco from '../../lib/Boneco.svelte';
  import { formatElapsed } from '../../../../js/utils/active-workout.js';
  import { formatWeight, weightUnit } from '../../../../js/utils/units.js';
  import { plural } from '../../../../js/utils/plural.js';
  import { estimatedWorkoutMinutes } from '../../../../js/modules/dashboard-analytics.js';
  import { goAfterPaint, goBackTo } from '../../lib/route';

  let { workout, id }: { workout: WorkoutState; id: string } = $props();

  type SheetState =
    | { kind: 'menu'; index: number } | { kind: 'type'; index: number; set: number } | { kind: 'method'; index: number; set: number }
    | { kind: 'library'; replace: number | null } | { kind: 'detail'; name: string } | { kind: 'info'; key: string };
  let sheet = $state<SheetState | null>(null);

  const routine = $derived(workout.routine(id));
  const live = $derived(workout.active(id));
  const totals = $derived(routine ? workoutTotals(routine.exercicios) : { total: 0, completed: 0, volume: 0 });
  const currentIndex = $derived(Math.max(0, routine?.exercicios.findIndex(item => item.series.some(set => !set.concluida)) ?? 0));
  const muscles = $derived(routine && live ? muscleZoneScores(completedSets({ exercicios: routine.exercicios })) as Record<string, number> : {});
  const minutes = $derived(routine ? estimatedWorkoutMinutes(routine) : 0);
  const finishLabel = $derived(!totals.completed ? 'Encerrar' : totals.completed === totals.total ? 'Finalizar' : `Finalizar ${totals.completed}/${totals.total}`);

  // Nome, horário e dias: editados aqui e salvos juntos.
  // svelte-ignore state_referenced_locally (o formulário nasce com os valores da rotina)
  let name = $state(routine?.nome ?? '');
  // svelte-ignore state_referenced_locally (idem)
  let time = $state(routine?.horario ?? '');
  // svelte-ignore state_referenced_locally (idem)
  let days = $state<number[]>([...(routine?.diasSemana ?? [])]);
  // A rotina pode chegar depois (link aberto direto): preenche o formulário quando ela aparece, senão o nome ficava vazio.
  let loadedId = '';
  $effect(() => {
    if (!routine || routine.id === loadedId) return;
    loadedId = routine.id; name = routine.nome; time = routine.horario ?? ''; days = [...routine.diasSemana];
  });
  const dirty = $derived(routine && (name.trim() !== routine.nome || time !== routine.horario || [...days].sort().join() !== [...routine.diasSemana].sort().join()));

  const UNIT = weightUnit();
  const INFO: Record<string, [string, string]> = {
    serie: ['Série', 'Uma tentativa do exercício. W é aquecimento, os números são séries de trabalho, F indica falha e D, drop set. Toque no rótulo para trocar o tipo.'],
    anterior: ['Anterior', 'A última carga e repetições registradas para esta série. Toque no valor para copiar. Numa série nova, a estrelinha indica que a carga em cinza é uma sugestão pelo padrão das suas séries de hoje: toque para usar ou digite outra.'],
    kg: [UNIT.toUpperCase(), `A carga usada na série, em ${UNIT === 'lb' ? 'libras' : 'quilogramas'}.`],
    reps: ['Repetições', 'Quantas repetições você fez com a carga informada.'],
    rir: ['RIR: repetições em reserva', 'Quantas repetições você ainda conseguiria fazer antes da falha. RIR 2 significa que sobrariam cerca de duas.'],
    check: ['Concluir série', 'Toque quando carga e repetições estiverem registradas. Em branco, vale a série anterior. O descanso começa sozinho.'],
  };

  const close = () => { sheet = null; };
  function start() { goAfterPaint(`#/treino/rotina/${workout.start(id)}`); }
  async function finish() { if (await workout.finish()) goBackTo('#/treino'); }
  async function discard() { if (await workout.discard()) goBackTo('#/treino'); }
  function replace(index: number) {
    if (routine?.exercicios[index]?.series.some(set => set.concluida)) return toast('Conclua o treino antes de trocar um exercício que já tem séries registradas.');
    sheet = { kind: 'library', replace: index };
  }
  const checkin = (key: string) => workout.session?.checkin?.[key as keyof Checkin];
  const answered = (key: string) => workout.session?.answered.includes(key);
  // No celular o mapa e o "Como você está hoje?" começam recolhidos: o primeiro exercício aparece sem rolar a tela.
  const wide = matchMedia('(min-width: 1024px)').matches;
</script>

{#if !routine}
  <PageHeader title="Rotina" back={{ label: 'Treino', href: '#/treino' }} />
  <section class="card" role="alert">
    <p>{workout.status === 'loading' ? 'Carregando a rotina…' : 'Esta rotina não está mais disponível.'}</p>
    <a class="btn-text" href="#/treino">Ver minhas rotinas</a>
  </section>
{:else}
  <PageHeader title={routine.nome} eyebrow={live ? 'Treino em andamento' : ''} back={{ label: 'Treino', href: '#/treino' }} />

  <div class="layout">
    <aside class="side">
      {#if live}
        <section class="card stats" aria-label="Sessão">
          <div class="numbers">
            <div><small>Duração</small><strong class="num">{formatElapsed(workout.elapsed)}</strong></div>
            <div><small>Volume</small><strong class="num">{formatWeight(Math.round(totals.volume))}</strong></div>
            <div><small>Séries</small><strong class="num">{totals.completed}/{totals.total}</strong></div>
          </div>
          <details class="map" open={wide}>
            <summary>Músculos da sessão<Icon name="ChevronDown" size={18} /></summary>
            <Boneco scores={muscles} />
          </details>
          <progress max={totals.total || 1} value={totals.completed} aria-label="Progresso da sessão"></progress>
          <div class="session-actions">
            <button class={totals.completed ? 'btn-primary' : 'btn-secondary'} type="button" disabled={workout.finishing} onclick={finish}><Icon name="Check" size={20} />{workout.finishing ? 'Salvando…' : finishLabel}</button>
            <button class="toggle" type="button" aria-pressed={workout.compact} onclick={() => workout.toggleCompact()}>{workout.compact ? 'Mostrar todos' : 'Modo foco'}</button>
          </div>
          <button class="btn-text btn-danger-text discard" type="button" onclick={discard}>Cancelar treino</button>
          <p class="muted">A tela fica acesa durante o treino. Pode sair: o treino continua e volta com um toque.</p>
        </section>

        {#if workout.session && !workout.session.checkinDone}
          <details class="card checkin" open={wide}>
            <summary class="checkin-head">
              <span><strong id="checkin-title">Como você está hoje?</strong><span class="muted">Opcional. Ajuda a ajustar a intensidade.</span></span>
              <Icon name="ChevronDown" size={18} />
            </summary>
            {#each CHECKIN_OPTIONS as group (group.key)}
              <div class="segment" role="group" aria-label={group.title}>
                <small>{group.title}</small>
                <div>
                  {#each group.options as [label, value] (label)}
                    <button type="button" aria-pressed={answered(group.key) && checkin(group.key) === value} onclick={() => workout.answerCheckin(group.key as keyof Checkin, value as number)}>{label}</button>
                  {/each}
                </div>
              </div>
            {/each}
            <button class="btn-text skip" type="button" onclick={() => { if (workout.session) workout.session.checkinDone = true; workout.saveDraft(true); }}>Pular</button>
          </details>
        {/if}
      {:else}
        <section class="card ready">
          {#if !routine.exercicios.length}
          <div><h2>Monte sua rotina</h2><p class="muted">Adicione os exercícios para começar a treinar.</p></div>
          <button class="btn-primary" type="button" onclick={() => { sheet = { kind: 'library', replace: null }; }}><Icon name="Plus" size={20} />Adicionar exercício</button>
          {:else}
          <div><h2>Pronto para treinar?</h2><p class="muted num">{plural(totals.total, 'série', 'séries')} · cerca de {minutes} min</p></div>
          <button class="btn-primary" type="button" onclick={start}><Icon name="Play" size={20} />{workout.session ? 'Ir para o treino em andamento' : 'Começar treino'}</button>
          {/if}
        </section>

        <h2 class="section-title">Detalhes</h2>
        <ul class="group">
          <li><label class="row"><span>Nome</span><input class="inline" maxlength="60" autocomplete="off" bind:value={name} /></label></li>
          <li><label class="row"><span>Horário <small class="muted">opcional</small></span><input class="inline num" type="time" bind:value={time} /></label></li>
        </ul>
        <h3 class="section-title">Dias de treino</h3>
        <div class="weekdays">
          {#each WEEKDAYS as [day, label] (day)}
            <label><input type="checkbox" value={day} bind:group={days} aria-label={label} /><span>{label}</span></label>
          {/each}
        </div>
        {#if dirty}
          <button class="btn-secondary save" type="button" onclick={() => workout.saveDetails(routine, { nome: name, horario: time, diasSemana: days })}>Salvar detalhes</button>
        {/if}
      {/if}
    </aside>

    <div class="main">
      {#if live && !routine.exercicios.length}
        <section class="card empty">
          <p><strong>Nenhum exercício ainda.</strong></p>
          <p class="muted">Adicione exercícios da biblioteca para montar esta rotina.</p>
        </section>
      {/if}
      <div class="exercises">
        {#each routine.exercicios as exercise, index (exercise)}
          {#if !(live && workout.compact) || index === currentIndex}
            <ExerciseCard {workout} {routine} {index} {live} current={live && index === currentIndex}
              onmenu={() => { sheet = { kind: 'menu', index }; }}
              onsettype={set => { sheet = { kind: 'type', index, set }; }}
              onmethod={set => { sheet = { kind: 'method', index, set }; }}
              oninfo={key => { sheet = { kind: 'info', key }; }}
              ondetail={() => { sheet = { kind: 'detail', name: exercise.nome }; }} />
          {/if}
        {/each}
      </div>
      {#if live ? !workout.compact : routine.exercicios.length}
        <button class="btn-secondary" type="button" onclick={() => { sheet = { kind: 'library', replace: null }; }}><Icon name="Plus" size={20} />Adicionar exercício</button>
      {/if}
    </div>
  </div>

  {#if sheet?.kind === 'menu'}
    <ExerciseMenu {workout} {routine} index={sheet.index} {live} onclose={close}
      ondetail={name => { sheet = { kind: 'detail', name }; }} onreplace={replace} />
  {:else if sheet?.kind === 'type'}
    <SetTypeSheet {workout} {routine} index={sheet.index} set={sheet.set} onclose={close}
      onmethod={(index, set) => { sheet = { kind: 'method', index, set }; }} />
  {:else if sheet?.kind === 'method'}
    <MethodSheet {workout} {routine} index={sheet.index} set={sheet.set} onclose={close} />
  {:else if sheet?.kind === 'library'}
    <LibrarySheet {workout} {routine} {live} replace={sheet.replace} onclose={close} />
  {:else if sheet?.kind === 'detail'}
    <ExerciseDetail {workout} name={sheet.name} onclose={close} />
  {:else if sheet?.kind === 'info'}
    <Sheet title={INFO[sheet.key][0]} onclose={close}><p class="info">{INFO[sheet.key][1]}</p></Sheet>
  {/if}
{/if}

<style>
  .layout { display: grid; gap: var(--gutter-md); }
  .side, .main { display: grid; gap: var(--gutter-md); align-content: start; }
  .exercises { display: grid; gap: var(--gutter-md); }
  .stats { display: grid; grid-template-columns: 1fr; gap: var(--gutter-md); }
  .numbers { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gutter-sm); }
  .numbers div { display: grid; gap: 2px; }
  .numbers small, .segment small { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.4px; text-transform: uppercase; color: var(--on-surface-variant); }
  .numbers strong { font-size: 1.125rem; font-weight: 700; white-space: nowrap; }
  .stats .btn-secondary { background: var(--surface); box-shadow: none; }
  .stats :global(.boneco) { width: 100%; max-width: 300px; }
  .stats p { margin: 0; }
  progress { width: 100%; height: 6px; appearance: none; border: 0; border-radius: 3px; background: var(--outline); overflow: hidden; }
  progress::-webkit-progress-bar { background: var(--outline); }
  progress::-webkit-progress-value { background: var(--primary-text); border-radius: 3px; transition: width 300ms var(--ease); }
  progress::-moz-progress-bar { background: var(--primary-text); }
  .session-actions { display: grid; grid-template-columns: 1fr auto; gap: var(--gutter-sm); }
  .toggle { min-height: 50px; padding: 0 var(--gutter-md); border: 0; border-radius: var(--r); background: var(--surface); font-weight: 600; white-space: nowrap; cursor: pointer; }
  .toggle[aria-pressed='true'] { background: var(--primary-tint); color: var(--on-primary-tint); }
  .checkin[open] { display: grid; gap: var(--gutter-md); }
  summary { list-style: none; cursor: pointer; }
  summary::-webkit-details-marker { display: none; }
  summary :global(svg) { flex: none; color: var(--on-surface-variant); transition: transform 200ms var(--ease); }
  details[open] > summary :global(svg) { transform: rotate(180deg); }
  .checkin-head { display: flex; justify-content: space-between; align-items: center; gap: var(--gutter-sm); min-height: 44px; }
  .checkin-head > span { display: grid; gap: 2px; }
  .checkin-head strong { font-size: 1.0625rem; font-weight: 600; }
  .checkin-head .muted { font-size: 0.8125rem; }
  .checkin .skip { justify-self: center; }
  .map summary { display: flex; align-items: center; justify-content: space-between; min-height: 44px; color: var(--primary-text); font-weight: 600; }
  .map[open] summary { margin-bottom: var(--gutter-sm); }
  .ready h2 { margin: 0; }
  .ready p { margin: 2px 0 0; }
  .segment { display: grid; gap: var(--gutter-xs); }
  .segment div { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; padding: 2px; border-radius: var(--r); background: var(--surface); }
  .segment button { min-height: 44px; border: 0; border-radius: calc(var(--r) - 2px); background: none; font-weight: 500; cursor: pointer; }
  .segment button[aria-pressed='true'] { background: var(--card); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12); font-weight: 600; color: var(--primary-text); }
  .ready { display: grid; gap: var(--gutter-md); }
  .save { margin-top: var(--gutter-md); }
  .side .section-title { margin-top: var(--gutter-md); }
  .empty p { margin: 0 0 var(--gutter-xs); }
  .discard { justify-self: center; }
  .info { margin: 0; line-height: 1.5; }
  @media (min-width: 1024px) {
    .layout { grid-template-columns: 340px minmax(0, 1fr); align-items: start; }
    .side { position: sticky; top: var(--gutter-md); }
  }
</style>
