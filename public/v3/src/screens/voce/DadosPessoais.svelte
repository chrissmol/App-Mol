<script lang="ts">
  import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
  import PageHeader from '../../lib/PageHeader.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { cachedProfile, clearCaches, fetchProfile, fetchWeights } from './data';
  import { getDb } from '../../../../js/config/firebase-config.js';
  import { parsePersonalData } from '../../../../js/modules/personal-data.js';
  import { recentWeightTrend } from '../../../../js/modules/dashboard-analytics.js';
  import { ACTIVITY_LEVELS, calculateNutritionGoals, missingGoalInputs, normalizeActivity, paceApplies } from '../../../../js/modules/nutrition-goals.js';
  import { fromDisplayLength, fromDisplayWeight, lengthUnit, toDisplayLength, toDisplayWeight, weightUnit } from '../../../../js/utils/units.js';

  let { uid, back }: { uid: string; back: { label: string; href: string } } = $props();

  const imperial = weightUnit() === 'lb';
  let form = $state({ sex: '', birth: '', height: '', weight: '', goalWeight: '', goal: '', pace: '', activity: '', weekly: '' });
  let latest = $state<number | null>(null);
  let ready = $state(false);
  let failed = $state(false);
  let saving = $state(false);

  const shown = (value: unknown) => String(value).replace('.', ',');
  function fill(profile: Record<string, any>) {
    form.sex = ['masculino', 'feminino'].includes(profile.sexo) ? profile.sexo : '';
    form.birth = /^\d{4}-\d{2}-\d{2}$/.test(profile.nascimento || '') ? profile.nascimento : '';
    form.activity = ACTIVITY_LEVELS.some((level: { id: string }) => level.id === normalizeActivity(profile.nivelAtividade)) ? normalizeActivity(profile.nivelAtividade) : '';
    form.height = Number(profile.alturaCm) > 0 ? shown(toDisplayLength(profile.alturaCm)) : '';
    form.goalWeight = Number(profile.metaPesoKg) > 0 ? shown(toDisplayWeight(profile.metaPesoKg)) : '';
    form.goal = ['Hipertrofia', 'Força', 'Emagrecimento', 'Saúde'].includes(profile.objetivo) ? profile.objetivo : '';
    form.pace = [0.25, 0.5].includes(profile.ritmoMetaKg) ? String(profile.ritmoMetaKg) : '';
    form.weekly = Number(profile.metaSemanal) >= 1 && Number(profile.metaSemanal) <= 7 ? String(profile.metaSemanal) : '';
    ready = true;
  }

  async function load() {
    failed = false;
    const cached = cachedProfile(uid);
    if (Object.keys(cached).length) fill(cached);
    try { fill(await fetchProfile(uid)); }
    catch (error) {
      console.error('Dados pessoais não carregados:', error);
      if (!ready) failed = true;
    }
    try {
      latest = (recentWeightTrend(await fetchWeights(uid)) as { last?: { pesoKg: number } }).last?.pesoKg ?? null;
      if (latest && !form.weight) form.weight = shown(toDisplayWeight(latest));
    } catch (error) { console.warn('Peso atual não carregado:', (error as Error).message); }
  }
  $effect(() => { load(); });

  // Altura é gravada em cm inteiro; vazio continua vazio para o validador.
  const heightCm = () => { const cm = fromDisplayLength(form.height); return cm === '' ? '' : Math.round(Number(cm)); };
  const inputs = $derived({ sexo: form.sex, nascimento: form.birth, alturaCm: Number(heightCm()), pesoKg: Number(fromDisplayWeight(form.weight)), nivelAtividade: form.activity, treinosSemana: Number(form.weekly) || 0, objetivo: form.goal, ritmoMetaKg: Number(form.pace) || null });
  const goals = $derived(calculateNutritionGoals(inputs) as { kcal: number; macroGoals: { protein: number; carbs: number; fat: number }; explicacao: string } | null);
  const missing = $derived(missingGoalInputs(inputs) as string[]);

  async function save(event: SubmitEvent) {
    event.preventDefault();
    let data: Record<string, unknown>;
    try {
      data = parsePersonalData({ sex: form.sex, birth: form.birth, activity: form.activity, height: heightCm(), goalWeight: fromDisplayWeight(form.goalWeight), goal: form.goal, weekly: form.weekly, pace: paceApplies(form.goal) ? form.pace : '' });
    } catch (error) { return toast((error as Error).message); }
    const weightText = form.weight.trim();
    const weight = Number(fromDisplayWeight(weightText));
    if (weightText && !(weight >= 20 && weight <= 400)) return toast('O peso atual deve estar entre 20 e 400 kg.');
    if (goals) Object.assign(data, { metaCalorias: goals.kcal, dailyCalorieGoal: goals.kcal, macroGoals: goals.macroGoals });
    saving = true;
    try {
      const db = await getDb();
      await setDoc(doc(db, 'users', uid), data, { merge: true });
      if (weightText && toDisplayWeight(weight) !== toDisplayWeight(latest)) {
        await addDoc(collection(db, 'pesos'), { userId: uid, pesoKg: weight, registradoEm: serverTimestamp() });
        latest = weight;
      }
      clearCaches(uid);
      toast(goals ? `Dados salvos. Meta diária: ${goals.kcal.toLocaleString('pt-BR')} kcal.` : 'Dados salvos.');
    } catch (error) {
      console.error('Dados pessoais não salvos:', error);
      toast('Não foi possível salvar seus dados.');
    } finally { saving = false; }
  }
</script>

<div class="narrow">
  <PageHeader title="Dados pessoais" eyebrow="" {back} />

  {#if failed}
    <div class="card empty"><p>Não foi possível carregar seu perfil agora.</p><button class="btn-secondary" type="button" onclick={load}>Tentar de novo</button></div>
  {:else if !ready}
    <div class="skeleton" role="status" aria-label="Carregando seus dados"><div></div><div></div></div>
  {:else}
    <form onsubmit={save}>
      <h2 class="section-title first">Corpo</h2>
      <ul class="group">
        <li><label class="row"><span>Sexo</span>
          <select class="inline" bind:value={form.sex}><option value="" disabled hidden>Selecione</option><option value="feminino">Feminino</option><option value="masculino">Masculino</option></select></label></li>
        <!-- O iPhone deixa o campo de data vazio sem dica: mostramos "Selecione" como nas outras linhas. -->
        <li><label class="row"><span>Nascimento</span><span class="date-wrap"><input class="inline" class:blank={!form.birth} type="date" min="1920-01-01" autocomplete="bday" bind:value={form.birth} />{#if !form.birth}<span class="hint" aria-hidden="true">Selecione</span>{/if}</span></label></li>
        <li><label class="row"><span>Altura</span><input class="inline num" inputmode="decimal" placeholder={imperial ? 'Ex.: 69' : 'Ex.: 175'} autocomplete="off" bind:value={form.height} /><span class="unit">{lengthUnit()}</span></label></li>
        <li><label class="row"><span>Peso atual</span><input class="inline num" inputmode="decimal" placeholder={imperial ? 'Ex.: 176' : 'Ex.: 80'} autocomplete="off" bind:value={form.weight} /><span class="unit">{weightUnit()}</span></label></li>
        <li><label class="row"><span>Meta de peso</span><input class="inline num" inputmode="decimal" placeholder={imperial ? 'Ex.: 165' : 'Ex.: 75,5'} autocomplete="off" bind:value={form.goalWeight} /><span class="unit">{weightUnit()}</span></label></li>
      </ul>

      <h2 class="section-title">Objetivo e rotina</h2>
      <ul class="group">
        <li><label class="row"><span>Objetivo</span>
          <select class="inline" bind:value={form.goal}><option value="" disabled hidden>Selecione</option>{#each ['Hipertrofia', 'Força', 'Emagrecimento', 'Saúde'] as goal (goal)}<option>{goal}</option>{/each}</select></label></li>
        {#if paceApplies(form.goal)}
          <li><label class="row"><span>Ritmo da meta</span>
            <select class="inline" bind:value={form.pace}><option value="">Automático</option><option value="0.25">Leve: 0,25 kg/sem.</option><option value="0.5">Moderado: 0,5 kg/sem.</option></select></label></li>
        {/if}
        <li><label class="row"><span>Rotina fora do treino</span>
          <select class="inline" bind:value={form.activity}><option value="" disabled hidden>Selecione</option>{#each ACTIVITY_LEVELS as level (level.id)}<option value={level.id}>{level.label}</option>{/each}</select></label></li>
        <li><label class="row"><span>Treinos por semana</span><input class="inline num" type="number" min="1" max="7" step="1" inputmode="numeric" placeholder="1 a 7" bind:value={form.weekly} /></label></li>
      </ul>
      {#if paceApplies(form.goal)}<p class="section-note">O ritmo ajusta a meta diária. O resultado depende de cada corpo.</p>{/if}

      <h2 class="section-title">Sua meta diária</h2>
      <section class="card result" aria-live="polite">
        {#if goals}
          <p class="kcal num">{goals.kcal.toLocaleString('pt-BR')} kcal</p>
          <p class="macros num"><span>Proteína {goals.macroGoals.protein} g</span><span>Carboidrato {goals.macroGoals.carbs} g</span><span>Gordura {goals.macroGoals.fat} g</span></p>
          <p class="muted">{goals.explicacao} É uma estimativa: acompanhe seu peso por 2 a 3 semanas e ajuste. Não substitui nutricionista.</p>
        {:else}
          <p class="muted">Para calcular sua meta, preencha: {missing.join(', ')}.</p>
        {/if}
      </section>

      <button class="btn-primary save" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Salvar'}</button>
    </form>
  {/if}
</div>

<style>
  .narrow { max-width: 720px; }
  .first { margin-top: 0; }
  /* Rótulo numa linha só; o valor escolhido encolhe com reticências (como nos Ajustes do iOS). */
  .row > span:first-child { flex: none; white-space: nowrap; }
  .row select.inline { text-overflow: ellipsis; white-space: nowrap; overflow: hidden; }
  .date-wrap { flex: 1; min-width: 0; position: relative; display: flex; }
  .date-wrap input { width: 100%; }
  .blank { color: transparent; }
  /* PC: o ícone do calendário ficava por cima do "Selecione"; some enquanto vazio (tocar ali continua abrindo). */
  .blank::-webkit-calendar-picker-indicator { opacity: 0; }
  .hint { position: absolute; right: 0; top: 50%; transform: translateY(-50%); color: var(--primary-text); pointer-events: none; }
  .unit { flex: none; color: var(--on-surface-variant); }
  .result p { margin: 0; }
  .kcal { font-size: 2rem; font-weight: 700; letter-spacing: -0.4px; }
  .macros { display: flex; flex-wrap: wrap; gap: 4px var(--gutter-md); margin: var(--gutter-xs) 0 var(--gutter-md) !important; font-weight: 500; }
  .macros span { white-space: nowrap; }
  .save { margin-top: var(--section); }
  .empty { display: grid; gap: var(--gutter-sm); justify-items: center; text-align: center; padding: var(--gutter-xl) var(--gutter-lg); }
  .empty p { margin: 0; }
  .empty .btn-secondary { max-width: 320px; }
</style>
