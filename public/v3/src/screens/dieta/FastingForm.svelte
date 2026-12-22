<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { DAY_LABELS, type DietState } from './diet.svelte';
  import { dayKey } from '../../../../js/modules/food-diary.js';
  import { FASTING_PROTOCOLS, fastingStatus, normalizeFastingSettings } from '../../../../js/modules/nutrition.js';

  let { diet, onclose }: { diet: DietState; onclose: () => void } = $props();

  // svelte-ignore state_referenced_locally (o formulário nasce com os valores de agora)
  const value = normalizeFastingSettings(diet.fasting);
  let enabled = $state(value.ativo);
  let protocol = $state(value.protocolo);
  // O jejum começa quando a janela de comer fecha, e termina quando ela abre.
  let fastStart = $state(value.fimJanela);
  let fastEnd = $state(value.inicioJanela);
  let days = $state<number[]>([...value.diasSemana]);
  let training = $state(value.treino);
  let paused = $state(value.pausadoHoje);
  let saving = $state(false);
  const status = $derived(fastingStatus(diet.fasting));

  async function save(next = normalizeFastingSettings({ ativo: enabled, protocolo: protocol, inicioJanela: fastEnd, fimJanela: fastStart, diasSemana: days, treino: training, pausadoHoje: enabled && paused, pausadoEm: dayKey() })) {
    if (next.ativo && !next.diasSemana.length) return toast('Escolha ao menos um dia da semana.');
    saving = true;
    if (await diet.persist(diet.meals, next)) { toast(next.ativo ? 'Jejum salvo.' : 'Jejum desligado.'); onclose(); } else saving = false;
  }
</script>

<Sheet title="Jejum intermitente" {onclose}>
  {#snippet action()}<button class="btn-text" type="button" disabled={saving} onclick={() => save()}>Salvar</button>{/snippet}
  {#if status.active}
    <p class="now">{status.eating ? 'Janela de comer aberta' : status.phase?.title} · {status.eating ? 'fecha' : 'abre'} às {status.nextTime}</p>
  {/if}
  <ul class="group">
    <li><label class="row"><span class="stack"><span>Acompanhar jejum</span><small>Mostra a janela de comer e as fases estimadas.</small></span><input class="switch" type="checkbox" role="switch" bind:checked={enabled} /></label></li>
  </ul>
  {#if enabled}
    <ul class="group spaced">
      <li>
        <label class="row"><span>Protocolo</span>
          <select class="inline" bind:value={protocol}>{#each FASTING_PROTOCOLS as item (item.id)}<option value={item.id}>{item.label}</option>{/each}</select>
        </label>
      </li>
      <li><label class="row"><span>Começa às</span><input class="inline num" type="time" bind:value={fastStart} disabled={protocol !== 'custom'} /></label></li>
      <li><label class="row"><span>Termina às</span><input class="inline num" type="time" bind:value={fastEnd} /></label></li>
      <li>
        <label class="row"><span>Treino</span>
          <select class="inline" bind:value={training}>
            <option value="flexivel">Depende do dia</option>
            <option value="jejum">Costumo treinar em jejum</option>
            <option value="alimentado">Prefiro treinar alimentado</option>
          </select>
        </label>
      </li>
      <li><label class="row"><span class="stack"><span>Pausar hoje</span><small>Mantém o jejum, mas não cobra hoje.</small></span><input class="switch" type="checkbox" role="switch" bind:checked={paused} /></label></li>
    </ul>
    {#if protocol !== 'custom'}<p class="section-note">O começo segue o protocolo: escolha quando termina.</p>{/if}
    <h3 class="section-title">Dias da semana</h3>
    <div class="weekdays">
      {#each DAY_LABELS as label, day (label)}<label><input type="checkbox" value={day} bind:group={days} aria-label={label} /><span>{label}</span></label>{/each}
    </div>
  {/if}
  <p class="section-note">As fases são estimativas educativas, não orientação médica. Pare o jejum se passar mal.</p>
  {#if diet.fasting.ativo}
    <ul class="group spaced"><li><button class="row danger" type="button" disabled={saving} onclick={() => save(normalizeFastingSettings({ ativo: false, pausadoHoje: false }))}><span>Remover jejum</span></button></li></ul>
  {/if}
</Sheet>

<style>
  .now { margin: 0 0 var(--gutter-md); padding: var(--gutter-md); border-radius: var(--r); background: var(--primary-tint); color: var(--on-primary-tint); font-weight: 500; }
  .spaced { margin-top: var(--gutter-md); }
</style>
