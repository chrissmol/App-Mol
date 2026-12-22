import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/assets/', import.meta.url));
const files = await readdir(dist);
const sizes = await Promise.all(files.filter(file => /\.(js|css)$/.test(file)).map(async file => ({ file, bytes: (await stat(join(dist, file))).size })));
const total = sizes.reduce((sum, item) => sum + item.bytes, 0);
const budget = 2_500_000;
if (total > budget) { console.error(`Performance budget excedido: ${total} bytes (limite ${budget})`); process.exit(1); }
console.log(`Performance audit OK: ${total} bytes em ${sizes.length} assets`);

// Abertura do Mol novo: tudo que a página pede antes de aparecer, como vai pela rede (gzip).
const root = join(dist, '..');
const html = await readFile(join(root, 'v3/index.html'), 'utf8');
const opening = [...new Set(html.match(/\/assets\/[\w.-]+\.(?:js|css)/g))];
const gzip = (await Promise.all(opening.map(async file => gzipSync(await readFile(join(root, file))).length))).reduce((sum, size) => sum + size, 0);
const openingBudget = 380_000;
if (gzip > openingBudget) { console.error(`Abertura do Mol novo pesada: ${gzip} bytes gzip (limite ${openingBudget}). Uma tela deixou de ser carregada sob demanda?`); process.exit(1); }
console.log(`Abertura do Mol novo OK: ${gzip} bytes gzip em ${opening.length} arquivos`);

// Service worker: a lista do build precisa existir inteira, senão a versão nova nunca instala.
const worker = await readFile(join(root, 'sw.js'), 'utf8');
const precache = JSON.parse(/const PRECACHE = (\[.*?\]);/.exec(worker)?.[1] || '[]');
if (precache.length < 20 || worker.includes("VERSION = 'dev'")) { console.error('sw.js sem a lista de arquivos do build.'); process.exit(1); }
await Promise.all(precache.map(file => stat(join(root, file))));
console.log(`Service worker OK: ${precache.length} arquivos guardados para abrir sem internet`);
