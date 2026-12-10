<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import { goAfterPaint } from '../../lib/route';
  import { WEEKDAYS, type WorkoutState } from './workout.svelte';

  let { workout, onclose }: { workout: WorkoutState; onclose: () => void } = $props();
  let name = $state('');
  let time = $state('');
  let days = $state<number[]>([]);
  let saving = $state(false);

  async function save() {
    saving = true;
    const id = await workout.create({ nome: name, horario: time, diasSemana: days });
    saving = false;
    // Rotina nova já abre para receber exercícios.
    if (id) { onclose(); goAfterPaint(`#/treino/rotina/${id}`); }
  }
</script>

<Sheet title="Nova rotina" {onclose}>
  {#snippet action()}<button class="btn-text" type="button" disabled={saving} onclick={save}>{saving ? 'Salvando…' : 'Criar'}</button>{/snippet}
  <ul class="group">
    <li><label class="row"><span>Nome</span><input class="inline" maxlength="60" autocomplete="off" placeholder="Ex.: Peito e tríceps" bind:value={name} /></label></li>
    <li><label class="row"><span>Horário <small class="muted">opcional</small></span><input class="inline num" type="time" bind:value={time} /></label></li>
  </ul>
  <h3 class="section-title">Dias de treino</h3>
  <div class="weekdays">
    {#each WEEKDAYS as [day, label] (day)}
      <label><input type="checkbox" value={day} bind:group={days} aria-label={label} /><span>{label}</span></label>
    {/each}
  </div>
  <p class="section-note">Nos dias marcados, a rotina aparece primeiro e no Hoje.</p>
  <button class="btn-primary save" type="button" disabled={saving} onclick={save}>Criar e adicionar exercícios</button>
</Sheet>

<style>
  .save { margin-top: var(--section); }
</style>
