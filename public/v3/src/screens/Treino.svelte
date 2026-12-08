<script lang="ts">
  import type { User } from 'firebase/auth';
  // Toda tela recebe a conta; esta ainda não usa.
  let {}: { user: User } = $props();
  import PageHeader from '../lib/PageHeader.svelte';
  import Pet from '../lib/Pet.svelte';
</script>

<PageHeader title="Treino" />
<section class="card">
  <Pet state="treinando" line="O novo Treino está sendo montado. Enquanto isso, use o Treino de sempre." />
  <a class="btn-primary" href="/pages/treino.html">Abrir Treino</a>
</section>
