<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import Icon from '../../lib/Icon.svelte';
  import type { DietState } from './diet.svelte';
  let { diet, onclose, onpick }: { diet: DietState; onclose: () => void; onpick: (id: string) => void } = $props();
</script>

<Sheet title="Em qual refeição?" {onclose}>
  <ul class="group">
    {#each [...diet.meals].sort((a, b) => a.hora.localeCompare(b.hora)) as meal (meal.id)}
      <li><button class="row" type="button" onclick={() => onpick(meal.id)}><span class="num time">{meal.hora}</span><span>{meal.nome}</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
    {/each}
  </ul>
</Sheet>

<style>
  .time { flex: none; width: 3.25rem; color: var(--primary-text); font-weight: 600; }
</style>
