<script lang="ts">
  import Icon from './Icon.svelte';
  import { eyebrowDate } from './format';
  // Telas principais não têm "voltar"; só telas internas passam `back`.
  let { title, eyebrow = eyebrowDate(), back }: { title: string; eyebrow?: string; back?: { label: string; href: string } } = $props();
</script>

<!-- A linha de cima tem sempre a mesma altura (voltar, data ou vazia): o título grande não pula ao trocar de tela. -->
<header>
  <div class="top">
    {#if back}
      <a class="back btn-text" data-back href={back.href}><Icon name="ChevronLeft" size={22} />{back.label}</a>
    {:else if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
  </div>
  {#if back && eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
  <h1>{title}</h1>
</header>

<style>
  header { padding: 0 0 var(--gutter-md); }
  .top { display: flex; align-items: flex-end; height: 48px; }
  .back { margin-left: calc(-1 * var(--gutter-sm)); padding-left: 0; font-weight: 400; }
  .eyebrow { margin: 0; color: var(--on-surface-variant); font-size: 0.8125rem; font-weight: 600; letter-spacing: 0.4px; line-height: 1rem; text-transform: uppercase; }
  h1 { margin: 0; font-size: 2.125rem; font-weight: 700; line-height: 2.5625rem; letter-spacing: 0.4px; }
</style>
