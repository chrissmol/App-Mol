<script lang="ts">
  import Icon from './Icon.svelte';
  import { eyebrowDate } from './format';
  // Telas principais não têm "voltar"; só telas internas passam `back`.
  let { title, eyebrow = eyebrowDate(), back }: { title: string; eyebrow?: string; back?: { label: string; href: string } } = $props();
</script>

<header>
  {#if back}
    <a class="back btn-text" href={back.href}><Icon name="ChevronLeft" size={22} />{back.label}</a>
  {/if}
  {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
  <h1>{title}</h1>
</header>

<style>
  header { padding: var(--gutter-md) 0 var(--gutter-md); }
  .back { margin-left: calc(-1 * var(--gutter-sm)); padding-left: 0; }
  .eyebrow { margin: 0; color: var(--primary-text); font-size: 0.75rem; font-weight: 600; letter-spacing: 0.6px; line-height: 1rem; text-transform: uppercase; }
  h1 { margin: var(--gutter-xs) 0 0; font-size: 2rem; font-weight: 700; line-height: 2.375rem; letter-spacing: -0.4px; }
  @media (min-width: 1024px) { h1 { font-size: 2.125rem; line-height: 2.5625rem; } }
</style>
