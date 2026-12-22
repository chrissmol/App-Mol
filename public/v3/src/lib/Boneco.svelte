<script lang="ts">
  // Mapa dos músculos treinados: desenho 2D (frente e costas) pintado por zona.
  // Verde forte = mais treinados, verde médio = menos treinados, cinza = sem treino. Pinta de novo só quando algo muda.
  import { onMount } from 'svelte';
  import mapUrl from '../assets/mapa-muscular.png?url';
  import { zoneIntensity } from '../../../js/modules/muscle-map.js';

  let { scores = {} }: { scores?: Record<string, number> } = $props();
  let canvas = $state() as HTMLCanvasElement;
  let box = $state<HTMLElement>();
  let failed = $state(false);
  let paint = () => {};
  let painted = '';

  // width/height do canvas = tamanho do mapa: o espaço fica reservado antes da imagem chegar (o card não cresce depois).
  // Ordem das zonas no canal R do mapa (1..11), igual à de scripts/boneco/gerar-mapa.py.
  const ORDER = ['peito', 'costas', 'ombros', 'abdomen', 'biceps', 'triceps', 'antebraco', 'quadriceps', 'posterior', 'gluteo', 'panturrilha'];
  const PALETTES = {
    dark: { back: [28, 28, 30], body: [72, 72, 76], neutral: [112, 112, 118], weak: [31, 143, 90], strong: [92, 242, 164], line: [18, 18, 20] },
    light: { back: [255, 255, 255], body: [236, 238, 240], neutral: [186, 190, 188], weak: [82, 196, 138], strong: [10, 107, 64], line: [52, 64, 78] },
  };

  onMount(() => {
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    let source: Uint8ClampedArray | null = null;
    const image = new Image();
    image.onload = () => {
      if (!canvas) return; // saiu da tela antes da imagem carregar
      canvas.width = image.width; canvas.height = image.height;
      context.drawImage(image, 0, 0);
      source = context.getImageData(0, 0, image.width, image.height).data;
      paint();
    };
    image.onerror = () => { failed = true; };
    image.src = mapUrl;

    paint = () => {
      if (!source) return;
      const dark = document.documentElement.dataset.theme === 'dark';
      const p = PALETTES[dark ? 'dark' : 'light'];
      const max = Math.max(0, ...Object.values(scores));
      const colors: number[][] = [p.back];
      ORDER.forEach(zone => {
        const level = zoneIntensity(scores[zone] || 0, max);
        colors.push(!level ? p.neutral : level >= 0.6 ? p.strong : p.weak);
      });
      colors.push(p.body);
      // Mesmas cores: não redesenha 1,2 milhão de pontos (antes, cada toque na tela e cada tecla no treino redesenhava).
      const key = `${dark}|${colors.join('|')}`;
      if (key === painted) return;
      painted = key;
      const out = context.createImageData(canvas.width, canvas.height);
      const data = out.data;
      for (let i = 0; i < source.length; i += 4) {
        const zone = source[i]; const line = source[i + 1] / 255;
        const base = colors[zone] || p.back;
        const alpha = zone === 0 ? 0 : 255;
        data[i] = base[0] * (1 - line) + p.line[0] * line;
        data[i + 1] = base[1] * (1 - line) + p.line[1] * line;
        data[i + 2] = base[2] * (1 - line) + p.line[2] * line;
        data[i + 3] = zone === 0 ? 0 : alpha;
      }
      context.putImageData(out, 0, 0);
      const set = (name: string, c: number[]) => box?.style.setProperty(name, `rgb(${c.join(',')})`);
      set('--c-strong', p.strong); set('--c-weak', p.weak); set('--c-neutral', p.neutral);
    };

    // Tema claro/escuro muda as cores.
    const theme = new MutationObserver(() => paint());
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => theme.disconnect();
  });

  $effect(() => { void scores; paint(); });
</script>

{#if !failed}
  <div class="boneco" bind:this={box}>
    <div role="img" aria-label="Mapa dos músculos treinados, frente e costas."><canvas bind:this={canvas} width="1132" height="1041"></canvas></div>
    <div class="sides muted" aria-hidden="true"><span>Frente</span><span>Costas</span></div>
    <ul class="legend muted">
      <li><i style="background: var(--c-strong)"></i>Muito</li>
      <li><i style="background: var(--c-weak)"></i>Pouco</li>
      <li><i style="background: var(--c-neutral)"></i>Nenhum</li>
    </ul>
  </div>
{/if}

<style>
  .boneco { max-width: 520px; margin-inline: auto; }
  canvas { display: block; width: 100%; height: auto; max-height: 440px; object-fit: contain; }
  .sides { display: grid; grid-template-columns: 1fr 1fr; text-align: center; font-size: 0.8125rem; margin-top: var(--gutter-xs); }
  .legend { display: flex; flex-wrap: nowrap; white-space: nowrap; justify-content: center; gap: var(--gutter-xs) var(--gutter-md); list-style: none; margin: var(--gutter-sm) 0 0; padding: 0; font-size: 0.8125rem; }
  .legend li { display: inline-flex; align-items: center; gap: 6px; }
  .legend i { width: 12px; height: 12px; border-radius: 4px; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 25%, transparent); }
</style>
