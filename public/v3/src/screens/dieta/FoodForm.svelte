<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { haptic } from '../../lib/haptic';
  import { kcal } from '../../lib/format';
  import { newId, nowTime, rounded, type DietState, type Food, type Meal } from './diet.svelte';
  import { UNIT_LABELS, UNIT_WEIGHTS, foodNutrients, validateFood } from '../../../../js/modules/nutrition.js';
  import { addFood } from '../../../../js/modules/food-diary.js';

  let { diet, target, diary, food, onclose, ondone }: { diet: DietState; target: string; diary: boolean; food: Partial<Food> | null; onclose: () => void; ondone: () => void } = $props();

  // svelte-ignore state_referenced_locally (o formulário nasce com o alimento escolhido)
  let value = $state({ nome: food?.nome ?? '', gramas: food?.gramas ?? 100, kcal100: food?.kcal100 ?? 0, proteina100: food?.proteina100 ?? 0, carbo100: food?.carbo100 ?? 0, gordura100: food?.gordura100 ?? 0 });
  // Ovo, pão, banana: conta por unidade; qualquer outro alimento também pode, informando o peso de 1 unidade.
  // svelte-ignore state_referenced_locally
  const known = (UNIT_WEIGHTS as unknown as Record<string, [string, number]>)[food?.nome ?? ''];
  // svelte-ignore state_referenced_locally
  let byUnit = $state(!!(food?.quantidade || (known && !food?.gramas)));
  // svelte-ignore state_referenced_locally
  let unit = $state({ quantidade: food?.quantidade ?? 1, unidade: food?.unidade ?? known?.[0] ?? 'unidade', gramasUnidade: food?.gramasUnidade ?? known?.[1] ?? null as number | null });
  let saving = $state(false);
  const plural = $derived((UNIT_LABELS as Record<string, string>)[unit.unidade] ?? 'unidades');
  const grams = $derived(byUnit ? Math.round(Number(unit.quantidade) * Number(unit.gramasUnidade) * 10) / 10 : Number(value.gramas));
  const preview = $derived(foodNutrients({ ...value, gramas: grams }));
  function measure(next: boolean) {
    if (next === byUnit) return;
    if (!next && grams > 0) value.gramas = Math.round(grams);
    byUnit = next;
  }
  const FIELDS = [['kcal100', 'Calorias', 1000, 'kcal'], ['proteina100', 'Proteína', 100, 'g'], ['carbo100', 'Carboidrato', 100, 'g'], ['gordura100', 'Gordura', 100, 'g']] as const;

  async function save() {
    if (byUnit && !(Number(unit.quantidade) > 0 && Number(unit.quantidade) <= 100)) return toast('Informe a quantidade, de 0,25 a 100.');
    if (byUnit && !(Number(unit.gramasUnidade) >= 1 && Number(unit.gramasUnidade) <= 2000)) return toast(`Informe o peso de 1 ${unit.unidade}, em gramas.`);
    const item: Food = { id: newId(), ...value, nome: value.nome.trim(), gramas: grams, ...(byUnit ? { quantidade: Number(unit.quantidade), unidade: unit.unidade, gramasUnidade: Number(unit.gramasUnidade) } : {}) };
    const error = validateFood(item);
    if (error) return toast(error);
    diet.rememberFood(item);
    if (diary) {
      let next;
      try { next = addFood(diet.diary, item, nowTime()); } catch (problem) { return toast((problem as Error).message); }
      haptic('success');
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

<Sheet title={food ? 'Porção' : 'Novo alimento'} closeLabel="Voltar" {onclose}>
  {#snippet action()}<button class="btn-text" type="button" disabled={saving} onclick={save}>{diary ? 'Registrar' : 'Adicionar'}</button>{/snippet}
  <ul class="group">
    <li><label class="row"><span>Alimento</span><input class="inline" maxlength="80" bind:value={value.nome} placeholder="Nome" /></label></li>
    <li><div class="row"><span>Medida</span><div class="segmented" role="group" aria-label="Medida"><button type="button" aria-pressed={!byUnit} onclick={() => measure(false)}>Gramas</button><button type="button" aria-pressed={byUnit} onclick={() => measure(true)}>{plural[0].toUpperCase() + plural.slice(1)}</button></div></div></li>
    {#if byUnit}
      <li><label class="row"><span>Quantidade</span><input class="inline num" type="number" inputmode="decimal" min="0.25" max="100" step="0.5" bind:value={unit.quantidade} /><span class="muted">{Number(unit.quantidade) > 1 ? plural : unit.unidade}</span></label></li>
      <li><label class="row"><span>Peso de cada</span><input class="inline num" type="number" inputmode="decimal" min="1" max="2000" step="1" bind:value={unit.gramasUnidade} placeholder="0" /><span class="muted">g</span></label></li>
    {:else}
      <li><label class="row"><span>Porção</span><input class="inline num" type="number" inputmode="decimal" min="1" max="5000" step="1" bind:value={value.gramas} /><span class="muted">g</span></label></li>
    {/if}
  </ul>
  {#if byUnit}<p class="section-note">{known && Number(unit.gramasUnidade) === known[1] ? `Peso médio de 1 ${unit.unidade}. Ajuste se o seu for diferente.` : 'Pese uma vez ou veja na embalagem; o Mol lembra para a próxima.'}</p>{/if}
  <p class="section-note num">Essa porção{byUnit && grams > 0 ? ` (${rounded(grams)} g)` : ''}: {kcal(preview.kcal)} kcal · P {rounded(preview.protein)} g · C {rounded(preview.carbs)} g · G {rounded(preview.fat)} g</p>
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
