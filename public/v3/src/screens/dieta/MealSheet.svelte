<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import Icon from '../../lib/Icon.svelte';
  import { confirmAction, toast } from '../../lib/overlay.svelte';
  import { kcal } from '../../lib/format';
  import { newId, rounded, type DietState, type Food, type Meal } from './diet.svelte';
  import { foodNutrients, mealOptionGroups, portionText, nutritionTotals } from '../../../../js/modules/nutrition.js';
  import { MEAL_COMBINATIONS, catalogFood, equivalentSuggestions } from '../../../../js/modules/diet-presets.js';

  let { diet, id, onclose, onaddfood, onedit }: { diet: DietState; id: string; onclose: () => void; onaddfood: (id: string) => void; onedit: (id: string) => void } = $props();

  const meal = $derived(diet.meals.find(item => item.id === id));
  const total = $derived(meal ? nutritionTotals([meal]) : null);
  const clone = (meals: Meal[]) => JSON.parse(JSON.stringify(meals)) as Meal[];
  const describe = (food: Food) => { const n = foodNutrients(food); return `${portionText(food)} · ${kcal(n.kcal)} kcal · P ${rounded(n.protein)} · C ${rounded(n.carbs)} · G ${rounded(n.fat)}`; };

  async function removeFood(foodId: string) {
    const next = clone(diet.meals);
    const target = next.find(item => item.id === id)!;
    target.alimentos = target.alimentos.filter(food => food.id !== foodId);
    if (await diet.persist(next)) toast('Alimento tirado.');
  }
  async function addCombination(index: number) {
    const combination = MEAL_COMBINATIONS[index];
    const next = clone(diet.meals);
    const target = next.find(item => item.id === id);
    if (!target) return;
    const foods = combination.foods.map(([name, grams]) => { const food = catalogFood(name as string); return food ? { id: newId(), ...food, gramas: grams as number } : null; }).filter(Boolean) as Food[];
    if (target.alimentos.length + foods.length > 50) return toast('Essa refeição chegou ao limite de 50 alimentos.');
    target.alimentos.push(...foods);
    if (await diet.persist(next)) toast(`${combination.label} na refeição.`);
  }
  async function removeMeal() {
    if (!meal || !await confirmAction({ title: 'Excluir refeição?', message: `${meal.nome} e seus alimentos saem do plano.`, confirmText: 'Excluir', danger: true })) return;
    if (await diet.persist(diet.meals.filter(item => item.id !== id))) { toast('Refeição excluída.'); onclose(); }
  }
</script>

<Sheet title={meal?.nome ?? 'Refeição'} {onclose}>
  {#if meal && total}
    <p class="lead num">{meal.hora} · {kcal(total.kcal)} kcal</p>
    <div class="macros num">
      <span><strong>{rounded(total.protein)} g</strong>Proteína</span>
      <span><strong>{rounded(total.carbs)} g</strong>Carboidrato</span>
      <span><strong>{rounded(total.fat)} g</strong>Gordura</span>
    </div>
    {#if meal.observacao}<p class="note">{meal.observacao}</p>{/if}

    <button class="btn-primary" type="button" onclick={() => onaddfood(id)}><Icon name="Plus" size={20} />Adicionar alimento</button>

    <h3 class="section-title">Alimentos</h3>
    {#if meal.alimentos.length}
      <ul class="group">
        {#each meal.alimentos as food (food.id)}
          <li class="food">
            <p class="row"><span class="stack"><span>{food.nome}</span><small class="num">{describe(food)}</small></span></p>
            <button class="remove" type="button" aria-label="Tirar {food.nome}" onclick={() => removeFood(food.id)}><Icon name="Minus" size={18} /></button>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="section-note">Nenhum alimento fixo nesta refeição.</p>
    {/if}

    {#each mealOptionGroups(meal) as group (group.nome)}
      <h3 class="section-title">{group.nome}{group.modo === 'alternativas' ? ' · escolha uma' : ''}</h3>
      <ul class="group">
        {#each group.opcoes as option (option.nome)}
          <li><p class="row"><span class="stack"><span class="option">{option.nome}</span><small>{option.alimentos.map((food: Food) => `${food.nome} (${portionText(food)})`).join(' · ')}</small></span></p></li>
        {/each}
      </ul>
    {/each}

    <h3 class="section-title">Combinações rápidas</h3>
    <div class="chips">
      {#each MEAL_COMBINATIONS as item, index (item.label)}<button type="button" onclick={() => addCombination(index)}>+ {item.label}</button>{/each}
    </div>

    {#if equivalentSuggestions(meal).length}
      <h3 class="section-title">Trocas equivalentes</h3>
      <ul class="group">
        {#each equivalentSuggestions(meal) as item (item.base)}
          <li><p class="row"><span class="stack"><span>{item.base}</span><small>{item.options.join(' · ')}</small></span></p></li>
        {/each}
      </ul>
    {/if}

    <ul class="group spaced">
      <li><button class="row" type="button" onclick={() => onedit(id)}><span>Nome, horário e dias</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
      <li><button class="row danger" type="button" onclick={removeMeal}><span>Excluir refeição</span><span class="trail"><Icon name="Trash2" size={18} /></span></button></li>
    </ul>
  {:else}
    <p class="muted">Essa refeição não existe mais.</p>
  {/if}
</Sheet>

<style>
  .lead { margin: 0 0 var(--gutter-md); color: var(--on-surface-variant); font-weight: 600; }
  .macros { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gutter-sm); margin-bottom: var(--gutter-md); }
  .macros span { display: grid; gap: 2px; padding: var(--gutter-sm) var(--gutter-md); border-radius: var(--r); background: var(--card); font-size: 0.8125rem; color: var(--on-surface-variant); }
  .macros strong { font-size: 1.0625rem; color: var(--on-surface); }
  .note { margin: 0 0 var(--gutter-md); padding: var(--gutter-md); border-radius: var(--r); background: var(--card); color: var(--on-surface-variant); font-size: 0.9375rem; }
  .food { display: flex; align-items: center; }
  .food > .row { flex: 1; min-width: 0; margin: 0; cursor: default; }
  p.row { margin: 0; cursor: default; }
  .remove { flex: none; width: 44px; height: 44px; margin-right: var(--gutter-sm); border: 0; border-radius: 9999px; display: grid; place-items: center; background: none; color: var(--error-text); cursor: pointer; }
  .option { color: var(--primary-text); font-weight: 600; }
  .spaced { margin-top: var(--section); }
</style>
