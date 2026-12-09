# Mapa dos músculos

`v3/src/assets/mapa-muscular.png` vem de dois desenhos (frente e costas): `fontes/cinza.jpg` (linhas) e `fontes/colorido.jpg` (uma cor por grupo muscular). Para gerar de novo: `python3 -I scripts/boneco/gerar-mapa.py` (precisa de numpy, scipy e pillow).

O PNG guarda a zona de cada pixel no canal vermelho (1 a 11, na ordem do script) e a linha escura no verde. `v3/src/lib/Boneco.svelte` pinta cada zona de verde forte, verde médio ou cinza, conforme o treino.
