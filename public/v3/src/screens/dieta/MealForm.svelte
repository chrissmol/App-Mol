<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { DAY_LABELS, newId, type DietState, type Meal } from './diet.svelte';
  import { MEAL_NAMES } from '../../../../js/modules/diet-presets.js';
  import { validateMeal } from '../../../../js/modules/nutrition.js';

  let { diet, id, onclose, onsaved }: { diet: DietState; id?: string; onclose: () => void; onsaved: (id: string) => void } = $props();

  // svelte-ignore state_referenced_locally (o formulário nasce com os valores de agora)
  const existing = diet.meals.find(item => item.id === id);
  let name = $state(existing?.nome ?? '');
  let time = $state(existing?.hora ?? '12:00');
  let days = $state<number[]>([...(existing?.diasSemana ?? [0, 1, 2, 3, 4, 5, 6])]);
  let note = $state(existing?.observacao ?? '');
  let saving = $state(false);

  async function save() {
    if (!days.length) return toast('Escolha ao menos um dia da semana.');
    const updated: Meal = { ...(existing ?? { id: newId(), alimentos: [] }), nome: name.trim(), hora: time, diasSemana: [...days].sort(), observacao: note.trim() };
    const error = validateMeal(updated);
    if (error) return toast(error);
    if (!existing && diet.meals.length >= 12) return toast('O limite é de 12 refeições.');
    const next = JSON.parse(JSON.stringify(diet.meals)) as Meal[];
    const index = next.findIndex(item => item.id === updated.id);
    if (index >= 0) next[index] = updated; else next.push(updated);
    saving = true;
    if (await diet.persist(next)) { toast('Refeição salva.'); onsaved(updated.id); } else saving = false;
  }
</script>

<Sheet title={existing ? 'Editar refeição' : 'Nova refeição'} closeLabel={existing ? 'Voltar' : 'Fechar'} {onclose}>
  {#snippet action()}<button class="btn-text" type="button" disabled={saving} onclick={save}>{saving ? 'Salvando…' : 'Salvar'}</button>{/snippet}
  <div class="chips" role="group" aria-label="Sugestões de nome">
    {#each MEAL_NAMES as item (item)}<button type="button" aria-pressed={name === item} onclick={() => { name = item; }}>{item}</button>{/each}
  </div>
  <ul class="group spaced">
    <li><label class="row"><span>Nome</span><input class="inline" maxlength="60" autocomplete="off" placeholder="Ex.: Café da manhã" bind:value={name} /></label></li>
    <li><label class="row"><span>Horário</span><input class="inline num" type="time" bind:value={time} /></label></li>
  </ul>
  <h3 class="section-title">Dias da semana</h3>
  <div class="weekdays">
    {#each DAY_LABELS as label, day (label)}
      <label><input type="checkbox" value={day} bind:group={days} aria-label={label} /><span>{label}</span></label>
    {/each}
  </div>
  <h3 class="section-title">Observação</h3>
  <div class="group"><textarea class="block" maxlength="500" placeholder="Ex.: feijão opcional, sábado sem jantar" aria-label="Observação" bind:value={note}></textarea></div>
  <button class="btn-primary save" type="button" disabled={saving} onclick={save}>Salvar refeição</button>
</Sheet>

<style>
  .spaced { margin-top: var(--gutter-md); }
  .save { margin-top: var(--section); }
</style>
