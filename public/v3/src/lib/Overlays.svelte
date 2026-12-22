<script lang="ts">
  import { overlay } from './overlay.svelte';

  let confirmBox = $state<HTMLDialogElement>();
  let passwordBox = $state<HTMLDialogElement>();
  let legalBox = $state<HTMLDialogElement>();
  let password = $state('');

  // Abre o <dialog> nativo quando há algo a mostrar: foco preso e Esc de graça.
  const sync = (box: HTMLDialogElement | undefined, open: boolean) => {
    if (!box) return;
    if (open && !box.open) box.showModal();
    if (!open && box.open) box.close();
  };
  $effect(() => sync(confirmBox, Boolean(overlay.confirm)));
  $effect(() => sync(passwordBox, Boolean(overlay.password)));
  $effect(() => sync(legalBox, Boolean(overlay.legal)));

  function answer(ok: boolean) { overlay.confirm?.resolve(ok); overlay.confirm = null; }
  function sendPassword(value: string) { overlay.password?.(value); overlay.password = null; password = ''; }
</script>

<dialog class="alert" bind:this={confirmBox} aria-labelledby="alert-title" aria-describedby="alert-text" onclose={() => overlay.confirm && answer(false)}>
  {#if overlay.confirm}
    <h2 id="alert-title">{overlay.confirm.title}</h2>
    <p id="alert-text">{overlay.confirm.message}</p>
    <div class="actions">
      <button type="button" onclick={() => answer(false)}>{overlay.confirm.cancelText || 'Cancelar'}</button>
      <button type="button" class:danger={overlay.confirm.danger} class="strong" onclick={() => answer(true)}>{overlay.confirm.confirmText}</button>
    </div>
  {/if}
</dialog>

<dialog class="alert" bind:this={passwordBox} aria-labelledby="password-title" onclose={() => overlay.password && sendPassword('')}>
  <form method="dialog" onsubmit={event => { event.preventDefault(); sendPassword(password); }}>
    <h2 id="password-title">Confirme sua senha</h2>
    <p>Precisamos confirmar que é você antes de excluir a conta.</p>
    <label class="sr-only" for="password-input">Senha</label>
    <input id="password-input" type="password" autocomplete="current-password" placeholder="Senha" bind:value={password} />
    <div class="actions">
      <button type="button" onclick={() => sendPassword('')}>Cancelar</button>
      <button type="submit" class="strong">Continuar</button>
    </div>
  </form>
</dialog>

<dialog class="sheet" bind:this={legalBox} aria-labelledby="legal-title" onclose={() => { overlay.legal = null; }}>
  {#if overlay.legal}
    <div class="sheet-head">
      <h2 id="legal-title">{overlay.legal.title}</h2>
      <button class="btn-text" type="button" onclick={() => { overlay.legal = null; }}>OK</button>
    </div>
    <p class="muted">{overlay.legal.updated}</p>
    {#each overlay.legal.sections as [title, copy] (title)}
      <h3>{title}</h3>
      <p>{copy}</p>
    {/each}
  {/if}
</dialog>

{#if overlay.toast}
  <!-- popover: entra na camada de cima do navegador; sem isso o aviso ficava escondido atrás da folha aberta. -->
  {#key overlay.toastId}
  <p class="toast" class:top={overlay.toastTop} role="status" popover="manual" {@attach node => { (node as HTMLElement).showPopover?.(); }}>
    <span>{overlay.toast}</span>
    {#if overlay.toastAction}
      {@const action = overlay.toastAction}
      <button type="button" onclick={() => { overlay.toast = ''; overlay.toastAction = null; action.run(); }}>{action.label}</button>
    {/if}
  </p>
  {/key}
{/if}

<style>
  dialog { border: 0; color: inherit; padding: 0; }
  dialog::backdrop { background: rgba(0, 0, 0, 0.32); }

  /* Alerta do iOS: centralizado, botões lado a lado separados por linha fina. */
  .alert { width: min(300px, calc(100% - 48px)); border-radius: 14px; background: var(--card); text-align: center; overflow: hidden; }
  .alert[open] { animation: pop 200ms var(--ease-sheet); }
  @keyframes pop { from { opacity: 0; transform: scale(1.08); } }
  .alert h2 { margin: var(--gutter-lg) var(--gutter-md) var(--gutter-xs); font-size: 1.0625rem; font-weight: 600; }
  .alert p { margin: 0 var(--gutter-md) var(--gutter-md); font-size: 0.8125rem; line-height: 1.125rem; }
  .alert input {
    width: calc(100% - 32px); margin: 0 var(--gutter-md) var(--gutter-md); min-height: 44px; padding: 0 var(--gutter-sm);
    border: 1px solid var(--outline); border-radius: var(--r-sm); background: var(--surface);
  }
  .actions { display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid var(--outline); }
  .actions button { min-height: 44px; border: 0; background: none; color: var(--primary-text); font-size: 1.0625rem; cursor: pointer; }
  .actions button + button { border-left: 1px solid var(--outline); }
  .actions button:focus-visible { outline-offset: -3px; }
  .actions .strong { font-weight: 600; }
  .actions .danger { color: var(--error-text); }

  .sheet {
    margin: auto 0 0; width: 100%; max-width: 100%; max-height: 90dvh; overflow-y: auto;
    background: var(--surface); border-radius: var(--r-xl) var(--r-xl) 0 0;
    padding: var(--gutter-sm) var(--gutter-lg) calc(var(--gutter-xl) + env(safe-area-inset-bottom));
  }
  .sheet[open] { animation: up 380ms var(--ease-sheet); }
  @keyframes up { from { transform: translateY(100%); } }
  .sheet-head { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-md); min-height: 52px; }
  .sheet h2 { margin: 0; font-size: 1.25rem; font-weight: 700; }
  .sheet h3 { margin: var(--gutter-lg) 0 var(--gutter-xs); font-size: 1rem; font-weight: 600; }
  .sheet p { margin: 0; line-height: 1.5rem; }
  @media (min-width: 1024px) {
    .sheet { margin: auto; max-width: 560px; border-radius: var(--r-xl); }
  }

  .toast {
    position: fixed; z-index: 40; inset: auto; left: 50%; border: 0; overflow: visible; transform: translateX(-50%);
    bottom: calc(var(--gutter-md) + env(safe-area-inset-bottom));
    width: max-content; max-width: calc(100% - 32px); margin: 0; padding: var(--gutter-sm) var(--gutter-lg); border-radius: 9999px;
    background: var(--on-surface); color: var(--surface); font-size: 0.9375rem; box-shadow: var(--shadow-float);
    animation: toast-in 220ms var(--ease-sheet);
    display: flex; align-items: center; gap: var(--gutter-md);
  }
  .toast button { min-height: 44px; border: 0; background: none; color: var(--primary-tint); font-weight: 700; cursor: pointer; padding: 0 var(--gutter-xs); }
  @keyframes toast-in { from { opacity: 0; transform: translate(-50%, 8px); } }
  @media (min-width: 1024px) { .toast { bottom: var(--gutter-xl); } }
  .toast.top { bottom: auto; top: calc(var(--gutter-sm) + env(safe-area-inset-top)); }
</style>
