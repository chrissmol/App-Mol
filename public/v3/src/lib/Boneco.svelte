<script lang="ts">
  // Boneco 3D dos músculos treinados: frente e costas lado a lado, arraste (ou setas) para girar.
  // WebGL puro e desenho só quando algo muda: leve no celular e na TV.
  import { onMount } from 'svelte';
  import modelUrl from '../assets/boneco.glb?url';
  import { parseGlb } from './glb';
  import { zoneIntensity } from '../../../js/modules/muscle-map.js';

  let { scores = {} }: { scores?: Record<string, number> } = $props();
  let canvas = $state() as HTMLCanvasElement;
  let angle = $state(0);
  let failed = $state(false);
  let draw = () => {};

  const VERTEX = `attribute vec3 p; attribute vec3 n; uniform vec2 rot; uniform vec3 k; varying vec3 vn;
    void main() {
      vec3 q = vec3(p.x * rot.x + p.z * rot.y, p.y - 0.5, -p.x * rot.y + p.z * rot.x);
      vn = vec3(n.x * rot.x + n.z * rot.y, n.y, -n.x * rot.y + n.z * rot.x);
      gl_Position = vec4(q.x * k.x, q.y * k.y, -q.z * k.z, 1.0);
    }`;
  const FRAGMENT = `precision mediump float; uniform vec3 color; uniform vec3 glow; uniform float level; uniform float shade; varying vec3 vn;
    void main() {
      vec3 nn = normalize(vn);
      float light = shade + (1.0 - shade) * max(dot(nn, normalize(vec3(-0.4, 0.6, 0.8))), 0.0);
      float rim = pow(1.0 - max(nn.z, 0.0), 2.0);
      gl_FragColor = vec4(color * light + glow * rim * level * 0.9, 1.0);
    }`;

  function cssColor(name: string): number[] {
    canvas.style.color = `var(${name})`;
    return (getComputedStyle(canvas).color.match(/[\d.]+/g) || ['0', '0', '0']).slice(0, 3).map(value => Number(value) / 255);
  }
  const mix = (a: number[], b: number[], t: number) => a.map((value, i) => value + (b[i] - value) * t);

  onMount(() => {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
    if (!gl) { failed = true; return; }
    const shader = (type: number, source: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); return s; };
    const program = gl.createProgram()!;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    gl.useProgram(program);
    const at = { p: gl.getAttribLocation(program, 'p'), n: gl.getAttribLocation(program, 'n') };
    const un = Object.fromEntries(['rot', 'k', 'color', 'glow', 'level', 'shade'].map(name => [name, gl.getUniformLocation(program, name)]));
    const uint32 = gl.getExtension('OES_element_index_uint');
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    let meshes: { name: string; pos: WebGLBuffer; nor: WebGLBuffer; idx: WebGLBuffer; count: number; type: number }[] = [];

    draw = () => {
      if (!meshes.length) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const width = Math.round(canvas.clientWidth * dpr); const height = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      const neutral = mix(cssColor('--outline'), cssColor('--on-surface-variant'), 0.3);
      const green = cssColor('--primary-text');
      // Verde do destaque: no tema claro vai de verde claro (pouco treino) a verde escuro (mais treino);
      // no escuro, de verde apagado a verde vivo. Sem misturar com o cinza, para a cor não ficar suja.
      const dark = document.documentElement.dataset.theme === 'dark';
      const weak = dark ? [0.1, 0.36, 0.25] : [0.5, 0.84, 0.64];
      const max = Math.max(0, ...Object.values(scores));
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const half = width / 2;
      // Cabe inteiro na metade, de pé ou girado (braços abertos ocupam uns 0,8 de largura).
      const ky = Math.min(2 / 1.12, (2 / 0.8) * half / height); const kx = ky * height / half;
      [angle, angle + Math.PI].forEach((turn, side) => {
        gl.viewport(side * half, 0, half, height);
        gl.uniform2f(un.rot, Math.cos(turn), Math.sin(turn));
        gl.uniform3f(un.k, kx, ky, 2);
        meshes.forEach(mesh => {
          const level = mesh.name === 'neutro' ? 0 : zoneIntensity(scores[mesh.name] || 0, max);
          gl.uniform3fv(un.color, level ? mix(weak, green, (level - 0.28) / 0.72) : neutral);
          gl.uniform3fv(un.glow, green);
          gl.uniform1f(un.level, level);
          gl.uniform1f(un.shade, level && !dark ? 0.62 : 0.45);
          gl.bindBuffer(gl.ARRAY_BUFFER, mesh.pos); gl.vertexAttribPointer(at.p, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(at.p);
          gl.bindBuffer(gl.ARRAY_BUFFER, mesh.nor); gl.vertexAttribPointer(at.n, 3, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(at.n);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idx);
          gl.drawElements(gl.TRIANGLES, mesh.count, mesh.type, 0);
        });
      });
    };

    fetch(modelUrl).then(response => response.arrayBuffer()).then(buffer => {
      meshes = parseGlb(buffer).filter(mesh => mesh.indices instanceof Uint16Array || uint32).map(mesh => {
        const make = (target: number, data: ArrayBufferView) => { const b = gl.createBuffer()!; gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
        return {
          name: mesh.name,
          pos: make(gl.ARRAY_BUFFER, mesh.positions),
          nor: make(gl.ARRAY_BUFFER, mesh.normals),
          idx: make(gl.ELEMENT_ARRAY_BUFFER, mesh.indices),
          count: mesh.indices.length,
          type: mesh.indices instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT,
        };
      });
      draw();
    }).catch(() => { failed = true; });

    const resize = new ResizeObserver(() => draw());
    resize.observe(canvas);
    // Tema claro/escuro muda as cores do boneco.
    const theme = new MutationObserver(() => draw());
    theme.observe(document.documentElement, { attributes: true });
    return () => { resize.disconnect(); theme.disconnect(); };
  });

  $effect(() => { void scores; void angle; draw(); });

  let dragX: number | null = null;
  const down = (event: PointerEvent) => { dragX = event.clientX; canvas.setPointerCapture(event.pointerId); };
  const move = (event: PointerEvent) => { if (dragX === null) return; angle += (event.clientX - dragX) * 0.012; dragX = event.clientX; };
  const key = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); angle += event.key === 'ArrowRight' ? 0.35 : -0.35; }
  };
  const facingFront = $derived(Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) < 0.4);
</script>

{#if !failed}
  <div class="boneco">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <canvas bind:this={canvas} tabindex="0" aria-label="Boneco 3D dos músculos treinados. Arraste ou use as setas para girar."
      onpointerdown={down} onpointermove={move} onpointerup={() => (dragX = null)} onpointercancel={() => (dragX = null)} onkeydown={key}></canvas>
    <div class="sides muted" aria-hidden="true" class:hidden={!facingFront}><span>Frente</span><span>Costas</span></div>
  </div>
{/if}

<style>
  .boneco { position: relative; max-width: 640px; margin-inline: auto; }
  canvas { display: block; width: 100%; aspect-ratio: 4 / 3; max-height: 420px; touch-action: pan-y; cursor: grab; border-radius: 16px; }
  canvas:active { cursor: grabbing; }
  canvas:focus-visible { outline: 3px solid var(--primary); outline-offset: 2px; }
  .sides { display: grid; grid-template-columns: 1fr 1fr; text-align: center; font-size: 0.8125rem; margin-top: var(--gutter-xs); transition: opacity 0.2s; }
  .hidden { opacity: 0; }
</style>
