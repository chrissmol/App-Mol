<script lang="ts">
  import Sheet from '../../lib/Sheet.svelte';
  import { toast } from '../../lib/overlay.svelte';
  import type { Food } from './diet.svelte';
  import { VALID_CODE, cameraMessage, createDetector } from '../../../../js/utils/barcode-scanner.js';

  let { onclose, onfound }: { onclose: () => void; onfound: (food: Partial<Food> | null) => void } = $props();
  let video = $state<HTMLVideoElement>();
  let status = $state('Abrindo a câmera…');
  let cameraOk = $state(true);
  let manual = $state('');
  let looking = $state(false);

  async function lookup(code: string) {
    looking = true;
    status = 'Buscando o produto…';
    let product = null;
    try { const { lookupBarcode } = await import('../../../../js/modules/assistant-web.js'); product = await lookupBarcode(code); } catch { /* sem resposta: cadastro manual */ }
    if (!product?.encontrado) { toast('Produto não encontrado. Use os valores do rótulo.'); return onfound(null); }
    const per100: { kcal?: number | null; proteinaG?: number | null; carboG?: number | null; gorduraG?: number | null } = product.porCemGramas ?? {};
    onfound({ nome: [product.nome, product.marca].filter(Boolean).join(' · ').slice(0, 80) || `Produto ${code}`, kcal100: per100.kcal ?? 0, proteina100: per100.proteinaG ?? 0, carbo100: per100.carboG ?? 0, gordura100: per100.gorduraG ?? 0 });
  }

  // Câmera traseira; lê até achar um código válido. Sempre dá para digitar.
  $effect(() => {
    let stream: MediaStream | null = null;
    let timer = 0;
    let done = false;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('sem câmera');
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (done || !video) return;
        video.srcObject = stream;
        await video.play();
        status = 'Aponte para o código de barras da embalagem.';
        const detector = await createDetector();
        const scan = async () => {
          if (done || !video) return;
          try {
            const found = (await detector.detect(video)).map((item: { rawValue: string }) => item.rawValue).find((value: string) => VALID_CODE.test(value));
            if (found) { done = true; stream?.getTracks().forEach(track => track.stop()); return void lookup(found); }
          } catch { /* quadro ainda sem imagem */ }
          timer = window.setTimeout(scan, 250);
        };
        void scan();
      } catch (error) {
        if (done) return;
        cameraOk = false;
        status = cameraMessage(error);
      }
    })();
    return () => { done = true; clearTimeout(timer); stream?.getTracks().forEach(track => track.stop()); };
  });

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const code = manual.replace(/\D/g, '');
    if (!VALID_CODE.test(code)) { status = 'O código tem de 8 a 14 números.'; return; }
    void lookup(code);
  }
</script>

<Sheet title="Código de barras" closeLabel="Voltar" {onclose}>
  {#if cameraOk}
    <div class="view"><video bind:this={video} playsinline muted aria-hidden="true"></video><span class="frame" aria-hidden="true"></span></div>
  {/if}
  <p class="section-note" role="status">{status}</p>
  <form class="manual" onsubmit={submit}>
    <label class="sr-only" for="barcode-manual">Código de barras</label>
    <input id="barcode-manual" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="Ou digite o código" bind:value={manual} />
    <button class="btn-text" type="submit" disabled={looking}>Buscar</button>
  </form>
</Sheet>

<style>
  .view { position: relative; aspect-ratio: 4 / 3; border-radius: var(--r-lg); overflow: hidden; background: #000; }
  video { width: 100%; height: 100%; object-fit: cover; }
  .frame { position: absolute; inset: 30% 12%; border: 3px solid #FFFFFF; border-radius: var(--r); box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.35); }
  .manual { display: flex; gap: var(--gutter-sm); margin-top: var(--gutter-md); padding: 0 0 0 var(--gutter-md); border-radius: var(--r); background: var(--card); }
  .manual input { flex: 1; min-width: 0; min-height: 48px; border: 0; background: none; outline: none; }
  .manual:focus-within { outline: 3px solid var(--primary-text); outline-offset: 2px; }
</style>
