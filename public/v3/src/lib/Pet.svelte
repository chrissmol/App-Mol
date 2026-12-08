<script lang="ts">
  // Pets de verdade (Marlô/Moldrian), só em estado vazio e comemoração. Fala o pet escolhido em "Você".
  import { getPet, petImageSrc } from '../../../js/utils/pet.js';
  let { state = 'feliz', line, size = 128 }: { state?: string; line: string; size?: number } = $props();
  const pet = getPet();
</script>

<figure>
  <img src={petImageSrc(pet, state)} width={size} height={size} alt="" decoding="async" />
  <figcaption>{line}</figcaption>
</figure>

<style>
  figure { margin: 0; display: grid; justify-items: center; gap: var(--gutter-md); text-align: center; padding: var(--gutter-xl) var(--gutter-md); }
  img { border-radius: var(--r-xl); object-fit: contain; }
  figcaption { max-width: 32ch; color: var(--on-surface-variant); }
</style>
