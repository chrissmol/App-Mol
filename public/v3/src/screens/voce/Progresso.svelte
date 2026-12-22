<script lang="ts">
  import { locale, tr } from '../../../../js/utils/language-preference.js';
  import PageHeader from '../../lib/PageHeader.svelte';
  import Icon from '../../lib/Icon.svelte';
  import Bars from './Bars.svelte';
  import Boneco from '../../lib/Boneco.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { cachedProfile, cachedSessions, fetchProfile, fetchSessions, shortDate, type Doc } from './data';
  import { workoutStats } from '../../../../js/modules/evolution-analytics.js';
  import { exerciseProgress, exerciseTrends, personalRecords, sessionMetrics, trainingBalance, volumeByGroup, volumeByMuscleZone, workoutDate } from '../../../../js/modules/workout-analytics.js';
  import { muscleMapLegendEntries } from '../../../../js/modules/muscle-map.js';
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
  // svelte-ignore state_referenced_locally (meta só é editada em Dados pessoais)
  let goalSetting = $state(cachedProfile(uid).metaSemanal);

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
  // Semana: meta e volume não dependem do período escolhido acima.
  const goal = $derived(Math.max(1, Math.min(7, Number(goalSetting) || 3)));
  const week = $derived(workoutStats(list, goal) as { weekly: number; streak: number; weeklyVolume: { start: Date; kg: number }[] });
  const percent = $derived(Math.min(100, Math.round((week.weekly / goal) * 100)));
  const volumeText = $derived.by(() => {
    const weeks = week.weeklyVolume;
    const before = weeks.slice(0, -1).filter(item => item.kg > 0);
    const average = before.length ? Math.round(before.reduce((sum, item) => sum + item.kg, 0) / before.length) : 0;
    return Math.max(...weeks.map(item => item.kg)) ? `Esta semana: ${formatWeight(weeks.at(-1)!.kg)}${average ? ` · média das anteriores: ${formatWeight(average)}` : ''}.` : 'Conclua séries com carga para ver o volume.';
  });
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
  $effect(() => { load(); fetchProfile(uid).then(profile => { goalSetting = profile.metaSemanal; }).catch(() => {}); });

  const TREND = { improving: ['Evoluindo', 'TrendingUp'], stable: ['Estável', 'Minus'], declining: ['Atenção', 'TrendingDown'] } as const;
  // O ano só aparece quando não é o atual (quebrava a linha no celular).
  const shortDay = (date: Date) => date.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  const dayMonth = (date: Date) => (locale() === 'en-US' ? [date.getMonth() + 1, date.getDate()] : [date.getDate(), date.getMonth() + 1]).join('/');
  const signed = (value: number) => `${value > 0 ? '+' : ''}${value.toLocaleString(locale())}%`;
  function points(name: string) {
    return (exerciseProgress(list, name) as { date: Date; oneRM: number }[]).filter(point => point.oneRM).slice(-12);
  }

  async function share() {
    const since = Date.now() - days * 86400000;
    const kg = list.filter(session => (workoutDate(session)?.getTime() ?? 0) >= since).reduce((sum, session) => sum + sessionMetrics(session).volume, 0);
    const text = [`Meu resumo Mol · últimos ${days} dias`, `${plural(totalSets, 'série', 'séries')} · ${formatWeight(Math.round(kg))} de volume · ${plural(records.length, 'exercício monitorado', 'exercícios monitorados')}`].map(tr).join('\n');
    try {
      if (navigator.share) { await navigator.share({ title: tr('Meu progresso no Mol'), text }); return; }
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
  <button class="btn-text" type="button" onclick={share} disabled={!sessions}><Icon name="Share" size={20} /><span>Compartilhar</span></button>
</div>

{#if failed}
  <div class="card empty"><p>Não foi possível carregar seu progresso.</p><button class="btn-secondary" type="button" onclick={load}>Tentar de novo</button></div>
{:else if !sessions}
  <div class="skeleton" role="status" aria-label="Carregando seu progresso"><div></div><div></div><div></div></div>
{:else}
  <div class="layout">
    <div class="col">
      <section class="card">
        <div class="goal-head">
          <h2>Meta da semana</h2>
          <a class="btn-text" href="#/voce/dados">Mudar</a>
        </div>
        <p class="muted">{week.weekly} de {plural(goal, 'treino', 'treinos')}{week.streak ? ` · sequência de ${plural(week.streak, 'semana', 'semanas')}` : ''}</p>
        <div class="track goal" role="progressbar" aria-label="Meta da semana" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent}><span style:width="{percent}%"></span></div>
        <p class="muted">{week.weekly >= goal ? 'Meta da semana concluída. Mantenha o ritmo.' : `${goal - week.weekly === 1 ? 'Falta' : 'Faltam'} ${plural(goal - week.weekly, 'treino', 'treinos')} nesta semana.`}</p>
      </section>

      <section class="card stats">
        <div><p class="big num">{totalSets.toLocaleString(locale())}</p><p class="muted">séries</p></div>
        <div><p class="big num">{groups.length}</p><p class="muted">grupos</p></div>
        <div><p class="big num">{records.length}</p><p class="muted">recordes</p></div>
      </section>

      <section class="card insight">
        <span class="tile" class:good={insight.state === 'distributed'}><Icon name="Sparkles" size={18} /></span>
        <div><h2>{insight.title}</h2><p class="muted">{insight.message}</p></div>
      </section>

      <section class="card">
        <h2>Músculos trabalhados</h2>
        <Boneco {scores} />
        {#if legend.length}
          <p class="muted note">Mais treinados: {legend.map(entry => entry.label).join(', ')}.</p>
        {:else}
          <p class="muted center note">Nenhum músculo treinado no período. Conclua um treino para colorir o mapa.</p>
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
          <div class="empty-state"><strong>Nenhuma série nos últimos {days} dias</strong><p>Conclua um treino para ver a distribuição.</p><a class="btn-text" href="#/treino">Ir para Treino</a></div>
        {/if}
      </section>
    </div>

    <div class="col">
      <section class="card">
        <h2>Volume semanal</h2>
        <p class="muted">{volumeText}</p>
        <div class="weeks">
          <Bars label="Volume das últimas 8 semanas: {week.weeklyVolume.map(item => formatWeight(item.kg)).join(', ')}" points={week.weeklyVolume.map((item, i) => ({ value: item.kg, title: formatWeight(item.kg), strong: i === week.weeklyVolume.length - 1 }))} />
          <p class="muted ticks">{#each week.weeklyVolume as item, i (i)}<span>{dayMonth(item.start)}</span>{/each}</p>
        </div>
      </section>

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
                        points={chart.map((point, i) => ({ value: point.oneRM, title: `${point.date.toLocaleDateString(locale())}: ${formatWeight(point.oneRM)}`, strong: i === chart.length - 1 }))} />
                      <p class="muted ends"><span>{shortDate(chart[0].date)}</span><span>{shortDate(chart.at(-1)!.date)}</span></p>
                    </div>
                  {/if}
                </details>
              </li>
            {/each}
          </ul>
        {:else}
          <div class="empty-state"><strong>Precisamos de duas sessões</strong><p>Repita um exercício com carga registrada para ver a tendência.</p></div>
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
                  <span class="muted num">{formatWeight(record.weight)} × {record.reps} rep. · {record.date ? shortDay(record.date) : 'sem data'}</span>
                  <span class="gain" class:first={record.improvement == null}>{record.improvement == null ? 'Primeira marca calculável' : `+${record.improvement.toLocaleString(locale())}% sobre a marca anterior`}</span>
                </div>
                <div class="rm"><strong class="num">{formatWeight(record.e1rm)}</strong><small class="muted">1RM estimado</small></div>
              </li>
            {/each}
          </ul>
          {#if records.length > 8}
            <button class="btn-text full" type="button" onclick={() => { allRecords = !allRecords; }}>{allRecords ? 'Mostrar menos' : `Ver todos (${records.length})`}</button>
          {/if}
        {:else}
          <div class="empty-state"><strong>Ainda não há marcas calculáveis</strong><p>Use carga maior que zero e até 15 repetições para uma estimativa confiável.</p></div>
        {/if}
      </section>
    </div>
  </div>
{/if}

<style>
  .top .btn-text { gap: 6px; min-width: 44px; justify-content: center; }
  /* Celular: só o ícone, na mesma linha do período. */
  @media (max-width: 599px) { .top .btn-text span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); } }
  .top { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-sm); margin-bottom: var(--gutter-lg); flex-wrap: wrap; }
  .layout, .col { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--gutter-lg); align-content: start; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gutter-sm); text-align: center; }
  .stats p { margin: 0; }
  .stats .muted { white-space: nowrap; }
  .note { margin: var(--gutter-sm) 0 0; }
  .big { font-size: 1.75rem; font-weight: 700; letter-spacing: -0.3px; line-height: 2.25rem; }
  .insight { display: flex; align-items: center; gap: var(--gutter-md); }
  .insight h2 { margin-bottom: 2px; font-size: 1.0625rem; font-weight: 600; line-height: 1.375rem; }
  .insight p { margin: 0; }
  .tile { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: var(--r-sm); background: var(--outline-variant); color: var(--on-surface-variant); }
  .tile.good { background: var(--primary-tint); color: var(--on-primary-tint); }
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
  .text strong { font-weight: 600; display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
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
  .rm strong { font-size: 1.0625rem; }
  .full { width: 100%; justify-content: center; }
  .goal-head { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-md); }
  .goal-head h2 { margin: 0; }
  .goal-head .btn-text { margin: calc(-1 * var(--gutter-sm)) calc(-1 * var(--gutter-sm)) calc(-1 * var(--gutter-sm)) 0; }
  .goal-head + p { margin: var(--gutter-xs) 0 0; }
  .track.goal { margin: var(--gutter-md) 0 var(--gutter-sm); }
  .weeks { margin-top: var(--gutter-md); }
  .ticks { display: flex; justify-content: space-between; gap: 4px; margin: 6px 0 0; font-size: 0.75rem; }
  .ticks span { flex: 1; text-align: center; }
  .empty { display: grid; gap: var(--gutter-sm); justify-items: center; text-align: center; padding: var(--gutter-xl) var(--gutter-lg); }
  .empty p { margin: 0; }
  .empty .btn-secondary { max-width: 320px; }
  @media (min-width: 1024px) { .layout { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } }
</style>
