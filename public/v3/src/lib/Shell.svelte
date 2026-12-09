<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import { ROUTES, type RouteId } from './route';
  import WorkoutDock from './WorkoutDock.svelte';
  let { current, children }: { current: RouteId; children: Snippet } = $props();

  let menu: HTMLDialogElement;
  const close = () => menu?.close();

  // Como no iOS: ao rolar para baixo o botão flutuante sai da frente do conteúdo e volta ao subir ou no fim da tela;
  // passado o título grande, aparece a barra fina translúcida com o título pequeno.
  let hidden = $state(false);
  let compact = $state(false);
  // Teclado aberto: o botão flutuante sai da frente (no iPhone ele ficava no meio da tela, sobre o campo).
  let typing = $state(false);
  $effect(() => {
    const sync = () => {
      const el = document.activeElement as HTMLElement | null;
      typing = Boolean(el && (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|range|color|file)$/.test((el as HTMLInputElement).type))));
    };
    const later = () => setTimeout(sync);
    addEventListener('focusin', sync);
    addEventListener('focusout', later);
    return () => { removeEventListener('focusin', sync); removeEventListener('focusout', later); };
  });
  let title = $state('');
  $effect(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      const end = y + innerHeight >= document.documentElement.scrollHeight - 8;
      if (Math.abs(y - last) > 6) { hidden = y > last && y > 80 && !end; last = y; }
      if (end) hidden = false;
      const h1 = document.querySelector('main h1');
      compact = Boolean(h1 && h1.getBoundingClientRect().bottom < 44);
      if (compact) title = h1?.textContent || '';
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  });

  // TV e teclado: setas sobem e descem entre os itens da navegação.
  function arrows(event: KeyboardEvent) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const links = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLAnchorElement>('a')];
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (index < 0) return;
    event.preventDefault();
    links[(index + (event.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length].focus();
  }
</script>

<div class="layout">
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions (setas só movem o foco entre os links) -->
  <nav class="sidebar" aria-label="Principal" onkeydown={arrows}>
    <a class="brand" href="#/hoje"><img src="/assets/mol-mark.svg" width="28" height="28" alt="" />Mol</a>
    {#each ROUTES as route (route.id)}
      <a href="#/{route.id}" aria-current={current === route.id ? 'page' : undefined}><Icon name={route.icon} />{route.label}</a>
    {/each}
    <WorkoutDock place="sidebar" />
  </nav>

  <main id="conteudo">{@render children()}</main>
</div>

<div class="bar" class:show={compact} aria-hidden="true"><span>{title}</span></div>

<button class="fab" class:hidden={hidden || typing} type="button" aria-label="Abrir menu" aria-haspopup="dialog" onclick={() => menu.showModal()}>
  <Icon name="Menu" />
</button>
<WorkoutDock place="float" />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (Esc já fecha o dialog nativo) -->
<dialog bind:this={menu} aria-label="Menu" onclick={event => event.target === menu && close()}>
  <div class="sheet">
    <div class="sheet-head">
      <strong>Ir para</strong>
      <button class="btn-text" type="button" aria-label="Fechar menu" onclick={close}><Icon name="X" /></button>
    </div>
    <ul class="group" onkeydown={arrows}>
      {#each ROUTES as route (route.id)}
        <li>
          <a class="row" href="#/{route.id}" aria-current={current === route.id ? 'page' : undefined} onclick={close}>
            <span class="label"><Icon name={route.icon} />{route.label}</span>
            <span class="trail"><Icon name="ChevronRight" size={18} /></span>
          </a>
        </li>
      {/each}
    </ul>
  </div>
</dialog>

<style>
  .layout { min-height: 100dvh; }
  main {
    width: 100%; max-width: 1200px; margin: 0 auto;
    padding: env(safe-area-inset-top) max(var(--gutter-lg), env(safe-area-inset-right)) var(--bottom-safe) max(var(--gutter-lg), env(safe-area-inset-left));
  }
  .sidebar { display: none; }

  .fab {
    position: fixed; z-index: 20;
    right: max(var(--gutter-md), env(safe-area-inset-right));
    bottom: calc(var(--gutter-md) + env(safe-area-inset-bottom));
    width: var(--fab); height: var(--fab); border-radius: 9999px; border: 0;
    display: grid; place-items: center; cursor: pointer;
    background: var(--primary); color: var(--on-primary); box-shadow: var(--shadow-float);
    transition: transform 260ms var(--ease-sheet), opacity 200ms var(--ease);
  }
  .fab.hidden { transform: translateY(calc(100% + var(--gutter-xl) + env(safe-area-inset-bottom))); opacity: 0; pointer-events: none; }
  .fab:focus-visible { transform: none; opacity: 1; }
  /* Barra do topo: cobre a área do relógio sempre (o texto não passa cortado por baixo dele) e mostra o título ao rolar. */
  .bar {
    position: fixed; z-index: 15; inset: 0 0 auto; height: env(safe-area-inset-top); display: grid; place-items: end center;
    background: color-mix(in srgb, var(--surface) 72%, transparent); -webkit-backdrop-filter: saturate(180%) blur(20px); backdrop-filter: saturate(180%) blur(20px);
    transition: height 200ms var(--ease);
  }
  .bar span { opacity: 0; font-size: 1.0625rem; font-weight: 600; line-height: 44px; transition: opacity 200ms var(--ease); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 70%; }
  .bar.show { height: calc(44px + env(safe-area-inset-top)); border-bottom: 0.5px solid var(--outline); }
  .bar.show span { opacity: 1; }

  dialog { border: 0; padding: 0; margin: auto 0 0; width: 100%; max-width: 100%; background: transparent; color: inherit; }
  dialog::backdrop { background: rgba(0, 0, 0, 0.32); }
  dialog[open] .sheet { animation: up 280ms var(--ease-sheet); }
  @keyframes up { from { transform: translateY(100%); } }
  .sheet {
    background: var(--surface); border-radius: var(--r-xl) var(--r-xl) 0 0;
    padding: var(--gutter-sm) var(--gutter-lg) calc(var(--gutter-xl) + env(safe-area-inset-bottom));
  }
  .sheet-head { display: flex; align-items: center; justify-content: space-between; min-height: 52px; }
  .label { display: inline-flex; align-items: center; gap: var(--gutter-md); }
  .row[aria-current='page'] { color: var(--primary-text); font-weight: 600; }

  @media (min-width: 1024px) {
    .fab, .bar { display: none; }
    .layout { display: grid; grid-template-columns: 240px 1fr; }
    .sidebar {
      display: flex; flex-direction: column; gap: var(--gutter-xs);
      position: sticky; top: 0; height: 100dvh; padding: var(--gutter-xl) var(--gutter-md);
      background: var(--card); border-right: 1px solid var(--outline);
    }
    .sidebar a {
      display: flex; align-items: center; gap: var(--gutter-md); min-height: 44px; padding: 0 var(--gutter-md);
      border-radius: var(--r); color: var(--on-surface); text-decoration: none;
    }
    .sidebar a[aria-current='page'] { background: var(--primary-tint); color: var(--on-primary-tint); font-weight: 600; }
    .sidebar .brand { font-size: 1.375rem; font-weight: 700; margin-bottom: var(--gutter-xl); }
    main { padding: var(--gutter-xl) var(--section) var(--section); }
  }
</style>
