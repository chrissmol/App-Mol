---
name: mol-publicar
description: Leva uma mudança do Mol até produção sozinho (PR, CI, merge, deploy, conferência, Obsidian). Use ao terminar qualquer mudança no App-Mol.
---

# Publicar no Mol

Chris autorizou fazer tudo sem perguntar (2026-10-16, reforçado em 2026-10-28).

1. Em `public/`: `npm run check` (lint, testes, html, css, typecheck:audit, build). Se mexeu em tela, skill `mol-conferir-telas`.
2. Commit na branch de trabalho, push, PR como rascunho. Marcar pronto quando o CI passar.
3. Esperar o CI pelo aviso de atividade do PR (não fazer polling). Falhou: ler o log do job, corrigir a causa, push. Não pular teste.
4. CI verde e sem comentário de revisão aberto: merge squash.
5. Deploy: `gh api -X POST repos/chrissmol/App-Mol/actions/workflows/deploy-production.yml/dispatches -f ref=main -f inputs[confirm]=DEPLOY-V2 -f inputs[brand]=mol` (se o workflow já publicar sozinho no merge, pular). Conferir que o run ficou verde.
6. Conferir no ar: abrir https://app-mol-5f3dc.web.app/pages/login.html e ver que responde.
7. Obsidian: atualizar a nota do assunto em `20 Projetos/Mol/` do vault (Windows: `C:\Users\chris\Documents\Segundo Cerebro`), com link para `[[Memória Absoluta]]`. Não criar nota duplicada.
8. Dizer ao Chris em uma linha o que entrou no ar.

Dependabot: juntar atualizações num PR só; `public/vendor/*.js` é versionado (rodar build e commitar depois de subir firebase/lucide).
