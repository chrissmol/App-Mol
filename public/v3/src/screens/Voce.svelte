<script lang="ts">
  import type { User } from 'firebase/auth';
  import PageHeader from '../lib/PageHeader.svelte';
  import { modules } from '../lib/modules.svelte';
  import Icon from '../lib/Icon.svelte';
  import type { IconName } from '../lib/icons';
  import Ajustes from './ajustes/Ajustes.svelte';
  import { confirmAction } from '../lib/overlay.svelte';
  import { logout } from '../../../js/modules/auth.js';
  import { clearUserCaches } from '../../../js/utils/storage.js';
  import Sheet from '../lib/Sheet.svelte';
  import { toast } from '../lib/overlay.svelte';
  import Historico from './voce/Historico.svelte';
  import Progresso from './voce/Progresso.svelte';
  import Evolucao from './voce/Evolucao.svelte';
  import DadosPessoais from './voce/DadosPessoais.svelte';
  import { cachedProfile, countSessions, fetchProfile, fetchWeights } from './voce/data';
  import { doc, setDoc } from 'firebase/firestore';
  import brand from '@brand';
  import { getDb } from '../../../js/config/firebase-config.js';
  import { recentWeightTrend } from '../../../js/modules/dashboard-analytics.js';
  import { photoCandidates } from '../../../js/utils/avatar.js';
  import { formatWeight } from '../../../js/utils/units.js';

  let { user, path = [] }: { user: User; path?: string[] } = $props();
  let failed = $state<string[]>([]);

  const SECTIONS: { id: string; label: string; hint: string; icon: IconName }[] = [
    { id: 'aparencia', label: 'Aparência', hint: 'Tema, estilo, densidade e cards', icon: 'Palette' },
    { id: 'acessibilidade', label: 'Acessibilidade', hint: 'Contraste, texto, idioma e unidades', icon: 'Eye' },
    { id: 'experiencia', label: 'Experiência', hint: 'Pet, sons e vibração', icon: 'SlidersHorizontal' },
    { id: 'dispositivo', label: 'Dispositivo e app', hint: 'Lembretes, offline e instalar', icon: 'Smartphone' },
    { id: 'conta', label: 'Conta', hint: 'Exportar dados e excluir conta', icon: 'ShieldCheck' },
  ];
  // Molduras do avatar: liberadas por treinos concluídos (mesmas regras e campo users.avatarFrame do app atual).
  const FRAMES = [
    { id: 'plastic', label: 'Base', required: 0, color: '#AEB8B2' },
    { id: 'wood', label: 'Madeira', required: 5, color: '#8B5A2B' },
    { id: 'bronze', label: 'Bronze', required: 15, color: '#CD7F32' },
    { id: 'silver', label: 'Prata', required: 30, color: '#C3CCD2' },
    { id: 'gold', label: 'Ouro', required: 60, color: '#E1B12C' },
    { id: 'diamond', label: 'Diamante', required: 100, color: '#67E8F9' },
    { id: 'boss', label: 'Chefão', required: 0, color: '#B8860B', adminOnly: true },
  ];
  // svelte-ignore state_referenced_locally (a conta não muda com a tela aberta)
  const admin = String(user.email || '').toLowerCase() === String(brand.adminEmail).toLowerCase();
  // svelte-ignore state_referenced_locally (cache só serve para a primeira pintura)
  let profile = $state.raw<Record<string, any>>(cachedProfile(user.uid));
  const photo = $derived(photoCandidates(user, profile).find(url => !failed.includes(url)));
  let workouts = $state<number | null>(null);
  let weight = $state<number | null>(null);
  let picking = $state(false);
  const unlockedFrame = (frame: (typeof FRAMES)[number]) => (frame.adminOnly ? admin : (workouts ?? 0) >= frame.required);
  const frame = $derived.by(() => {
    const chosen = FRAMES.find(item => item.id === profile.avatarFrame);
    if (chosen && unlockedFrame(chosen)) return chosen;
    if (admin) return FRAMES.at(-1)!;
    return FRAMES.filter(item => !item.adminOnly && (workouts ?? 0) >= item.required).at(-1)!;
  });
  const showEvolution = $derived(modules.evolucao !== false);
  const back = $derived(location.hash.includes('de=treino') ? { label: 'Treino', href: '#/treino' } : location.hash.includes('de=dados') ? { label: 'Dados pessoais', href: '#/voce/dados' } : { label: 'Você', href: '#/voce' });

  $effect(() => {
    if (path.length) return;
    fetchProfile(user.uid).then(value => { profile = value; }).catch(error => console.warn('Perfil não sincronizado agora:', error.message));
    countSessions(user.uid).then(value => { workouts = value; }).catch(() => {});
    fetchWeights(user.uid).then(list => { weight = (recentWeightTrend(list) as { last?: { pesoKg: number } }).last?.pesoKg ?? null; }).catch(() => {});
  });

  async function pickFrame(id: string) {
    const previous = profile;
    profile = { ...profile, avatarFrame: id };
    picking = false;
    try { await setDoc(doc(await getDb(), 'users', user.uid), { avatarFrame: id }, { merge: true }); }
    catch (error) {
      console.warn('Moldura não salva:', (error as Error).message);
      profile = previous;
      toast('Não foi possível salvar a moldura. Tente de novo.');
    }
  }

  const initial = $derived((user.displayName || user.email || '?').trim()[0].toUpperCase());

  async function exit() {
    if (!await confirmAction({ title: 'Sair desta conta?', message: 'Você vai precisar entrar de novo para ver seus dados.', confirmText: 'Sair' })) return;
    clearUserCaches();
    await logout();
    location.replace('/v3/');
  }
</script>

{#if path[0] === 'historico'}
  <Historico uid={user.uid} {back} />
{:else if path[0] === 'progresso' || (path[0] === 'evolucao' && path[1] === 'treino')}
  <Progresso uid={user.uid} {back} />
{:else if path[0] === 'evolucao'}
  <Evolucao uid={user.uid} tab={path[1]} {back} />
{:else}
<div class="narrow">
{#if path[0] === 'ajustes' && SECTIONS.some(section => section.id === path[1])}
  <Ajustes {user} section={path[1]} label={SECTIONS.find(section => section.id === path[1])!.label} />
{:else if path[0] === 'dados'}
  <DadosPessoais uid={user.uid} {back} />
{:else}
  <PageHeader title="Você" eyebrow="" />

  <section class="card profile">
    <button class="avatar-btn" type="button" style:--frame={frame.color} class:boss={frame.id === 'boss'} aria-label="Foto do perfil, moldura {frame.label}. Trocar moldura" onclick={() => { picking = true; }}>
      <!-- Correção 10: foto da própria conta; sem foto, a inicial. -->
      {#if photo}
        <img src={photo} alt="" width="64" height="64" referrerpolicy="no-referrer" onerror={() => { failed = [...failed, photo]; }} />
      {:else}
        <span class="avatar" aria-hidden="true">{initial}</span>
      {/if}
    </button>
    <div class="who">
      <p class="name">{user.displayName || profile.name || profile.nome || 'Sem nome'}</p>
      <p class="muted">{user.email}</p>
    </div>
  </section>

  <section class="card stats">
    <div><p class="num big">{workouts ?? '—'}</p><p class="muted">treinos</p></div>
    <div><p class="num big">{Number(profile.metaSemanal) > 0 ? `${profile.metaSemanal}×` : '—'}</p><p class="muted">meta semanal</p></div>
    <div><p class="num big">{weight ? formatWeight(weight) : '—'}</p><p class="muted">{Number(profile.metaPesoKg) > 0 ? `meta ${formatWeight(profile.metaPesoKg)}` : 'peso atual'}</p></div>
  </section>

  <h2 class="section-title">Seu progresso</h2>
  <ul class="group">
    {#if showEvolution}
      <li><a class="row" href="#/voce/evolucao"><span class="icon-tile"><Icon name="Scale" size={18} /></span><span class="stack"><span>Evolução</span><small>{modules.conquistas ? 'Peso, medidas e conquistas' : 'Peso e medidas'}</small></span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>
    {/if}
    {#if modules.treino}
    <li><a class="row" href="#/voce/historico"><span class="icon-tile"><Icon name="CalendarDays" size={18} /></span><span class="stack"><span>Histórico</span><small>Todas as sessões de treino</small></span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>
    {#if modules.progresso}<li><a class="row" href="#/voce/progresso"><span class="icon-tile"><Icon name="TrendingUp" size={18} /></span><span class="stack"><span>Progresso</span><small>Meta da semana, músculos, cargas e recordes</small></span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>{/if}
    {/if}
    <li><a class="row" href="#/voce/dados"><span class="icon-tile"><Icon name="User" size={18} /></span><span class="stack"><span>Dados pessoais</span><small>Corpo, objetivo e meta diária</small></span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>
    {#if modules.conquistas}<li><button class="row" type="button" onclick={() => { picking = true; }}><span class="icon-tile"><Icon name="Frame" size={18} /></span><span class="stack"><span>Moldura do avatar</span><small>{frame.label}</small></span><span class="trail"><Icon name="ChevronRight" size={18} /></span></button></li>{/if}
    {#if admin}
      <li><a class="row" href="/pages/admin.html"><span class="icon-tile"><Icon name="ShieldCheck" size={18} /></span><span class="stack"><span>Monitoramento</span><small>Painel do administrador</small></span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>
    {/if}
  </ul>

  <h2 class="section-title">Ajustes</h2>
  <ul class="group">
    {#each SECTIONS as section (section.id)}
      <li>
        <a class="row" href="#/voce/ajustes/{section.id}">
          <span class="icon-tile"><Icon name={section.icon} size={18} /></span>
          <span class="stack"><span>{section.label}</span><small>{section.hint}</small></span>
          <span class="trail"><Icon name="ChevronRight" size={18} /></span>
        </a>
      </li>
    {/each}
  </ul>

  <!-- Como nos Ajustes do iOS: sair é uma linha sozinha, texto vermelho centralizado. -->
  <ul class="group spaced">
    <li><button class="row danger exit" type="button" onclick={exit}>Sair</button></li>
  </ul>
{/if}
</div>
{/if}

{#if picking}
  <Sheet title="Moldura do avatar" onclose={() => { picking = false; }}>
    <p class="muted intro">Liberadas conforme você conclui treinos.</p>
    <ul class="group">
      {#each FRAMES.filter(item => !item.adminOnly || admin) as item (item.id)}
        {@const open = unlockedFrame(item)}
        <li><button class="row" type="button" disabled={!open} aria-pressed={frame.id === item.id} onclick={() => pickFrame(item.id)}>
          <span class="swatch" style:--frame={item.color}></span>
          <span class="stack"><span>{item.label}</span><small>{open ? (frame.id === item.id ? 'Em uso' : 'Disponível') : `Desbloqueie com ${item.required} treinos`}</small></span>
          <span class="trail">{#if frame.id === item.id}<Icon name="Check" size={18} />{:else if !open}<Icon name="LockKeyhole" size={16} />{/if}</span>
        </button></li>
      {/each}
    </ul>
  </Sheet>
{/if}

<style>
  /* Lista de ajustes não estica no PC e na TV: fica na largura de leitura. */
  .narrow { max-width: 720px; }
  .profile { display: flex; align-items: center; gap: var(--gutter-md); }
  .avatar-btn { flex: none; padding: 3px; border: 2.5px solid var(--frame); border-radius: 9999px; background: none; cursor: pointer; box-shadow: 0 0 14px color-mix(in srgb, var(--frame) 30%, transparent); transition: transform 150ms var(--ease); }
  .avatar-btn:active { transform: scale(0.96); }
  .avatar-btn.boss { box-shadow: 0 0 0 4px rgba(225, 177, 44, 0.2), 0 0 22px rgba(184, 134, 11, 0.45); }
  .avatar-btn > * { display: block; }
  .who { min-width: 0; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gutter-sm); margin-top: var(--gutter-md); text-align: center; }
  .stats p { margin: 0; }
  .big { font-size: 1.25rem; font-weight: 700; white-space: nowrap; }
  .swatch { flex: none !important; width: 30px; height: 30px; border-radius: 9999px; border: 3px solid var(--frame); }
  .intro { margin: 0 0 var(--gutter-md); }
  .swatch + .stack { flex: 1; min-width: 0; }
  .profile img, .avatar { width: 64px; height: 64px; border-radius: 9999px; flex: none; object-fit: cover; }
  .avatar { display: grid; place-items: center; background: var(--primary-tint); color: var(--on-primary-tint); font-size: 1.375rem; font-weight: 600; }
  .name { margin: 0; font-weight: 600; }
  .profile .muted { margin: 0; overflow-wrap: anywhere; }
  .spaced { margin-top: var(--section); }
  .exit { justify-content: center; text-align: center; }
  .stats .muted { white-space: nowrap; }
</style>
