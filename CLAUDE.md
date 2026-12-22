# Mol

PWA de treino, dieta e evolução corporal. Produção: https://app-mol-5f3dc.web.app (Firebase `app-mol-5f3dc`). Dono: Chris (responder em português, frases simples, sem jargão).

## Regras do Chris (não reabrir)
- Custo zero: Firebase Spark, Cloudflare Worker gratuito, GitHub Actions público. Nada pago sem ele pedir.
- Rótulo "Treino", nunca "Treinos". Verde é a única cor de ação; vermelho `#FF3B5C` só para erro real; avisos neutros com ícone.
- Celular: sem barra inferior fixa (quebrou no PWA do iPhone); menu por botão no canto do topo, como nos apps do iPhone (escolha do Chris em 09/12/2026). Nada flutua sobre o conteúdo; descanso é faixa fina no topo.
- Toda mudança vale para celular, PC, TV, APK e app do Windows (mesmo PWA). Qualquer coisa criada, melhorada ou corrigida precisa funcionar em toda plataforma onde o app já existe (iPhone, Android, navegador de PC/HTML, TV, APK, Windows); nunca pensar só no iPhone. Testar sozinho; só pedir teste real ao Chris quando for impossível daqui, explicando por quê.
- Fazer tudo sozinho: PR → CI verde → merge squash → deploy → conferir → Obsidian. Ver skill `mol-publicar`.
- Bug: provar a causa antes de mexer e dizer o que foi e o que não foi confirmado.
- Reformulação em andamento (dez/2026): SPA em TypeScript + Svelte 5 ao lado do app atual. Inspiração de fluxo: Hevy (sem copiar telas ou marca).

## Fluxo padrão de qualquer pedido do Chris (sem perguntar)
1. Ler este arquivo e a memória do projeto; skill `mol-design` se mexer em tela.
2. Fazer a mudança, com teste quando houver lógica nova.
3. Testes locais rápidos só do que mudou; skill `mol-conferir-telas` só nas telas mexidas.
4. Skill `mol-publicar`: PR, CI, merge, deploy, conferir, Obsidian.
5. Uma mensagem final ao Chris: o que entrou no ar e, se houver, o que só ele consegue testar.

## Mapa (tudo em `public/`)
- `v3/src/`: o app no ar (SPA Svelte 5 + TypeScript, rotas `#/hoje|treino|dieta|assistente|voce`). Telas em `screens/`, casca e componentes em `lib/`. Toda mudança de tela é aqui.
- `pages/*.html` + `js/pages/*.js`: app antigo (multipágina); só Admin ainda é usado. O que ele ligava em `js/utils/app-shell.js` não vale no `/v3` sozinho. `js/pages/treino.js` é grande: leia por trecho (`grep -n`), nunca inteiro.
- `js/modules/`: lógica de negócio testada (nutrição, sessão de treino, análises, assistente). Reaproveitar, não duplicar.
- `js/utils/`: shell, navegação (`app-nav.js`), idioma (`language*.js`), UI, offline, lembretes.
- `css/style.css` (grande, legado) + `css/tailwind.css` pré-compilado (`npm run build:css` ao usar classe nova).
- `firestore.rules` + `rules-tests/`; `brands/<marca>.json` (white label); `pwa/sw.js` (service worker).
- Fora de `public/`: `workers/alimentos` (Cloudflare, Open Food Facts), `workers/lembretes` (Cloudflare, avisos com o app fechado; o GitHub publica sozinho), `wear/` (Wear OS, guardado), `.github/workflows/`.

## Comandos (rodar em `public/`)
- App com Firebase simulado: `MOL_E2E=1 npx vite --host 127.0.0.1 --port 4173`; login falso: `localStorage.setItem('__mol_e2e_user','true')`.
- Rápidos: `npm run lint`, `npx vitest run`, `npm run typecheck:audit` (teto de erros; o deploy exige).
- Antes de PR: `npm run check`. E2e: `npx playwright test --project=android` (o navegador da nuvem já é achado sozinho).
- Conferir telas: skill `mol-conferir-telas`. Visual: skill `mol-design`.

## Economia de tokens
- Modelo escolhido por Claude, sem perguntar: Haiku para buscas e tarefas mecânicas; Sonnet para código e telas do dia a dia; Opus para arquitetura, fluxos, bugs difíceis e decisões da reformulação.
- Leia trechos, não arquivos inteiros; use `grep -n` primeiro.
- Uma tarefa por thread. Não rodar a suíte inteira de novo se nada mudou.
- Fatos duráveis vão para a memória do projeto, não para este arquivo, exceto regras permanentes.
