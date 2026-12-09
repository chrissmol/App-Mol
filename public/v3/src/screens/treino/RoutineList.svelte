<script lang="ts">
  import PageHeader from '../../lib/PageHeader.svelte';
  import Icon from '../../lib/Icon.svelte';
  import Pet from '../../lib/Pet.svelte';
  import Sheet from '../../lib/Sheet.svelte';
  import AssistantSheet from '../../lib/AssistantSheet.svelte';
  import { confirmAction } from '../../lib/overlay.svelte';
  import { WEEKDAYS, type Routine, type WorkoutState } from './workout.svelte';
  import NewRoutine from './NewRoutine.svelte';
  import Templates from './Templates.svelte';
  import { formatElapsed } from '../../../../js/utils/active-workout.js';
  import { getPet } from '../../../../js/utils/pet.js';
  import { plural } from '../../../../js/utils/plural.js';

  let { workout, create = false }: { workout: WorkoutState; create?: boolean } = $props();

  // svelte-ignore state_referenced_locally (?acao=nova só vale ao abrir a tela)
  let sheet = $state<'new' | 'templates' | null>(create ? 'new' : null);
  let menu = $state<Routine | null>(null);
  let search = $state('');
  let assistant = $state(false);

  const today = new Date().getDay();
  const filtered = $derived(workout.routines.filter(item => item.nome.toLocaleLowerCase('pt-BR').includes(search.trim().toLocaleLowerCase('pt-BR'))));
  const sorted = $derived([...filtered].sort((a, b) => Number(b.diasSemana.includes(today)) - Number(a.diasSemana.includes(today))));
  const sessionRoutine = $derived(workout.session && workout.routine(workout.session.routineId));
  const daysLabel = (days: number[]) => (days.length === 7 ? 'Todo dia' : WEEKDAYS.filter(([day]) => days.includes(day)).map(([, label]) => label).join(', '));
  const minutes = (routine: Routine) => Math.max(15, Math.round(routine.exercicios.reduce((sum, item) => sum + item.series.length, 0) * 3.25));

  function start(id: string) { location.hash = `#/treino/rotina/${workout.start(id)}`; }
  async function remove(routine: Routine) {
    menu = null;
    if (await confirmAction({ title: `Excluir "${routine.nome}"?`, message: 'Você ainda pode desfazer logo depois.', confirmText: 'Excluir', danger: true })) await workout.remove(routine.id);
  }
</script>

<PageHeader title="Treino" />

{#if sessionRoutine}
  <a class="card live" href="#/treino/rotina/{sessionRoutine.id}">
    <span class="pulse" aria-hidden="true"></span>
    <span class="stack"><strong>Treino em andamento</strong><span class="muted">{sessionRoutine.nome}</span></span>
    <span class="num time">{formatElapsed(workout.elapsed)}</span>
    <Icon name="ChevronRight" size={18} />
  </a>
{/if}

<div class="actions">
  <button class="btn-primary" type="button" onclick={() => { sheet = 'new'; }}><Icon name="Plus" size={20} />Nova rotina</button>
  <button class="btn-secondary" type="button" onclick={() => { sheet = 'templates'; }}><Icon name="ClipboardList" size={20} />Modelos prontos</button>
  <button class="btn-text" type="button" onclick={() => { assistant = true; }}><Icon name="Sparkles" size={18} />Montar ou ajustar com o assistente</button>
</div>

{#if workout.status === 'loading'}
  <p class="muted" role="status">Carregando suas rotinas…</p>
{:else if workout.status === 'error'}
  <section class="card" role="alert">
    <p>Não foi possível carregar suas rotinas.</p>
    <button class="btn-text" type="button" onclick={() => { workout.status = 'loading'; void workout.load(true); }}>Tentar de novo</button>
  </section>
{:else if !workout.routines.length}
  <section class="card">
    {#if getPet().id !== 'nenhum'}<Pet state="treinando" line="Você ainda não tem rotinas." size={112} />{:else}<p>Você ainda não tem rotinas.</p>{/if}
    <p class="muted center">Crie uma rotina ou comece por um modelo pronto.</p>
  </section>
{:else}
  <h2 class="section-title">Minhas rotinas</h2>
  {#if workout.routines.length > 3}
    <label class="search"><Icon name="Search" size={18} /><input type="search" placeholder="Buscar rotina" aria-label="Buscar rotina" bind:value={search} /></label>
  {/if}
  {#if !sorted.length}
    <p class="muted center">Nenhuma rotina com esse nome.</p>
  {/if}
  <div class="routines">
    {#each sorted as routine (routine.id)}
      <article class="card routine" class:today={routine.diasSemana.includes(today)}>
        <a class="info" href="#/treino/rotina/{routine.id}">
          {#if routine.diasSemana.includes(today)}<span class="badge">Hoje</span>{/if}
          <h3>{routine.nome}</h3>
          <p class="muted num">
            {plural(routine.exercicios.length, 'exercício', 'exercícios')} · cerca de {minutes(routine)} min{routine.horario ? ` · ${routine.horario}` : ''}
            {#if routine.diasSemana.length}<br />{daysLabel(routine.diasSemana)}{/if}
          </p>
        </a>
        <div class="buttons">
          <button class="btn-primary" type="button" onclick={() => start(routine.id)}>
            <Icon name="Play" size={18} />{workout.active(routine.id) ? 'Continuar' : 'Começar'}
          </button>
          <button class="more" type="button" aria-label="Mais opções de {routine.nome}" aria-haspopup="dialog" onclick={() => { menu = routine; }}><Icon name="Ellipsis" size={22} /></button>
        </div>
      </article>
    {/each}
  </div>
{/if}

<h2 class="section-title">Acompanhar</h2>
<ul class="group">
  <li><a class="row" href="#/voce/historico?de=treino"><span class="icon-tile"><Icon name="CalendarDays" size={18} /></span><span>Histórico</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>
  <li><a class="row" href="#/voce/progresso?de=treino"><span class="icon-tile"><Icon name="TrendingUp" size={18} /></span><span>Progresso</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>
</ul>

{#if assistant}
  <AssistantSheet title="Assistente do treino" onclose={() => { assistant = false; }} ondatachanged={tipo => { if (tipo === 'rotina') void workout.load(true); }}
    intro="Posso montar rotinas novas, ajustar séries e exercícios das suas rotinas ou **importar um treino** de foto, PDF ou planilha (use o clipe). Nada muda sem você confirmar."
    context="A pessoa está na tela de Treino. Priorize ajudar a montar ou ajustar rotinas (leia com ver_meus_treinos antes de alterar) e responder sobre exercícios. Ela pode anexar foto, PDF ou planilha do treino."
    suggestions={['Monta um treino de pernas para quarta', 'Adiciona remada curvada na minha rotina', 'Qual o melhor exercício para costas?']} />
{/if}
{#if sheet === 'new'}<NewRoutine {workout} onclose={() => { sheet = null; }} />{/if}
{#if sheet === 'templates'}<Templates {workout} onclose={() => { sheet = null; }} />{/if}
{#if menu}
  {@const routine = menu}
  <Sheet title={routine.nome} onclose={() => { menu = null; }}>
    <ul class="group">
      <li><a class="row" href="#/treino/rotina/{routine.id}" onclick={() => { menu = null; }}><span class="label"><Icon name="Pencil" size={20} />Editar</span></a></li>
      <li><button class="row" type="button" onclick={() => { menu = null; void workout.duplicate(routine.id); }}><span class="label"><Icon name="Copy" size={20} />Duplicar</span></button></li>
      <li><button class="row danger" type="button" onclick={() => remove(routine)}><span class="label"><Icon name="Trash2" size={20} />Excluir</span></button></li>
    </ul>
  </Sheet>
{/if}

<style>
  .actions { display: grid; gap: var(--gutter-sm); }
  .actions .btn-text { justify-content: center; gap: var(--gutter-sm); }
  .live { display: flex; align-items: center; gap: var(--gutter-md); margin-bottom: var(--gutter-md); text-decoration: none; color: inherit; }
  .live .stack { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  .live .time { font-weight: 600; color: var(--primary-text); }
  .pulse { width: 10px; height: 10px; border-radius: 50%; background: var(--primary-text); animation: pulse 1.6s ease-in-out infinite; }
  @keyframes pulse { 50% { opacity: 0.3; } }
  .search { display: flex; align-items: center; gap: var(--gutter-sm); min-height: 44px; padding: 0 var(--gutter-md); margin-bottom: var(--gutter-md); border-radius: var(--r); background: var(--card); box-shadow: var(--shadow-card); color: var(--on-surface-variant); }
  .search input { flex: 1; min-width: 0; min-height: 44px; border: 0; background: none; outline: none; color: var(--on-surface); }
  .routines { display: grid; gap: var(--gutter-md); }
  .routine { display: grid; gap: var(--gutter-md); }
  .routine.today { outline: 2px solid color-mix(in srgb, var(--primary-text) 40%, transparent); }
  .info { color: inherit; text-decoration: none; }
  .info h3 { margin: 0 0 var(--gutter-xs); font-size: 1.0625rem; font-weight: 600; }
  .info p { margin: 0; }
  .badge { display: inline-block; margin-bottom: var(--gutter-xs); padding: 2px var(--gutter-sm); border-radius: 999px; background: var(--primary-tint); color: var(--on-primary-tint); font-size: 0.75rem; font-weight: 600; }
  .buttons { display: flex; gap: var(--gutter-sm); }
  .more { flex: 0 0 50px; display: grid; place-items: center; border: 0; border-radius: var(--r); background: var(--surface); color: var(--on-surface-variant); cursor: pointer; }
  .label { display: inline-flex; align-items: center; gap: var(--gutter-md); }
  .center { text-align: center; }
  @media (min-width: 720px) {
    .actions { grid-template-columns: 1fr 1fr; }
    .actions .btn-text { grid-column: 1 / -1; }
    .routines { grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
  }
</style>
