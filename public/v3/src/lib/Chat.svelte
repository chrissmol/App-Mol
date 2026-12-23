<script lang="ts">
  // Chat do assistente no Mol novo: mesma lógica do app atual (Gemini, ferramentas, propostas que só
  // gravam ao tocar em Confirmar, memória e conversa salva na conta). Só a tela é nova.
  import { tick } from 'svelte';
  import Icon from './Icon.svelte';
  import { locale, tr } from '../../../js/utils/language-preference.js';
  import { toast } from './overlay.svelte';
  import { auth, getDb } from '../../../js/config/firebase-config.js';
  import { clearCaches } from '../screens/voce/data';
  import { createGeminiSend, describeAssistantError } from '../../../js/config/assistant-gemini.js';
  import { ASSISTANT_SYSTEM_INSTRUCTION, ASSISTANT_TOOL_DECLARATIONS, MAX_MESSAGE_CHARS, createAssistantTools, languageInstruction, memoryInstruction, runAssistantTurn, summarizeProposal } from '../../../js/modules/assistant.js';
  import { ASSISTANT_FILE_ACCEPT, fileToPart, readExcelInBrowser } from '../../../js/modules/assistant-files.js';
  import { formatAssistantText } from '../../../js/utils/assistant-chat.js';
  import { getLocalItem, setLocalItem } from '../../../js/utils/storage.js';
  import { chatPetState, getPet, personaInstruction, petImageSrc } from '../../../js/utils/pet.js';

  let { context = '', intro = '', suggestions = [], persist = false, pickFile = '', autofocus = false, initial = '', page = false, ondatachanged }: {
    initial?: string; page?: boolean; context?: string; intro?: string; suggestions?: string[]; persist?: boolean; pickFile?: string; autofocus?: boolean; ondatachanged?: (tipo: string) => void;
  } = $props();

  type Summary = { titulo: string; resumo?: string; antes: string[]; depois: string[]; totais?: { antes?: string; depois?: string } };
  type Msg =
    | { id: number; role: 'user'; text: string; file?: string }
    | { id: number; role: 'assistant'; text: string; typing?: boolean; pet?: string; sources?: { url: string; titulo?: string; fonte?: string }[] }
    | { id: number; role: 'error'; text: string; request: { message: string; attachment: Attachment } }
    | { id: number; role: 'proposal'; summary: Summary; status: 'open' | 'saving' | 'saved' | 'discarded' | 'undone' };
  type Attachment = { file: File; name: string } | null;
  type Turn = { role: 'user' | 'assistant'; text: string };

  const NOTICE_KEY = 'mol-assistant-notice-v1';
  const pet = getPet();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let messages = $state<Msg[]>([]);
  let text = $state('');
  let attachment = $state<Attachment>(null);
  let busy = $state(false);
  let notice = $state(!getLocalItem(NOTICE_KEY));
  let input = $state<HTMLTextAreaElement>();
  let fileInput = $state<HTMLInputElement>();
  let list = $state<HTMLOListElement>();
  let nextId = 0;
  let history: Turn[] = [];
  // Objetos dos módulos js/ (Gemini e Firestore).
  let sendPromise: Promise<any> | null = null;
  let storePromise: Promise<any> | null = null;
  const proposals = new Map<number, { proposal: { tipo: string }; store: any; undo?: () => Promise<void> }>();
  let historyReady: Promise<unknown> = Promise.resolve();

  function getStore() {
    storePromise ||= (async () => {
      const user = auth.currentUser;
      if (!user) throw new Error('Entre na sua conta para usar o assistente.');
      const { createAssistantStore } = await import('../../../js/modules/assistant-store.js');
      const { createAssistantHistory } = await import('../../../js/modules/assistant-history.js');
      const db = await getDb();
      return { ...createAssistantStore(db, user.uid), history: createAssistantHistory(db, user.uid) };
    })();
    return storePromise;
  }

  function getSend() {
    sendPromise ||= (async () => {
      // Preferências guardadas entram na instrução; sem elas a conversa segue normal.
      const memory = await getStore().then(store => store.loadMemory()).catch(() => []);
      const base = ASSISTANT_SYSTEM_INSTRUCTION + personaInstruction(pet) + memoryInstruction(memory) + languageInstruction(locale());
      const send = await createGeminiSend({ systemInstruction: context ? `${base}\n\nCONTEXTO DA TELA: ${context}` : base, toolDeclarations: ASSISTANT_TOOL_DECLARATIONS, modelName: undefined });
      await historyReady;
      send.seed?.(history);
      return send;
    })().catch(error => { sendPromise = null; throw error; });
    return sendPromise;
  }

  async function scrollToEnd() {
    await tick();
    list?.lastElementChild?.scrollIntoView?.({ block: 'end', behavior: reduce ? 'auto' : 'smooth' });
  }
  // Omit em união perde os campos de cada tipo; aqui basta qualquer mensagem sem id.
  type NewMsg = Msg extends infer M ? (M extends Msg ? Omit<M, 'id'> : never) : never;
  function push(message: NewMsg) {
    const id = ++nextId;
    messages.push({ ...message, id } as Msg);
    void scrollToEnd();
    return id;
  }
  const find = (id: number) => messages.find(item => item.id === id);
  function update(id: number, value: Partial<Msg>) { const item = find(id); if (item) Object.assign(item, value); }

  async function addProposal(proposal: { tipo: string }, store: any) {
    let current = {};
    try {
      if (proposal.tipo === 'dieta') current = await store.loadDiet();
      if (proposal.tipo === 'rotina') current = { routines: await store.loadRoutines() };
    } catch { /* sem o "antes" o cartão ainda mostra o "depois" */ }
    const id = push({ role: 'proposal', summary: summarizeProposal(proposal, current) as Summary, status: 'open' });
    proposals.set(id, { proposal, store });
  }

  async function confirm(id: number) {
    const entry = proposals.get(id)!;
    update(id, { status: 'saving' });
    try {
      entry.undo = await entry.store.applyProposal(entry.proposal);
      clearCaches(auth.currentUser!.uid);
      ondatachanged?.(entry.proposal.tipo);
      update(id, { status: 'saved' });
      toast('Alteração salva.');
    } catch (error) {
      console.error('[Mol] Proposta não salva:', error);
      update(id, { status: 'open' });
      toast((error as { code?: string })?.code === 'permission-denied' ? 'Os dados passam dos limites permitidos.' : 'Não foi possível salvar agora.');
    }
  }
  async function undo(id: number) {
    const entry = proposals.get(id)!;
    try { await entry.undo?.(); clearCaches(auth.currentUser!.uid); ondatachanged?.(entry.proposal.tipo); update(id, { status: 'undone' }); toast('Alteração desfeita.'); }
    catch (error) { console.error('[Mol] Desfazer falhou:', error); toast('Não foi possível desfazer agora.'); }
  }

  async function submit(value: string) {
    const message = String(value || '').trim();
    if (busy || (!message && !attachment)) return;
    busy = true;
    const sent = attachment;
    push({ role: 'user', text: message, file: sent?.name });
    text = '';
    attachment = null;
    if (input) input.style.height = '';
    const typing = push({ role: 'assistant', text: '', typing: true, pet: 'focado' });
    let rewind = () => {};
    try {
      const [send, store] = await Promise.all([getSend(), getStore()]);
      rewind = () => send.rewind?.();
      send.mark?.();
      const tools = createAssistantTools({ loadDiet: store.loadDiet, loadRoutines: store.loadRoutines, loadDiary: store.loadDiary, loadMemory: store.loadMemory });
      const attachments: unknown[] = sent ? [await fileToPart(sent.file, { readExcel: readExcelInBrowser })] : [];
      const result = await runAssistantTurn({ send, executors: tools.executors, message, attachments: attachments as never[] });
      const reply = result.text || 'Pronto.';
      update(typing, { text: reply, typing: false, pet: chatPetState(message, reply), sources: tools.sources } as Partial<Msg>);
      history = [...history, { role: 'user', text: message || `(anexo: ${sent?.name || 'arquivo'})` }, { role: 'assistant', text: reply }];
      if (persist) store.history.save(history).catch((error: Error) => console.warn('Conversa não sincronizada:', error.message));
      for (const proposal of tools.proposals) await addProposal(proposal, store);
    } catch (error) {
      console.error('[Mol] Assistente falhou:', error);
      rewind();
      const raw = (error as Error)?.message || '';
      const item = find(typing);
      if (item) Object.assign(item, { role: 'error', request: { message, attachment: sent }, text: raw.startsWith('Entre na sua conta') || /Formato|7 MB|Excel/.test(raw) ? raw : describeAssistantError(error) });
    } finally {
      busy = false;
      void scrollToEnd();
    }
  }

  // Cada erro guarda o próprio pedido: tocar num erro antigo não reenvia a última mensagem.
  function retry(id: number) {
    const index = messages.findIndex(item => item.id === id);
    const failed = messages[index];
    if (busy || failed?.role !== 'error') return;
    messages.splice(index - 1, 2);
    attachment = failed.request.attachment;
    void submit(failed.request.message);
  }

  function newConversation() {
    if (busy) return;
    messages = [];
    sendPromise = null;
    history = [];
    proposals.clear();
    attachment = null;
    if (persist) void getStore().then(store => store.history.clear()).catch((error: Error) => console.warn('Conversa não apagada da conta:', error.message));
    toast('Nova conversa iniciada.');
    input?.focus();
  }

  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); toast('Resposta copiada.'); }
    catch { toast('Não foi possível copiar a resposta.'); }
  }

  function grow() { if (!input) return; input.style.height = ''; input.style.height = `${Math.min(input.scrollHeight, 160)}px`; }
  function pick(event: Event) {
    const target = event.currentTarget as HTMLInputElement;
    const file = target.files?.[0];
    if (file) attachment = { file, name: file.name };
    target.value = '';
    input?.focus();
  }

  $effect(() => {
    if (persist) {
      historyReady = getStore().then(store => store.history.load()).then((saved: Turn[]) => {
        history = saved;
        if (!saved.length || messages.length) return;
        messages = saved.map(item => ({ id: ++nextId, role: item.role, text: item.text }) as Msg);
        void scrollToEnd();
      }).catch((error: Error) => console.warn('Conversa da conta não carregada:', error.message));
    }
    // pickFile: abre o seletor já na abertura (o navegador só deixa logo depois do toque) e deixa o pedido escrito.
    if (pickFile) { text = pickFile; fileInput?.click(); }
    // Pergunta vinda de outra tela (?q=): só preenche; a pessoa confere e envia.
    if (initial) { text = initial.slice(0, MAX_MESSAGE_CHARS); requestAnimationFrame(grow); }
    if (autofocus || initial) requestAnimationFrame(() => input?.focus());
  });

  const avatar = (state = 'feliz') => petImageSrc(pet, state, { small: true });
</script>

<div class="chat" class:page>
  {#if notice}
    <div class="notice" role="note">
      <Icon name="Info" size={18} />
      <p><strong>Antes de começar:</strong> as conversas passam pelo Gemini, do Google, que pode usá-las para melhorar os serviços dele. Envie só o necessário sobre a sua saúde.</p>
      <button class="btn-text" type="button" onclick={() => { setLocalItem(NOTICE_KEY, '1'); notice = false; input?.focus(); }}>Entendi</button>
    </div>
  {/if}

  {#if messages.length}
    <div class="top"><button class="btn-text" type="button" disabled={busy} onclick={newConversation}><Icon name="Plus" size={18} />Nova conversa</button></div>
    <ol class="messages" bind:this={list} aria-live="polite" aria-label="Conversa com o assistente">
      {#each messages as message (message.id)}
        {#if message.role === 'user'}
          <li class="msg user">
            {#if message.text}<div class="bubble" data-no-i18n>{@html formatAssistantText(message.text)}</div>{/if}
            {#if message.file}<p class="file" data-no-i18n><Icon name="Paperclip" size={14} />{message.file}</p>{/if}
          </li>
        {:else if message.role === 'assistant'}
          <li class="msg assistant">
            {#if pet.id !== 'nenhum'}<img class="avatar" src={avatar(message.pet)} alt="" width="32" height="32" />{:else}<span class="avatar mark"><Icon name="Sparkles" size={16} /></span>{/if}
            <div class="bubble">
              {#if message.typing}
                <span class="typing"><span></span><span></span><span></span><span class="sr-only">{pet.name} está escrevendo</span></span>
              {:else}
                <div data-no-i18n>{@html formatAssistantText(message.text)}</div>
                {#if message.sources?.length}
                  <p class="sources">Fontes: {#each message.sources as source, i (i)}{#if i} · {/if}<a href={source.url} target="_blank" rel="noopener noreferrer">{source.titulo || source.fonte}</a>{/each}</p>
                {/if}
                <button class="action" type="button" onclick={() => copy(message.text)}><Icon name="Copy" size={14} />Copiar resposta</button>
              {/if}
            </div>
          </li>
        {:else if message.role === 'error'}
          <li class="msg assistant">
            <span class="avatar mark"><Icon name="Info" size={16} /></span>
            <div class="bubble error">
              <p>{message.text}</p>
              <button class="action" type="button" onclick={() => retry(message.id)}><Icon name="RefreshCw" size={14} />Tentar de novo</button>
            </div>
          </li>
        {:else}
          <li class="msg proposal">
            <article class="card" aria-label={message.summary.titulo}>
              <p class="eyebrow"><Icon name="Sparkles" size={14} />Proposta do assistente</p>
              <h3>{message.summary.titulo}</h3>
              {#if message.summary.resumo}<p class="muted">{message.summary.resumo}</p>{/if}
              {#if message.summary.antes.length}
                <div class="block before"><p class="label">Antes</p><ul>{#each message.summary.antes as line, i (i)}<li>{line}</li>{/each}</ul>{#if message.summary.totais?.antes}<p class="muted">{message.summary.totais.antes}</p>{/if}</div>
              {/if}
              <div class="block"><p class="label">{message.summary.antes.length ? 'Depois' : 'Vai ficar assim'}</p><ul>{#each message.summary.depois as line, i (i)}<li>{line}</li>{/each}</ul>{#if message.summary.totais?.depois}<p class="muted">{message.summary.totais.depois}</p>{/if}</div>
              <div class="actions" aria-live="polite">
                {#if message.status === 'open' || message.status === 'saving'}
                  <button class="btn-secondary" type="button" disabled={message.status === 'saving'} onclick={() => update(message.id, { status: 'discarded' })}>Descartar</button>
                  <button class="btn-primary" type="button" disabled={message.status === 'saving'} onclick={() => confirm(message.id)}>{message.status === 'saving' ? 'Salvando…' : 'Confirmar'}</button>
                {:else if message.status === 'saved'}
                  <p class="status ok"><Icon name="CircleCheck" size={18} />Salvo.</p>
                  <button class="btn-secondary" type="button" onclick={() => undo(message.id)}>Desfazer</button>
                {:else}
                  <p class="status">{message.status === 'discarded' ? 'Descartada. Nada foi alterado.' : 'Desfeito. Voltou como estava.'}</p>
                {/if}
              </div>
            </article>
          </li>
        {/if}
      {/each}
    </ol>
  {:else}
    <section class="empty" aria-label="Comece uma conversa">
      {#if pet.id !== 'nenhum'}<img class="hero" src={petImageSrc(pet, 'feliz')} alt={pet.name} width="96" height="96" />{:else}<span class="hero mark"><Icon name="Sparkles" size={32} /></span>{/if}
      <h2>Como posso ajudar?</h2>
      {#if intro}<div class="intro" data-no-i18n>{@html formatAssistantText(tr(intro))}</div>{/if}
      {#if suggestions.length}
        <div class="suggestions">
          {#each suggestions as suggestion (suggestion)}<button type="button" onclick={() => submit(suggestion)}>{suggestion}</button>{/each}
        </div>
      {/if}
      <p class="disclaimer">A IA pode errar e não substitui médico, nutricionista ou educador físico.</p>
    </section>
  {/if}

  <form class="composer" onsubmit={event => { event.preventDefault(); void submit(text); }}>
    {#if attachment}
      <div class="attachment"><Icon name="Paperclip" size={16} /><span>{attachment.name}</span><button type="button" aria-label="Remover anexo" onclick={() => { attachment = null; }}><Icon name="X" size={16} /></button></div>
    {/if}
    <div class="row-in">
      <button class="icon" type="button" aria-label="Anexar foto, PDF ou planilha" onclick={() => fileInput?.click()}><Icon name="Paperclip" size={20} /></button>
      <label class="sr-only" for="assistant-input">Mensagem para o assistente</label>
      <textarea id="assistant-input" bind:this={input} bind:value={text} rows="1" maxlength={MAX_MESSAGE_CHARS} placeholder="Pergunte algo…" autocomplete="off" oninput={grow}
        onkeydown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); void submit(text); } }}></textarea>
      <button class="send" type="submit" aria-label="Enviar" disabled={busy || (!text.trim() && !attachment)}><Icon name="Send" size={20} /></button>
    </div>
    <input bind:this={fileInput} type="file" accept={ASSISTANT_FILE_ACCEPT} hidden onchange={pick} />
  </form>
</div>

<style>
  .chat { display: flex; flex-direction: column; gap: var(--gutter-md); min-height: 100%; }
  .notice { display: grid; grid-template-columns: auto 1fr; gap: var(--gutter-xs) var(--gutter-sm); align-items: start; padding: var(--gutter-md); border-radius: var(--r-lg); background: var(--card); box-shadow: var(--shadow-card); font-size: 0.9375rem; color: var(--on-surface-variant); }
  .notice p { margin: 0; line-height: 1.25rem; }
  .notice .btn-text { grid-column: 2; justify-self: start; padding-left: 0; min-height: 44px; }
  .notice strong { color: var(--on-surface); }
  .notice :global(svg) { flex: none; margin-top: 2px; }
  .top { display: flex; justify-content: flex-end; }
  .top .btn-text { gap: 6px; }
  .messages { display: grid; gap: var(--gutter-md); margin: 0; padding: 0; list-style: none; }
  .msg { display: flex; gap: var(--gutter-sm); align-items: flex-end; animation: in 260ms var(--ease-sheet); }
  @keyframes in { from { opacity: 0; transform: translateY(8px); } }
  .user { justify-content: flex-end; flex-direction: column; align-items: flex-end; }
  .bubble { max-width: min(84%, 560px); padding: 10px 14px; border-radius: 20px; line-height: 1.4; overflow-wrap: anywhere; }
  .bubble :global(p) { margin: 0; }
  .bubble :global(p + p), .bubble :global(ul) { margin-top: 6px; }
  .bubble :global(ul) { margin-bottom: 0; padding-left: 20px; }
  .user .bubble { background: var(--primary); color: var(--on-primary); border-bottom-right-radius: 6px; }
  .assistant .bubble { background: var(--card); box-shadow: var(--shadow-card); border-bottom-left-radius: 6px; }
  .bubble.error { color: var(--on-surface); }
  .file { display: inline-flex; align-items: center; gap: 4px; margin: 0; font-size: 0.8125rem; color: var(--on-surface-variant); }
  .avatar { flex: none; width: 32px; height: 32px; border-radius: 9999px; object-fit: cover; background: var(--card); }
  .mark { display: grid; place-items: center; background: var(--primary-tint); color: var(--on-primary-tint); }
  .sources { font-size: 0.8125rem; color: var(--on-surface-variant); margin-top: 8px !important; }
  .action { display: inline-flex; align-items: center; gap: 4px; min-height: 44px; margin-top: 6px; padding: 0; border: 0; background: none; color: var(--primary-text); font-size: 0.8125rem; font-weight: 600; cursor: pointer; }
  .typing { display: inline-flex; gap: 4px; padding: 6px 0; }
  .typing span:not(.sr-only) { width: 7px; height: 7px; border-radius: 9999px; background: var(--on-surface-variant); animation: dot 1.2s infinite ease-in-out; }
  .typing span:nth-child(2) { animation-delay: 0.15s; }
  .typing span:nth-child(3) { animation-delay: 0.3s; }
  @keyframes dot { 0%, 80%, 100% { opacity: 0.3; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }
  .proposal { display: block; }
  .proposal .card { max-width: 560px; display: grid; gap: var(--gutter-sm); }
  .proposal h3 { margin: 0; font-size: 1.0625rem; }
  .proposal p { margin: 0; }
  .eyebrow { display: inline-flex; align-items: center; gap: 6px; color: var(--primary-text); font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; }
  .block { padding: var(--gutter-sm) var(--gutter-md); border-radius: var(--r); background: var(--surface); font-size: 0.9375rem; }
  .block.before { opacity: 0.75; }
  .block ul { margin: 4px 0; padding-left: 18px; }
  .label { font-weight: 600; font-size: 0.8125rem; color: var(--on-surface-variant); }
  .actions { display: grid; grid-template-columns: 1fr 1fr; gap: var(--gutter-sm); align-items: center; margin-top: var(--gutter-xs); }
  .actions .btn-secondary, .actions .btn-primary { min-height: 44px; }
  .status { display: inline-flex; align-items: center; gap: 6px; color: var(--on-surface-variant); font-size: 0.9375rem; }
  .status.ok { color: var(--primary-text); font-weight: 600; }
  .empty { flex: 1; display: grid; justify-items: center; align-content: center; gap: var(--gutter-md); padding: var(--gutter-xl) 0; text-align: center; }
  .empty h2 { margin: 0; font-size: 1.375rem; font-weight: 700; letter-spacing: -0.3px; }
  .hero { border-radius: var(--r-xl); }
  .hero.mark { display: grid; place-items: center; width: 72px; height: 72px; }
  .intro { max-width: 46ch; color: var(--on-surface-variant); }
  .intro :global(p) { margin: 0; }
  .suggestions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--gutter-sm); max-width: 640px; }
  .suggestions button { min-height: 44px; padding: 8px 14px; border: 1px solid var(--outline); border-radius: 22px; background: var(--card); color: var(--on-surface); font-size: 0.9375rem; text-align: center; text-wrap: balance; cursor: pointer; transition: transform 150ms var(--ease); }
  .suggestions button:active { transform: scale(0.97); }
  .disclaimer { margin: 0; max-width: 40ch; font-size: 0.75rem; color: var(--on-surface-variant); }
  /* Fundo cheio até a borda de baixo: o texto da conversa não aparece por trás nem por baixo da caixa. */
  .composer { position: sticky; bottom: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--gutter-xs); margin-top: auto; padding: var(--gutter-sm) 0 var(--gutter-xs); background: linear-gradient(transparent, var(--surface) var(--gutter-sm)); box-shadow: 0 calc(var(--gutter-xl) + env(safe-area-inset-bottom)) 0 var(--surface); }
  /* Na tela cheia do celular a caixa deixa livre o canto do botão flutuante. */
  @media (max-width: 1023px) { .page .composer { padding-bottom: calc(var(--gutter-md) + env(safe-area-inset-bottom)); } }
  .attachment { display: flex; align-items: center; gap: 6px; padding: 4px 4px 4px 12px; border-radius: 9999px; background: var(--card); font-size: 0.9375rem; justify-self: start; max-width: 100%; }
  .attachment span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .attachment button { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 9999px; background: none; color: var(--on-surface-variant); cursor: pointer; }
  .row-in { display: flex; align-items: flex-end; gap: var(--gutter-xs); padding: 4px; border: 1px solid var(--outline); border-radius: 24px; background: var(--card); }
  textarea { flex: 1; min-width: 0; width: 100%; min-height: 40px; max-height: 160px; padding: 9px 4px; border: 0; background: none; color: var(--on-surface); resize: none; line-height: 1.35; outline-offset: 0; }
  .icon, .send { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 9999px; cursor: pointer; }
  .icon { background: none; color: var(--on-surface-variant); }
  .send { background: var(--primary); color: var(--on-primary); transition: transform 150ms var(--ease); }
  .send:active { transform: scale(0.94); }
  .send:disabled { background: var(--outline); color: var(--on-surface-variant); cursor: default; }
</style>
