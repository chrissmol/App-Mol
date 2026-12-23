import { createHash } from 'node:crypto';
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { brandReplacer, loadBrand, manifestFor } from './scripts/brand.mjs';

// White label: BRAND=<marca> escolhe brands/<marca>.json (padrão: mol).
const { file: brandFile, brand } = loadBrand(process.env.BRAND);
const jsDir = resolve(import.meta.dirname, 'js').replaceAll('\\', '/');
const cssDir = resolve(import.meta.dirname, 'css').replaceAll('\\', '/');
const brandText = brandReplacer(brand, loadBrand('mol').brand);
// Logo da marca (brands/<marca>/logo.svg) no lugar de assets/mol-mark.svg; sem ela fica a do Mol.
const brandLogo = resolve(import.meta.dirname, 'brands', brand.id, 'logo.svg');
const hasBrandLogo = existsSync(brandLogo);
const brandPets = resolve(import.meta.dirname, 'brands', brand.id, 'pets');
// Lista do service worker: o Mol novo inteiro (telas sob demanda também), com a versão tirada do próprio conteúdo.
function writeServiceWorker(dir, bundle) {
  const chunks = Object.values(bundle).filter(item => item.type === 'chunk');
  const files = new Set();
  const visit = file => {
    const chunk = bundle[file];
    if (!chunk || files.has(file)) return;
    files.add(file);
    [...(chunk.viteMetadata?.importedCss || []), ...(chunk.viteMetadata?.importedAssets || [])].forEach(asset => files.add(asset));
    [...chunk.imports, ...chunk.dynamicImports].forEach(visit);
  };
  chunks.filter(chunk => chunk.isEntry && chunk.name === 'v3').forEach(chunk => visit(chunk.fileName));
  // Leitor de código de barras (1 MB), planilhas e traduções ficam de fora: baixam só quando usados.
  const urls = [...files].filter(file => !/\.wasm$|\/(ponyfill|browser|zxing|language)/.test(file)).sort().map(file => `/${file}`);
  if (!urls.length) throw new Error('Service worker: entrada v3 não encontrada no build.');
  const pets = (brand.pets || [{ id: 'moldrian' }, { id: 'marlo' }]).map(pet => `/assets/pets/${pet.id}/feliz-avatar.webp`);
  const version = createHash('sha256').update(urls.join() + readFileSync(resolve(dir, 'v3/index.html'), 'utf8')).digest('hex').slice(0, 12);
  const file = resolve(dir, 'sw.js');
  writeFileSync(file, readFileSync(file, 'utf8')
    .replace("const VERSION = 'dev';", `const VERSION = '${version}';`)
    .replace('const PRECACHE = [];', `const PRECACHE = ${JSON.stringify([...urls, '/assets/mol-mark.svg', ...pets])};`));
}
const brandPlugin = {
  name: 'mol-brand',
  transformIndexHtml: {
    order: 'pre',
    // No HTML o Vite processa a logo como asset, então o caminho aponta direto para o arquivo da marca.
    // O Mol novo (/v3/) tem manifesto próprio: o atalho da tela de início abre /v3/, não o app antigo.
    handler: (html, { path }) => ({
      html: brandText(hasBrandLogo ? html.replace(/(?:\.{1,2}\/)*assets\/mol-mark\.svg/g, `/brands/${brand.id}/logo.svg`) : html),
      tags: [
        { tag: 'link', attrs: { rel: 'manifest', href: path.startsWith('/v3/') ? '/manifest-v3.webmanifest' : '/manifest.webmanifest' }, injectTo: 'head' },
        ...(brand.id === 'mol' ? [{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/assets/apple-touch-icon.png' }, injectTo: 'head' }] : []),
      ],
    }),
  },
  transform(code, id) {
    const file = id.replaceAll('\\', '/').split('?')[0];
    return file.startsWith(jsDir) || file.startsWith(cssDir) ? brandText(code) : null;
  },
  // Cópia estática (pwa/assets) usada pelos caminhos fixos em JS, favicon e service worker.
  writeBundle({ dir }, bundle) {
    writeFileSync(resolve(dir, 'manifest.webmanifest'), JSON.stringify(manifestFor(brand, brand.id === 'mol')));
    writeFileSync(resolve(dir, 'manifest-v3.webmanifest'), JSON.stringify(manifestFor(brand, brand.id === 'mol', '/v3/')));
    if (hasBrandLogo) cpSync(brandLogo, resolve(dir, 'assets/mol-mark.svg'));
    // Arte dos pets da marca (brands/<marca>/pets/<id>/<estado>.webp) em /assets/pets/<id>/.
    if (existsSync(brandPets)) cpSync(brandPets, resolve(dir, 'assets/pets'), { recursive: true });
    writeServiceWorker(dir, bundle);
  },
};

const firebaseBrowserMock = resolve(import.meta.dirname, 'e2e/firebase-browser-mock.js');

export default defineConfig({
  publicDir: 'pwa',
  resolve: {
    alias: [
      { find: '@brand', replacement: brandFile },
    ].concat(process.env.MOL_E2E === '1'
      ? [
          { find: 'firebase/app', replacement: firebaseBrowserMock },
          { find: 'firebase/app-check', replacement: firebaseBrowserMock },
          { find: 'firebase/auth', replacement: firebaseBrowserMock },
          { find: 'firebase/firestore', replacement: firebaseBrowserMock },
          { find: 'firebase/ai', replacement: resolve(import.meta.dirname, 'e2e/firebase-ai-mock.js') },
          { find: 'firebase/remote-config', replacement: resolve(import.meta.dirname, 'e2e/firebase-remote-config-mock.js') },
        ]
      : []),
  },
  plugins: [brandPlugin, svelte()],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 550,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const moduleId = id.replaceAll('\\', '/');
          if (moduleId.includes('/firebase/firestore/') || moduleId.includes('/@firebase/firestore/') || moduleId.includes('/@firebase/webchannel-wrapper/')) return 'firebase-firestore';
          if (moduleId.includes('/firebase/auth/') || moduleId.includes('/@firebase/auth/')) return 'firebase-auth';
          // Medição de lentidão baixa depois de o app abrir, fora da abertura.
          if (moduleId.includes('/firebase/performance/') || moduleId.includes('/@firebase/performance/')) return 'firebase-performance';
          if (moduleId.includes('/@firebase/') || moduleId.includes('/node_modules/firebase/')) return 'firebase-core';
          if (moduleId.includes('/node_modules/lucide/')) return 'icons';
        }
      },
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        login: resolve(import.meta.dirname, 'pages/login.html'),
        treino: resolve(import.meta.dirname, 'pages/treino.html'),
        dieta: resolve(import.meta.dirname, 'pages/dieta.html'),
        perfil: resolve(import.meta.dirname, 'pages/perfil.html'),
        historico: resolve(import.meta.dirname, 'pages/historico.html'),
        progresso: resolve(import.meta.dirname, 'pages/progresso.html'),
        configuracoes: resolve(import.meta.dirname, 'pages/configuracoes.html'),
        evolucao: resolve(import.meta.dirname, 'pages/evolucao.html'),
        assistente: resolve(import.meta.dirname, 'pages/assistente.html'),
        dadosPessoais: resolve(import.meta.dirname, 'pages/dados-pessoais.html'),
        boasVindas: resolve(import.meta.dirname, 'pages/boas-vindas.html'),
        admin: resolve(import.meta.dirname, 'pages/admin.html'),
        // Mol novo (reformulação): SPA Svelte 5 ao lado do app atual, em /v3/.
        v3: resolve(import.meta.dirname, 'v3/index.html')
      }
    }
  },
  test: { environment: 'node', include: ['tests/**/*.test.{js,ts}'] }
});
