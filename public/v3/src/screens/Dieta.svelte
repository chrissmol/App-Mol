<script lang="ts">
  import type { User } from 'firebase/auth';
  // Toda tela recebe a conta; esta ainda não usa.
  let {}: { user: User } = $props();
  import PageHeader from '../lib/PageHeader.svelte';
  import Pet from '../lib/Pet.svelte';
</script>

<PageHeader title="Dieta" />
<section class="card">
  <Pet state="refeicao" line="A nova Dieta está sendo montada. Enquanto isso, use a Dieta de sempre." />
  <a class="btn-primary" href="/pages/dieta.html">Abrir Dieta</a>
</section>
