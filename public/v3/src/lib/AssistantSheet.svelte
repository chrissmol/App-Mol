<script lang="ts">
  import Sheet from './Sheet.svelte';
  import Chat from './Chat.svelte';
  // Assistente em folha, aberto pelos botões da Dieta, do Treino e das Boas-vindas.
  let { title = 'Assistente', onclose, ...chat }: {
    title?: string; onclose: () => void; context?: string; intro?: string; suggestions?: string[]; pickFile?: string; ondatachanged?: (tipo: string) => void;
  } = $props();
</script>

<Sheet {title} {onclose}>
  <div class="wrap"><Chat {...chat} autofocus={!chat.pickFile} /></div>
</Sheet>

<style>
  .wrap { min-height: min(70dvh, 640px); display: flex; flex-direction: column; }
  .wrap > :global(.chat) { flex: 1; }
</style>
