<script lang="ts">
  import type { Snippet } from 'svelte';
  // Folha que sobe de baixo (no PC, janela no centro). Fechar = onclose; o pai decide se some.
  let { title, closeLabel = 'Fechar', onclose, action, children }: { title: string; closeLabel?: string; onclose: () => void; action?: Snippet; children: Snippet } = $props();
  let box = $state<HTMLDialogElement>();
  $effect(() => { if (box && !box.open) box.showModal(); });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (Esc já fecha o dialog nativo) -->
<dialog bind:this={box} aria-label={title} onclose={onclose} onclick={event => event.target === box && box?.close()}>
  <div class="sheet">
    <div class="head">
      <button class="btn-text" type="button" onclick={() => box?.close()}>{closeLabel}</button>
      <h2>{title}</h2>
      <span class="right">{#if action}{@render action()}{/if}</span>
    </div>
    <div class="body">{@render children()}</div>
  </div>
</dialog>

<style>
  dialog { border: 0; padding: 0; margin: auto 0 0; width: 100%; max-width: 100%; max-height: 92dvh; background: transparent; color: inherit; overflow: visible; }
  /* overflow visível: o dialog padrão corta o que passa da caixa, e a folha subia "recortada" em vez de deslizar. */
  dialog::backdrop { background: rgba(0, 0, 0, 0.32); }
  .sheet {
    display: flex; flex-direction: column; max-height: 92dvh;
    background: var(--surface); border-radius: var(--r-xl) var(--r-xl) 0 0;
  }
  dialog[open] .sheet { animation: up 380ms var(--ease-sheet); }
  @keyframes up { from { transform: translateY(100%); } }
  .head {
    display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--gutter-sm);
    min-height: 56px; padding: var(--gutter-xs) var(--gutter-sm); border-bottom: 1px solid var(--outline);
  }
  .head .btn-text:first-child { justify-self: start; font-weight: 400; }
  h2 { margin: 0; font-size: 1.0625rem; font-weight: 600; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .right { justify-self: end; }
  .body { overflow-y: auto; padding: var(--gutter-md) var(--gutter-lg) calc(var(--gutter-xl) + env(safe-area-inset-bottom)); overscroll-behavior: contain; }
  @media (min-width: 1024px) {
    dialog { margin: auto; max-width: 600px; }
    .sheet { border-radius: var(--r-xl); }
    .body { border-radius: 0 0 var(--r-xl) var(--r-xl); }
    dialog[open] .sheet { animation: pop 220ms var(--ease-sheet); }
    @keyframes pop { from { opacity: 0; transform: scale(0.96); } }
  }
</style>
