<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import Icon from '../../lib/Icon.svelte';
  import { confirmAction } from '../../lib/overlay.svelte';
  import type { Routine, WorkoutState } from './workout.svelte';

  let { workout, routine, index, live, onclose, ondetail, onreplace }: {
    workout: WorkoutState; routine: Routine; index: number; live: boolean;
    onclose: () => void; ondetail: (name: string) => void; onreplace: (index: number) => void;
  } = $props();

  const exercise = $derived(routine.exercicios[index]);
  const last = $derived(index >= routine.exercicios.length - 1);
  const TARGETS = [
    { field: 'repsMin', label: 'Reps mínimas', min: 1, max: 1000 },
    { field: 'repsMax', label: 'Reps máximas', min: 1, max: 1000 },
    { field: 'rirAlvo', label: 'RIR alvo', min: 0, max: 10 },
    { field: 'descansoSegundos', label: 'Descanso (segundos)', min: 15, max: 3600 },
  ] as const;

  async function move(step: number) { await workout.move(routine, index, step); onclose(); }
  async function remove() {
    const name = exercise.nome;
    if (exercise.series.some(set => set.concluida) && !await confirmAction({ title: `Excluir ${name}?`, message: 'As séries já feitas dele nesta sessão saem do treino.', confirmText: 'Excluir', danger: true })) return;
    const at = index; // index some quando a folha fecha
    onclose();
    await workout.removeExercise(routine, at);
  }
</script>

{#if exercise}
<Sheet title={exercise.nome} {onclose}>
  <ul class="group">
    <li><button class="row" type="button" onclick={() => ondetail(exercise.nome)}><span class="label"><Icon name="Info" size={20} />Como fazer</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
    <li><button class="row" type="button" onclick={() => onreplace(index)}><span class="label"><Icon name="Replace" size={20} />Trocar exercício</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
    <li><button class="row" type="button" disabled={index === 0} onclick={() => move(-1)}><span class="label"><Icon name="ChevronUp" size={20} />Mover para cima</span></button></li>
    <li><button class="row" type="button" disabled={last} onclick={() => move(1)}><span class="label"><Icon name="ChevronDown" size={20} />Mover para baixo</span></button></li>
    {#if !live && !last}
      <li>
        <label class="row">
          <span class="label"><Icon name="Link2" size={20} /><span class="stack"><span>Superset com o próximo</span><small>Descanso curto entre os dois</small></span></span>
          <input class="switch" type="checkbox" checked={exercise.supersetComProximo} onchange={() => workout.toggleSuperset(routine, index)} />
        </label>
      </li>
    {/if}
  </ul>

  <h3 class="section-title">Metas e progressão</h3>
  <ul class="group">
    {#each TARGETS as target (target.field)}
      <li>
        <label class="row"><span>{target.label}</span>
          <input class="inline num" type="number" inputmode="numeric" min={target.min} max={target.max} value={exercise[target.field]}
            onchange={async event => { const input = event.currentTarget; if (!await workout.setTarget(routine, index, target.field, input.value)) input.value = String(exercise[target.field]); }} />
        </label>
      </li>
    {/each}
  </ul>
  <p class="section-note">Ao bater as reps máximas com o RIR alvo, o Mol sugere subir a carga.</p>

  {#if !live}
    <h3 class="section-title">Observação</h3>
    <div class="group">
      <textarea class="block" maxlength="500" aria-label="Observação do exercício" placeholder="Ex.: máquina 3, banco na posição 4, atenção ao ombro"
        value={exercise.notas} onblur={event => workout.setNote(routine, index, event.currentTarget.value)}></textarea>
    </div>
    <p class="section-note">Salva ao sair do campo.</p>
  {/if}

  <ul class="group spaced">
    <li><button class="row danger" type="button" onclick={remove}><span class="label"><Icon name="Trash2" size={20} />Excluir exercício</span></button></li>
  </ul>
</Sheet>
{/if}

<style>
  .label { display: inline-flex; align-items: center; gap: var(--gutter-md); }
  .spaced { margin-top: var(--section); }
</style>
