<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import Icon from '../../lib/Icon.svelte';
  import type { DietState, Food } from './diet.svelte';
  import { foodNutrients, portionText, searchFoodCatalog } from '../../../../js/modules/nutrition.js';
  import { kcal } from '../../lib/format';

  let { diet, initial = '', back = false, onclose, onpick, onscan }: { diet: DietState; initial?: string; back?: boolean; onclose: () => void; onpick: (food: Partial<Food> | null, term: string) => void; onscan: () => void } = $props();

  type Online = { nome: string; marca?: string; kcal100: number; proteina100?: number; carbo100?: number; gordura100?: number };
  // svelte-ignore state_referenced_locally (ao voltar da porção, a busca reabre como estava)
  let term = $state(initial);
  let online = $state<{ state: 'idle' | 'loading' | 'done' | 'error'; items: Online[] }>({ state: 'idle', items: [] });
  // svelte-ignore state_referenced_locally (recentes de quando a folha abriu)
  const recent = diet.recentFoods();
  const results = $derived(term.trim() ? searchFoodCatalog(term.trim().toLocaleLowerCase('pt-BR')) as Food[] : searchFoodCatalog('') as Food[]);
  const per100 = (food: { kcal100: number; proteina100?: number; carbo100?: number; gordura100?: number }) => `${food.kcal100} kcal · P ${food.proteina100 ?? '?'} · C ${food.carbo100 ?? '?'} · G ${food.gordura100 ?? '?'} por 100 g`;

  // Produtos do mercado (Open Food Facts, pelo Worker), com espera curta enquanto digita.
  $effect(() => {
    const query = term.trim();
    if (query.length < 3) { online = { state: 'idle', items: [] }; return; }
    let alive = true;
    const timer = setTimeout(async () => {
      online = { state: 'loading', items: [] };
      try {
        const { searchFoodsOnline } = await import('../../../../js/modules/assistant-web.js');
        const result = await searchFoodsOnline(query);
        if (alive) online = result ? { state: 'done', items: result.produtos } : { state: 'error', items: [] };
      } catch { if (alive) online = { state: 'error', items: [] }; }
    }, 450);
    return () => { alive = false; clearTimeout(timer); };
  });
</script>

<Sheet title="Adicionar alimento" closeLabel={back ? 'Voltar' : 'Fechar'} {onclose}>
  <label class="search">
    <Icon name="Search" size={18} />
    <span class="sr-only">Buscar alimento</span>
    <!-- svelte-ignore a11y_autofocus (a folha abre para digitar) -->
    <input type="search" placeholder="Arroz, frango, banana…" autocomplete="off" bind:value={term} autofocus />
  </label>

  <ul class="group spaced">
    <li><button class="row link" type="button" onclick={onscan}><span class="icon-tile"><Icon name="ScanBarcode" size={18} /></span><span>Ler código de barras</span></button></li>
    <li><button class="row link" type="button" onclick={() => onpick(null, term)}><span class="icon-tile"><Icon name="Pencil" size={18} /></span><span>Cadastrar alimento</span></button></li>
  </ul>

  {#if !term.trim() && recent.length}
    <h3 class="section-title">Recentes</h3>
    <ul class="group">
      {#each recent as food, index (index)}
        <li><button class="row" type="button" onclick={() => onpick(food, term)}><span class="stack"><span>{food.nome}</span><small class="num">{portionText(food)} · {kcal(foodNutrients(food).kcal)} kcal</small></span></button></li>
      {/each}
    </ul>
  {/if}

  <h3 class="section-title">Catálogo</h3>
  {#if results.length}
    <ul class="group">
      {#each results as food (food.nome)}
        <li><button class="row" type="button" onclick={() => onpick(food, term)}><span class="stack"><span>{food.nome}</span><small class="num">{per100(food)}</small></span></button></li>
      {/each}
    </ul>
  {:else}
    <p class="section-note">Nada no catálogo com esse nome.</p>
  {/if}
  <p class="section-note">Valores médios por 100 g. Confira o rótulo quando for um produto específico.</p>

  {#if online.state !== 'idle'}
    <h3 class="section-title">Produtos do mercado</h3>
    <div aria-live="polite">
      {#if online.state === 'loading'}
        <p class="section-note">Buscando produtos…</p>
      {:else if online.state === 'error'}
        <p class="section-note">A busca de produtos não respondeu agora.</p>
      {:else if online.items.length}
        <ul class="group">
          {#each online.items as item, index (index)}
            <li>
              <button class="row" type="button" onclick={() => onpick({ nome: [item.nome, item.marca].filter(Boolean).join(' · ').slice(0, 80), kcal100: item.kcal100, proteina100: item.proteina100 ?? 0, carbo100: item.carbo100 ?? 0, gordura100: item.gordura100 ?? 0 }, term)}>
                <span class="stack"><span>{item.nome}{item.marca ? ` · ${item.marca}` : ''}</span><small class="num">{per100(item)}</small></span>
              </button>
            </li>
          {/each}
        </ul>
        <p class="section-note">Fonte: Open Food Facts (rótulos enviados por pessoas). Confira o rótulo.</p>
      {:else}
        <p class="section-note">Nenhum produto encontrado.</p>
      {/if}
    </div>
  {/if}
</Sheet>

<style>
  .search { display: flex; align-items: center; gap: var(--gutter-sm); min-height: 44px; padding: 0 var(--gutter-md); border-radius: var(--r); background: var(--outline-variant); color: var(--on-surface-variant); }
  .search input { flex: 1; min-width: 0; min-height: 44px; border: 0; background: none; color: var(--on-surface); outline: none; }
  .search:focus-within { outline: 3px solid var(--primary-text); outline-offset: 2px; }
  .link { color: var(--primary-text); }
  .spaced { margin-top: var(--gutter-md); }
</style>
