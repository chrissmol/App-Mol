<script lang="ts">
  import { locale } from '../../../../js/utils/language-preference.js';
  import Icon from '../../lib/Icon.svelte';
  // Mês com os dias treinados em verde; só dias com treino são tocáveis.
  let { month, counts, selected = null, onselect, onmonth }: {
    month: Date; counts: Map<number, number>; selected?: number | null;
    onselect: (day: number) => void; onmonth: (step: number) => void;
  } = $props();

  const now = new Date();
  const isCurrent = $derived(month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth());
  const blanks = $derived(new Date(month.getFullYear(), month.getMonth(), 1).getDay());
  const days = $derived(new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate());
  const monthName = $derived(month.toLocaleDateString(locale(), { month: 'long' }));
  // 4/1/2026 é domingo.
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2026, 0, 4 + i).toLocaleDateString(locale(), { weekday: 'narrow' }));
</script>

<div class="head">
  <button class="nav" type="button" aria-label="Mês anterior" onclick={() => onmonth(-1)}><Icon name="ChevronLeft" size={20} /></button>
  <h2>{month.toLocaleDateString(locale(), { month: 'long', year: 'numeric' })}</h2>
  <button class="nav" type="button" aria-label="Próximo mês" disabled={isCurrent} onclick={() => onmonth(1)}><Icon name="ChevronRight" size={20} /></button>
</div>
<div class="grid" aria-hidden="true">{#each weekdays as letter, i (i)}<span class="wd">{letter}</span>{/each}</div>
<div class="grid">
  {#each { length: blanks }, i (i)}<span></span>{/each}
  {#each { length: days }, i (i)}
    {@const day = i + 1}
    {@const count = counts.get(day) ?? 0}
    {@const today = isCurrent && day === now.getDate()}
    <button type="button" class="day" class:on={count > 0} class:today class:picked={selected === day} disabled={!count} aria-pressed={selected === day}
      aria-label="{day} de {monthName}, {count ? `${count} ${count === 1 ? 'treino' : 'treinos'}` : 'nenhum treino'}{today ? ', hoje' : ''}"
      onclick={() => onselect(day)}>{day}{#if count > 1}<span class="badge num">{count}</span>{/if}</button>
  {/each}
</div>

<style>
  .head { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-sm); margin-bottom: var(--gutter-sm); }
  h2 { margin: 0; font-size: 1.0625rem; font-weight: 600; }
  h2::first-letter { text-transform: uppercase; }
  .nav { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 9999px; background: none; color: var(--primary-text); cursor: pointer; }
  .nav:disabled { color: var(--on-surface-variant); opacity: 0.4; cursor: default; }
  .grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; text-align: center; }
  .wd { font-size: 0.8125rem; font-weight: 600; color: var(--on-surface-variant); padding-bottom: 4px; }
  .day {
    position: relative; justify-self: center; width: 100%; max-width: 44px; aspect-ratio: 1; min-height: 44px;
    border: 0; border-radius: 9999px; background: none; color: var(--on-surface-variant); font-size: 0.9375rem; cursor: default;
    transition: transform 150ms var(--ease);
  }
  .day.on { background: var(--primary); color: var(--on-primary); font-weight: 600; cursor: pointer; }
  .day.on:active { transform: scale(0.94); }
  .day.today:not(.on) { color: var(--primary-text); font-weight: 600; box-shadow: inset 0 0 0 1.5px var(--primary-text); }
  .day.picked { box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--on-surface); }
  .badge {
    position: absolute; top: -4px; right: -4px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 9999px;
    background: var(--on-surface); color: var(--surface); font-size: 0.75rem; font-weight: 700; line-height: 18px;
  }
</style>
