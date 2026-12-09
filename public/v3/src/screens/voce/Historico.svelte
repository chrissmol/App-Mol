<script lang="ts">
  import { deleteDoc, doc } from 'firebase/firestore';
  import PageHeader from '../../lib/PageHeader.svelte';
  import Icon from '../../lib/Icon.svelte';
  import MonthCalendar from './MonthCalendar.svelte';
  import { confirmAction, toast } from '../../lib/overlay.svelte';
  import { cachedSessions, clearCaches, fetchSessions, formatDuration, type Doc } from './data';
  import { getDb } from '../../../../js/config/firebase-config.js';
  import { filterHistory, historySummary, sessionsByDay } from '../../../../js/modules/history-analytics.js';
  import { recordSetKeys, sessionMetrics, workoutDate } from '../../../../js/modules/workout-analytics.js';
  import { formatWeight } from '../../../../js/utils/units.js';
  import { plural } from '../../../../js/utils/plural.js';

  let { uid, back }: { uid: string; back: { label: string; href: string } } = $props();

  const PAGE = 15;
  // svelte-ignore state_referenced_locally (cache só serve para a primeira pintura)
  let sessions = $state.raw<Doc[] | null>(cachedSessions(uid));
  let failed = $state(false);
  let month = $state(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  let day = $state<number | null>(null);
  let byMonth = $state(true);
  let search = $state('');
  let limit = $state(PAGE);
  let deleting = $state('');

  const summary = $derived(historySummary(sessions ?? []));
  const counts = $derived(sessionsByDay(sessions ?? [], month) as Map<number, number>);
  const monthTotal = $derived([...counts.values()].reduce((sum, count) => sum + count, 0));
  // O JSDoc do módulo infere `null` nos padrões; aqui vale Date/number.
  const filter = filterHistory as (list: Doc[], options: { month: Date | null; day: number | null; query: string }) => Doc[];
  const filtered = $derived(filter(sessions ?? [], { month: byMonth ? month : null, day, query: search }));
  const records = $derived(recordSetKeys(sessions ?? []) as Set<string>);

  async function load() {
    failed = false;
    try { sessions = await fetchSessions(uid); }
    catch (error) {
      console.error('Histórico não carregado:', error);
      if (!sessions) failed = true;
      toast('Não foi possível carregar o histórico.');
    }
  }
  $effect(() => { load(); });

  function reset() { limit = PAGE; }
  function changeMonth(step: number) { month = new Date(month.getFullYear(), month.getMonth() + step, 1); day = null; byMonth = true; reset(); }
  function pick(value: number) { day = day === value ? null : value; byMonth = true; reset(); }
  function showAll() { byMonth = false; day = null; reset(); }

  function details(session: Doc) {
    const date = workoutDate(session);
    const metrics = sessionMetrics(session);
    return {
      date: date ? `${date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })} · ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'Data não informada',
      line: [plural(metrics.sets, 'série', 'séries'), formatWeight(Math.round(metrics.volume)), formatDuration(metrics.durationSeconds)].filter(Boolean).join(' · '),
    };
  }
  const scale = (value: unknown, min: number, max: number) => (Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max ? Number(value) : '—');
  function setLine(set: Record<string, unknown>) {
    const kg = Number(set.kg); const reps = Number(set.reps); const rir = Number(set.rir);
    const load = set.kg === '' || set.kg == null || !Number.isFinite(kg) || kg < 0 ? '—' : formatWeight(kg);
    const repsText = reps > 0 ? `${reps.toLocaleString('pt-BR')} rep.` : '—';
    return `${load} × ${repsText}${set.rir === '' || set.rir == null || !(rir >= 0 && rir <= 10) ? '' : ` · RIR ${rir}`}`;
  }
  function setLabels(sets: Record<string, unknown>[]) {
    let normal = 0;
    return sets.map(set => { const type = String(set.tipo || 'N').toUpperCase(); return ['W', 'D', 'F'].includes(type) ? type : String(++normal); });
  }
  const list = <T,>(value: unknown) => (Array.isArray(value) ? value.slice(0, 60) : []) as T[];

  async function remove(session: Doc) {
    if (!await confirmAction({ title: 'Excluir sessão?', message: `${session.nomeRotina || 'Este treino'} será removido para sempre do histórico.`, confirmText: 'Excluir', danger: true })) return;
    deleting = session.id;
    try {
      await deleteDoc(doc(await getDb(), 'sessoes', session.id));
      sessions = (sessions ?? []).filter(item => item.id !== session.id);
      clearCaches(uid);
      toast('Sessão excluída.');
    } catch (error) {
      console.error('Sessão não excluída:', error);
      toast('Não foi possível excluir a sessão.');
    } finally { deleting = ''; }
  }
</script>

<PageHeader title="Histórico" eyebrow="" {back} />

<div class="layout">
  <aside class="side">
    <section class="card stats">
      <div><p class="muted">Sessões</p><p class="big num">{sessions ? summary.workouts.toLocaleString('pt-BR') : '—'}</p></div>
      <div><p class="muted">Volume total</p><p class="big num">{sessions ? formatWeight(Math.round(summary.volume)) : '—'}</p></div>
    </section>

    <section class="card cal">
      <MonthCalendar {month} {counts} selected={byMonth ? day : null} onselect={pick} onmonth={changeMonth} />
      <p class="muted center">{plural(monthTotal, 'treino concluído', 'treinos concluídos')} neste mês</p>
      {#if byMonth}<button class="btn-text full" type="button" onclick={showAll}>Mostrar todo o histórico</button>{/if}
    </section>
  </aside>

  <div class="main">
    <label class="search">
      <Icon name="Search" size={18} />
      <input type="search" placeholder="Buscar treino ou exercício" aria-label="Buscar no histórico" bind:value={search} oninput={reset} />
    </label>
    <p class="section-title">{plural(filtered.length, 'sessão', 'sessões')}{byMonth ? (day ? ` em ${day} de ${month.toLocaleDateString('pt-BR', { month: 'long' })}` : ` em ${month.toLocaleDateString('pt-BR', { month: 'long' })}`) : ''}</p>

    {#if failed}
      <div class="card empty"><p>Não foi possível carregar as sessões.</p><button class="btn-secondary" type="button" onclick={load}>Tentar de novo</button></div>
    {:else if !sessions}
      <div class="card empty" role="status"><p class="muted">Carregando sessões…</p></div>
    {:else if !sessions.length}
      <div class="card empty">
        <span class="tile"><Icon name="Dumbbell" size={24} /></span>
        <p class="title">Seu histórico começa no primeiro treino</p>
        <p class="muted">Ao concluir uma sessão, os detalhes aparecem aqui.</p>
        <a class="btn-primary" href="#/treino">Ir para Treino</a>
      </div>
    {:else if !filtered.length}
      <div class="card empty"><p class="title">Nenhuma sessão encontrada</p><p class="muted">Mude o mês, o dia escolhido ou a busca.</p></div>
    {:else}
      <ul class="sessions">
        {#each filtered.slice(0, limit) as session (session.id)}
          {@const info = details(session)}
          {@const checkin = session.checkinPreTreino}
          <li class="card session">
            <details>
              <summary>
                <span class="text">
                  <strong>{session.nomeRotina || 'Treino concluído'}</strong>
                  <span class="muted">{info.date}</span>
                  <span class="muted">{info.line}</span>
                </span>
                <span class="chev"><Icon name="ChevronDown" size={20} /></span>
              </summary>
              <div class="body">
                {#if checkin}
                  <div class="checkin">
                    <span>Energia<strong class="num">{scale(checkin.energia, 1, 5)}</strong></span>
                    <span>Sono<strong class="num">{scale(checkin.sono, 1, 5)}</strong></span>
                    <span>Dor<strong class="num">{scale(checkin.dor, 0, 5)}</strong></span>
                  </div>
                {/if}
                {#each list<Record<string, unknown>>(session.exercicios) as exercise, exIndex (exIndex)}
                  {@const sets = list<Record<string, unknown>>(exercise.series)}
                  {@const labels = setLabels(sets)}
                  <section class="exercise">
                    <h3>{exercise.nome || 'Exercício'}</h3>
                    <p class="muted group">{exercise.grupo || 'Outros'}</p>
                    {#if sets.length}
                      <ul class="sets">
                        {#each sets as set, setIndex (setIndex)}
                          <li class:skipped={!set.concluida}>
                            <span class="kind" class:special={!/^\d+$/.test(labels[setIndex])} aria-label="Série {labels[setIndex]}">{labels[setIndex]}</span>
                            <span class="num">{setLine(set)}</span>
                            {#if records.has(`${session.id}:${exIndex}:${setIndex}`)}<span class="pr" title="Recorde"><Icon name="Trophy" size={14} /><span class="sr-only">Recorde</span></span>{/if}
                            <span class="state">{set.concluida ? 'Feita' : 'Não feita'}</span>
                          </li>
                        {/each}
                      </ul>
                    {:else}<p class="muted">Sem séries registradas.</p>{/if}
                  </section>
                {:else}<p class="muted">Sem exercícios registrados.</p>{/each}
                <div class="actions">
                  {#if session.rotinaId}<a class="btn-primary" href="#/treino?rotina={encodeURIComponent(session.rotinaId)}"><Icon name="Play" size={18} />Treinar de novo</a>{/if}
                  <button class="btn-text btn-danger-text" type="button" disabled={deleting === session.id} onclick={() => remove(session)}>{deleting === session.id ? 'Excluindo…' : 'Excluir esta sessão'}</button>
                </div>
              </div>
            </details>
          </li>
        {/each}
      </ul>
      {#if filtered.length > limit}
        <button class="btn-secondary more" type="button" onclick={() => { limit += PAGE; }}>Mostrar mais ({filtered.length - limit})</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--gutter-lg); }
  .main { min-width: 0; }
  .side { display: grid; gap: var(--gutter-lg); align-content: start; }
  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gutter-md); }
  .stats p { margin: 0; }
  .big { font-size: 1.75rem; font-weight: 700; letter-spacing: -0.3px; line-height: 2.25rem; }
  .center { text-align: center; margin: var(--gutter-md) 0 0; }
  .full { width: 100%; justify-content: center; }
  .search { display: flex; align-items: center; gap: var(--gutter-sm); min-height: 44px; padding: 0 var(--gutter-md); border-radius: var(--r); background: var(--card); box-shadow: var(--shadow-card); color: var(--on-surface-variant); }
  .search input { flex: 1; min-width: 0; min-height: 44px; border: 0; background: none; color: var(--on-surface); outline-offset: 0; }
  .section-title { margin-top: var(--gutter-lg); }
  .empty { display: grid; gap: var(--gutter-sm); justify-items: center; text-align: center; padding: var(--gutter-xl) var(--gutter-lg); }
  .empty p { margin: 0; }
  .empty .title { font-weight: 600; font-size: 1.0625rem; }
  .empty .tile { display: grid; place-items: center; width: 48px; height: 48px; border-radius: var(--r); background: var(--primary-tint); color: var(--on-primary-tint); }
  .empty .btn-primary, .empty .btn-secondary { margin-top: var(--gutter-sm); max-width: 320px; }
  .sessions { display: grid; gap: var(--gutter-md); margin: 0; padding: 0; list-style: none; }
  .session { padding: 0; overflow: hidden; }
  summary { display: flex; align-items: center; gap: var(--gutter-md); padding: var(--gutter-md) var(--gutter-lg); cursor: pointer; list-style: none; min-height: 52px; }
  summary::-webkit-details-marker { display: none; }
  .text { flex: 1; min-width: 0; display: grid; gap: 2px; }
  .text strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .chev { display: grid; place-items: center; color: var(--on-surface-variant); transition: transform 200ms var(--ease); }
  details[open] .chev { transform: rotate(180deg); }
  .body { display: grid; gap: var(--gutter-lg); padding: var(--gutter-md) var(--gutter-lg) var(--gutter-lg); border-top: 1px solid var(--outline); animation: fade 220ms var(--ease); }
  @keyframes fade { from { opacity: 0; transform: translateY(-4px); } }
  .checkin { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gutter-sm); text-align: center; font-size: 0.8125rem; color: var(--on-surface-variant); }
  .checkin span { padding: var(--gutter-sm); border-radius: var(--r); background: var(--surface); }
  .checkin strong { display: block; margin-top: 2px; color: var(--on-surface); font-size: 1.0625rem; }
  .exercise h3 { margin: 0; font-size: 1rem; font-weight: 600; }
  .exercise .group { margin: 2px 0 var(--gutter-sm); }
  .sets { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
  .sets li { display: flex; align-items: center; gap: var(--gutter-sm); min-height: 40px; padding: 0 var(--gutter-sm); border-radius: var(--r-sm); background: var(--surface); font-size: 0.9375rem; }
  .sets li > .num { flex: 1; min-width: 0; }
  .sets li.skipped { color: var(--on-surface-variant); }
  .kind { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: var(--r-sm); background: var(--card); font-weight: 700; font-size: 0.8125rem; }
  .kind.special { color: var(--primary-text); }
  .pr { flex: none; display: inline-grid; place-items: center; width: 26px; height: 26px; border-radius: 9999px; background: var(--primary-tint); color: var(--on-primary-tint); font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
  .state { font-size: 0.8125rem; color: var(--on-surface-variant); white-space: nowrap; }
  li:not(.skipped) .state { color: var(--primary-text); }
  .actions { display: grid; gap: var(--gutter-xs); }
  .actions .btn-text { justify-content: center; }
  .more { margin-top: var(--gutter-md); }
  @media (min-width: 1024px) {
    .layout { grid-template-columns: minmax(300px, 360px) minmax(0, 1fr); align-items: start; }
    .side { position: sticky; top: var(--gutter-lg); }
  }
</style>
