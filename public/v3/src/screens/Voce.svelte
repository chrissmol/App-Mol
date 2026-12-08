<script lang="ts">
  import type { User } from 'firebase/auth';
  import PageHeader from '../lib/PageHeader.svelte';
  import Icon from '../lib/Icon.svelte';
  import { setThemePref, themePref, type ThemePref } from '../lib/theme';
  import { savePet } from '../lib/data';
  import { PETS, getPet, petAvatarSrc, rememberPet } from '../../../js/utils/pet.js';
  import { logout } from '../../../js/modules/auth.js';

  let { user }: { user: User } = $props();
  let theme = $state(themePref());
  let pet = $state(getPet().id);
  let photoOk = $state(true);
  let petError = $state('');

  const THEMES: { id: ThemePref; label: string }[] = [
    { id: 'system', label: 'Automático' },
    { id: 'light', label: 'Claro' },
    { id: 'dark', label: 'Escuro' },
  ];
  const initial = $derived((user.displayName || user.email || '?').trim()[0].toUpperCase());

  function chooseTheme(id: ThemePref) { theme = id; setThemePref(id); }
  async function choosePet(id: string) {
    const previous = pet;
    pet = id; rememberPet(id); petError = '';
    try { await savePet(user.uid, id); }
    catch { pet = previous; rememberPet(previous); petError = 'Não deu para salvar o pet. Confira a internet.'; }
  }
  async function exit() { await logout(); location.replace('/pages/login.html'); }
</script>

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

<h2 class="section">Aparência</h2>
<ul class="group" role="radiogroup" aria-label="Aparência">
  {#each THEMES as item (item.id)}
    <li>
      <button class="row" type="button" role="radio" aria-checked={theme === item.id} onclick={() => chooseTheme(item.id)}>
        <span>{item.label}</span>
        <span class="trail">{theme === item.id ? '✓' : ''}</span>
      </button>
    </li>
  {/each}
</ul>

<h2 class="section">Pet</h2>
<ul class="group" role="radiogroup" aria-label="Pet">
  {#each Object.values(PETS) as item (item.id)}
    <li>
      <button class="row" type="button" role="radio" aria-checked={pet === item.id} onclick={() => choosePet(item.id)}>
        <span class="pet"><img src={petAvatarSrc(item)} alt="" width="32" height="32" />{item.name}</span>
        <span class="trail">{pet === item.id ? '✓' : ''}</span>
      </button>
    </li>
  {/each}
</ul>
{#if petError}<p class="error" role="alert">{petError}</p>{/if}

<h2 class="section">Conta</h2>
<ul class="group">
  <li><a class="row" href="/pages/configuracoes.html"><span>Mais ajustes</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>
  <li><a class="row" href="/"><span>Voltar para o Mol de sempre</span><span class="trail"><Icon name="ChevronRight" size={18} /></span></a></li>
  <li><button class="row exit" type="button" onclick={exit}><span>Sair</span><span class="trail"><Icon name="LogOut" size={18} /></span></button></li>
</ul>

<style>
  .profile { display: flex; align-items: center; gap: var(--gutter-md); }
  .profile img, .avatar { width: 64px; height: 64px; border-radius: 9999px; flex: none; object-fit: cover; }
  .avatar { display: grid; place-items: center; background: var(--primary-tint); color: var(--on-primary-tint); font-size: 1.5rem; font-weight: 600; }
  .name { margin: 0; font-weight: 600; }
  .profile .muted { margin: 0; overflow-wrap: anywhere; }
  .section { margin: var(--section) 0 var(--gutter-sm) var(--gutter-lg); font-size: 0.8125rem; font-weight: 400; color: var(--on-surface-variant); }
  .pet { display: inline-flex; align-items: center; gap: var(--gutter-md); }
  .pet img { border-radius: 9999px; }
  .exit { color: var(--error-text); }
  .error { color: var(--error-text); margin: var(--gutter-sm) var(--gutter-lg) 0; font-size: 0.8125rem; }
</style>
