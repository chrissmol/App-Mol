<script lang="ts">
  import { tr } from '../../../../js/utils/language-preference.js';
  import AssistantSheet from '../../lib/AssistantSheet.svelte';
  import type { User } from 'firebase/auth';
  import PageHeader from '../../lib/PageHeader.svelte';
  import Icon from '../../lib/Icon.svelte';
  import Pet from '../../lib/Pet.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import { haptic } from '../../lib/haptic';
  import { kcal, liters } from '../../lib/format';
  import { DietState, DAY_LABELS, nowTime, rounded, type Food, type Meal } from './diet.svelte';
  import MealSheet from './MealSheet.svelte';
  import MealForm from './MealForm.svelte';
  import FoodSearch from './FoodSearch.svelte';
  import FoodForm from './FoodForm.svelte';
  import FastingForm from './FastingForm.svelte';
  import PlansSheet from './PlansSheet.svelte';
  import BarcodeSheet from './BarcodeSheet.svelte';
  import ChooseMeal from './ChooseMeal.svelte';
  import { dietPlanText, foodNutrients, portionText, mealFoods, mealIsOutsideFastingWindow, mealsForDay, nutritionTotals } from '../../../../js/modules/nutrition.js';
  import { modules } from '../../lib/modules.svelte';
  import { DIARY_LIMITS, changeWater, diaryTotals, logAllMeals, mealLogged, removeItem, toggleMeal } from '../../../../js/modules/food-diary.js';
  import { getPet } from '../../../../js/utils/pet.js';
  import { plural } from '../../../../js/utils/plural.js';

  let { user }: { user: User } = $props();

  const DIARY = '__diario__';
  type SheetState =
    | { kind: 'meal'; id: string } | { kind: 'mealForm'; id?: string } | { kind: 'food'; target: string; term?: string }
    | { kind: 'foodForm'; target: string; food: Partial<Food> | null; term: string } | { kind: 'barcode'; target: string }
    | { kind: 'fasting' } | { kind: 'plans' } | { kind: 'chooseMeal' };

  // svelte-ignore state_referenced_locally (a tela é recriada ao trocar de conta)
  const diet = new DietState(user.uid);
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  let day = $state(/^[0-6]$/.test(params.get('day') || '') ? Number(params.get('day')) : new Date().getDay());
  let sheet = $state<SheetState | null>(params.get('meal') ? { kind: 'meal', id: params.get('meal')! } : null);
  // Relógio: a lista de "fora da janela" do jejum e o "hoje" mudam com a hora.
  let now = $state(new Date());

  $effect(() => {
    void diet.load();
    const unwatch = diet.watch();
    // Meia-noite com a tela aberta: quem estava em "hoje" continua em hoje.
    const tick = () => { const next = new Date(); if (day === now.getDay()) day = next.getDay(); now = next; };
    const clock = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => { unwatch(); clearInterval(clock); document.removeEventListener('visibilitychange', tick); };
  });

  const isToday = $derived(day === now.getDay());
  const dayMeals = $derived([...(mealsForDay(diet.meals, day) as Meal[])].sort((a, b) => a.hora.localeCompare(b.hora)));
  const planned = $derived(nutritionTotals(dayMeals));
  const consumedView = $derived(isToday && diet.diaryReady);
  const totals = $derived(consumedView ? diaryTotals(diet.diary) : planned);
  const left = $derived(diet.goals.kcal - totals.kcal);
  const proteinLeft = $derived(Math.max(0, diet.goals.protein - totals.protein));
  const pending = $derived(consumedView ? dayMeals.filter((meal: Meal) => mealFoods(meal).length && !mealLogged(diet.diary, meal.id)) : []);
  const extras = $derived(consumedView ? diet.diary.itens.filter((item: { refeicaoId?: string }) => !item.refeicaoId) : []);
  const fastingLabel = $derived(diet.fasting.ativo
    ? `${diet.fasting.protocolo} · ${diet.fasting.inicioJanela}–${diet.fasting.fimJanela}${diet.fasting.diasSemana.length === 7 ? '' : ` · ${plural(diet.fasting.diasSemana.length, 'dia', 'dias')}`}`
    : 'Desligado');
  const MACROS = $derived([
    { label: 'Proteína', value: totals.protein, goal: diet.goals.protein },
    { label: 'Carboidrato', value: totals.carbs, goal: diet.goals.carbs },
    { label: 'Gordura', value: totals.fat, goal: diet.goals.fat },
  ]);

  const choices = $derived(dayMeals.length ? dayMeals : diet.meals);
  const close = () => { sheet = null; };
  const leaveSearch = (target: string) => { sheet = target === DIARY ? null : { kind: 'meal', id: target }; };
  function addFood() {
    if (consumedView) return (sheet = { kind: 'food', target: DIARY });
    // Sem refeição não há onde pôr o alimento: abre a criação em vez de só avisar.
    if (!choices.length) return (sheet = { kind: 'mealForm' });
    sheet = choices.length === 1 ? { kind: 'food', target: choices[0].id } : { kind: 'chooseMeal' };
  }
  async function water(step: number) {
    const before = diet.diary.aguaMl;
    const next = changeWater(diet.diary, step * DIARY_LIMITS.waterStep);
    haptic(before < diet.waterGoal && next.aguaMl >= diet.waterGoal ? 'success' : 'tap');
    if (!await diet.saveDiary(next)) return;
    if (before < diet.waterGoal && next.aguaMl >= diet.waterGoal) toast(getPet().lines.waterGoal);
  }
  async function logMeal(meal: Meal) {
    const was = mealLogged(diet.diary, meal.id);
    let next;
    try { next = toggleMeal(diet.diary, meal, nowTime()); } catch (error) { return toast((error as Error).message); }
    haptic(was ? 'tap' : 'success');
    if (await diet.saveDiary(next) && !was) toast(`${meal.nome}: ${getPet().lines.mealLogged}`);
  }
  function logAll() {
    let next;
    try { next = logAllMeals(diet.diary, dayMeals, nowTime()); } catch (error) { return toast((error as Error).message); }
    haptic('success');
    void diet.saveDiary(next, `${plural(pending.length, 'refeição marcada', 'refeições marcadas')}.`);
  }
  async function share() {
    if (!dayMeals.length) return toast('Nenhuma refeição neste dia para compartilhar.');
    const text = dietPlanText(dayMeals, `Minha dieta no Mol · ${DAY_LABELS[day]}`);
    try {
      if (navigator.share) return void await navigator.share({ title: tr('Minha dieta no Mol'), text });
      await navigator.clipboard.writeText(text);
      toast('Dieta copiada.');
    } catch (error) { if ((error as Error)?.name !== 'AbortError') toast('Não foi possível compartilhar a dieta.'); }
  }
  let assistant = $state<'dieta' | 'foto' | null>(null);
  const reloadFrom = (tipo: string) => { if (tipo === 'dieta') void diet.load(); if (tipo === 'diario') void diet.loadDiary(); };
</script>

<PageHeader title="Dieta" />

{#if diet.status === 'loading'}
  <div class="skeleton" role="status" aria-label="Carregando sua dieta"><div></div><div></div><div></div></div>
{:else if diet.status === 'error'}
  <section class="card" role="alert">
    <p>{diet.error}</p>
    <button class="btn-text" type="button" onclick={() => { diet.status = 'loading'; void diet.load(); }}>Tentar de novo</button>
  </section>
{:else}
  <div class="days segmented wide" role="group" aria-label="Dia do plano">
    {#each DAY_LABELS as label, index (label)}
      <button type="button" aria-pressed={day === index} onclick={() => { day = index; }}>
        <span>{label}</span>{#if index === now.getDay()}<span class="dot" aria-label="hoje"></span>{/if}
      </button>
    {/each}
  </div>

  <div class="columns">
    <div class="col">
      <section class="card summary" aria-labelledby="dieta-total">
        <h2 id="dieta-total">{consumedView ? 'Consumido hoje' : `Planejado · ${DAY_LABELS[day]}`}</h2>
        <div class="ring-row">
          <svg viewBox="0 0 36 36" class="ring" role="img" aria-label="{kcal(totals.kcal)} de {kcal(diet.goals.kcal)} kcal">
            <circle cx="18" cy="18" r="15.9" pathLength="100" class="track" />
            <circle cx="18" cy="18" r="15.9" pathLength="100" class="fill" opacity={totals.kcal > 0 ? 1 : 0} stroke-dasharray="{Math.min(100, (totals.kcal / diet.goals.kcal) * 100)} 100" />
            {#if totals.kcal > diet.goals.kcal}<circle cx="18" cy="18" r="15.9" pathLength="100" class="over" stroke-dasharray="{Math.min(100, ((totals.kcal - diet.goals.kcal) / diet.goals.kcal) * 100)} 100" />{/if}
          </svg>
          <div>
            <p class="big num">{kcal(totals.kcal)} <span class="unit">kcal</span></p>
            <p class="muted num">
              {left >= 0 ? `Faltam ${kcal(left)} de ${kcal(diet.goals.kcal)}` : `${kcal(-left)} acima da meta de ${kcal(diet.goals.kcal)}`}
              {#if consumedView}<br />Planejado: {kcal(planned.kcal)} kcal{/if}
            </p>
          </div>
        </div>
        <ul class="macros">
          {#each MACROS as macro (macro.label)}
            <li>
              <span class="macro-head"><span>{macro.label}</span><span class="num muted" class:over-text={macro.value > macro.goal}>{rounded(macro.value)} / {macro.goal} g{macro.value > macro.goal ? ` · +${rounded(macro.value - macro.goal)}` : ''}</span></span>
              <progress class:over={macro.value > macro.goal} max={macro.goal} value={Math.min(macro.value, macro.goal)} aria-label={macro.label}></progress>
            </li>
          {/each}
        </ul>
        {#if consumedView && diet.workoutToday && modules.treino}
          <p class="focus"><Icon name="Dumbbell" size={18} />
            <span>Você treinou {diet.workoutToday} hoje. {proteinLeft ? `Faltam ${rounded(proteinLeft)} g de proteína para a recuperação.` : 'Meta de proteína batida.'}</span>
          </p>
        {/if}
      </section>

      {#if consumedView}
        <section class="card water" aria-labelledby="dieta-agua">
          <div>
            <h2 id="dieta-agua">Água</h2>
            <p class="num"><strong>{liters(diet.diary.aguaMl)} L</strong> <span class="muted">de {liters(diet.waterGoal)} L</span></p><p class="muted num">{plural(Math.round(diet.diary.aguaMl / DIARY_LIMITS.waterStep), 'copo', 'copos')}</p>
          </div>
          <div class="stepper">
            <button type="button" aria-label="Tirar um copo de água" disabled={!diet.diary.aguaMl} onclick={() => water(-1)}><Icon name="Minus" size={20} /></button>
            <button type="button" aria-label="Somar um copo de água (250 ml)" onclick={() => water(1)}><Icon name="Plus" size={20} /></button>
          </div>
        </section>
      {/if}

      <button class="btn-primary" type="button" onclick={addFood}><Icon name="Plus" size={20} />{consumedView ? 'Registrar alimento' : 'Adicionar alimento'}</button>
      {#if modules.assistente}<ul class="group">
        <li><button class="row" type="button" onclick={() => { assistant = 'foto'; }}><span class="icon-tile"><Icon name="Camera" size={18} /></span><span>Foto do prato</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
        <li><button class="row" type="button" onclick={() => { assistant = 'dieta'; }}><span class="icon-tile"><Icon name="Sparkles" size={18} /></span><span>Ajustar com o assistente</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
      </ul>{/if}
    </div>

    <div class="col">
      <h2 class="section-title">Refeições · {DAY_LABELS[day]}</h2>
      {#if dayMeals.length}
        <ul class="group">
          {#each dayMeals as meal (meal.id)}
            {@const total = nutritionTotals([meal])}
            {@const logged = consumedView && mealLogged(diet.diary, meal.id)}
            <li class="meal">
              <button class="row" type="button" onclick={() => { sheet = { kind: 'meal', id: meal.id }; }}>
                <span class="time num">{meal.hora}</span>
                <span class="stack">
                  <span class="name">{meal.nome}</span>
                  <small class="num">{plural(mealFoods(meal).length, 'alimento', 'alimentos')} · {kcal(total.kcal)} kcal{mealIsOutsideFastingWindow(meal, diet.fasting) ? ' · fora da janela do jejum' : ''}</small>
                </span>
                {#if !consumedView || !mealFoods(meal).length}<span class="trail"><Icon name="ChevronRight" size={18} /></span>{/if}
              </button>
              {#if consumedView && mealFoods(meal).length}
                <button class="check" type="button" aria-pressed={logged} aria-label="Comi: {meal.nome}" onclick={() => logMeal(meal)}>
                  <Icon name={logged ? 'CircleCheck' : 'Circle'} size={26} />
                </button>
              {/if}
            </li>
          {/each}
          {#if pending.length > 1}
            <li><button class="row log-all" type="button" onclick={logAll}><span>Comi tudo do plano hoje</span><span class="trail"><Icon name="CircleCheck" size={22} /></span></button></li>
          {/if}
        </ul>
      {:else}
        <section class="card empty-state">
          {#if getPet().id !== 'nenhum'}<Pet state="plano" line="Nenhuma refeição neste dia." size={112} />{:else}<span class="icon-tile"><Icon name="Utensils" size={22} /></span><strong>Nenhuma refeição neste dia.</strong>{/if}
          <p>Crie uma refeição ou importe um plano pronto.</p>
        </section>
      {/if}

      {#if extras.length}
        <h2 class="section-title">Fora do plano</h2>
        <ul class="group">
          {#each extras as item (item.id)}
            <li class="meal">
              <p class="row"><span class="stack"><span>{item.nome}</span><small class="num">{portionText(item)} · {kcal(foodNutrients(item).kcal)} kcal</small></span></p>
              <button class="check" type="button" aria-label="Tirar {item.nome} do diário" onclick={() => diet.saveDiary(removeItem(diet.diary, item.id), 'Tirado do diário.')}><Icon name="X" size={20} /></button>
            </li>
          {/each}
        </ul>
      {/if}

      <h2 class="section-title">Plano</h2>
      <ul class="group">
        <li><button class="row" type="button" onclick={() => { sheet = { kind: 'fasting' }; }}><span class="icon-tile"><Icon name="Timer" size={18} /></span><span class="stack"><span>Jejum intermitente</span><small>{fastingLabel}</small></span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
        <li><button class="row" type="button" onclick={() => { sheet = { kind: 'mealForm' }; }}><span class="icon-tile"><Icon name="Plus" size={18} /></span><span>Nova refeição</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
        <li><button class="row" type="button" onclick={() => { sheet = { kind: 'plans' }; }}><span class="icon-tile"><Icon name="FileDown" size={18} /></span><span>Importar plano pronto</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
        <li><button class="row" type="button" onclick={share}><span class="icon-tile"><Icon name="Share" size={18} /></span><span>Compartilhar {DAY_LABELS[day]}</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>
      </ul>
    </div>
  </div>
{/if}

{#if sheet?.kind === 'meal'}
  <MealSheet {diet} id={sheet.id} onclose={close} onaddfood={id => { sheet = { kind: 'food', target: id }; }} onedit={id => { sheet = { kind: 'mealForm', id }; }} />
{:else if sheet?.kind === 'mealForm'}
  {@const id = sheet.id}
  <MealForm {diet} {id} onclose={() => { sheet = id ? { kind: 'meal', id } : null; }} onsaved={saved => { sheet = { kind: 'meal', id: saved }; }} />
{:else if sheet?.kind === 'chooseMeal'}
  <ChooseMeal meals={choices} onclose={close} onpick={id => { sheet = { kind: 'food', target: id }; }} />
{:else if sheet?.kind === 'food'}
  {@const target = sheet.target}
  <FoodSearch {diet} initial={sheet.term} back={target !== DIARY} onclose={() => leaveSearch(target)} onpick={(food, term) => { sheet = { kind: 'foodForm', target, food, term }; }} onscan={() => { sheet = { kind: 'barcode', target }; }} />
{:else if sheet?.kind === 'barcode'}
  {@const target = sheet.target}
  <BarcodeSheet onclose={() => { sheet = { kind: 'food', target }; }} onfound={food => { sheet = { kind: 'foodForm', target, food, term: '' }; }} />
{:else if sheet?.kind === 'foodForm'}
  {@const { target, term } = sheet}
  <FoodForm {diet} {target} diary={target === DIARY} food={sheet.food} onclose={() => { sheet = { kind: 'food', target, term }; }} ondone={() => leaveSearch(target)} />
{:else if sheet?.kind === 'fasting'}
  <FastingForm {diet} onclose={close} />
{:else if sheet?.kind === 'plans'}
  <PlansSheet {diet} onclose={close} />
{/if}

{#if assistant === 'dieta'}
  <AssistantSheet title="Assistente da dieta" onclose={() => { assistant = null; }} ondatachanged={reloadFrom}
    intro="Me conte o que você comeu (ou mande foto do prato) que eu registro no diário. Também troco alimentos, ajusto porções ou **importo sua dieta** de foto, PDF ou planilha. Nada muda sem você confirmar."
    context="A pessoa está na tela de Dieta. Priorize ajudar a ajustar a dieta dela (leia com ver_minha_dieta antes de propor) e responder sobre alimentos e refeições. Ela pode anexar foto, PDF ou planilha da dieta."
    suggestions={['Comi um pão com ovo e um café com leite', 'Troca o arroz do meu almoço por batata-doce', 'Como estou hoje nas calorias?']} />
{:else if assistant === 'foto'}
  <AssistantSheet title="Foto do prato" onclose={() => { assistant = null; }} ondatachanged={reloadFrom}
    context="A pessoa mandou foto do prato pela tela de Dieta. Estime alimentos e gramas, mostre as calorias e macros e proponha registrar_refeicao no diário de hoje."
    pickFile="Estime as calorias deste prato e registre no meu diário de hoje." />
{/if}

<style>
  .days { margin-bottom: var(--gutter-md); }
  .days button { position: relative; }
  .dot { position: absolute; bottom: 5px; width: 4px; height: 4px; border-radius: 9999px; background: var(--primary-text); }

  .columns, .col { --gap: var(--gutter-md); display: grid; gap: var(--gap); align-content: start; }
  .big { margin: 0; font-size: 1.75rem; font-weight: 700; line-height: 2.125rem; }
  .unit { font-size: 1rem; font-weight: 500; color: var(--on-surface-variant); }
  .ring-row { display: flex; align-items: center; gap: var(--gutter-lg); }
  .ring { width: 96px; height: 96px; transform: rotate(-90deg); flex: none; }
  .ring circle { fill: none; stroke-width: 3.2; stroke-linecap: round; }
  .track { stroke: var(--outline-variant); }
  .fill { stroke: var(--primary); transition: stroke-dasharray 400ms var(--ease); }
  .ring-row .muted { margin: var(--gutter-xs) 0 0; }
  .macros { list-style: none; margin: var(--gutter-lg) 0 0; padding: 0; display: grid; gap: var(--gutter-md); }
  .macro-head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--gutter-sm); font-size: 0.9375rem; }
  progress { width: 100%; height: 6px; margin-top: var(--gutter-xs); appearance: none; border: 0; border-radius: 9999px; background: var(--outline-variant); overflow: hidden; }
  progress::-webkit-progress-bar { background: var(--outline-variant); }
  progress::-webkit-progress-value { background: var(--primary); border-radius: 9999px; }
  progress::-moz-progress-bar { background: var(--primary); }
  .focus { display: flex; gap: var(--gutter-sm); align-items: flex-start; margin: var(--gutter-lg) 0 0; padding: var(--gutter-md); border-radius: var(--r); background: var(--primary-tint); color: var(--on-primary-tint); font-size: 0.9375rem; }
  h2 { display: flex; align-items: center; gap: var(--gutter-xs); }

  .water { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-md); }
  .water p { margin: 0; text-wrap: balance; }
  .stepper { display: flex; gap: var(--gutter-sm); flex: none; }
  .stepper button { width: 44px; height: 44px; border-radius: 9999px; border: 0; display: grid; place-items: center; cursor: pointer; background: var(--outline-variant); color: var(--on-surface); }
  .stepper button:last-child { background: var(--primary-tint); color: var(--primary-text); }
  .stepper button:disabled { opacity: 0.4; cursor: default; }

  .row.log-all { color: var(--primary-text); }
  .row.log-all .trail { color: var(--primary-text); }
  .over { stroke: var(--on-primary-tint); }
  .over-text { color: var(--on-surface); font-weight: 600; }
  progress.over::-webkit-progress-value { background: var(--on-primary-tint); }
  progress.over::-moz-progress-bar { background: var(--on-primary-tint); }
  .meal { display: flex; align-items: center; }
  .meal > .row { flex: 1; min-width: 0; }
  .time { flex: none; width: 3.25rem; color: var(--on-surface-variant); font-weight: 500; font-size: 0.9375rem; }
  .name { font-weight: 500; }
  .check { flex: none; width: 52px; height: 52px; margin-right: var(--gutter-xs); display: grid; place-items: center; border: 0; background: none; cursor: pointer; color: var(--on-surface-variant); }
  .check[aria-pressed='true'] { color: var(--primary-text); }
  p.row { margin: 0; cursor: default; }

  @media (min-width: 1024px) {
    .col > .section-title:first-child { margin-top: 0; }
    .columns { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: var(--section); align-items: start; }
    .columns > .col:first-child { position: sticky; top: var(--gutter-xl); }
  }
</style>
