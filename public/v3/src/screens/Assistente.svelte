<script lang="ts">
  import type { User } from 'firebase/auth';
  import PageHeader from '../lib/PageHeader.svelte';
  import Chat from '../lib/Chat.svelte';
  // Toda tela recebe a conta; o chat lê a conta pelo Firebase.
  let {}: { user: User } = $props();
  const initial = new URLSearchParams(location.hash.split('?')[1] || '').get('q') || '';
</script>

<div class="screen-chat">
  <PageHeader title="Assistente" />
  <Chat page persist {initial}
    intro="Tire dúvidas de treino e dieta ou peça para ajustar seus dados. Nada muda sem você confirmar."
    suggestions={['Quanto de proteína tem no peito de frango?', 'Qual a diferença entre supino reto e inclinado?', 'Como está a minha dieta hoje?', 'Registra meu peso de hoje']} />
</div>

<style>
  .screen-chat { display: flex; flex-direction: column; min-height: calc(100dvh - var(--gutter-xl)); max-width: 760px; margin: 0 auto; }
  .screen-chat > :global(.chat) { flex: 1; }
</style>
