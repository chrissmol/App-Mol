<script lang="ts">
  import { addDoc, collection, deleteDoc, doc, serverTimestamp, Timestamp, updateDoc, writeBatch } from 'firebase/firestore';
  import Icon from '../../lib/Icon.svelte';
  import Sheet from '../../lib/Sheet.svelte';
  import { confirmAction, toast } from '../../lib/overlay.svelte';
  import { clearCaches, type Doc } from './data';
  import { getDb } from '../../../../js/config/firebase-config.js';
  import { dateFrom, sevenDayAverage } from '../../../../js/modules/evolution-analytics.js';
  import { newDailyWeights, readHealthWeights } from '../../../../js/modules/apple-health.js';
  import { formatWeight, fromDisplayWeight, toDisplayWeight, weightUnit } from '../../../../js/utils/units.js';

  let { uid, profile, weights, onchange }: { uid: string; profile: Record<string, any>; weights: Doc[]; onchange: () => Promise<void> } = $props();

  let input = $state('');
  let saving = $state(false);
  let importing = $state(false);
  let editing = $state<Doc | null>(null);
  let editValue = $state('');
  let showAll = $state(false);
  let file = $state<HTMLInputElement>();

  const now = new Date();
  const ordered = $derived(weights
    .map(item => ({ ...item, date: dateFrom(item.registradoEm) as Date | null, kg: Number(item.pesoKg) }))
    .filter(item => Number.isFinite(item.kg) && item.kg >= 20 && item.kg <= 400 && item.date && item.date <= now)
    .sort((a, b) => a.date!.getTime() - b.date!.getTime()));
  const last = $derived(ordered.at(-1));
  const first = $derived(ordered[0]);
  const target = $derived(Number(profile.metaPesoKg));
  const hasTarget = $derived(Number.isFinite(target) && target >= 20 && target <= 400);
  const kg1 = (value: number) => formatWeight(value, { maximumFractionDigits: 1 });

  // Gráfico: últimos 12 registros em barras, média de 7 dias em linha e a meta tracejada.
  const chart = $derived.by(() => {
    const points = ordered.map(item => ({ date: item.date!, kg: item.kg }));
    const averages = (sevenDayAverage(points) as number[]).slice(-12);
    const values = points.slice(-12).map(point => point.kg);
    if (values.length < 2) return null;
    const scale = [...values, ...averages, ...(hasTarget ? [target] : [])];
    const low = Math.min(...scale) - 0.5; const high = Math.max(...scale) + 0.5;
    const y = (value: number) => 38 - ((value - low) / (high - low)) * 36;
    const step = 100 / values.length;
    return { values, averages, y, step, line: averages.map((value, index) => `${index * step + step / 2},${y(value)}`).join(' ') };
  });

  const body = $derived.by(() => {
    if (!last || !hasTarget) return { status: 'Sem meta', text: 'Registre o peso e uma meta em Dados pessoais para ver sua trajetória.' };
    const difference = target - last.kg;
    if (Math.abs(difference) < 0.1) return { status: 'Meta atingida', text: 'Você chegou à meta de peso registrada.' };
    const height = Number(profile.alturaCm);
    const bmi = height > 0 ? last.kg / ((height / 100) ** 2) : null;
    return { status: kg1(Math.abs(difference)), text: `${difference > 0 ? 'Faltam' : 'Você está'} ${kg1(Math.abs(difference))} ${difference > 0 ? 'para chegar à meta.' : 'além da meta.'}${bmi ? ` IMC atual: ${bmi.toFixed(1).replace('.', ',')}.` : ''}` };
  });

  const valid = (value: unknown) => { const kg = Number(fromDisplayWeight(value)); return Number.isFinite(kg) && kg >= 20 && kg <= 400 ? kg : null; };

  async function save(event: SubmitEvent) {
    event.preventDefault();
    const kg = valid(input);
    if (kg === null) return toast('Informe um peso entre 20 e 400 kg.');
    saving = true;
    try {
      await addDoc(collection(await getDb(), 'pesos'), { userId: uid, pesoKg: kg, registradoEm: serverTimestamp() });
      input = '';
      clearCaches(uid);
      await onchange();
      toast('Peso registrado.');
    } catch { toast('Não foi possível registrar o peso.'); }
    finally { saving = false; }
  }

  function edit(item: Doc) { editing = item; editValue = String(toDisplayWeight(item.pesoKg ?? '')).replace('.', ','); }
  async function saveEdit() {
    const kg = valid(editValue);
    if (kg === null) return toast('Informe um peso entre 20 e 400 kg.');
    const id = editing!.id;
    editing = null;
    try { await updateDoc(doc(await getDb(), 'pesos', id), { pesoKg: kg }); clearCaches(uid); await onchange(); toast('Peso atualizado.'); }
    catch { toast('Não foi possível atualizar o peso.'); }
  }
  async function remove(item: Doc) {
    if (!await confirmAction({ title: 'Excluir este peso?', message: 'O registro sai do histórico e dos comparativos.', confirmText: 'Excluir', danger: true })) return;
    try { await deleteDoc(doc(await getDb(), 'pesos', item.id)); clearCaches(uid); await onchange(); toast('Peso removido.'); }
    catch { toast('Não foi possível remover o peso.'); }
  }

  async function importHealth(event: Event) {
    const target = event.currentTarget as HTMLInputElement;
    const picked = target.files?.[0];
    target.value = '';
    if (!picked) return;
    importing = true;
    try {
      const found = newDailyWeights(await readHealthWeights(picked), weights.map(item => dateFrom(item.registradoEm))) as { pesoKg: number; date: Date }[];
      if (!found.length) { toast('Nenhum peso novo no arquivo do Saúde.'); return; }
      const db = await getDb();
      // Lotes de 400: o Firestore aceita até 500 gravações por lote.
      for (let i = 0; i < found.length; i += 400) {
        const batch = writeBatch(db);
        found.slice(i, i + 400).forEach(item => batch.set(doc(collection(db, 'pesos')), { userId: uid, pesoKg: item.pesoKg, registradoEm: Timestamp.fromDate(item.date) }));
        await batch.commit();
      }
      clearCaches(uid);
      await onchange();
      toast(`Pesos importados do Apple Saúde: ${found.length}`);
    } catch (error) {
      const message = (error as Error)?.message || '';
      toast(message.includes('export.xml') || message.includes('.zip') ? message : 'Não foi possível ler o arquivo do Saúde.');
    } finally { importing = false; }
  }
</script>

<div class="layout">
  <div class="col">
    <section class="card now">
      <p class="muted">Peso atual</p>
      <p class="big num">{last ? formatWeight(last.kg) : `— ${weightUnit()}`}</p>
      <p class="muted">{ordered.length > 1 ? `${formatWeight(last!.kg - first!.kg, { signDisplay: 'always', maximumFractionDigits: 1 })} desde o primeiro registro.` : 'Registre o primeiro peso para acompanhar.'}</p>
      <form class="add" onsubmit={save}>
        <label class="field-box"><span class="sr-only">Peso em {weightUnit()}</span>
          <input inputmode="decimal" placeholder="Novo peso" bind:value={input} autocomplete="off" /><span class="unit">{weightUnit()}</span>
        </label>
        <button class="btn-primary" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Registrar'}</button>
      </form>
    </section>

    <section class="card">
      <h2>Tendência</h2>
      {#if chart}
        <svg class="trend" viewBox="0 0 100 40" preserveAspectRatio="none" role="img"
          aria-label="Peso de {kg1(chart.values[0])} para {kg1(chart.values.at(-1)!)} em {chart.values.length} registros. Média de 7 dias: {kg1(chart.averages.at(-1)!)}{hasTarget ? `. Meta: ${kg1(target)}` : ''}.">
          {#each chart.values as value, index (index)}
            <rect x={index * chart.step + chart.step * 0.15} y={chart.y(value)} width={chart.step * 0.7} height={40 - chart.y(value)} rx="1"><title>{kg1(value)}</title></rect>
          {/each}
          {#if hasTarget}<line class="goal" x1="0" x2="100" y1={chart.y(target)} y2={chart.y(target)} vector-effect="non-scaling-stroke" />{/if}
          <polyline points={chart.line} vector-effect="non-scaling-stroke" />
        </svg>
        <p class="muted">Barras: registros. Linha: média de 7 dias ({kg1(chart.averages.at(-1)!)}).{hasTarget ? ` Tracejado: meta (${kg1(target)}).` : ''}</p>
      {:else}
        <p class="muted">O gráfico aparece depois de 2 registros de peso.</p>
      {/if}
    </section>

    <section class="card">
      <div class="title-row"><h2>Peso e meta</h2><span class="pill">{body.status}</span></div>
      <div class="trio">
        <div><p class="muted">Início</p><p class="num strong">{first ? formatWeight(first.kg) : '—'}</p></div>
        <div><p class="muted">Atual</p><p class="num strong">{last ? formatWeight(last.kg) : '—'}</p></div>
        <div><p class="muted">Meta</p><p class="num strong">{hasTarget ? formatWeight(target) : '—'}</p></div>
      </div>
      <p class="muted">{body.text}</p>
    </section>
  </div>

  <div class="col">
    <h2 class="section-title first">Histórico de peso</h2>
    {#if ordered.length}
      <ul class="group">
        {#each [...ordered].reverse().slice(0, showAll ? undefined : 10) as item (item.id)}
          <!-- Toque na linha edita; excluir fica dentro da folha (sem lápis e lixeira vermelha em toda linha). -->
          <li><button class="row" type="button" aria-label="Editar peso de {item.date!.toLocaleDateString('pt-BR')}: {formatWeight(item.kg)}" onclick={() => edit(item)}>
            <span class="stack"><span class="num">{formatWeight(item.kg)}</span><small>{item.date!.toLocaleDateString('pt-BR')}</small></span>
            <span class="trail"><Icon name="ChevronRight" size={18} /></span>
          </button></li>
        {/each}
      </ul>
      {#if ordered.length > 10}<button class="btn-text full" type="button" onclick={() => { showAll = !showAll; }}>{showAll ? 'Mostrar menos' : `Mostrar todos (${ordered.length})`}</button>{/if}
    {:else}
      <div class="card empty-state"><span class="icon-tile"><Icon name="Scale" size={22} /></span><strong>Sem registros ainda</strong><p>Registre seu peso acima para acompanhar a evolução.</p></div>
    {/if}

    <h2 class="section-title">Apple Saúde</h2>
    <ul class="group">
      <li><button class="row" type="button" disabled={importing} onclick={() => file?.click()}>
        <span class="icon-tile"><Icon name="HeartPulse" size={18} /></span>
        <span class="stack"><span>{importing ? 'Importando…' : 'Importar do Apple Saúde'}</span><small>No iPhone: Saúde › sua foto › Exportar todos os dados de saúde.</small></span>
        <span class="trail"><Icon name="ChevronRight" size={18} /></span>
      </button></li>
    </ul>
    <input bind:this={file} class="sr-only" type="file" accept=".zip,.xml" aria-label="Arquivo exportado do app Saúde" tabindex="-1" onchange={importHealth} />
  </div>
</div>

{#if editing}
  <Sheet title="Editar peso" onclose={() => { editing = null; }}>
    {#snippet action()}<button class="btn-text" type="button" onclick={saveEdit}>Salvar</button>{/snippet}
    <ul class="group">
      <li><div class="row static"><label for="edit-weight">Peso ({weightUnit()})</label><!-- svelte-ignore a11y_autofocus (folha aberta só para isso) --><input id="edit-weight" class="inline" inputmode="decimal" bind:value={editValue} autofocus onkeydown={event => event.key === 'Enter' && saveEdit()} /></div></li>
    </ul>
    <ul class="group spaced"><li><button class="row danger center-row" type="button" onclick={() => { const item = editing!; editing = null; void remove(item); }}>Excluir este registro</button></li></ul>
  </Sheet>
{/if}

<style>
  .layout, .col { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--gutter-lg); align-content: start; }
  .now p { margin: 0; }
  .big { font-size: 2.5rem; font-weight: 700; letter-spacing: -0.5px; line-height: 3rem; }
  .add { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--gutter-sm); margin-top: var(--gutter-lg); }
  .add .btn-primary { width: auto; }
  .field-box { min-width: 0; display: flex; align-items: center; min-height: 50px; padding: 0 var(--gutter-md); border-radius: var(--r); background: var(--surface); border: 1px solid var(--outline); }
  .field-box input { flex: 1; min-width: 0; width: 100%; min-height: 48px; border: 0; background: none; color: var(--on-surface); font-size: 1.0625rem; outline-offset: 0; }
  .unit { color: var(--on-surface-variant); }
  .trend { display: block; width: 100%; height: 120px; margin-bottom: var(--gutter-sm); color: var(--primary-text); }
  .trend rect { fill: currentColor; fill-opacity: 0.25; }
  .trend polyline { fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
  .trend .goal { stroke: var(--on-surface-variant); stroke-dasharray: 3 3; }
  .title-row { display: flex; align-items: center; justify-content: space-between; gap: var(--gutter-sm); }
  .title-row h2 { margin: 0; }
  .pill { padding: 4px 10px; border-radius: 9999px; background: var(--primary-tint); color: var(--on-primary-tint); font-size: 0.8125rem; font-weight: 600; white-space: nowrap; }
  .trio { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gutter-sm); margin: var(--gutter-md) 0; text-align: center; }
  .trio p { margin: 0; }
  .strong { font-weight: 600; font-size: 1.0625rem; }
  .first { margin-top: 0; }
  .static { cursor: default; }
  .spaced { margin-top: var(--gutter-xl); }
  .center-row { justify-content: center; }
  .full { width: 100%; justify-content: center; }
  @media (min-width: 1024px) { .layout { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } }
</style>
