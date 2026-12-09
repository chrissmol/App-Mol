---
name: mol-design
description: Regras visuais e de UX do Mol. Use antes de criar ou mudar qualquer tela, botão, card ou fluxo do app.
---

# Design do Mol

Estilo: app nativo iOS (Human Interface Guidelines), leve e limpo. Fluxos de treino inspirados no Hevy, sem copiar telas, ícones ou marca.

## Cores e tipo
- Fundo `#F2F4F3`; cards brancos, raio 20 px, sombra quase nula.
- Verde é a ÚNICA cor de ação (tokens em `public/brands/mol.json`: forest `#0f5f3a`, green `#1e7349`). Tom claro para selecionado.
- Vermelho `#FF3B5C` só para erro real ou apagar. Sem âmbar/laranja/amarelo: aviso = cinza neutro + ícone. Estado nunca só por cor.
- Título grande 34 px negrito; corpo 17 px; secundário 13 px cinza. Ícones Lucide em linha fina.

## Regras de tela
1. No máximo UMA ação principal (botão verde) por tela. Secundárias: botão de texto, linha de lista, menu "+" ou "⋯".
2. Nada sobrepõe nada. Barra do topo só fica sobre o conteúdo ao rolar (como no iOS); toast reserva espaço. Nada cortado; rolagem horizontal só com indicação visível.
3. Área de toque mínima 44×44. Respeitar safe area do iPhone (notch e barra home).
4. Cabeçalho igual em toda tela interna: voltar (chevron + nome da tela anterior), título, no máximo uma ação à direita.
5. Listas agrupadas (estilo Ajustes do iOS) em vez de muitos cards. Adicionar coisas = folha que sobe de baixo, não página nova.
6. Sem barra inferior fixa no celular. Menu por botão no canto do topo (dez/2026); descanso e treino em andamento como faixa fina no topo, com o conteúdo abaixo dela.
7. Iniciante e experiente: o iniciante vê explicação e treinos prontos; o avançado vê RIR, volume, recordes. Não misturar os dois na mesma tela.
8. Pets só em estado vazio e comemorações.
9. Texto em pt-BR, en e es completos (nada em português na versão em inglês). "Treino", nunca "Treinos".
10. PC: até duas colunas, largura máxima 1200 px. TV: textos grandes, foco visível, navegação por setas.

## Acessibilidade e desempenho
- Contraste AA, `aria-label` que contém o texto visível, foco visível, leitor de tela.
- Tela abre em menos de 2 s num celular médio; nada de biblioteca pesada para algo que o navegador já faz.

Depois de mexer: rode a skill `mol-conferir-telas`.
