<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import Icon from '../../lib/Icon.svelte';
  import type { WorkoutState } from './workout.svelte';
  import { WORKOUT_TEMPLATES } from '../../../../js/modules/workout-templates.js';
  import { plural } from '../../../../js/utils/plural.js';

  let { workout, onclose }: { workout: WorkoutState; onclose: () => void } = $props();
  const templates = Object.entries(WORKOUT_TEMPLATES as Record<string, { description: string; routines: unknown[] }>);
  let busy = $state('');

  async function pick(name: string) {
    busy = name;
    if (await workout.createTemplate(name)) onclose();
    busy = '';
  }
</script>

<Sheet title="Modelos prontos" {onclose}>
  <p class="muted intro">Estruturas com base em evidências. Viram rotinas suas, que você edita como quiser.</p>
  <ul class="group">
    {#each templates as [name, template] (name)}
      <li>
        <button class="row" type="button" disabled={Boolean(busy)} onclick={() => pick(name)}>
          <span class="stack"><span>{name}</span><small>{template.description}</small></span>
          <span class="trail">{busy === name ? 'Criando…' : plural(template.routines.length, 'treino', 'treinos')}<Icon name="Plus" size={18} /></span>
        </button>
      </li>
    {/each}
  </ul>
</Sheet>

<style>
  .intro { margin: 0 0 var(--gutter-md); }
  .trail { white-space: nowrap; }
</style>
