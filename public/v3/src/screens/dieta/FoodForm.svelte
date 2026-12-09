<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { kcal } from '../../lib/format';
  import { newId, nowTime, rounded, type DietState, type Food, type Meal } from './diet.svelte';
  import { foodNutrients, validateFood } from '../../../../js/modules/nutrition.js';
  import { addFood } from '../../../../js/modules/food-diary.js';

  let { diet, target, diary, food, onclose, ondone }: { diet: DietState; target: string; diary: boolean; food: Partial<Food> | null; onclose: () => void; ondone: () => void } = $props();

  // svelte-ignore state_referenced_locally (o formulário nasce com o alimento escolhido)
  let value = $state({ nome: food?.nome ?? '', gramas: food?.gramas ?? 100, kcal100: food?.kcal100 ?? 0, proteina100: food?.proteina100 ?? 0, carbo100: food?.carbo100 ?? 0, gordura100: food?.gordura100 ?? 0 });
  let saving = $state(false);
  const preview = $derived(foodNutrients(value));
  const FIELDS = [['kcal100', 'Calorias', 1000, 'kcal'], ['proteina100', 'Proteína', 100, 'g'], ['carbo100', 'Carboidrato', 100, 'g'], ['gordura100', 'Gordura', 100, 'g']] as const;

  async function save() {
    const item: Food = { id: newId(), ...value, nome: value.nome.trim(), gramas: Number(value.gramas) };
    const error = validateFood(item);
    if (error) return toast(error);
    diet.rememberFood(item);
    if (diary) {
      let next;
      try { next = addFood(diet.diary, item, nowTime()); } catch (problem) { return toast((problem as Error).message); }
      ondone();
      void diet.saveDiary(next, `No diário: ${item.nome}.`);
      return;
    }
    const next = JSON.parse(JSON.stringify(diet.meals)) as Meal[];
    const meal = next.find(entry => entry.id === target);
    if (!meal) return;
    if (meal.alimentos.length >= 50) return toast('O limite é de 50 alimentos por refeição.');
    meal.alimentos.push(item);
    saving = true;
    if (await diet.persist(next)) { toast('Alimento adicionado.'); ondone(); } else saving = false;
  }
</script>

<Sheet title={food ? 'Porção' : 'Novo alimento'} {onclose}>
  {#snippet action()}<button class="btn-text" type="button" disabled={saving} onclick={save}>{diary ? 'Registrar' : 'Adicionar'}</button>{/snippet}
  <ul class="group">
    <li><label class="row"><span>Alimento</span><input class="inline" maxlength="80" bind:value={value.nome} placeholder="Nome" /></label></li>
    <li><label class="row"><span>Porção</span><input class="inline num" type="number" inputmode="decimal" min="1" max="5000" step="1" bind:value={value.gramas} /><span class="muted">g</span></label></li>
  </ul>
  <p class="section-note num">Essa porção: {kcal(preview.kcal)} kcal · P {rounded(preview.protein)} g · C {rounded(preview.carbs)} g · G {rounded(preview.fat)} g</p>
  <h3 class="section-title">Valores por 100 g</h3>
  <ul class="group">
    {#each FIELDS as [key, label, max, unit] (key)}
      <li><label class="row"><span>{label}</span><input class="inline num" type="number" inputmode="decimal" min="0" {max} step="0.1" bind:value={value[key]} /><span class="muted">{unit}</span></label></li>
    {/each}
  </ul>
  <button class="btn-primary save" type="button" disabled={saving} onclick={save}>{diary ? 'Registrar no diário' : 'Adicionar à refeição'}</button>
</Sheet>

<style>
  .save { margin-top: var(--section); }
</style>
