<script lang="ts">
  import type { User } from 'firebase/auth';
  // Toda tela recebe a conta; esta ainda não usa.
  let {}: { user: User } = $props();
  import PageHeader from '../lib/PageHeader.svelte';
  import Pet from '../lib/Pet.svelte';
  import Icon from '../lib/Icon.svelte';

  const SUGGESTIONS = ['Como está a minha dieta hoje?', 'Qual a diferença entre supino reto e inclinado?', 'Registra meu peso de hoje'];
  // Por enquanto a conversa acontece no assistente atual; a pergunta vai preenchida e a pessoa envia lá.
  const ask = (text: string) => `/pages/assistente.html?q=${encodeURIComponent(text)}`;
  let text = $state('');
</script>

<PageHeader title="Assistente" />

<Pet state="curioso" line="Pergunte sobre treino e dieta, ou peça para ajustar seus dados. Nada muda sem você confirmar." />

<ul class="group" aria-label="Sugestões">
  {#each SUGGESTIONS as suggestion (suggestion)}
    <li><a class="row" href={ask(suggestion)}><span>{suggestion}</span></a></li>
  {/each}
</ul>

<!-- Correção 1: a barra nunca passa da largura da tela; no celular deixa o canto do botão flutuante livre. -->
<form class="composer" onsubmit={event => { event.preventDefault(); if (text.trim()) location.assign(ask(text.trim())); }}>
  <label class="sr-only" for="pergunta">Sua pergunta</label>
  <input id="pergunta" bind:value={text} maxlength="2000" placeholder="Pergunte algo…" autocomplete="off" />
  <button type="submit" aria-label="Enviar" disabled={!text.trim()}><Icon name="Send" size={20} /></button>
</form>

<style>
  .composer {
    position: fixed; z-index: 10; left: 0; bottom: 0;
    right: calc(var(--fab) + var(--gutter-md) + env(safe-area-inset-right));
    display: flex; gap: var(--gutter-sm); align-items: center;
    padding: var(--gutter-sm) var(--gutter-sm) calc(var(--gutter-md) + env(safe-area-inset-bottom)) var(--gutter-lg);
    background: var(--surface);
  }
  input {
    flex: 1; min-width: 0; min-height: 44px; padding: 0 var(--gutter-md);
    border: 1px solid var(--outline); border-radius: 9999px; background: var(--card);
  }
  button {
    flex: none; width: 44px; height: 44px; border-radius: 9999px; border: 0; cursor: pointer;
    display: grid; place-items: center; background: var(--primary); color: var(--on-primary);
  }
  button:disabled { background: var(--outline); color: var(--on-surface-variant); cursor: default; }
  @media (min-width: 1024px) {
    .composer { position: sticky; right: auto; bottom: var(--gutter-lg); margin-top: var(--gutter-xl); padding: var(--gutter-sm); border: 1px solid var(--outline); border-radius: 9999px; background: var(--card); }
    input { border: 0; }
  }
</style>
