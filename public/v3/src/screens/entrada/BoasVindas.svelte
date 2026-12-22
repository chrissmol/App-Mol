<script lang="ts">
  // Boas-vindas guiadas pelo pet: quem acompanha, objetivo, corpo e rotina → meta diária explicada.
  // Grava os mesmos campos do app atual (users, pesos) e a mesma marca no aparelho.
  import { locale } from '../../../../js/utils/language-preference.js';
  import type { User } from 'firebase/auth';
  import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
  import Icon from '../../lib/Icon.svelte';
  import AssistantSheet from '../../lib/AssistantSheet.svelte';
  import { replaceHash } from '../../lib/route';
  import { toast } from '../../lib/overlay.svelte';
  import { saveOnline } from '../../../../js/utils/timeout.js';
  import { getDb } from '../../../../js/config/firebase-config.js';
  import { parsePersonalData } from '../../../../js/modules/personal-data.js';
  import { ACTIVITY_LEVELS, calculateNutritionGoals, missingGoalInputs } from '../../../../js/modules/nutrition-goals.js';
  import { PETS, getPet, petImageSrc, rememberPet } from '../../../../js/utils/pet.js';
  import { removeSessionItems, setLocalItem } from '../../../../js/utils/storage.js';
  import { MODULE_PRESETS, saveAppModules } from '../../../../js/utils/app-modules.js';

  let { user }: { user: User } = $props();

  type Pet = { id: string; name: string; hint?: string; lines: { welcome: string; plan: string } };
  const STEPS = ['pet', 'use', 'goal', 'body', 'routine', 'plan'] as const;
  const GOALS = [['Emagrecimento', 'Emagrecer', 'Perder gordura sem perder força'], ['Hipertrofia', 'Ganhar massa', 'Hipertrofia com dieta e treino alinhados'], ['Força', 'Ficar mais forte', 'Subir carga e bater recordes'], ['Saúde', 'Saúde e bem-estar', 'Manter o peso e criar constância']] as const;
  const USES = [['complete', 'Treino e dieta', 'Acompanhar os dois'], ['training', 'Só treino', 'Esconde a parte de dieta'], ['diet', 'Só dieta', 'Esconde a parte de treino']] as const;
  const pets = Object.values(PETS) as Pet[];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let step = $state(0);
  let petChoice = $state((getPet() as Pet).id);
  let form = $state({ goal: '', sex: '', birth: '', height: '', weight: '', activity: '' });
  let weekly = $state(3);
  let use = $state<(typeof USES)[number][0]>('complete');
  let saving = $state(false);
  let saved = false;
  let savedKg = 0; // voltar e salvar de novo não repete o mesmo peso no histórico
  let assistant = $state<'treino' | 'dieta' | null>(null);
  let heading = $state<HTMLElement>();

  const name = $derived(STEPS[step]);
  const pet = $derived((PETS as Record<string, Pet>)[petChoice]);
  const inputs = $derived({ sexo: form.sex, nascimento: form.birth, alturaCm: Number(form.height), pesoKg: Number(form.weight.replace(',', '.')), nivelAtividade: form.activity, treinosSemana: weekly, objetivo: form.goal });
  const goals = $derived(calculateNutritionGoals(inputs) as { kcal: number; macroGoals: { protein: number; carbs: number; fat: number }; explicacao: string } | null);
  const speech = $derived({ pet: pet.lines.welcome, use: 'O que você quer acompanhar aqui?', goal: 'Me conta: o que você quer conquistar?', body: 'Agora uns dados rápidos para eu calcular sua meta.', routine: 'Quase lá. Como é o seu dia a dia?', plan: pet.lines.plan }[name]);
  const petState = $derived({ pet: 'principal', use: 'curioso', goal: 'curioso', body: 'focado', routine: 'pronto', plan: 'conquista' }[name]);
  const who = $derived(pet.id === 'nenhum' ? 'o assistente' : pet.name);

  function go(next: number) {
    const change = () => { step = next; requestAnimationFrame(() => heading?.focus({ preventScroll: true })); };
    if (!reduce && document.startViewTransition) document.startViewTransition(change); else change();
  }

  function problem() {
    if (name !== 'body') return '';
    const height = Number(form.height); const weight = Number(form.weight.replace(',', '.'));
    if (form.height && !(height >= 100 && height <= 250)) return 'A altura deve ficar entre 100 e 250 cm.';
    if (form.weight && !(weight >= 20 && weight <= 400)) return 'O peso deve ficar entre 20 e 400 kg.';
    try { parsePersonalData({ birth: form.birth }); } catch (error) { return (error as Error).message; }
    return '';
  }

  async function save(complete: boolean) {
    rememberPet(petChoice);
    const data: Record<string, unknown> = { assistentePet: petChoice, onboardingConcluido: true };
    if (complete) {
      const parsed: Record<string, unknown> = parsePersonalData({ sex: form.sex, birth: form.birth, activity: form.activity, height: form.height, goalWeight: '', goal: form.goal, weekly: String(weekly) });
      delete parsed.metaPesoKg; // a meta de peso não é perguntada aqui; não apaga uma já salva
      Object.assign(data, parsed);
      if (goals) Object.assign(data, { metaCalorias: goals.kcal, dailyCalorieGoal: goals.kcal, macroGoals: goals.macroGoals });
    }
    const db = await getDb();
    await saveOnline(() => setDoc(doc(db, 'users', user.uid), data, { merge: true }));
    if (complete && inputs.pesoKg >= 20 && inputs.pesoKg <= 400 && inputs.pesoKg !== savedKg) {
      await saveOnline(() => addDoc(collection(db, 'pesos'), { userId: user.uid, pesoKg: inputs.pesoKg, registradoEm: serverTimestamp() }));
      savedKg = inputs.pesoKg;
    }
    removeSessionItems(`mol-profile-cache-${user.uid}`, `mol-profile-dashboard-${user.uid}`);
    setLocalItem(`mol-onboarding-done-${user.uid}`, '1');
    saved = true;
  }

  async function next(event: SubmitEvent) {
    event.preventDefault();
    const issue = problem();
    if (issue) return toast(issue);
    // Sem await: sem internet a conta só confirma depois, e o aparelho já guardou o modo.
    if (name === 'use') saveAppModules(MODULE_PRESETS[use]).catch((error: Error) => console.warn('Modo de uso:', error.message));
    if (STEPS[step + 1] === 'plan') {
      saving = true;
      try { await save(true); }
      catch (error) {
        console.error('Boas-vindas não salvas:', error);
        const text = (error as Error)?.message || '';
        return toast(text.includes('deve') || text.startsWith('Selecione') ? text : 'Não foi possível salvar agora. Tente de novo.');
      } finally { saving = false; }
    }
    go(step + 1);
  }

  async function skip() {
    // Marca no aparelho também: sem conexão, o perfil ainda não diz que terminou e o Hoje traria a pessoa de volta.
    setLocalItem(`mol-onboarding-done-${user.uid}`, '1');
    try { if (!saved) await save(false); } catch (error) { console.warn('Pular boas-vindas:', (error as Error).message); }
    replaceHash('#/hoje');
  }

  const missing = $derived(missingGoalInputs(inputs) as string[]);
  /** Primeiro passo com dado faltando: corpo, ou a rotina quando só falta ela. */
  const complete = () => go(STEPS.indexOf(missing.some(item => item !== 'nível de atividade') ? 'body' : 'routine'));
  const profileLine = $derived(`Objetivo: ${form.goal || 'não informado'}. Treinos por semana: ${weekly}.${goals ? ` Meta: ${goals.kcal} kcal, proteína ${goals.macroGoals.protein} g, carboidrato ${goals.macroGoals.carbs} g, gordura ${goals.macroGoals.fat} g.` : ''}`);
</script>

<main class="welcome">
  <div class="panel">
    <div class="bar">
      {#if step > 0 && (name !== 'plan' || !goals)}<button class="btn-text" type="button" onclick={() => go(step - 1)}><Icon name="ChevronLeft" size={20} />Voltar</button>{:else}<span></span>{/if}
      <progress max={STEPS.length} value={step + 1} aria-label="Boas-vindas: passo {step + 1} de {STEPS.length}">Passo {step + 1} de {STEPS.length}</progress>
      {#if name !== 'plan'}<button class="btn-text" type="button" onclick={skip}>Pular</button>{:else}<span></span>{/if}
    </div>

    <div class="guide">
      <img src={petImageSrc(pet, petState)} alt={pet.id === 'nenhum' ? '' : pet.name} width="88" height="88" />
      <p class="speech" aria-live="polite">{speech}</p>
    </div>

    <form onsubmit={next}>
      {#key step}
        <section class="step">
          {#if name === 'pet'}
            <h1 bind:this={heading} tabindex="-1">Quem vai te acompanhar?</h1>
            <p class="muted">Os dois sabem e fazem as mesmas coisas. Dá para trocar depois em Ajustes.</p>
            <div class="choices" role="radiogroup" aria-label="Quem vai te acompanhar">
              {#each pets as item (item.id)}
                <label class="choice pet-choice">
                  <input type="radio" name="pet" value={item.id} bind:group={petChoice} />
                  <img src={petImageSrc(item, 'principal', { small: true })} alt="" width="48" height="48" />
                  <span class="stack"><strong>{item.id === 'nenhum' ? 'Sem pet' : item.name}</strong><small>{item.hint}</small></span>
                  <span class="tick"><Icon name="Check" size={18} /></span>
                </label>
              {/each}
            </div>
          {:else if name === 'use'}
            <h1 bind:this={heading} tabindex="-1">Para que você vai usar o Mol?</h1>
            <p class="muted">O app mostra só o que você usa. Dá para trocar depois em Ajustes.</p>
            <div class="choices" role="radiogroup" aria-label="Para que você vai usar o Mol">
              {#each USES as [value, label, hint] (value)}
                <label class="choice"><input type="radio" name="use" {value} bind:group={use} /><span class="stack"><strong>{label}</strong><small>{hint}</small></span><span class="tick"><Icon name="Check" size={18} /></span></label>
              {/each}
            </div>
          {:else if name === 'goal'}
            <h1 bind:this={heading} tabindex="-1">Qual é o seu objetivo?</h1>
            <div class="choices" role="radiogroup" aria-label="Objetivo">
              {#each GOALS as [value, label, hint] (value)}
                <label class="choice"><input type="radio" name="goal" {value} bind:group={form.goal} /><span class="stack"><strong>{label}</strong><small>{hint}</small></span><span class="tick"><Icon name="Check" size={18} /></span></label>
              {/each}
            </div>
          {:else if name === 'body'}
            <h1 bind:this={heading} tabindex="-1">Sobre você</h1>
            <p class="muted">Serve só para calcular sua meta de calorias. Fica na sua conta e não é compartilhado.</p>
            <div class="segmented" role="radiogroup" aria-label="Sexo (para o cálculo)">
              {#each [['feminino', 'Feminino'], ['masculino', 'Masculino']] as [value, label] (value)}
                <label><input type="radio" name="sex" {value} bind:group={form.sex} /><span>{label}</span></label>
              {/each}
            </div>
            <ul class="group">
              <li><label class="row"><span>Nascimento</span><input class="inline" type="date" min="1920-01-01" autocomplete="bday" bind:value={form.birth} /></label></li>
              <li><label class="row"><span>Altura</span><input class="inline num" inputmode="numeric" placeholder="175" bind:value={form.height} /><span class="unit">cm</span></label></li>
              <li><label class="row"><span>Peso atual</span><input class="inline num" inputmode="decimal" placeholder="80" bind:value={form.weight} /><span class="unit">kg</span></label></li>
            </ul>
          {:else if name === 'routine'}
            <h1 bind:this={heading} tabindex="-1">{use === 'diet' ? 'Como é sua rotina no dia a dia?' : 'Como é sua rotina fora do treino?'}</h1>
            <div class="choices" role="radiogroup" aria-label="Rotina fora do treino">
              {#each ACTIVITY_LEVELS as level (level.id)}
                <label class="choice"><input type="radio" name="activity" value={level.id} bind:group={form.activity} /><span class="stack"><strong>{level.label}</strong></span><span class="tick"><Icon name="Check" size={18} /></span></label>
              {/each}
            </div>
            <div class="card weekly">
              <!-- Também entra no cálculo das calorias, então fica no só dieta com outro nome. -->
              <span>{use === 'diet' ? 'Dias de exercício por semana' : 'Treinos por semana'}</span>
              <div class="stepper">
                <button type="button" aria-label="Menos um treino" disabled={weekly <= 1} onclick={() => { weekly = Math.max(1, weekly - 1); }}><Icon name="Minus" size={18} /></button>
                <strong class="num" aria-live="polite">{weekly}</strong>
                <button type="button" aria-label="Mais um treino" disabled={weekly >= 7} onclick={() => { weekly = Math.min(7, weekly + 1); }}><Icon name="Plus" size={18} /></button>
              </div>
            </div>
          {:else}
            <h1 bind:this={heading} tabindex="-1">Seu plano</h1>
            <section class="card plan">
              <p class="eyebrow">Meta diária</p>
              {#if goals}
                <p class="kcal num">{goals.kcal.toLocaleString(locale())} kcal</p>
                <p class="macros num"><span>Proteína {goals.macroGoals.protein} g</span><span>Carboidrato {goals.macroGoals.carbs} g</span><span>Gordura {goals.macroGoals.fat} g</span></p>
                <p class="muted">{goals.explicacao} É uma estimativa: acompanhe seu peso por 2 a 3 semanas e ajuste. Não substitui nutricionista.</p>
              {:else}
                <p class="muted">Para calcular sua meta, falta: {missing.join(', ')}. Dá para completar depois em Você › Dados pessoais.</p>
                <button class="btn-text" type="button" onclick={complete}>Completar agora</button>
              {/if}
              {#if use !== 'diet'}<p class="train">Meta de treino: <strong>{weekly} {weekly === 1 ? 'treino' : 'treinos'} por semana</strong>.</p>{/if}
            </section>
            <div class="plan-actions">
              <a class="btn-primary" href="#/hoje" onclick={event => { event.preventDefault(); replaceHash('#/hoje'); }}>Começar a usar o Mol</a>
              {#if use !== 'diet'}<button class="btn-secondary" type="button" onclick={() => { assistant = 'treino'; }}><Icon name="Sparkles" size={18} />Montar meu treino com {who}</button>{/if}
              {#if use !== 'training'}<button class="btn-secondary" type="button" onclick={() => { assistant = 'dieta'; }}><Icon name="Sparkles" size={18} />Montar minha dieta com {who}</button>{/if}
            </div>
          {/if}
        </section>
      {/key}
      {#if name !== 'plan'}<button class="btn-primary" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Continuar'}</button>{/if}
    </form>
  </div>
</main>

{#if assistant}
  <AssistantSheet title={pet.id === 'nenhum' ? 'Assistente' : pet.name} onclose={() => { assistant = null; }}
    context="A pessoa acabou de criar a conta e passou pelas boas-vindas. {profileLine} Ajude a montar {assistant === 'treino' ? 'a primeira rotina de treino (use propor_rotina)' : 'a primeira dieta dentro da meta (use propor_dieta)'}. Faça no máximo duas perguntas antes de propor."
    intro={assistant === 'treino' ? 'Vamos montar seu primeiro treino. Me diga onde você treina (academia, casa) e quanto tempo tem por sessão.' : 'Vamos montar sua dieta dentro da meta. Me diga quantas refeições você faz por dia e o que não pode faltar.'}
    suggestions={assistant === 'treino' ? ['Treino na academia, 1 hora', 'Treino em casa, sem equipamento'] : ['4 refeições por dia', 'Tenho uma dieta em foto ou PDF']} />
{/if}

<style>
  .welcome { min-height: 100dvh; display: grid; justify-items: center; padding: calc(var(--gutter-md) + env(safe-area-inset-top)) var(--gutter-lg) calc(var(--gutter-xl) + env(safe-area-inset-bottom)); }
  .panel { width: 100%; max-width: 520px; display: grid; gap: var(--gutter-lg); align-content: start; }
  .bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: var(--gutter-sm); }
  .bar > :last-child { justify-self: end; }
  .bar .btn-text:first-child { padding-left: 0; }
  progress { appearance: none; -webkit-appearance: none; width: 120px; height: 6px; border: 0; border-radius: 9999px; background: var(--outline-variant); overflow: hidden; }
  progress::-webkit-progress-bar { background: var(--outline-variant); }
  progress::-webkit-progress-value { background: var(--primary); border-radius: 9999px; transition: width 300ms var(--ease-sheet); }
  progress::-moz-progress-bar { background: var(--primary); }
  .guide { display: flex; align-items: center; gap: var(--gutter-md); }
  .guide img { flex: none; border-radius: var(--r-lg); }
  .speech { position: relative; margin: 0; padding: var(--gutter-md); border-radius: 18px; background: var(--card); box-shadow: var(--shadow-card); font-size: 0.9375rem; }
  form { display: grid; gap: var(--gutter-lg); }
  .step { display: grid; gap: var(--gutter-md); animation: step 320ms var(--ease-sheet); }
  @keyframes step { from { opacity: 0; transform: translateX(16px); } }
  h1 { margin: 0; font-size: 1.75rem; font-weight: 700; letter-spacing: -0.4px; line-height: 2.125rem; outline: none; }
  .step > .muted { margin: calc(-1 * var(--gutter-sm)) 0 0; font-size: 0.9375rem; }
  .choices { display: grid; gap: var(--gutter-sm); }
  .choice { position: relative; display: flex; align-items: center; gap: var(--gutter-md); min-height: 60px; padding: var(--gutter-sm) var(--gutter-md); border: 1.5px solid transparent; border-radius: var(--r-lg); background: var(--card); box-shadow: var(--shadow-card); cursor: pointer; transition: border-color 200ms var(--ease), transform 150ms var(--ease); }
  .choice:active { transform: scale(0.99); }
  .choice input { position: absolute; opacity: 0; pointer-events: none; }
  .choice:has(input:checked) { border-color: var(--primary-text); }
  .choice:has(input:focus-visible) { outline: 3px solid var(--primary-text); outline-offset: 2px; }
  .choice .stack { flex: 1; display: grid; gap: 2px; }
  .choice strong { font-weight: 600; }
  .choice small { color: var(--on-surface-variant); font-size: 0.8125rem; }
  .pet-choice img { flex: none; border-radius: 9999px; background: var(--surface); }
  .tick { flex: none; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 9999px; border: 1.5px solid var(--outline); color: transparent; }
  .choice:has(input:checked) .tick { background: var(--primary); border-color: var(--primary); color: var(--on-primary); }
  .segmented { display: grid; }
  .segmented label { position: relative; cursor: pointer; }
  .segmented input { position: absolute; opacity: 0; }
  .segmented span { display: grid; place-items: center; min-height: 44px; border-radius: 8px; font-weight: 500; transition: background 200ms var(--ease); }
  .segmented input:checked + span { background: var(--card); box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12); font-weight: 600; }
  :global([data-theme='dark']) .segmented input:checked + span { background: #636366; }
  .segmented input:focus-visible + span { outline: 3px solid var(--primary-text); }
  .unit { flex: none; color: var(--on-surface-variant); }
  .weekly { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-md); }
  .stepper { display: flex; align-items: center; gap: var(--gutter-sm); padding: 2px; border-radius: 10px; background: var(--fill); }
  .stepper button { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 8px; background: var(--card); color: var(--primary-text); cursor: pointer; }
  .stepper button:disabled { color: var(--on-surface-variant); opacity: 0.5; cursor: default; }
  .stepper strong { min-width: 24px; text-align: center; }
  .plan p { margin: 0; }
  .eyebrow { color: var(--primary-text); font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.6px; }
  .kcal { margin-top: var(--gutter-xs) !important; font-size: 2.25rem; font-weight: 700; letter-spacing: -0.5px; }
  .macros { display: flex; flex-wrap: wrap; gap: 4px var(--gutter-md); margin: var(--gutter-xs) 0 var(--gutter-md) !important; font-weight: 500; }
  .train { margin-top: var(--gutter-md) !important; padding-top: var(--gutter-md); border-top: 1px solid var(--outline); }
  .plan-actions { display: grid; gap: var(--gutter-sm); }
</style>
