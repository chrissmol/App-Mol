<script lang="ts">
  // Entrada do Mol novo: Google, e-mail e senha, link por e-mail. Mesmas regras do login atual
  // (consentimento LGPD, limites de tentativa no auth.js, perfil inicial criado só se faltar).
  import Icon from '../../lib/Icon.svelte';
  import { openLegal } from '../../lib/overlay.svelte';
  import brand from '@brand';
  import { ensureUserProfile, finishEmailLink, getGoogleRedirectUser, isEmailLink, loginWithEmail, loginWithGoogleRedirect, registerWithEmail, resetPassword, sendEmailLink } from '../../../../js/modules/auth.js';
  import { authErrorMessage, withTimeout } from '../../../../js/modules/login-utils.js';

  const CONSENT_KEY = 'mol-consent-at';
  const LAST_EMAIL_KEY = 'mol-last-email';
  const EMAIL_LINK_KEY = 'mol-email-link-pending';
  const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key: string, value: string) => { try { if (value) localStorage.setItem(key, value); else localStorage.removeItem(key); } catch { /* armazenamento bloqueado */ } };

  let consent = $state(Boolean(read(CONSENT_KEY)));
  let register = $state(false);
  let name = $state('');
  let email = $state(read(LAST_EMAIL_KEY) || '');
  let password = $state('');
  let showPassword = $state(false);
  let busy = $state<'' | 'google' | 'email' | 'link'>('');
  let message = $state<{ text: string; ok?: boolean } | null>(null);
  let consentBox = $state<HTMLInputElement>();

  const fail = (text: string) => { message = { text }; };
  // Consentimento específico (LGPD art. 11): sem a caixa marcada nenhum caminho de entrada segue.
  function hasConsent() {
    if (!consent) { fail('Marque a caixa de concordância para continuar.'); consentBox?.focus(); return false; }
    write(CONSENT_KEY, new Date().toISOString());
    return true;
  }
  // O perfil inicial pode falhar sem desfazer a entrada; o Mol tenta de novo no próximo acesso.
  const prepare = (user: unknown) => withTimeout(ensureUserProfile(user), 8000).catch((error: Error) => console.warn('Perfil inicial será preparado depois:', error.message));

  async function google() {
    if (busy || !hasConsent()) return;
    busy = 'google'; message = null;
    try { await loginWithGoogleRedirect(); }
    catch (error) {
      console.error('[Mol] Erro no login com Google:', error);
      fail((error as { code?: string })?.code === 'auth/timeout' ? 'O login demorou demais. Confira sua conexão e tente de novo.' : authErrorMessage(error));
      busy = '';
    }
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (busy || !hasConsent()) return;
    busy = 'email'; message = null;
    write(LAST_EMAIL_KEY, email.trim());
    try {
      const user = register ? await registerWithEmail(email.trim(), password, name.trim()) : await loginWithEmail(email.trim(), password);
      await prepare(user);
    } catch (error) {
      console.error('[Mol] Erro no login com e-mail:', error);
      fail(authErrorMessage(error));
      busy = '';
    }
  }

  async function forgot() {
    if (!email.trim()) return fail('Digite seu e-mail para receber o link de redefinição.');
    message = null;
    try { await resetPassword(email.trim()); message = { text: 'Enviamos um link de redefinição para o seu e-mail.', ok: true }; }
    catch (error) { fail(authErrorMessage(error)); }
  }

  async function link() {
    if (isEmailLink()) return finishLink();
    if (!hasConsent()) return;
    if (!email.trim()) return fail('Digite seu e-mail para receber o link de acesso.');
    busy = 'link'; message = null;
    try {
      await sendEmailLink(email.trim(), `${location.origin}/v3/`);
      write(EMAIL_LINK_KEY, email.trim());
      write(LAST_EMAIL_KEY, email.trim());
      message = { text: 'Enviamos um link de acesso para o seu e-mail. Abra-o neste aparelho.', ok: true };
    } catch (error) {
      fail((error as { code?: string })?.code === 'auth/operation-not-allowed' ? 'O acesso por link ainda não está disponível.' : authErrorMessage(error));
    } finally { busy = ''; }
  }

  async function finishLink() {
    if (!isEmailLink()) return;
    const address = email.trim() || read(EMAIL_LINK_KEY);
    if (!address) return fail('Digite o e-mail que recebeu o link e toque em "Entrar com link por e-mail".');
    try { const user = await finishEmailLink(address); write(EMAIL_LINK_KEY, ''); await prepare(user); }
    catch (error) { fail(authErrorMessage(error)); }
  }

  $effect(() => {
    // Volta do Google (redirecionamento) e link por e-mail aberto neste aparelho.
    withTimeout(getGoogleRedirectUser(), 12000).then(user => user && prepare(user)).catch((error: unknown) => {
      console.error('[Mol] Erro no retorno do login com Google:', error);
      fail(authErrorMessage(error));
    });
    void finishLink();
  });
</script>

<main class="login">
  <div class="panel">
    <header>
      <img src="/assets/mol-mark.svg" alt="" width="64" height="64" />
      <h1>{brand.name}</h1>
      <p class="muted">Treino, dieta e evolução em um só lugar.</p>
    </header>

    <!-- Concordância antes dos botões: o aviso de "marque a caixa" aparece logo abaixo dela. -->
    <label class="consent">
      <input bind:this={consentBox} type="checkbox" bind:checked={consent} />
      <span>Li e concordo com os <button type="button" class="legal" onclick={event => { event.preventDefault(); openLegal('terms'); }}>Termos de Uso</button> e a <button type="button" class="legal" onclick={event => { event.preventDefault(); openLegal('privacy'); }}>Política de Privacidade</button>. Autorizo o tratamento dos meus dados de saúde (treino, alimentação, medidas e fotos) e o envio das minhas mensagens ao assistente (Google Gemini) para o funcionamento do app.</span>
    </label>

    {#if message}
      <p class="message" class:ok={message.ok} role={message.ok ? 'status' : 'alert'}><Icon name={message.ok ? 'CircleCheck' : 'Info'} size={18} />{message.text}</p>
    {/if}

    <button class="google" type="button" disabled={busy !== ''} aria-busy={busy === 'google'} onclick={google}>
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.2 5.6c4.2-3.9 7.1-9.6 7.1-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.8 2.4-8.7 2.4-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
      {busy === 'google' ? 'Abrindo o Google…' : 'Continuar com Google'}
    </button>

    <p class="divider"><span>ou com e-mail</span></p>

    <form onsubmit={submit}>
      <ul class="group">
        {#if register}
          <li><label class="row"><span class="sr-only">Nome</span><input class="inline left" bind:value={name} required autocomplete="name" placeholder="Nome" maxlength="80" /></label></li>
        {/if}
        <li><label class="row"><span class="sr-only">E-mail</span><input class="inline left" type="email" bind:value={email} required autocomplete="email" placeholder="E-mail" inputmode="email" /></label></li>
        <li><label class="row"><span class="sr-only">Senha</span>
          <input class="inline left" type={showPassword ? 'text' : 'password'} bind:value={password} required minlength="6" autocomplete={register ? 'new-password' : 'current-password'} placeholder="Senha" />
          <button class="eye" type="button" aria-pressed={showPassword} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} onclick={() => { showPassword = !showPassword; }}><Icon name="Eye" size={20} /></button>
        </label></li>
      </ul>
      <button class="btn-primary" type="submit" disabled={busy !== ''}>{busy === 'email' ? 'Aguarde…' : register ? 'Criar conta' : 'Entrar'}</button>
    </form>

    <div class="links">
      <button class="btn-text" type="button" onclick={() => { register = !register; message = null; }}>{register ? 'Já tenho conta' : 'Criar conta'}</button>
      {#if !register}<button class="btn-text" type="button" onclick={forgot}>Esqueci a senha</button>{/if}
    </div>
    <button class="btn-text center" type="button" disabled={busy !== ''} onclick={link}>{busy === 'link' ? 'Enviando…' : 'Entrar com link por e-mail, sem senha'}</button>

  </div>
</main>

<style>
  .login { min-height: 100dvh; display: grid; place-items: center; padding: calc(var(--gutter-xl) + env(safe-area-inset-top)) var(--gutter-lg) calc(var(--gutter-xl) + env(safe-area-inset-bottom)); animation: rise 420ms var(--ease-sheet); }
  @keyframes rise { from { opacity: 0; transform: translateY(16px); } }
  .panel { width: 100%; max-width: 400px; display: grid; gap: var(--gutter-lg); }
  header { display: grid; justify-items: center; gap: var(--gutter-xs); text-align: center; }
  header img { border-radius: 16px; margin-bottom: var(--gutter-sm); }
  h1 { margin: 0; font-size: 2.125rem; font-weight: 700; letter-spacing: -0.5px; }
  header p { margin: 0; font-size: 1rem; }
  .message { display: flex; gap: var(--gutter-sm); align-items: flex-start; margin: 0; padding: var(--gutter-md); border-radius: var(--r); background: var(--card); color: var(--error-text); font-size: 0.9375rem; }
  .message.ok { color: var(--primary-text); }
  .message :global(svg) { flex: none; margin-top: 1px; }
  .google { display: flex; align-items: center; justify-content: center; gap: var(--gutter-sm); min-height: 50px; border: 1px solid var(--outline); border-radius: var(--r); background: #FFFFFF; color: #1F1F1F; font-weight: 600; cursor: pointer; transition: transform 150ms var(--ease); }
  .google:active { transform: scale(0.98); }
  .google:disabled { opacity: 0.7; cursor: default; }
  .divider { display: flex; align-items: center; gap: var(--gutter-md); margin: 0; color: var(--on-surface-variant); font-size: 0.8125rem; }
  .divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--outline); }
  form { display: grid; gap: var(--gutter-md); }
  .eye { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border: 0; background: none; color: var(--on-surface-variant); cursor: pointer; }
  .eye[aria-pressed='true'] { color: var(--primary-text); }
  .links { display: flex; justify-content: space-between; margin-top: calc(-1 * var(--gutter-sm)); }
  .center { justify-self: center; margin-top: calc(-1 * var(--gutter-md)); }
  .consent { display: flex; gap: var(--gutter-sm); align-items: flex-start; font-size: 0.8125rem; line-height: 1.125rem; color: var(--on-surface-variant); cursor: pointer; }
  .consent input { flex: none; width: 22px; height: 22px; margin: 0; accent-color: var(--primary); }
  .legal { padding: 0; border: 0; background: none; color: var(--primary-text); font: inherit; text-decoration: underline; cursor: pointer; }
</style>
