// Lê os textos fixos das telas do /v3 (e dos módulos que elas importam) para o teste conferir se todos têm tradução.
// Cada texto vira uma chave: "Faltam {} treinos" (o {} é qualquer valor calculado).
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'svelte/compiler';
import ts from 'typescript';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const ATTRS = new Set(['aria-label', 'placeholder', 'title', 'alt', 'aria-description', 'aria-valuetext']);
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
// Dicionários e apelidos de busca não aparecem na tela.
const IGNORED = /language(-\w+)*\.js$|exercise-aliases\.js$/;
const clean = value => value.replace(/\s+/g, ' ').trim();
// Texto de gente: tem acento, espaço entre palavras ou começa com maiúscula. Classe, id e seletor ficam de fora.
const human = value => /\p{L}{2}/u.test(value.replaceAll('{}', '')) && !/^(#|\.|https?:|\/|mailto:|--)|[<>=]|^[a-z\d]+([-_:/.][\w{}]+)+$|^[a-z]+[A-Z]\w*$/.test(value) && (/[À-ÿ]/.test(value) || /^\p{Lu}/u.test(value) || /\p{L} \p{L}|\{\} \p{L}/u.test(value));

function literals(code, add) {
  const source = ts.createSourceFile('x.ts', code, ts.ScriptTarget.Latest, true);
  const skip = node => ts.isImportDeclaration(node) || ts.isTypeNode(node) || ts.isRegularExpressionLiteral(node)
    || (ts.isCallExpression(node) && /^(console\.\w+|matchMedia|(document|root|page)\.querySelector\w*|.*\.(getItem|setItem|removeItem|addEventListener|includes|startsWith|toLocale\w+|getContext|setProperty|normalize|localeCompare))$/.test(node.expression.getText()));
  const visit = node => {
    if (skip(node)) return;
    // plural(n, 'copo', 'copos'): palavra solta em minúscula que aparece na tela.
    if (ts.isCallExpression(node) && node.expression.getText() === 'plural') node.arguments.slice(1).forEach(word => ts.isStringLiteral(word) && add(word.text, true));
    if (ts.isTemplateExpression(node)) add(clean(node.head.text + node.templateSpans.map(span => `{}${span.literal.text}`).join('')));
    else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) add(clean(node.text));
    ts.forEachChild(node, visit);
  };
  visit(source);
}

function svelteTexts(file, add) {
  const code = readFileSync(file, 'utf8');
  const ast = parse(code, { modern: true });
  if (ast.instance) literals(code.slice(ast.instance.content.start, ast.instance.content.end), add);
  if (ast.module) literals(code.slice(ast.module.content.start, ast.module.content.end), add);
  const expression = node => literals(`(${code.slice(node.start, node.end)})`, add);
  const visit = node => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(visit);
    if (node.type === 'Fragment') {
      let run = '';
      const flush = () => { if (clean(run)) add(clean(run)); run = ''; };
      for (const child of node.nodes) {
        if (child.type === 'Text') run += child.data;
        else if (child.type === 'ExpressionTag') { run += '{}'; expression(child.expression); }
        else if (child.type !== 'Comment') { flush(); visit(child); }
      }
      return flush();
    }
    if (node.type === 'Attribute') {
      const parts = Array.isArray(node.value) ? node.value : node.value === true ? [] : [node.value];
      parts.filter(part => part.type === 'ExpressionTag').forEach(part => expression(part.expression));
      if (ATTRS.has(node.name) || /^[a-z]*(label|title|hint|text|intro|message)$/i.test(node.name)) add(clean(parts.map(part => part.type === 'Text' ? part.data : '{}').join('')));
      return;
    }
    if (/Expression$|Literal$|Identifier$/.test(node.type || '')) return expression(node);
    for (const key of Object.keys(node)) if (!['metadata', 'parent', 'loc', 'name_loc'].includes(key)) visit(node[key]);
  };
  visit(ast.fragment);
}

/** Mapa texto → arquivos onde aparece. */
export function scanTexts() {
  const found = new Map();
  const queue = walk(path.join(ROOT, 'v3/src')).filter(file => /\.(svelte|ts)$/.test(file));
  const seen = new Set(queue);
  for (const file of queue) {
    const add = (text, sure = false) => { if (sure || human(text)) found.set(text, (found.get(text) || new Set()).add(path.relative(ROOT, file))); };
    const code = readFileSync(file, 'utf8');
    if (file.endsWith('.svelte')) svelteTexts(file, add); else literals(code, add);
    for (const [, target] of code.matchAll(/(?:from\s+|import\()'(\.[^']+\.js)'/g)) {
      const next = path.resolve(path.dirname(file), target);
      if (!seen.has(next) && !IGNORED.test(next) && existsSync(next)) { seen.add(next); queue.push(next); }
    }
  }
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const byFile = {};
  for (const [text, files] of scanTexts()) (byFile[[...files][0]] ||= []).push(text);
  console.log(JSON.stringify(byFile, null, 1));
}
