<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import Icon from '../../lib/Icon.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import type { CatalogExercise, Routine, WorkoutState } from './workout.svelte';
  import ExerciseDetail from './ExerciseDetail.svelte';
  import { matchesExerciseSearch, rankExerciseSubstitutes } from '../../../../js/modules/workout-coach.js';
  import { detailedExerciseGroup, exerciseEquipment } from '../../../../js/modules/exercise-presentation.js';
  import { formatWeight } from '../../../../js/utils/units.js';
  import { plural } from '../../../../js/utils/plural.js';

  let { workout, routine, live, replace, onclose }: { workout: WorkoutState; routine: Routine; live: boolean; replace: number | null; onclose: () => void } = $props();

  const FILTERS = ['Favoritos', 'Recentes', 'Peito', 'Costas', 'Quadríceps', 'Posterior', 'Glúteos', 'Ombros', 'Braços', 'Abdômen', 'Máquina', 'Halteres', 'Barra', 'Polia'];
  const PAGE = 60;
  // svelte-ignore state_referenced_locally (a troca já nasce filtrada pelo grupo do exercício atual)
  const replacing = replace == null ? null : routine.exercicios[replace];
  // svelte-ignore state_referenced_locally (idem)
  const source = replacing && (workout.catalog.find(item => item.nome === replacing.nome) || replacing);
  let search = $state('');
  let filter = $state(source ? detailedExerciseGroup(source) : '');
  let limit = $state(PAGE);
  let detail = $state('');
  let creating = $state(false);
  let customName = $state('');
  let customGroup = $state('Outros');
  let adding = $state(false);
  /** Montando a rotina a biblioteca fica aberta: dá para adicionar vários de uma vez. */
  let added = $state<string[]>([]);
  let opened = $state<string[]>([]);

  // svelte-ignore state_referenced_locally (sugestão calculada uma vez ao abrir)
  const suggestion = source ? rankExerciseSubstitutes(source, workout.catalog, detailedExerciseGroup)[0] : null;
  const results = $derived(workout.catalog.filter(item =>
    matchesExerciseSearch(item, search.trim(), detailedExerciseGroup, exerciseEquipment) &&
    (!filter || (filter === 'Favoritos' ? workout.favorites.includes(item.nome) : filter === 'Recentes' ? workout.recents.includes(item.nome)
      : detailedExerciseGroup(item) === filter || exerciseEquipment(item) === filter))));
  const shown = $derived(filter === 'Recentes' ? [...results].sort((a, b) => workout.recents.indexOf(a.nome) - workout.recents.indexOf(b.nome)) : results);
  // Variações do mesmo exercício viram uma linha só, que abre na própria lista; a que você usou por último vem primeiro.
  const groups = $derived.by(() => {
    const byBase = new Map<string, CatalogExercise[]>();
    for (const item of shown) {
      const key = item.base || item.nome;
      byBase.set(key, [...(byBase.get(key) || []), item]);
    }
    const recentRank = (item: CatalogExercise) => { const i = workout.recents.indexOf(item.nome); return i < 0 ? Infinity : i; };
    return [...byBase].map(([base, items]) => ({ base, items: items.length > 1 ? [...items].sort((a, b) => recentRank(a) - recentRank(b)) : items }));
  });

  function setFilter(next: string) { filter = filter === next ? '' : next; limit = PAGE; }
  function toggle(base: string) { opened = opened.includes(base) ? opened.filter(item => item !== base) : [...opened, base]; }
  async function add(name: string) {
    if (adding) return;
    if (added.includes(name)) return toast('Esse você já adicionou agora.');
    adding = true;
    if (await workout.addExercise(routine, name, replace)) { if (live || replacing) onclose(); else added.push(name); }
    adding = false;
  }
  function saveCustom() {
    if (workout.addCustom(customName.trim(), customGroup.trim())) { search = customName.trim(); filter = ''; creating = false; customName = ''; }
  }
</script>

{#snippet row(item: CatalogExercise, label: string, sub: boolean)}
  {@const latest = workout.latest.get(item.nome)}
  {@const favorite = workout.favorites.includes(item.nome)}
  <li class="item" class:sub>
    <button class="row" type="button" disabled={adding} onclick={() => add(item.nome)} aria-label="{replacing ? 'Trocar por' : 'Adicionar'} {item.nome}">
      <span class="stack">
        <span class="name">{label}</span>
        <small>{sub ? exerciseEquipment(item) : `${detailedExerciseGroup(item)} · ${exerciseEquipment(item)}`}</small>
        {#if latest}<small class="last num">Último: {formatWeight(latest.kg)} × {latest.reps}</small>{/if}
      </span>
      {#if added.includes(item.nome)}<span class="added"><Icon name="CircleCheck" size={18} />Adicionado</span>{/if}
    </button>
    <button class="icon" class:on={favorite} type="button" aria-pressed={favorite} aria-label="Favoritar {item.nome}" onclick={() => workout.toggleFavorite(item.nome)}><Icon name="Star" size={20} /></button>
    <button class="icon" type="button" aria-label="Como fazer {item.nome}" onclick={() => { detail = item.nome; }}><Icon name="Info" size={20} /></button>
  </li>
{/snippet}

<Sheet title={creating ? 'Novo exercício' : replacing ? 'Trocar exercício' : 'Adicionar exercício'} {onclose}>
  {#snippet action()}
    {#if creating}<button class="btn-text" type="button" onclick={saveCustom}>Criar</button>
    {:else}<button class="btn-text" type="button" onclick={() => { creating = true; }}>Criar</button>{/if}
  {/snippet}

  {#if creating}
    <ul class="group">
      <li><label class="row"><span>Nome</span><input class="inline" maxlength="80" autocomplete="off" placeholder="Ex.: Remada unilateral" bind:value={customName} /></label></li>
      <li><label class="row"><span>Grupo muscular</span><input class="inline" maxlength="40" autocomplete="off" bind:value={customGroup} /></label></li>
    </ul>
    <p class="section-note">Fica na sua biblioteca pessoal, em todos os aparelhos.</p>
    <div class="custom-actions">
      <button class="btn-primary" type="button" onclick={saveCustom}>Criar exercício</button>
      <button class="btn-text" type="button" onclick={() => { creating = false; }}>Voltar para a biblioteca</button>
    </div>
  {:else}
    {#if replacing}
      <p class="replacing"><Icon name="Replace" size={18} /><span>Trocando <strong>{replacing.nome}</strong>{suggestion ? `. Sugestão: ${suggestion.nome}` : ''}.</span></p>
    {/if}
    <label class="search"><Icon name="Search" size={18} /><input type="search" placeholder="Nome, músculo ou aparelho" aria-label="Buscar exercício" bind:value={search} oninput={() => { limit = PAGE; }} /></label>
    <div class="chips" role="group" aria-label="Filtros">
      <button type="button" aria-pressed={!filter} onclick={() => { filter = ''; limit = PAGE; }}>Todos</button>
      {#each FILTERS as item (item)}<button type="button" aria-pressed={filter === item} onclick={() => setFilter(item)}>{item}</button>{/each}
    </div>
    <p class="muted count" aria-live="polite">{plural(groups.length, 'exercício', 'exercícios')}{filter ? ` · ${filter}` : ''}</p>

    {#if !shown.length}
      <div class="empty">
        <p>Nenhum exercício encontrado.</p>
        <button class="btn-text" type="button" onclick={() => { creating = true; customName = search.trim(); }}>Criar "{search.trim() || 'exercício'}"</button>
      </div>
    {:else}
      <ul class="group list">
        {#each groups.slice(0, limit) as { base, items } (base)}
          {#if items.length === 1}
            {@render row(items[0], items[0].nome, false)}
          {:else}
            {@const open = opened.includes(base) || groups.length === 1}
            <li class="item" class:open>
              <button class="row" type="button" aria-expanded={open} onclick={() => toggle(base)}>
                <span class="stack">
                  <span class="name">{base}</span>
                  <small>{detailedExerciseGroup(items[0])} · {plural(items.length, 'variação', 'variações')}</small>
                </span>
                <Icon name={open ? 'ChevronUp' : 'ChevronDown'} size={20} />
              </button>
            </li>
            {#if open}{#each items as item (item.nome)}{@render row(item, item.variacao || item.nome, true)}{/each}{/if}
          {/if}
        {/each}
      </ul>
      {#if groups.length > limit}
        <button class="btn-text more" type="button" onclick={() => { limit += PAGE; }}>Mostrar mais {Math.min(PAGE, groups.length - limit)}</button>
      {/if}
    {/if}
  {/if}
  {#if added.length && !creating}
    <div class="finish"><button class="btn-primary" type="button" onclick={onclose}>Concluir · {plural(added.length, 'exercício', 'exercícios')}</button></div>
  {/if}
</Sheet>

{#if detail}
  <ExerciseDetail {workout} name={detail} onclose={() => { detail = ''; }} onadd={() => { const name = detail; detail = ''; void add(name); }} />
{/if}

<style>
  .replacing { display: flex; gap: var(--gutter-sm); align-items: flex-start; margin: 0 0 var(--gutter-md); padding: var(--gutter-sm) var(--gutter-md); border-radius: var(--r); background: var(--primary-tint); color: var(--on-primary-tint); font-size: 0.9375rem; }
  .search { display: flex; align-items: center; gap: var(--gutter-sm); min-height: 44px; padding: 0 var(--gutter-md); margin-bottom: var(--gutter-sm); border-radius: var(--r); background: var(--card); color: var(--on-surface-variant); }
  .search input { flex: 1; min-width: 0; min-height: 44px; border: 0; background: none; outline: none; color: var(--on-surface); }
  .count { margin: var(--gutter-sm) 0; }
  .item { display: flex; align-items: center; padding-right: var(--gutter-xs); }
  .item .row { flex: 1; min-width: 0; }
  .group.list > li + li .row { padding-left: 0; }
  .row > .stack { flex: 1; min-width: 0; }
  .name { font-weight: 500; }
  .item.open { background: var(--primary-tint); color: var(--on-primary-tint); }
  .item.open small { color: inherit; }
  .item.sub { padding-left: var(--gutter-lg); }
  .item.sub .name { font-weight: 400; }
  .last { color: var(--primary-text) !important; }
  .icon { flex: 0 0 44px; height: 44px; display: grid; place-items: center; border: 0; background: none; color: var(--on-surface-variant); cursor: pointer; }
  .icon.on { color: var(--primary-text); }
  .icon.on :global(svg) { fill: currentColor; }
  .added { flex: none; display: inline-flex; align-items: center; gap: 4px; color: var(--primary-text); font-size: 0.8125rem; font-weight: 600; }
  /* Desce até a borda da folha (o corpo tem respiro embaixo): sem isso a lista aparecia por baixo do botão. */
  .finish { --foot: calc(var(--gutter-xl) + env(safe-area-inset-bottom)); position: sticky; bottom: calc(-1 * var(--foot)); margin: var(--gutter-md) 0 calc(-1 * var(--foot)); padding: var(--gutter-sm) 0 var(--foot); background: var(--surface); }
  .finish .btn-primary { width: 100%; }
  .more { display: flex; margin: var(--gutter-md) auto 0; }
  .empty { text-align: center; padding: var(--gutter-xl) 0; }
  .empty p { margin: 0 0 var(--gutter-sm); }
  .custom-actions { display: grid; gap: var(--gutter-sm); margin-top: var(--section); justify-items: center; }
</style>
