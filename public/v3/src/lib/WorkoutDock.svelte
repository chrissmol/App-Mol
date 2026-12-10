<script lang="ts">
  // Descanso e "Treino em andamento" fora do lugar das telas: no celular flutua ao lado do botão de menu
  // (nunca em barra inferior), no PC e na TV fica no pé da lateral. Some quando não há sessão.
  import Icon from './Icon.svelte';
  import Sheet from './Sheet.svelte';
  import { leaveTo } from './route';
  import { currentWorkout } from '../screens/treino/workout.svelte';
  import { formatElapsed } from '../../../js/utils/active-workout.js';

  let { place }: { place: 'float' | 'sidebar' } = $props();
  let hash = $state(location.hash);
  let open = $state(false);
  $effect(() => {
    const sync = () => { hash = location.hash; };
    addEventListener('hashchange', sync);
    return () => removeEventListener('hashchange', sync);
  });

  const workout = $derived(currentWorkout());
  const session = $derived(workout?.session);
  const rest = $derived(workout?.rest);
  const routine = $derived(session && workout?.routine(session.routineId));
  // Na sessão e na lista do Treino o próprio conteúdo já mostra o treino em andamento.
  const onSession = $derived(Boolean(session) && (hash.startsWith(`#/treino/rotina/${session?.routineId}`) || /^#\/treino\/?(\?|$)/.test(hash)));
  const clock = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const progress = $derived(rest ? Math.max(0, Math.min(1, rest.total ? rest.left / rest.total : 0)) : 0);
  $effect(() => { if (!rest) open = false; });
</script>

{#if workout && rest}
  <div class="dock {place}">
    <button class="pill rest" class:ending={rest.left <= 10 && !rest.paused} type="button" aria-label="Descanso: {clock(rest.left)}. Abrir controles" onclick={() => { open = true; }}>
      <Icon name="Timer" size={20} />
      <span class="text"><small>{rest.paused ? 'Descanso pausado' : 'Descanso'}</small><span class="title">{rest.title}</span></span>
      <strong class="num">{clock(rest.left)}</strong>
      <span class="bar" style="transform: scaleX({progress})" aria-hidden="true"></span>
    </button>
  </div>
{:else if workout && session && routine && !onSession}
  <div class="dock {place}">
    <a class="pill" href="#/treino/rotina/{routine.id}">
      <span class="live" aria-hidden="true"></span>
      <span class="text"><small>Treino em andamento</small><span class="title">{routine.nome}</span></span>
      <strong class="num">{formatElapsed(workout.elapsed)}</strong>
      <Icon name="ChevronRight" size={18} />
    </a>
  </div>
{/if}

{#if open && workout && rest}
  <Sheet title="Descanso" onclose={() => { open = false; }}>
    <div class="ring" style="--p: {progress}" role="timer" aria-live="off">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="54" class="track" />
        <circle cx="60" cy="60" r="54" class="fill" pathLength="100" stroke-dasharray="{progress * 100} 100" />
      </svg>
      <div><strong class="num">{clock(rest.left)}</strong><small>{rest.paused ? 'Pausado' : rest.hint}</small></div>
    </div>
    <p class="exercise">{rest.title}</p>
    <p class="muted next">{rest.next}</p>
    {#if routine && !onSession}<a class="btn-text back" href="#/treino/rotina/{routine.id}" onclick={event => leaveTo(event, () => { open = false; })}>Voltar para o treino</a>{/if}
    <div class="controls">
      <button type="button" aria-label="Tirar 15 segundos" onclick={() => workout.adjustRest(-15)}><Icon name="Minus" size={20} /><span>15s</span></button>
      <button type="button" onclick={() => workout.toggleRestPause()}><Icon name={rest.paused ? 'Play' : 'Pause'} size={20} /><span>{rest.paused ? 'Retomar' : 'Pausar'}</span></button>
      <button type="button" aria-label="Somar 15 segundos" onclick={() => workout.adjustRest(15)}><Icon name="Plus" size={20} /><span>15s</span></button>
      <button class="primary" type="button" onclick={() => workout.skipRest()}><Icon name="SkipForward" size={20} /><span>Pular</span></button>
    </div>
  </Sheet>
{/if}

<style>
  /* Faixa fina dentro da barra do topo (Shell): não flutua sobre o conteúdo. */
  .dock.float { padding: 0 calc(var(--gutter-lg) - var(--gutter-sm)) var(--gutter-sm) 0; animation: rise 260ms var(--ease-sheet); }
  .float .pill { min-height: 44px; box-shadow: none; background: var(--primary-tint); color: var(--on-primary-tint); }
  .dock.sidebar { margin-top: auto; }
  @keyframes rise { from { transform: translateY(-8px); opacity: 0; } }
  @media (min-width: 1024px) { .dock.float { display: none; } }
  .pill {
    position: relative; overflow: hidden;
    display: flex; align-items: center; gap: var(--gutter-sm); width: 100%; min-height: var(--fab);
    padding: var(--gutter-xs) var(--gutter-md); border: 0; border-radius: var(--r-lg);
    background: var(--card); color: var(--on-surface); box-shadow: var(--shadow-float); text-align: left; text-decoration: none; cursor: pointer;
  }
  .sidebar .pill { box-shadow: none; background: var(--primary-tint); color: var(--on-primary-tint); }
  .pill :global(svg) { flex: 0 0 auto; color: var(--primary-text); }
  .text { flex: 1; min-width: 0; display: grid; }
  .text small { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.4px; text-transform: uppercase; color: var(--primary-text); }
  .title { font-size: 0.9375rem; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pill strong { font-size: 1.125rem; font-weight: 700; }
  .sidebar .pill strong { font-size: 1rem; }
  /* Na lateral do PC/TV cabe pouco: o nome do exercício quebra a linha em vez de virar "Supino ...". */
  .sidebar .title { white-space: normal; overflow-wrap: anywhere; }
  .rest.ending strong { color: var(--primary-text); animation: blink 1s steps(2) infinite; }
  @keyframes blink { 50% { opacity: 0.4; } }
  .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 3px; background: var(--primary-text); transform-origin: left; transition: transform 1s linear; }
  .live { flex: 0 0 10px; height: 10px; border-radius: 50%; background: var(--primary-text); animation: blink 1.6s ease-in-out infinite; }

  .ring { position: relative; width: min(240px, 70vw); aspect-ratio: 1; margin: var(--gutter-md) auto; display: grid; place-items: center; }
  .ring svg { position: absolute; inset: 0; transform: rotate(-90deg); }
  .ring circle { fill: none; stroke-width: 8; }
  .track { stroke: var(--outline); }
  .fill { stroke: var(--primary-text); stroke-linecap: round; transition: stroke-dasharray 1s linear; }
  .ring div { display: grid; justify-items: center; gap: 4px; text-align: center; padding: 0 var(--gutter-xl); }
  .ring strong { font-size: 3rem; font-weight: 700; letter-spacing: -1px; }
  .ring small { color: var(--on-surface-variant); font-size: 0.8125rem; }
  .exercise { margin: 0; text-align: center; font-weight: 600; font-size: 1.0625rem; }
  .next { margin: 4px 0 0; text-align: center; }
  .back { display: flex; justify-content: center; margin: var(--gutter-sm) auto 0; }
  .controls { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gutter-sm); margin-top: var(--gutter-xl); }
  .controls button { display: grid; justify-items: center; gap: 2px; min-height: 64px; padding: var(--gutter-sm) 0; border: 0; border-radius: var(--r-lg); background: var(--card); color: var(--on-surface); font-size: 0.8125rem; font-weight: 600; cursor: pointer; }
  .controls .primary { background: var(--primary); color: var(--on-primary); }
</style>
