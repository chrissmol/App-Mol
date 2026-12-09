<script lang="ts">
  // Barras verticais simples. `relative`: escala do menor ao maior valor (bom para 1RM, que muda pouco).
  let { points, label, relative = false, height = 112 }: {
    points: { value: number; title: string; strong?: boolean }[]; label: string; relative?: boolean; height?: number;
  } = $props();
  const max = $derived(Math.max(...points.map(point => point.value), 0));
  const min = $derived(Math.min(...points.map(point => point.value)));
  const size = (value: number) => (relative ? (max === min ? 55 : 22 + ((value - min) / (max - min)) * 78) : max ? Math.max(4, (value / max) * 100) : 4);
</script>

<div class="bars" role="img" aria-label={label} style:height="{height}px">
  {#each points as point, i (i)}<span class:strong={point.strong} style:height="{size(point.value)}%" title={point.title}></span>{/each}
</div>

<style>
  .bars { display: flex; align-items: flex-end; gap: 4px; }
  span {
    flex: 1; min-width: 0; border-radius: 6px 6px 2px 2px; background: color-mix(in srgb, var(--primary) 45%, transparent);
    transform-origin: bottom; animation: grow 500ms var(--ease-sheet) both;
  }
  span.strong { background: var(--primary); }
  @keyframes grow { from { transform: scaleY(0); } }
</style>
