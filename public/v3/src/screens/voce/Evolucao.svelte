<script lang="ts">
  import PageHeader from '../../lib/PageHeader.svelte';
  import Icon from '../../lib/Icon.svelte';
  import type { IconName } from '../../lib/icons';
  import Peso from './Peso.svelte';
  import Medidas from './Medidas.svelte';
  import TreinoEvo from './TreinoEvo.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { fetchProfile, fetchSessions, fetchWeights, type Doc } from './data';
  import { workoutStats } from '../../../../js/modules/evolution-analytics.js';
  import { profileAchievements } from '../../../../js/modules/profile-analytics.js';
  import { getSessionItem, setSessionItem } from '../../../../js/utils/storage.js';

  let { uid, tab = 'peso', back }: { uid: string; tab?: string; back: { label: string; href: string } } = $props();

  const TABS = [['peso', 'Peso'], ['medidas', 'Medidas'], ['treino', 'Treino'], ['conquistas', 'Conquistas']] as const;
  type Tab = (typeof TABS)[number][0];
  type Data = { profile: Record<string, any>; sessions: Doc[]; weights: Doc[] };
  type Badge = { id: string; icon: string; title: string; description: string; unlocked: boolean; progress: number; progressLabel: string };

  // svelte-ignore state_referenced_locally (a conta não muda com a tela aberta)
  const cacheKey = `mol-evolution-cache-${uid}`;
  const cached = (() => { try { return JSON.parse(getSessionItem(cacheKey) || 'null') as Data | null; } catch { return null; } })();
  // svelte-ignore state_referenced_locally (aba inicial vem do link, ex.: #/voce/evolucao/medidas)
  let current = $state<Tab>(TABS.some(([id]) => id === tab) ? (tab as Tab) : 'peso');
  let data = $state.raw<Data | null>(cached);
  let failed = $state(false);
  let goal = $derived(Math.max(1, Math.min(7, Number(data?.profile.metaSemanal) || 3)));
  const stats = $derived(workoutStats(data?.sessions ?? [], goal));
  const badges = $derived(profileAchievements({ workouts: stats.sessions, sets: stats.series, volume: stats.volume, seconds: stats.seconds, weekly: stats.weekly, goal, streak: stats.streak, activeDays: stats.activeDays.size }) as Badge[]);
  const unlocked = $derived(badges.filter(badge => badge.unlocked).length);

  async function load() {
    failed = false;
    try {
      const [profile, weights, sessions] = await Promise.all([fetchProfile(uid), fetchWeights(uid), fetchSessions(uid)]);
      data = { profile, weights, sessions };
      setSessionItem(cacheKey, JSON.stringify(data));
    } catch (error) {
      console.error('Evolução não carregada:', error);
      if (!data) failed = true;
      toast('Não foi possível carregar sua evolução.');
    }
  }
  $effect(() => { load(); });

  function select(id: Tab, focus = false) {
    current = id;
    history.replaceState(null, '', `#/voce/evolucao/${id}${location.hash.includes('?') ? `?${location.hash.split('?')[1]}` : ''}`);
    if (focus) document.getElementById(`tab-${id}`)?.focus();
  }
  function keys(event: KeyboardEvent, index: number) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step) { event.preventDefault(); select(TABS[(index + step + TABS.length) % TABS.length][0], true); }
    if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); select(TABS[event.key === 'Home' ? 0 : TABS.length - 1][0], true); }
  }
  // Nomes do lucide do módulo antigo ("calendar-check-2") → nomes do Mol novo ("CalendarCheck2").
  const iconOf = (name: string) => name.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('') as IconName;
</script>

<PageHeader title="Evolução" eyebrow="" {back} />

<div class="segmented" role="tablist" aria-label="Seções da evolução">
  {#each TABS as [id, label], index (id)}
    <button id="tab-{id}" type="button" role="tab" aria-selected={current === id} aria-controls="panel-{id}" tabindex={current === id ? 0 : -1}
      onclick={() => select(id)} onkeydown={event => keys(event, index)}>{label}</button>
  {/each}
</div>

<div id="panel-{current}" role="tabpanel" aria-labelledby="tab-{current}" class="panel">
  {#if failed}
    <div class="card empty"><p>Não foi possível carregar seus dados agora.</p><button class="btn-secondary" type="button" onclick={load}>Tentar de novo</button></div>
  {:else if !data}
    <div class="skeleton" role="status" aria-label="Carregando sua evolução"><div></div><div></div></div>
  {:else if current === 'peso'}
    <Peso {uid} profile={data.profile} weights={data.weights} onchange={load} />
  {:else if current === 'medidas'}
    <Medidas {uid} profile={data.profile} onchange={load} />
  {:else if current === 'treino'}
    <TreinoEvo {uid} sessions={data.sessions} {stats} {goal} ongoal={value => { data = { ...data!, profile: { ...data!.profile, metaSemanal: value } }; setSessionItem(cacheKey, JSON.stringify(data)); }} />
  {:else}
    <p class="section-title first">{unlocked} de {badges.length} desbloqueadas</p>
    <ul class="badges">
      {#each badges as badge (badge.id)}
        <li class="card badge" class:locked={!badge.unlocked}>
          <span class="tile"><Icon name={iconOf(badge.icon)} size={20} />{#if !badge.unlocked}<span class="lock"><Icon name="LockKeyhole" size={10} /></span>{/if}</span>
          <strong>{badge.title}</strong>
          <span class="muted">{badge.unlocked ? 'Conquista desbloqueada.' : badge.description}</span>
          {#if !badge.unlocked}
            <span class="muted small">{badge.progressLabel}</span>
            <span class="track"><span style:width="{Math.round(badge.progress * 100)}%"></span></span>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .segmented { display: grid; grid-template-columns: repeat(4, 1fr); padding: 2px; border-radius: 10px; background: var(--outline-variant); max-width: 560px; }
  .segmented button { min-height: 36px; padding: 0 var(--gutter-xs); border: 0; border-radius: 8px; background: none; color: var(--on-surface); font-size: 0.9375rem; font-weight: 500; cursor: pointer; transition: background 200ms var(--ease); white-space: nowrap; }
  .segmented button[aria-selected='true'] { background: var(--card); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12); font-weight: 600; }
  .panel { margin-top: var(--gutter-lg); animation: fade 220ms var(--ease); }
  @keyframes fade { from { opacity: 0; } }
  .first { margin-top: 0; }
  .empty { display: grid; gap: var(--gutter-sm); justify-items: center; text-align: center; padding: var(--gutter-xl) var(--gutter-lg); }
  .empty p { margin: 0; }
  .empty .btn-secondary { max-width: 320px; }
  .badges { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: var(--gutter-md); margin: 0; padding: 0; list-style: none; }
  .badge { display: grid; gap: 4px; align-content: start; padding: var(--gutter-md); }
  .badge strong { margin-top: var(--gutter-xs); font-weight: 600; }
  .badge .muted { font-size: 0.8125rem; }
  .small { font-size: 0.75rem !important; font-weight: 600; }
  .tile { position: relative; display: grid; place-items: center; width: 40px; height: 40px; border-radius: var(--r); background: var(--primary); color: var(--on-primary); }
  .locked .tile { background: var(--outline-variant); color: var(--on-surface-variant); }
  .lock { position: absolute; right: -4px; bottom: -4px; display: grid; place-items: center; width: 18px; height: 18px; border-radius: 9999px; background: var(--card); color: var(--on-surface-variant); box-shadow: 0 0 0 1px var(--outline); }
  .track { display: block; height: 4px; margin-top: 2px; border-radius: 9999px; background: var(--outline-variant); overflow: hidden; }
  .track span { display: block; height: 100%; border-radius: inherit; background: var(--primary); }
</style>
