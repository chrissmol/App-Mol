<script lang="ts">
  import type { User } from 'firebase/auth';
  import PageHeader from '../lib/PageHeader.svelte';
  import Icon from '../lib/Icon.svelte';
  import type { IconName } from '../lib/icons';
  import Ajustes from './ajustes/Ajustes.svelte';
  import { confirmAction } from '../lib/overlay.svelte';
  import { logout } from '../../../js/modules/auth.js';
  import { clearUserCaches } from '../../../js/utils/storage.js';

  let { user, path = [] }: { user: User; path?: string[] } = $props();
  let photoOk = $state(true);

  const SECTIONS: { id: string; label: string; hint: string; icon: IconName }[] = [
    { id: 'aparencia', label: 'Aparência', hint: 'Tema, estilo, densidade e cards', icon: 'Palette' },
    { id: 'acessibilidade', label: 'Acessibilidade', hint: 'Contraste, texto, movimento, idioma e unidades', icon: 'Eye' },
    { id: 'experiencia', label: 'Experiência', hint: 'Pet, sons, vibração e o que aparece no app', icon: 'SlidersHorizontal' },
    { id: 'dispositivo', label: 'Dispositivo e app', hint: 'Offline, lembretes, instalar e atualizar', icon: 'Smartphone' },
    { id: 'conta', label: 'Conta', hint: 'Exportar dados, termos e excluir conta', icon: 'ShieldCheck' },
  ];
  const initial = $derived((user.displayName || user.email || '?').trim()[0].toUpperCase());

  async function exit() {
    if (!await confirmAction({ title: 'Sair desta conta?', message: 'Você vai precisar entrar de novo para ver seus dados.', confirmText: 'Sair' })) return;
    clearUserCaches();
    await logout();
    location.replace('/pages/login.html');
  }
</script>

<div class="narrow">
{#if path[0] === 'ajustes' && SECTIONS.some(section => section.id === path[1])}
  <Ajustes {user} section={path[1]} label={SECTIONS.find(section => section.id === path[1])!.label} />
{:else}
  <PageHeader title="Você" eyebrow="" />

  <section class="card profile">
    <!-- Correção 10: foto da própria conta; sem foto, a inicial. -->
    {#if user.photoURL && photoOk}
      <img src={user.photoURL} alt="" width="64" height="64" referrerpolicy="no-referrer" onerror={() => { photoOk = false; }} />
    {:else}
      <span class="avatar" aria-hidden="true">{initial}</span>
    {/if}
    <div>
      <p class="name">{user.displayName || 'Sem nome'}</p>
      <p class="muted">{user.email}</p>
    </div>
  </section>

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

  <ul class="group spaced">
    <li><a class="row" href="/"><span>Voltar para o Mol de sempre</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>
    <li><button class="row danger" type="button" onclick={exit}><span>Sair</span><span class="trail"><Icon name="LogOut" size={18} /></span></button></li>
  </ul>
{/if}
</div>

<style>
  /* Lista de ajustes não estica no PC e na TV: fica na largura de leitura. */
  .narrow { max-width: 720px; }
  .profile { display: flex; align-items: center; gap: var(--gutter-md); }
  .profile img, .avatar { width: 64px; height: 64px; border-radius: 9999px; flex: none; object-fit: cover; }
  .avatar { display: grid; place-items: center; background: var(--primary-tint); color: var(--on-primary-tint); font-size: 1.5rem; font-weight: 600; }
  .name { margin: 0; font-weight: 600; }
  .profile .muted { margin: 0; overflow-wrap: anywhere; }
  .spaced { margin-top: var(--section); }
</style>
