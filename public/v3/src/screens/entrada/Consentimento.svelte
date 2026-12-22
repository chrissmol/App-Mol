<script lang="ts">
  // Consentimento específico e em destaque para dados de saúde (LGPD art. 11), numa tela própria depois de entrar,
  // como nos apps do mercado: a tela de entrada fica só com a linha dos Termos.
  import Icon from '../../lib/Icon.svelte';
  import { openLegal } from '../../lib/overlay.svelte';
  import { logout } from '../../../../js/modules/auth.js';
  import { setLocalItem } from '../../../../js/utils/storage.js';

  let { onaccept }: { onaccept: () => void } = $props();

  function accept() {
    setLocalItem('mol-consent-at', new Date().toISOString());
    onaccept();
  }
</script>

<main class="consent">
  <div class="panel">
    <header>
      <span class="badge" aria-hidden="true"><Icon name="ShieldCheck" size={32} /></span>
      <h1>Seus dados, do seu jeito</h1>
      <p class="muted">Para montar seu treino e sua dieta, o Mol precisa usar alguns dados de saúde.</p>
    </header>

    <ul class="group">
      <li><div class="row"><Icon name="Dumbbell" size={20} /><span>Treino, cargas e descanso</span></div></li>
      <li><div class="row"><Icon name="Utensils" size={20} /><span>Alimentação e água</span></div></li>
      <li><div class="row"><Icon name="Ruler" size={20} /><span>Peso, medidas e fotos</span></div></li>
      <li><div class="row"><Icon name="Sparkles" size={20} /><span>Mensagens ao assistente, enviadas ao Google Gemini</span></div></li>
    </ul>

    <p class="note muted">Você pode exportar ou apagar tudo em Você › Ajustes › Conta. Saiba mais nos <button type="button" class="legal" onclick={() => openLegal('terms')}>Termos de Uso</button> e na <button type="button" class="legal" onclick={() => openLegal('privacy')}>Política de Privacidade</button>.</p>

    <button class="btn-primary" type="button" onclick={accept}>Concordo e continuar</button>
    <button class="btn-text center" type="button" onclick={() => logout()}>Agora não, sair</button>
  </div>
</main>

<style>
  .consent { min-height: 100dvh; display: grid; place-items: center; padding: calc(var(--gutter-xl) + env(safe-area-inset-top)) var(--gutter-lg) calc(var(--gutter-xl) + env(safe-area-inset-bottom)); animation: rise 420ms var(--ease-sheet); }
  @keyframes rise { from { opacity: 0; transform: translateY(16px); } }
  .panel { width: 100%; max-width: 400px; display: grid; gap: var(--gutter-lg); }
  header { display: grid; justify-items: center; gap: var(--gutter-xs); text-align: center; }
  .badge { display: grid; place-items: center; width: 64px; height: 64px; margin-bottom: var(--gutter-sm); border-radius: 16px; background: var(--primary-tint); color: var(--primary-text); }
  h1 { margin: 0; font-size: 1.75rem; font-weight: 700; letter-spacing: -0.4px; }
  header p { margin: 0; font-size: 1rem; line-height: 1.375rem; }
  .row { cursor: default; gap: var(--gutter-md); }
  .row :global(svg) { flex: none; color: var(--primary-text); }
  .note { margin: 0; font-size: 0.8125rem; line-height: 1.125rem; text-align: center; }
  .legal { padding: 0; border: 0; background: none; color: var(--primary-text); font: inherit; text-decoration: underline; cursor: pointer; }
  .center { justify-self: center; margin-top: calc(-1 * var(--gutter-sm)); }
</style>
