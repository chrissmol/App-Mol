# mol-lembretes

Lembretes de treino e refeição com o Mol fechado (Cloudflare Worker gratuito, Web Push).

- `GET /chave` → chave pública do servidor, usada pelo navegador para se inscrever.
- `PUT /lembretes` (com o token do login do Firebase) → guarda a agenda e o aparelho; `{ "enabled": false }` apaga tudo da pessoa.
- Cada pessoa tem um Durable Object com despertador próprio (`alarm`), que envia na hora marcada, no fuso dela. Sem cron.
- Guarda só: horários, dias e nomes das rotinas, frases do aviso e a inscrição do aparelho. Aparelho que saiu da conta é apagado no envio seguinte.
- O par de chaves (VAPID) nasce sozinho no primeiro uso e fica no Cloudflare; não há segredo para configurar.
- Testes: `public/tests/reminders-worker.test.js` (rodam no `npm test` do app).

O GitHub publica sozinho quando esta pasta muda na `main` (`.github/workflows/deploy-lembretes.yml`), com o segredo `CLOUDFLARE_API_TOKEN`.
Outra marca: publique com `--name` e `--var FIREBASE_PROJECT:<projeto>` próprios e preencha `remindersUrl` no `brands/<marca>.json`.
