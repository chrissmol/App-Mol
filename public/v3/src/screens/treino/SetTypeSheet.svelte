<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import Icon from '../../lib/Icon.svelte';
  import type { Routine, WorkoutState } from './workout.svelte';
  import { METHOD_META, SET_TYPES } from '../../../../js/modules/workout-flow.js';
  import { SET_METHODS } from '../../../../js/modules/workout-session.js';

  let { workout, routine, index, set, onclose, onmethod }: {
    workout: WorkoutState; routine: Routine; index: number; set: number;
    onclose: () => void; onmethod: (index: number, set: number) => void;
  } = $props();

  const current = $derived(routine.exercicios[index]?.series[set]);
  const methods = Object.entries(METHOD_META).filter(([method]) => method !== SET_METHODS.DROP_SET) as [string, { label: string; badge: string; hint: string }][];

  async function pick(choice: { tipo: string } | { method: string }) {
    const needsEditor = await workout.setKind(routine, index, set, choice);
    if (needsEditor) onmethod(index, set); else onclose();
  }
  // Guarda os números antes de fechar: ao fechar, o pai zera a folha e index/set deixam de existir.
  async function remove() { const at = index, which = set; onclose(); await workout.removeSet(routine, at, which); }
</script>

{#if current}
<Sheet title="Série {set + 1}" {onclose}>
  <h3 class="section-title first">Tipo</h3>
  <ul class="group">
    {#each SET_TYPES as type (type.tipo)}
      {@const selected = current.tipo === type.tipo && (current.method === SET_METHODS.NORMAL || current.method === SET_METHODS.DROP_SET || !current.method)}
      <li>
        <button class="row" type="button" aria-pressed={selected} onclick={() => pick({ tipo: type.tipo })}>
          <span class="badge" aria-hidden="true">{type.tipo === 'N' ? '1' : type.tipo}</span>
          <span class="stack"><span>{type.label}</span><small>{type.hint}</small></span>
          {#if selected}<span class="trail"><Icon name="Check" size={20} /></span>{/if}
        </button>
      </li>
    {/each}
  </ul>
  <h3 class="section-title">Métodos avançados</h3>
  <ul class="group">
    {#each methods as [method, meta] (method)}
      <li>
        <button class="row" type="button" aria-pressed={current.method === method} onclick={() => pick({ method })}>
          <span class="badge" aria-hidden="true">{meta.badge}</span>
          <span class="stack"><span>{meta.label}</span><small>{meta.hint}</small></span>
          {#if current.method === method}<span class="trail"><Icon name="Check" size={20} /></span>{/if}
        </button>
      </li>
    {/each}
  </ul>
  <ul class="group spaced">
    <li><button class="row danger" type="button" onclick={remove}><span class="label"><Icon name="Trash2" size={20} />Excluir série</span></button></li>
  </ul>
</Sheet>
{/if}

<style>
  .first { margin-top: 0; }
  .badge { flex: 0 0 36px; height: 36px; display: grid; place-items: center; border-radius: var(--r-sm); background: var(--surface); color: var(--primary-text); font-size: 0.8125rem; font-weight: 700; }
  .row > .badge + * { flex: 1; min-width: 0; }
  .label { display: inline-flex; align-items: center; gap: var(--gutter-md); }
  .spaced { margin-top: var(--section); }
</style>
