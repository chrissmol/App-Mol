<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import { ROUTES, type RouteId } from './route';
  import WorkoutDock from './WorkoutDock.svelte';
  import { routeOn } from './modules.svelte';
  let { current, children }: { current: RouteId; children: Snippet } = $props();

  const routes = $derived(ROUTES.filter(route => routeOn(route.id)));
  let menu: HTMLDialogElement;
  const close = () => menu?.close();
  // O iOS tira a "foto" da tela anterior (a do gesto de voltar) no instante da troca: fecha o menu e espera ele sumir da tela antes de trocar.
  function go(event: MouseEvent) {
    const link = event.currentTarget as HTMLAnchorElement;
    if (event.metaKey || event.ctrlKey || event.shiftKey || link.hash === location.hash) return close();
    event.preventDefault();
    close();
    requestAnimationFrame(() => requestAnimationFrame(() => { location.hash = link.hash; }));
  }

  // Como no iOS: barra do topo com o botão de menu à direita, transparente no topo da tela e translúcida ao rolar;
  // passado o título grande, mostra o título pequeno. Nada flutua por cima do conteúdo.
  let scrolled = $state(false);
  let compact = $state(false);
  let title = $state('');
  let bar = $state<HTMLElement>();
  $effect(() => {
    const onScroll = () => {
      scrolled = scrollY > 0;
      const h1 = document.querySelector('main h1');
      compact = Boolean(h1 && bar && h1.getBoundingClientRect().bottom < bar.offsetHeight);
      if (compact) title = h1?.textContent || '';
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  });

  // Faixa do descanso: o conteúdo ganha o mesmo espaço no topo e a rolagem compensa,
  // então a série tocada fica sob o dedo quando a faixa aparece ou some.
  // Sem a faixa, a linha do botão de menu divide a altura com o "voltar" da tela; com ela, tudo desce abaixo das duas.
  let strip = $state(0);
  let lastPad = 0;
  $effect(() => {
    const pad = strip ? 44 + strip : 0;
    document.documentElement.style.setProperty('--strip', `${pad}px`);
    const delta = pad - lastPad;
    lastPad = pad;
    if (delta && scrollY > 0) scrollBy(0, delta);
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
    {#each routes as route (route.id)}
      <a href="#/{route.id}" aria-current={current === route.id ? 'page' : undefined}><Icon name={route.icon} />{route.label}</a>
    {/each}
    <WorkoutDock place="sidebar" />
  </nav>

  <main id="conteudo">{@render children()}</main>
</div>

<div class="bar" class:scrolled class:show={compact} bind:this={bar}>
  <div class="top">
    <span class="title" aria-hidden="true">{title}</span>
    <button class="menu" type="button" aria-label="Abrir menu" aria-haspopup="dialog" onclick={() => menu.showModal()}>
      <Icon name="Menu" />
    </button>
  </div>
  <!-- Descanso e treino em andamento: faixa fina logo abaixo, com o espaço reservado no topo da tela. -->
  <div bind:offsetHeight={strip}><WorkoutDock place="float" /></div>
</div>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions (Esc já fecha o dialog nativo) -->
<dialog bind:this={menu} aria-label="Menu" onclick={event => event.target === menu && close()}>
  <div class="sheet">
    <div class="sheet-head">
      <strong>Ir para</strong>
      <button class="btn-text" type="button" aria-label="Fechar menu" onclick={close}><Icon name="X" /></button>
    </div>
    <ul class="group" onkeydown={arrows}>
      {#each routes as route (route.id)}
        <li>
          <a class="row" href="#/{route.id}" aria-current={current === route.id ? 'page' : undefined} onclick={go}>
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
    padding: calc(env(safe-area-inset-top) + var(--strip, 0px)) max(var(--gutter-lg), env(safe-area-inset-right)) var(--bottom-safe) max(var(--gutter-lg), env(safe-area-inset-left));
  }
  .sidebar { display: none; }

  /* Barra do topo: cobre a área do relógio, botão de menu à direita na altura do "voltar" e da data. */
  .bar {
    position: fixed; z-index: 15; inset: 0 0 auto; padding: env(safe-area-inset-top) max(var(--gutter-sm), env(safe-area-inset-right)) 0 max(var(--gutter-lg), env(safe-area-inset-left));
    pointer-events: none; transition: background 200ms var(--ease);
  }
  .bar.scrolled, .bar:has(:global(.dock)) {
    pointer-events: auto; border-bottom: 0.5px solid var(--outline);
    background: color-mix(in srgb, var(--surface) 72%, transparent); -webkit-backdrop-filter: saturate(180%) blur(20px); backdrop-filter: saturate(180%) blur(20px);
  }
  .top { position: relative; display: flex; align-items: center; justify-content: flex-end; height: 44px; }
  .title { position: absolute; left: 50%; transform: translateX(-50%); max-width: 60%; opacity: 0; font-size: 1.0625rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: opacity 200ms var(--ease); }
  .bar.show .title { opacity: 1; }
  .menu {
    pointer-events: auto; display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 9999px;
    background: none; color: var(--primary-text); cursor: pointer;
  }
  .menu:active { background: var(--outline-variant); }
  /* A compensação da rolagem é feita acima; a do navegador somaria em dobro. */
  :global(html) { overflow-anchor: none; }

  /* overflow visível: o dialog padrão corta o que passa da caixa, e o menu subia "recortado" em vez de deslizar. */
  dialog { border: 0; padding: 0; margin: auto 0 0; width: 100%; max-width: 100%; background: transparent; color: inherit; overflow: visible; }
  dialog::backdrop { background: rgba(0, 0, 0, 0.32); }
  dialog[open] .sheet { animation: up 380ms var(--ease-sheet); }
  @keyframes up { from { transform: translateY(100%); } }
  .sheet {
    background: var(--surface); border-radius: var(--r-xl) var(--r-xl) 0 0;
    padding: var(--gutter-sm) var(--gutter-lg) calc(var(--gutter-xl) + env(safe-area-inset-bottom));
  }
  .sheet-head { display: flex; align-items: center; justify-content: space-between; min-height: 52px; }
  .label { display: inline-flex; align-items: center; gap: var(--gutter-md); }
  .row[aria-current='page'] { color: var(--primary-text); font-weight: 600; }

  @media (min-width: 1024px) {
    .bar { display: none; }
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
