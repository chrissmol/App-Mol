<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import { confirmAction, toast } from '../../lib/overlay.svelte';
  import type { DietState, Meal } from './diet.svelte';
  import { DIET_PLANS } from '../../../../js/data/diet-plans.js';
  import { normalizeDietMeals } from '../../../../js/modules/nutrition.js';
  import { plural } from '../../../../js/utils/plural.js';

  let { diet, onclose }: { diet: DietState; onclose: () => void } = $props();
  let busy = $state('');

  async function apply(plan: (typeof DIET_PLANS)[number]) {
    // Nada a perder com a dieta vazia: importa direto. Trocando uma dieta, pergunta e deixa desfazer.
    const previous = JSON.parse(JSON.stringify(diet.meals)) as Meal[];
    if (previous.length && !await confirmAction({ title: 'Trocar a dieta?', message: `${plan.nome} substitui todas as refeições atuais. Treinos, perfil e histórico não mudam.`, confirmText: 'Trocar' })) return;
    busy = plan.id;
    if (await diet.persist(normalizeDietMeals(plan.refeicoes))) { onclose(); toast('Plano importado.', previous.length ? { label: 'Desfazer', run: async () => { if (await diet.persist(previous)) toast('Dieta anterior de volta.'); } } : null); } else busy = '';
  }
</script>

<Sheet title="Planos prontos" {onclose}>
  <ul class="group">
    {#each DIET_PLANS as plan (plan.id)}
      <li>
        <button class="row" type="button" disabled={Boolean(busy)} onclick={() => apply(plan)}>
          <span class="stack"><span>{plan.nome}</span><small>{plan.descricao}</small><small>{plural(normalizeDietMeals(plan.refeicoes).length, 'refeição', 'refeições')}</small></span>
          <span class="trail link">{busy === plan.id ? 'Importando…' : 'Usar'}</span>
        </button>
      </li>
    {/each}
  </ul>
  <p class="section-note">Usar um plano troca as refeições atuais por ele.</p>
</Sheet>

<style>
  .link { color: var(--primary-text); font-weight: 600; }
</style>
