<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import type { Routine, WorkoutState } from './workout.svelte';
  import { METHOD_META } from '../../../../js/modules/workout-flow.js';
  import { SET_METHODS, defaultMethodDetails } from '../../../../js/modules/workout-session.js';
  import { fromDisplayWeight, toDisplayWeight, weightUnit } from '../../../../js/utils/units.js';

  let { workout, routine, index, set, onclose }: { workout: WorkoutState; routine: Routine; index: number; set: number; onclose: () => void } = $props();

  type Pair = { kg: string; reps: string };
  // svelte-ignore state_referenced_locally (o editor nasce com a série de agora)
  const source = routine.exercicios[index].series[set];
  const method = source.method || SET_METHODS.NORMAL;
  const meta = (METHOD_META as Record<string, { label: string }>)[method];
  const d = { ...defaultMethodDetails(method, source), ...(source.details || {}) } as Record<string, unknown>;
  const kg = (value: unknown) => String(toDisplayWeight(value as number) ?? '');
  const text = (value: unknown) => (value === '' || value == null ? '' : String(value));
  const pair = (value: unknown): Pair => ({ kg: kg((value as Pair)?.kg), reps: text((value as Pair)?.reps) });
  const list = (value: unknown, size: number) => Array.from({ length: size }, (_, i) => text((value as unknown[])?.[i]));

  let primary = $state(pair(d.primary));
  let drops = $state([0, 1, 2].map(i => pair((d.drops as unknown[])?.[i])));
  let load = $state(kg(d.kg));
  let reps = $state(text(d.reps));
  let blocks = $state(list(d.blocks, 6));
  let activation = $state(pair(d.activation));
  let minis = $state(list(d.miniSets, 6));
  let rest = $state(text(d.restSeconds));
  let hold = $state(text(d.holdSeconds));
  let note = $state(text(d.note));
  let saving = $state(false);
  const unit = weightUnit();

  async function save() {
    const toKg = (value: string) => String(fromDisplayWeight(value));
    const kgPair = (item: Pair) => ({ kg: toKg(item.kg), reps: item.reps });
    const details =
      method === SET_METHODS.DROP_SET ? { primary: kgPair(primary), drops: drops.filter(item => item.kg || item.reps).map(kgPair), restSeconds: rest || 0, note }
      : method === SET_METHODS.REST_PAUSE || method === SET_METHODS.CLUSTER ? { kg: toKg(load), blocks: blocks.filter(Boolean), restSeconds: rest || (method === SET_METHODS.REST_PAUSE ? 20 : 15), note }
      : method === SET_METHODS.MYO_REPS ? { activation: kgPair(activation), miniSets: minis.filter(Boolean), restSeconds: rest || 15, note }
      : { kg: toKg(load), reps, holdSeconds: hold, note };
    saving = true;
    if (await workout.saveMethod(routine, index, set, details)) onclose();
    saving = false;
  }
</script>

{#snippet num(label: string, value: string, update: (next: string) => void, decimal = false)}
  <label class="cell"><small>{label}</small><input class="num" type="text" inputmode={decimal ? 'decimal' : 'numeric'} {value} oninput={event => update(event.currentTarget.value.trim())} /></label>
{/snippet}

<Sheet title={meta?.label ?? 'Método'} {onclose}>
  {#snippet action()}<button class="btn-text" type="button" disabled={saving} onclick={save}>Salvar</button>{/snippet}
  <p class="muted intro">{routine.exercicios[index]?.nome} · série {set + 1}</p>

  {#if method === SET_METHODS.DROP_SET}
    <h3 class="section-title first">Série principal</h3>
    <div class="grid two">{@render num(`Carga (${unit})`, primary.kg, v => { primary.kg = v; }, true)}{@render num('Reps', primary.reps, v => { primary.reps = v; })}</div>
    <h3 class="section-title">Drops</h3>
    {#each drops as drop, i (i)}
      <div class="grid two">{@render num(`Drop ${i + 1} (${unit})`, drop.kg, v => { drop.kg = v; }, true)}{@render num('Reps', drop.reps, v => { drop.reps = v; })}</div>
    {/each}
    <div class="grid two">{@render num('Descanso entre drops (s)', rest, v => { rest = v; })}</div>
  {:else if method === SET_METHODS.REST_PAUSE || method === SET_METHODS.CLUSTER}
    <div class="grid two">{@render num(`Carga (${unit})`, load, v => { load = v; }, true)}{@render num('Descanso (s)', rest, v => { rest = v; })}</div>
    <h3 class="section-title">Blocos (reps)</h3>
    <div class="grid six">{#each blocks as block, i (i)}{@render num(`${i + 1}`, block, v => { blocks[i] = v; })}{/each}</div>
  {:else if method === SET_METHODS.MYO_REPS}
    <h3 class="section-title first">Série de ativação</h3>
    <div class="grid three">{@render num(`Carga (${unit})`, activation.kg, v => { activation.kg = v; }, true)}{@render num('Reps', activation.reps, v => { activation.reps = v; })}{@render num('Descanso (s)', rest, v => { rest = v; })}</div>
    <h3 class="section-title">Mini-séries (reps)</h3>
    <div class="grid six">{#each minis as mini, i (i)}{@render num(`+${i + 1}`, mini, v => { minis[i] = v; })}{/each}</div>
  {:else}
    <div class="grid three">{@render num(`Carga (${unit})`, load, v => { load = v; }, true)}{@render num('Reps', reps, v => { reps = v; })}{@render num('Parado (s)', hold, v => { hold = v; })}</div>
  {/if}

  <h3 class="section-title">Observação</h3>
  <div class="group"><textarea class="block" maxlength="240" aria-label="Observação da série" bind:value={note}></textarea></div>
  <button class="btn-primary save" type="button" disabled={saving} onclick={save}>{saving ? 'Salvando…' : 'Salvar método'}</button>
</Sheet>

<style>
  .intro { margin: 0 0 var(--gutter-md); }
  .first { margin-top: 0; }
  .grid { display: grid; gap: var(--gutter-sm); margin-bottom: var(--gutter-sm); }
  .two { grid-template-columns: 1fr 1fr; }
  .three { grid-template-columns: repeat(3, 1fr); }
  .six { grid-template-columns: repeat(6, 1fr); }
  .cell { display: grid; gap: 4px; }
  .cell small { font-size: 0.75rem; color: var(--on-surface-variant); }
  .cell input { width: 100%; min-width: 0; height: 44px; border: 1px solid transparent; border-radius: var(--r-sm); background: var(--card); text-align: center; font-weight: 600; outline: none; }
  .cell input:focus { border-color: var(--primary-text); }
  .save { margin-top: var(--section); }
  @media (max-width: 380px) { .six { grid-template-columns: repeat(3, 1fr); } }
</style>
