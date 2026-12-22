<script lang="ts">
  import { locale } from '../../../../js/utils/language-preference.js';
  import { doc, setDoc } from 'firebase/firestore';
  import { toast } from '../../lib/overlay.svelte';
  import { saveOnline } from '../../../../js/utils/timeout.js';
  import { clearCaches, fetchProfile } from './data';
  import { getDb } from '../../../../js/config/firebase-config.js';
  import { dateFrom } from '../../../../js/modules/evolution-analytics.js';
  import { decimalText, formatLength, fromDisplayLength, lengthUnit, toDisplayLength } from '../../../../js/utils/units.js';

  let { uid, profile, onchange }: { uid: string; profile: Record<string, any>; onchange: () => Promise<void> } = $props();

  const FIELDS = [['waist', 'Cintura'], ['chest', 'Peito'], ['arm', 'Braço'], ['hip', 'Quadril']] as const;
  type Key = (typeof FIELDS)[number][0];
  type Entry = { registradoEm: string } & Partial<Record<Key, number>>;

  const measure = (value: unknown) => { const n = Number(String(value ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 20 && n <= 250 ? n : null; };
  const entries = (source: Record<string, any>) => ((Array.isArray(source.medidasHistorico) ? source.medidasHistorico : []) as Entry[])
    .filter(item => { const date = dateFrom(item?.registradoEm); return item && typeof item === 'object' && date && date.getTime() <= Date.now() + 5 * 60_000 && FIELDS.some(([key]) => measure(item[key]) !== null); })
    .sort((a, b) => dateFrom(a.registradoEm)!.getTime() - dateFrom(b.registradoEm)!.getTime());
  const history = $derived(entries(profile));
  const lastOf = (key: Key) => [...history].reverse().map(item => measure(item[key])).find(value => value !== null) ?? null;

  // svelte-ignore state_referenced_locally (campos começam com a última medida; depois são do usuário)
  let values = $state<Record<Key, string>>(Object.fromEntries(FIELDS.map(([key]) => [key, decimalText(toDisplayLength(lastOf(key) ?? ''))])) as Record<Key, string>);
  let saving = $state(false);

  const changes = $derived(FIELDS.map(([key, label]) => {
    const first = history.map(item => measure(item[key])).find(value => value !== null);
    const last = lastOf(key);
    return first == null || last == null ? null : `${label}: ${formatLength(last - first, { signDisplay: 'always' })}`;
  }).filter(Boolean));

  async function save(event: SubmitEvent) {
    event.preventDefault();
    const entered = FIELDS.filter(([key]) => String(values[key]).trim() !== '');
    if (!entered.length) return toast('Preencha pelo menos uma medida.');
    const record: Entry = { registradoEm: new Date().toISOString() };
    for (const [key] of entered) {
      const value = measure(fromDisplayLength(values[key]));
      if (value === null) return toast('As medidas devem estar entre 20 e 250 cm.');
      record[key] = value;
    }
    saving = true;
    try {
      // Parte da lista da conta, não da tela: outro aparelho pode ter registrado depois.
      const saved = entries(await fetchProfile(uid));
      const reference = doc(await getDb(), 'users', uid);
      await saveOnline(() => setDoc(reference, { medidasHistorico: [...saved, record].slice(-500) }, { merge: true }));
      clearCaches(uid);
      await onchange();
      toast('Medidas registradas.');
    } catch { toast('Não foi possível registrar as medidas.'); }
    finally { saving = false; }
  }
</script>

<div class="layout">
  <form onsubmit={save}>
    <ul class="group">
      {#each FIELDS as [key, label] (key)}
        <li><label class="row">
          <span>{label}</span>
          <input class="inline num" inputmode="decimal" placeholder="–" bind:value={values[key]} autocomplete="off" />
          <span class="unit">{lengthUnit()}</span>
        </label></li>
      {/each}
    </ul>
    <p class="section-note">{changes.length ? `Desde a primeira medição: ${changes.join(' · ')}.` : 'Registre uma primeira medida para acompanhar as mudanças.'}</p>
    <button class="btn-primary save" type="submit" disabled={saving}>{saving ? 'Salvando…' : 'Registrar medidas'}</button>
  </form>

  {#if history.length}
    <div>
      <h2 class="section-title first">Últimos registros</h2>
      <ul class="group">
        {#each history.slice(-5).reverse() as record, index (index)}
          <li><div class="row static"><span class="stack">
            <span>{dateFrom(record.registradoEm)?.toLocaleDateString(locale()) || 'Data não informada'}</span>
            <small class="num">{FIELDS.map(([key, label]) => (measure(record[key]) !== null ? `${label} ${formatLength(measure(record[key]))}` : null)).filter(Boolean).join(' · ')}</small>
          </span></div></li>
        {/each}
      </ul>
    </div>
  {/if}
</div>

<style>
  .layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--gutter-lg); align-content: start; }
  .unit { flex: none; color: var(--on-surface-variant); }
  .save { margin-top: var(--gutter-lg); }
  .first { margin-top: 0; }
  .static { cursor: default; }
  @media (min-width: 1024px) { .layout { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; } }
</style>
