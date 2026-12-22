<script lang="ts">
  import { locale, tr } from '../../../../js/utils/language-preference.js';
  import Sheet from '../../lib/Sheet.svelte';
  import Icon from '../../lib/Icon.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import type { WorkoutState } from './workout.svelte';
  import { workoutSummaryImage } from '../../../../js/modules/workout-flow.js';
  import { completedSets, muscleZoneScores } from '../../../../js/modules/workout-analytics.js';
  import Boneco from '../../lib/Boneco.svelte';
  import { muscleMapLegendEntries } from '../../../../js/modules/muscle-map.js';
  import { getPet, petImageSrc } from '../../../../js/utils/pet.js';
  import { formatWeight, weightUnit } from '../../../../js/utils/units.js';
  import { plural } from '../../../../js/utils/plural.js';

  let { workout, onclose }: { workout: WorkoutState; onclose: () => void } = $props();
  // svelte-ignore state_referenced_locally (o resumo é a foto do treino que acabou)
  const summary = workout.summary!;
  const pet = getPet();
  const scores = muscleZoneScores(completedSets({ exercicios: summary.snapshot }));
  const legend = muscleMapLegendEntries(scores);
  let sharing = $state(false);

  async function share() {
    sharing = true;
    try {
      const blob = await workoutSummaryImage({ ...summary, records: summary.records.length }) as Blob | null;
      if (!blob) return toast('Não foi possível criar a imagem do resumo.');
      const file = new File([blob], 'mol-resumo-treino.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) return void await navigator.share({ title: tr('Meu treino no Mol'), files: [file] });
      const url = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement('a'), { href: url, download: file.name });
      link.click();
      URL.revokeObjectURL(url);
      toast('Imagem do resumo baixada.');
    } catch (error) { if ((error as Error)?.name !== 'AbortError') toast('Não foi possível compartilhar o resumo.'); }
    finally { sharing = false; }
  }
</script>

<Sheet title="Treino concluído" {onclose}>
  <div class="hero">
    {#if pet.id !== 'nenhum'}<img src={petImageSrc(pet, 'conquista')} width="112" height="112" alt="" />{:else}<span class="trophy"><Icon name="Trophy" size={32} /></span>{/if}
    <h3>{summary.name}</h3>
    {#if summary.groups.length}<p class="groups">{summary.groups.join(' · ')}</p>{/if}
    <p class="muted">{pet.lines.workoutDone}</p>
    <p class="muted">{plural(summary.exercises, 'exercício registrado', 'exercícios registrados')} no seu histórico.</p>
  </div>

  <div class="stats">
    <div><strong class="num">{summary.series}</strong><small>Séries</small></div>
    <div><strong class="num">{Math.round(summary.volume).toLocaleString(locale())}</strong><small>Volume ({weightUnit()})</small></div>
    <div><strong class="num">{summary.minutes} min</strong><small>Duração</small></div>
    <div><strong class="num accent">{summary.records.length}</strong><small>Novos recordes</small></div>
  </div>

  {#if summary.records.length}
    <h3 class="section-title">Recordes</h3>
    <ul class="group">
      {#each summary.records.slice(0, 5) as record (record.nome)}
        <li><div class="row"><span class="label"><Icon name="Trophy" size={18} />{record.nome}</span><span class="trail num">e1RM {formatWeight(record.e1rm)}</span></div></li>
      {/each}
    </ul>
  {/if}

  {#if summary.highlight}
    <p class="note"><strong>Destaque:</strong> {summary.highlight.nome} com {formatWeight(Math.round(summary.highlight.volume))} de volume{summary.highlight.best ? ` · e1RM ${formatWeight(summary.highlight.best)}` : ''}.</p>
  {/if}

  {#if legend.length}
    <h3 class="section-title">Músculos trabalhados</h3>
    <div class="card muscles">
      <Boneco scores={scores as Record<string, number>} />
      <p class="muted center">{legend.map(item => item.label).join(' · ')}</p>
    </div>
  {/if}

  <p class="note tint">{summary.comparison}</p>

  <div class="buttons">
    <button class="btn-secondary" type="button" disabled={sharing} onclick={share}><Icon name="Share" size={20} />{sharing ? 'Preparando…' : 'Compartilhar'}</button>
    <button class="btn-primary" type="button" onclick={onclose}>Concluído</button>
  </div>
</Sheet>

<style>
  .hero { display: grid; justify-items: center; gap: var(--gutter-sm); text-align: center; padding: var(--gutter-md) 0; }
  .hero img { border-radius: var(--r-xl); animation: pop 500ms var(--ease-sheet); }
  .trophy { width: 64px; height: 64px; display: grid; place-items: center; border-radius: var(--r-lg); background: var(--primary); color: var(--on-primary); }
  @keyframes pop { from { transform: scale(0.6); opacity: 0; } }
  .hero h3 { margin: 0; font-size: 1.375rem; font-weight: 700; }
  .hero p { margin: 0; }
  .hero .groups { font-weight: 600; }
  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gutter-sm); }
  .stats div { display: grid; gap: 2px; padding: var(--gutter-md); border-radius: var(--r-lg); background: var(--card); }
  .stats strong { font-size: 1.375rem; font-weight: 700; }
  .stats small { font-size: 0.75rem; color: var(--on-surface-variant); }
  .accent { color: var(--primary-text); }
  .label { display: inline-flex; gap: var(--gutter-sm); align-items: center; }
  .note { margin: var(--gutter-md) 0 0; padding: var(--gutter-md); border-radius: var(--r-lg); background: var(--card); font-size: 0.9375rem; line-height: 1.4; }
  .tint { background: var(--primary-tint); color: var(--on-primary-tint); }
  .center { text-align: center; margin: var(--gutter-sm) 0 0; }
  .buttons { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gutter-sm); margin-top: var(--section); }
</style>
