<script lang="ts">
  import PageHeader from '../../lib/PageHeader.svelte';
  import Icon from '../../lib/Icon.svelte';
  import Bars from './Bars.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { cachedSessions, fetchSessions, shortDate, type Doc } from './data';
  import { exerciseProgress, exerciseTrends, personalRecords, sessionMetrics, trainingBalance, volumeByGroup, volumeByMuscleZone, workoutDate } from '../../../../js/modules/workout-analytics.js';
  import { muscleMapLegendEntries, renderMuscleMap } from '../../../../js/modules/muscle-map.js';
  import { formatWeight } from '../../../../js/utils/units.js';
  import { plural } from '../../../../js/utils/plural.js';

  let { uid, back }: { uid: string; back: { label: string; href: string } } = $props();

  type Record = { name: string; weight: number; reps: number; e1rm: number; date: Date | null; improvement: number | null };
  type Trend = { name: string; state: 'improving' | 'stable' | 'declining'; deltaPercent: number; recentE1rm: number; sessions: number };

  // svelte-ignore state_referenced_locally (cache só serve para a primeira pintura)
  let sessions = $state.raw<Doc[] | null>(cachedSessions(uid));
  let failed = $state(false);
  let days = $state(7);
  let allRecords = $state(false);

  const list = $derived(sessions ?? []);
  const volume = $derived(volumeByGroup(list, days) as { [group: string]: number });
  const previous = $derived(volumeByGroup(list, days, new Date(Date.now() - days * 86400000)) as { [group: string]: number });
  const groups = $derived(Object.entries(volume).sort((a, b) => b[1] - a[1]));
  const maxSets = $derived(Math.max(1, ...groups.map(([, sets]) => sets)));
  const totalSets = $derived(groups.reduce((sum, [, sets]) => sum + sets, 0));
  const scores = $derived(volumeByMuscleZone(list, days) as { [zone: string]: number });
  const legend = $derived(muscleMapLegendEntries(scores) as { zone: string; label: string; score: number }[]);
  const records = $derived(personalRecords(list) as Record[]);
  const trends = $derived((exerciseTrends(list, Math.max(days, 30)) as Trend[]).slice(0, 8));
  const insight = $derived(trainingBalance(volume) as { state: string; title: string; message: string });

  async function load() {
    failed = false;
    try { sessions = await fetchSessions(uid); }
    catch (error) {
      console.error('Progresso não carregado:', error);
      if (!sessions) failed = true;
      toast('Não foi possível carregar seu progresso.');
    }
  }
  $effect(() => { load(); });

  const TREND = { improving: ['Evoluindo', 'TrendingUp'], stable: ['Estável', 'Minus'], declining: ['Atenção', 'TrendingDown'] } as const;
  const signed = (value: number) => `${value > 0 ? '+' : ''}${value.toLocaleString('pt-BR')}%`;
  function points(name: string) {
    return (exerciseProgress(list, name) as { date: Date; oneRM: number }[]).filter(point => point.oneRM).slice(-12);
  }

  async function share() {
    const since = Date.now() - days * 86400000;
    const kg = list.filter(session => (workoutDate(session)?.getTime() ?? 0) >= since).reduce((sum, session) => sum + sessionMetrics(session).volume, 0);
    const text = `Meu resumo Mol · últimos ${days} dias\n${plural(totalSets, 'série', 'séries')} · ${formatWeight(Math.round(kg))} de volume · ${plural(records.length, 'exercício monitorado', 'exercícios monitorados')}`;
    try {
      if (navigator.share) { await navigator.share({ title: 'Meu progresso no Mol', text }); return; }
      await navigator.clipboard.writeText(text);
      toast('Resumo copiado.');
    } catch (error) {
      if ((error as Error)?.name !== 'AbortError') toast('Não foi possível compartilhar o resumo.');
    }
  }
</script>

<PageHeader title="Progresso" eyebrow="" {back} />

<div class="top">
  <div class="segmented" role="group" aria-label="Período">
    {#each [7, 30, 90] as value (value)}
      <button type="button" aria-pressed={days === value} onclick={() => { days = value; }}>{value} dias</button>
    {/each}
  </div>
  <button class="btn-text" type="button" onclick={share} disabled={!sessions}><Icon name="Share" size={18} />Compartilhar</button>
</div>

{#if failed}
  <div class="card empty"><p>Não foi possível carregar seu progresso.</p><button class="btn-secondary" type="button" onclick={load}>Tentar de novo</button></div>
{:else if !sessions}
  <div class="card empty" role="status"><p class="muted">Carregando…</p></div>
{:else}
  <div class="layout">
    <div class="col">
      <section class="card stats">
        <div><p class="big num">{totalSets.toLocaleString('pt-BR')}</p><p class="muted">séries em {days} dias</p></div>
        <div><p class="big num">{groups.length}</p><p class="muted">grupos treinados</p></div>
        <div><p class="big num">{records.length}</p><p class="muted">recordes</p></div>
      </section>

      <section class="card insight">
        <span class="tile" class:good={insight.state === 'distributed'}><Icon name="Sparkles" size={18} /></span>
        <div><h2>{insight.title}</h2><p class="muted">{insight.message}</p></div>
      </section>

      <section class="card">
        <h2>Músculos trabalhados</h2>
        <div class="muscle-map">{@html renderMuscleMap(scores)}</div>
        {#if legend.length}
          <ul class="legend">
            {#each legend as entry (entry.zone)}
              <li><span class="dot" style:background="color-mix(in srgb, var(--primary-text) {Math.round(Math.max(0.28, entry.score / legend[0].score) * 100)}%, var(--outline-variant))"></span>{entry.label}</li>
            {/each}
          </ul>
        {:else}
          <p class="muted center">Nenhum músculo treinado no período. Conclua um treino para colorir o mapa.</p>
        {/if}
      </section>

      <section class="card">
        <h2>Séries por grupo</h2>
        {#if groups.length}
          <ul class="volume">
            {#each groups as [group, sets] (group)}
              {@const diff = previous[group] ? sets - previous[group] : 0}
              <li>
                <div class="line">
                  <span class="name">{group}</span>
                  <span class="value num">{plural(sets, 'série', 'séries')}{#if diff}<small class:up={diff > 0}>{diff > 0 ? '+' : '−'}{Math.abs(diff)} vs. antes</small>{/if}</span>
                </div>
                <div class="track" role="progressbar" aria-label="{group}: {plural(sets, 'série', 'séries')}" aria-valuemin="0" aria-valuemax={maxSets} aria-valuenow={sets}>
                  <span style:width="{Math.round((sets / maxSets) * 100)}%"></span>
                </div>
              </li>
            {/each}
          </ul>
        {:else}
          <div class="empty inner"><p class="title">Nenhuma série nos últimos {days} dias</p><p class="muted">Conclua um treino para ver a distribuição.</p><a class="btn-secondary" href="#/treino">Ir para Treino</a></div>
        {/if}
      </section>
    </div>

    <div class="col">
      <section class="card">
        <h2>Tendência por exercício</h2>
        {#if trends.length}
          <ul class="trends">
            {#each trends as trend (trend.name)}
              {@const chart = points(trend.name)}
              <li>
                <details>
                  <summary>
                    <span class="text"><strong>{trend.name}</strong><span class="muted">{trend.sessions} sessões · 1RM {formatWeight(trend.recentE1rm)}</span>
                      <span class="state" class:up={trend.state === 'improving'}><Icon name={TREND[trend.state][1]} size={16} />{TREND[trend.state][0]} {signed(trend.deltaPercent)}</span></span>
                    <span class="chev"><Icon name="ChevronDown" size={18} /></span>
                  </summary>
                  {#if chart.length >= 2}
                    <div class="chart">
                      <Bars relative height={96} label="1RM estimado de {trend.name}: de {formatWeight(chart[0].oneRM)} para {formatWeight(chart.at(-1)!.oneRM)} em {chart.length} treinos"
                        points={chart.map((point, i) => ({ value: point.oneRM, title: `${point.date.toLocaleDateString('pt-BR')}: ${formatWeight(point.oneRM)}`, strong: i === chart.length - 1 }))} />
                      <p class="muted ends"><span>{shortDate(chart[0].date)}</span><span>{shortDate(chart.at(-1)!.date)}</span></p>
                    </div>
                  {/if}
                </details>
              </li>
            {/each}
          </ul>
        {:else}
          <div class="empty inner"><p class="title">Precisamos de duas sessões</p><p class="muted">Repita um exercício com carga registrada para ver a tendência.</p></div>
        {/if}
      </section>

      <section class="card">
        <h2>Recordes pessoais</h2>
        {#if records.length}
          <ul class="records">
            {#each allRecords ? records : records.slice(0, 8) as record (record.name)}
              <li>
                <div class="text">
                  <strong>{record.name}</strong>
                  <span class="muted num">{formatWeight(record.weight)} × {record.reps} rep. · {record.date ? record.date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : 'sem data'}</span>
                  <span class="gain" class:first={record.improvement == null}>{record.improvement == null ? 'Primeira marca calculável' : `+${record.improvement.toLocaleString('pt-BR')}% sobre a marca anterior`}</span>
                </div>
                <div class="rm"><strong class="num">{formatWeight(record.e1rm)}</strong><small class="muted">1RM estimado</small></div>
              </li>
            {/each}
          </ul>
          {#if records.length > 8}
            <button class="btn-text full" type="button" onclick={() => { allRecords = !allRecords; }}>{allRecords ? 'Mostrar menos' : `Ver todos (${records.length})`}</button>
          {/if}
        {:else}
          <div class="empty inner"><p class="title">Ainda não há marcas calculáveis</p><p class="muted">Use carga maior que zero e até 15 repetições para uma estimativa confiável.</p></div>
        {/if}
      </section>
    </div>
  </div>
{/if}

<style>
  .top .btn-text { gap: 6px; }
  .top { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-sm); margin-bottom: var(--gutter-lg); flex-wrap: wrap; }
  .segmented { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; padding: 2px; border-radius: 10px; background: var(--outline-variant); }
  .segmented button { min-height: 36px; min-width: 76px; padding: 0 var(--gutter-md); border: 0; border-radius: 8px; background: none; color: var(--on-surface); font-size: 0.875rem; font-weight: 500; cursor: pointer; transition: background 200ms var(--ease); }
  .segmented button[aria-pressed='true'] { background: var(--card); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12); font-weight: 600; }
  .layout, .col { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--gutter-lg); align-content: start; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gutter-sm); text-align: center; }
  .stats p { margin: 0; }
  .big { font-size: 1.75rem; font-weight: 700; letter-spacing: -0.3px; line-height: 2.25rem; }
  .insight { display: flex; gap: var(--gutter-md); align-items: flex-start; }
  .insight h2 { margin-bottom: 2px; }
  .insight p { margin: 0; }
  .tile { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: var(--r-sm); background: var(--outline-variant); color: var(--on-surface-variant); }
  .tile.good { background: var(--primary-tint); color: var(--on-primary-tint); }
  .muscle-map { max-width: 420px; margin: 0 auto; }
  .legend { display: flex; flex-wrap: wrap; gap: var(--gutter-xs) var(--gutter-md); margin: var(--gutter-md) 0 0; padding: 0; list-style: none; font-size: 0.8125rem; color: var(--on-surface-variant); justify-content: center; }
  .legend li { display: inline-flex; align-items: center; gap: 6px; }
  .dot { width: 10px; height: 10px; border-radius: 9999px; }
  .center { text-align: center; }
  .volume { display: grid; gap: var(--gutter-md); margin: 0; padding: 0; list-style: none; }
  .line { display: flex; justify-content: space-between; gap: var(--gutter-sm); font-size: 0.9375rem; }
  .name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .value { flex: none; font-weight: 600; }
  .value small { margin-left: 6px; font-size: 0.75rem; font-weight: 500; color: var(--on-surface-variant); }
  .value small.up, .state.up { color: var(--primary-text); }
  .track { height: 8px; margin-top: 6px; border-radius: 9999px; background: var(--outline-variant); overflow: hidden; }
  .track span { display: block; height: 100%; border-radius: inherit; background: var(--primary); transition: width 400ms var(--ease-sheet); }
  .trends, .records { margin: 0; padding: 0; list-style: none; }
  .trends li + li, .records li + li { border-top: 1px solid var(--outline); }
  summary { display: flex; align-items: center; gap: var(--gutter-sm); min-height: 56px; padding: var(--gutter-xs) 0; cursor: pointer; list-style: none; }
  summary::-webkit-details-marker { display: none; }
  .text { flex: 1; min-width: 0; display: grid; gap: 2px; }
  .text strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .state { display: inline-flex; align-items: center; gap: 4px; font-size: 0.8125rem; font-weight: 600; color: var(--on-surface-variant); white-space: nowrap; }
  .chev { display: grid; color: var(--on-surface-variant); transition: transform 200ms var(--ease); }
  details[open] .chev { transform: rotate(180deg); }
  .chart { padding: var(--gutter-xs) 0 var(--gutter-md); }
  .ends { display: flex; justify-content: space-between; margin: 6px 0 0; }
  .records li { display: flex; gap: var(--gutter-md); align-items: flex-start; padding: var(--gutter-md) 0; }
  .records li:first-child { padding-top: 0; }
  .gain { font-size: 0.8125rem; font-weight: 600; color: var(--primary-text); }
  .gain.first { color: var(--on-surface-variant); font-weight: 400; }
  .rm { flex: none; display: grid; text-align: right; }
  .rm strong { color: var(--primary-text); font-size: 1.0625rem; }
  .full { width: 100%; justify-content: center; }
  .empty { display: grid; gap: var(--gutter-sm); justify-items: center; text-align: center; padding: var(--gutter-xl) var(--gutter-lg); }
  .empty.inner { padding: var(--gutter-md) 0; }
  .empty p { margin: 0; }
  .empty .title { font-weight: 600; }
  .empty .btn-secondary { max-width: 320px; }
  @media (min-width: 1024px) { .layout { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } }
</style>
