<script lang="ts">
  import Icon from '../../lib/Icon.svelte';
  import type { Routine, WorkoutState } from './workout.svelte';
  import { METHOD_META, previousSet, setLabels } from '../../../../js/modules/workout-flow.js';
  import { progressionAdvice } from '../../../../js/modules/workout-coach.js';
  import { SET_METHODS, setSummary } from '../../../../js/modules/workout-session.js';
  import { formatWeight, fromDisplayWeight, toDisplayWeight, weightUnit } from '../../../../js/utils/units.js';

  let { workout, routine, index, live, current, onmenu, onsettype, onmethod, oninfo, ondetail }: {
    workout: WorkoutState; routine: Routine; index: number; live: boolean; current: boolean;
    onmenu: () => void; onsettype: (set: number) => void; onmethod: (set: number) => void; oninfo: (key: string) => void; ondetail: () => void;
  } = $props();

  const exercise = $derived(routine.exercicios[index]);
  const latest = $derived(workout.latest.get(exercise.nome));
  const advice = $derived(progressionAdvice(exercise, workout.history.get(exercise.nome) || []));
  const labels = $derived(setLabels(exercise.series));
  const linked = $derived(routine.exercicios[index - 1]?.supersetComProximo === true);
  const unit = weightUnit();
  const meta = (method?: string) => (METHOD_META as Record<string, { label: string; badge: string }>)[method || ''];

  function complete(setIndex: number) {
    if (workout.complete(routine, index, setIndex) === 'editor') onmethod(setIndex);
  }
</script>

<article class="card exercise" class:current class:linked class:chained={exercise.supersetComProximo}>
  <header>
    <button class="title" type="button" onclick={ondetail}>
      {#if exercise.supersetComProximo || linked}<span class="superset"><Icon name="Link2" size={14} />Superset</span>{/if}
      <h3>{exercise.nome}</h3>
      <span class="muted num">{exercise.repsMin}–{exercise.repsMax} reps · RIR {exercise.rirAlvo} · descanso {exercise.descansoSegundos}s</span>
    </button>
    <button class="icon" type="button" aria-label="Opções de {exercise.nome}" aria-haspopup="dialog" onclick={onmenu}><Icon name="Ellipsis" size={22} /></button>
  </header>

  {#if exercise.notas}
    <p class="note"><Icon name="ClipboardList" size={16} /><span>{exercise.notas}</span></p>
  {/if}

  <!-- O Mol não sabe o objetivo do treino: só avisa a estagnação, sem mandar subir ou baixar carga (pedido do Chris). -->
  {#if advice.state === 'plateau'}
    <p class="advice"><Icon name="Sparkles" size={16} /><span><strong>{advice.title}.</strong> {advice.message}</span></p>
  {/if}

  <div class="sets" role="group" aria-label="Séries de {exercise.nome}">
    <!-- Cabeçalho: cada coluna explica o que é ao tocar. Cada série é um grupo com nome (o leitor de tela lê "Série 1"). -->
    <div class="head">
      <button type="button" aria-label="O que é série" onclick={() => oninfo('serie')}>Série</button>
      <button type="button" aria-label="O que é anterior" onclick={() => oninfo('anterior')}>Anterior</button>
      <button type="button" aria-label="O que é {unit}" onclick={() => oninfo('kg')}>{unit}</button>
      <button type="button" aria-label="O que é reps" onclick={() => oninfo('reps')}>Reps</button>
      <button type="button" aria-label="O que é RIR" onclick={() => oninfo('rir')}>RIR</button>
      <button type="button" aria-label="O que é concluir série" onclick={() => oninfo('check')}><Icon name="Check" size={16} /></button>
    </div>
    {#each exercise.series as set, setIndex (setIndex)}
      {@const method = meta(set.method !== SET_METHODS.NORMAL ? set.method : '')}
      {@const previous = previousSet(exercise, setIndex, latest)}
      <div class="set" class:done={set.concluida} role="group" aria-label="Série {labels[setIndex]}">
        <button class="kind" class:special={Boolean(method) || !/^\d+$/.test(labels[setIndex])} type="button" aria-label="Tipo da série {labels[setIndex]}" onclick={() => onsettype(setIndex)}>{method && method.badge !== 'D' ? method.badge : labels[setIndex]}</button>
        {#if method}
          <button class="method" type="button" onclick={() => onmethod(setIndex)}>
            <small>{method.label}</small><span class="num">{setSummary(set)}</span>
          </button>
        {:else}
          <!-- Sem a unidade (a coluna já diz {unit}): "40,5 kg × 10" não cabia no celular e virava "40,5 k…". -->
          <button class="previous num" type="button" aria-label={previous ? `${set.sugerida ? 'Usar sugestão' : 'Copiar anterior'}: ${formatWeight(previous.kg)} × ${previous.reps}` : 'Sem série anterior'} onclick={() => workout.copyPrevious(routine, index, setIndex)}>
            <!-- Série nova: a carga em cinza é sugestão pelo padrão de hoje, não algo já feito. -->
            {#if set.sugerida && set.kg === '' && set.reps === ''}<Icon name="Sparkles" size={16} />{:else if set.sugerida}–{:else}{previous ? `${String(toDisplayWeight(previous.kg)).replace('.', ',')} ×${previous.reps}` : '–'}{/if}
          </button>
          <input class="num" type="text" inputmode="decimal" aria-label="Carga em {unit} da série {labels[setIndex]}"
            placeholder={previous ? String(toDisplayWeight(previous.kg)).replace('.', ',') : '–'} value={String(toDisplayWeight(set.kg)).replace('.', ',')}
            oninput={event => { set.kg = fromDisplayWeight(event.currentTarget.value); workout.typed(routine); }} onchange={() => workout.typed(routine, true)} />
          <input class="num" type="text" inputmode="numeric" aria-label="Repetições da série {labels[setIndex]}"
            placeholder={previous ? String(previous.reps) : '–'} value={set.reps}
            oninput={event => { set.reps = event.currentTarget.value.trim(); workout.typed(routine); }} onchange={() => workout.typed(routine, true)} />
          <input class="num" type="text" inputmode="numeric" aria-label="RIR da série {labels[setIndex]}" placeholder="–" value={set.rir}
            oninput={event => { set.rir = event.currentTarget.value.trim(); workout.typed(routine); }} onchange={() => workout.typed(routine, true)} />
        {/if}
        <button class="check" type="button" aria-pressed={set.concluida} aria-label="Concluir série {labels[setIndex]}" class:idle={!live} onclick={() => complete(setIndex)}>
          <Icon name="Check" size={20} />
        </button>
      </div>
    {/each}
  </div>

  <button class="btn-text add" type="button" onclick={() => workout.addSet(routine, index)}><Icon name="Plus" size={18} />Adicionar série</button>
</article>

<style>
  .exercise { display: grid; gap: var(--gutter-md); padding: var(--gutter-md); transition: box-shadow 200ms var(--ease); }
  .exercise.current { box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary-text) 45%, transparent), var(--shadow-card); }
  .exercise.chained { border-bottom-left-radius: var(--r-sm); border-bottom-right-radius: var(--r-sm); }
  .exercise.linked { border-top-left-radius: var(--r-sm); border-top-right-radius: var(--r-sm); margin-top: calc(-1 * var(--gutter-md) + 4px); }
  header { display: flex; align-items: flex-start; gap: var(--gutter-sm); }
  .title { flex: 1; min-width: 0; display: grid; gap: 2px; padding: 0; border: 0; background: none; text-align: left; color: inherit; cursor: pointer; }
  h3 { margin: 0; font-size: 1.0625rem; font-weight: 600; line-height: 1.375rem; color: var(--primary-text); }
  .superset { display: inline-flex; align-items: center; gap: 4px; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: var(--on-surface-variant); }
  .icon { flex: 0 0 44px; height: 44px; display: grid; place-items: center; border: 0; border-radius: var(--r); background: none; color: var(--on-surface-variant); cursor: pointer; }
  .note, .advice { display: flex; gap: var(--gutter-sm); margin: 0; padding: var(--gutter-sm) var(--gutter-md); border-radius: var(--r); font-size: 0.8125rem; line-height: 1.125rem; background: var(--surface); color: var(--on-surface-variant); }
  .note :global(svg), .advice :global(svg) { flex: 0 0 auto; margin-top: 1px; }
  .sets { display: grid; gap: var(--gutter-xs); }
  .head, .set { display: grid; grid-template-columns: 40px minmax(0, 1.2fr) minmax(0, 1.3fr) repeat(2, minmax(0, 1fr)) 44px; gap: var(--gutter-xs); align-items: center; }
  .head button { min-height: 44px; padding: 0; border: 0; background: none; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.4px; text-transform: uppercase; color: var(--on-surface-variant); cursor: pointer; display: grid; place-items: center; }
  .set { padding: 2px; border-radius: var(--r); transition: background 200ms var(--ease); }
  .set.done { background: var(--primary-tint); }
  .kind { height: 44px; border: 0; border-radius: var(--r-sm); background: var(--surface); color: var(--on-surface); font-weight: 700; cursor: pointer; }
  .kind.special { color: var(--primary-text); }
  .previous { min-height: 44px; padding: 0 2px; border: 0; background: none; color: var(--on-surface-variant); font-size: 0.75rem; line-height: 1.15; cursor: pointer; overflow-wrap: anywhere; }
  input { width: 100%; min-width: 0; height: 44px; padding: 0 2px; border: 1px solid transparent; border-radius: var(--r-sm); background: var(--surface); text-align: center; font-weight: 600; outline: none; }
  input:focus { border-color: var(--primary-text); }
  input::placeholder { color: var(--on-surface-variant); opacity: 0.6; font-weight: 400; }
  .set.done input { background: transparent; }
  .method { grid-column: 2 / 6; display: grid; justify-items: start; min-height: 44px; padding: 2px var(--gutter-sm); border: 0; border-radius: var(--r-sm); background: var(--surface); text-align: left; cursor: pointer; overflow: hidden; }
  .method small { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; color: var(--primary-text); }
  .method span { font-size: 0.9375rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .set.done .method { background: transparent; }
  .check { width: 44px; height: 44px; display: grid; place-items: center; border: 1.5px solid var(--outline); border-radius: var(--r); background: var(--card); color: var(--primary-text); opacity: 1; cursor: pointer; transition: background 150ms var(--ease), transform 150ms var(--ease); }
  .check:active { transform: scale(0.92); }
  .check[aria-pressed='true'] { background: var(--primary); border-color: var(--primary); color: var(--on-primary); }
  .check.idle { opacity: 0.55; }
  .add { justify-self: center; gap: var(--gutter-xs); }
</style>
