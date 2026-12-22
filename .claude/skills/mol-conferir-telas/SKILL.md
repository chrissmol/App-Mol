---
name: mol-conferir-telas
description: Fotografa as telas do Mol no iPhone, PC e TV com Firebase simulado e lista botões cobertos, cortados, fora da tela ou pequenos. Use depois de mexer em qualquer tela ou CSS do Mol.
---

# Conferir telas do Mol

1. Em `public/`, suba o app simulado em segundo plano: `MOL_E2E=1 npx vite --host 127.0.0.1 --port 4173` (não use `pkill -f vite` depois: mata o shell).
2. Rode `node ../.claude/skills/mol-conferir-telas/conferir.cjs` (todas as telas do /v3) ou passe só as telas mexidas: `... conferir.cjs 'v3/#/dieta'` (página antiga: `pages/dieta.html`).
3. Leia só o resumo impresso. Abra uma foto (`/tmp/mol-telas/<tamanho>-<tela>.png`) apenas quando o problema não estiver claro pelo texto, para economizar tokens.
4. Corrija e rode de novo só nas telas com problema.
5. Ao Chris, mande no máximo 1 ou 2 fotos recortadas de antes/depois, salvas em `/mnt/project-files/`.

Limites: Chromium emulando iPhone não reproduz o Safari (teclado, safe area, PWA instalado). Isso só o Chris testa no aparelho real, e só quando necessário.
Problemas que já existiam antes da reformulação aparecem no relatório; não corrija fora do escopo da tarefa, só anote.
