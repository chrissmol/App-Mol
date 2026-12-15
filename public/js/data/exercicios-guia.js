// Como fazer cada exercício da biblioteca: base → [execução, cuidados, { variação: o que muda nela }].
// Exercícios criados pela pessoa usam as regras gerais de exercise-presentation.js.
export const GUIA_EXERCICIOS = {
  // Peito
  'Supino Reto': [
    'Deite com olhos abaixo da barra, pés firmes no chão e escápulas juntas e para baixo. Desça controlando até tocar o meio do peito e empurre de volta, mantendo a mesma trajetória.',
    'Quicar a carga no peito, tirar o quadril do banco, abrir demais os cotovelos (mais de 75° do tronco) e soltar as escápulas no topo.',
    { Barra: 'Pegada um pouco mais aberta que os ombros e punho reto sobre o cotovelo. Treine pesado só com alguém para ajudar ou com as travas no rack.', Halteres: 'Os halteres podem descer um pouco além do peito e se aproximar no topo, sem bater um no outro. Para subir e descer do banco, apoie os halteres nas coxas.', Máquina: 'Ajuste o banco para que as pegadas fiquem na linha do meio do peito.', Smith: 'Posicione o banco para a barra descer no meio do peito; a trajetória é fixa, então ajuste antes de começar e use as travas.' },
  ],
  'Supino Inclinado': [
    'Banco entre 30° e 45°. Escápulas juntas, pés firmes. Desça até a parte de cima do peito, logo abaixo da clavícula, e empurre para cima e um pouco para trás.',
    'Inclinar demais o banco (vira exercício de ombro), arquear muito a lombar para tirar o peito do apoio e descer a carga no pescoço.',
    { Barra: 'Pegada na largura de sempre; tenha ajuda ou travas para cargas altas.', Halteres: 'Comece com os halteres na altura do peito e una-os no topo sem travar os cotovelos.', Máquina: 'Regule o assento para a pegada ficar na altura da parte de cima do peito.', Smith: 'Ajuste o banco para a barra descer logo abaixo da clavícula.' },
  ],
  'Supino Declinado': [
    'Prenda bem as pernas no apoio, junte as escápulas e desça até a parte de baixo do peito. Empurre na vertical.',
    'Descer a carga no pescoço, não travar as pernas e ficar de cabeça para baixo por muito tempo entre as séries.',
    { Barra: 'Peça ajuda para tirar e devolver a barra: na posição declinada é difícil sozinho.', Halteres: 'Entregue os halteres a alguém ou desça-os com cuidado ao terminar, sem soltar de lado.', Máquina: 'Ajuste o assento para a pegada ficar na linha da parte de baixo do peito.' },
  ],
  'Chest Press': [
    'Ajuste o assento para as pegadas ficarem na linha do meio do peito. Costas e cabeça no encosto, escápulas juntas. Empurre até quase esticar e volte devagar até sentir o peito alongar.',
    'Tirar as costas do encosto, deixar os ombros subirem para a orelha e voltar a carga batendo na pilha de pesos.',
    { 'Máquina Sentado': 'Pegada horizontal ou neutra, a que for mais confortável para o ombro.', 'Máquina Convergente': 'Os braços se aproximam no final: feche bem o movimento e segure um instante.', Unilateral: 'Um braço por vez. Segure o tronco firme sem girar para o lado que empurra.' },
  ],
  Crucifixo: [
    'Braços levemente dobrados e travados nesse ângulo. Abra até sentir o peito alongar, na altura do ombro, e feche como se abraçasse uma árvore.',
    'Dobrar e esticar o cotovelo durante o movimento (vira supino), descer além do ombro e usar carga que não deixa controlar a descida.',
    { 'Halteres no Banco Reto': 'Desça até os cotovelos ficarem na altura do banco, não abaixo.', 'Halteres no Banco Inclinado': 'Banco a 30°: foca a parte de cima do peito.', 'Peck Deck': 'Ajuste o banco para as pegadas ficarem na altura do peito e os ombros não irem para a frente.', 'Polia em Pé': 'Dê um passo à frente das polias, tronco um pouco inclinado, e feche as mãos à frente do peito.' },
  ],
  Crossover: [
    'Fique no meio das polias com um pé à frente. Cotovelos levemente dobrados e fixos. Traga as mãos para a frente do corpo apertando o peito e volte devagar até sentir alongar.',
    'Dobrar os cotovelos para puxar com os braços, girar o tronco e deixar os ombros caírem para a frente no fim.',
    { 'Polia Alta': 'Puxe de cima para baixo, mãos se encontrando na altura do umbigo: foca a parte de baixo do peito.', 'Polia Média': 'Puxe na altura do peito, mãos se encontrando à frente do esterno.', 'Polia Baixa': 'Puxe de baixo para cima, mãos terminando na altura do queixo: foca a parte de cima do peito.', Unilateral: 'Um braço por vez, cruzando um pouco à frente do corpo. Segure-se na máquina com a outra mão.', 'Banco Inclinado': 'Banco inclinado entre as polias baixas, como um crucifixo inclinado com tensão constante.' },
  ],
  Pullover: [
    'Braços quase esticados acima do peito. Leve a carga para trás da cabeça num arco, até sentir alongar o peito e as costas, e volte até a linha dos ombros.',
    'Dobrar e esticar muito os cotovelos, arquear a lombar para descer mais e ir além do que o ombro aguenta sem dor.',
    { Halter: 'Segure um halter com as duas mãos, deitado no banco, quadril estável.', 'Polia com Barra': 'Em pé, de frente para a polia alta, quadril para trás e braços quase retos: puxe a barra até as coxas.', Máquina: 'Ajuste o assento para o ombro ficar alinhado ao eixo da máquina.' },
  ],
  Paralelas: [
    'Segure as barras com os braços esticados, tronco um pouco inclinado à frente. Desça até o ombro ficar na altura do cotovelo e empurre de volta.',
    'Descer muito fundo com dor no ombro, deixar os ombros subirem para a orelha e balançar as pernas.',
    { 'Peso do Corpo': 'Comece com poucas repetições bem feitas; se ainda não consegue, use a máquina assistida.', 'Com Carga': 'Prenda a anilha ou o halter num cinto. Aumente a carga só quando fizer 10 repetições sem perder a técnica.', 'Máquina Assistida': 'Quanto mais peso na máquina, mais fácil. Vá tirando peso ao longo das semanas.' },
  ],
  'Flexão de Braço': [
    'Mãos um pouco mais abertas que os ombros, corpo reto da cabeça ao pé e abdômen firme. Desça até o peito quase encostar e empurre.',
    'Deixar o quadril cair ou subir, abrir os cotovelos a 90° do corpo e fazer meia repetição.',
    { Solo: 'Se ainda não consegue com o corpo reto, apoie os joelhos.', Inclinada: 'Mãos num banco: mais fácil, bom para começar.', Declinada: 'Pés num banco: mais difícil e foca a parte de cima do peito.' },
  ],
  'Squeeze Press com Halteres': [
    'Deitado, segure os halteres encostados um no outro sobre o peito, palmas viradas uma para a outra. Aperte um contra o outro o tempo todo enquanto sobe e desce.',
    'Deixar os halteres se separarem, descer rápido e usar carga alta demais: aqui vale a contração, não o peso.',
  ],

  // Costas
  'Puxada Alta': [
    'Sente com as coxas presas no apoio e o tronco levemente inclinado para trás. Puxe a barra até a parte de cima do peito levando os cotovelos para baixo e volte até esticar os braços.',
    'Balançar o tronco para trás para ajudar, puxar a barra atrás da nuca e encolher os ombros no fim.',
    { 'Pegada Aberta': 'Pegada pronada, um palmo mais aberta que os ombros: foca a largura das costas.', Triângulo: 'Pegada neutra fechada: deixa puxar mais carga e alcança mais amplitude.', Supinada: 'Palmas para você, na largura dos ombros: trabalha mais o bíceps junto.', 'Neutra Fechada': 'Pegador de palmas frente a frente, mãos próximas.', Unilateral: 'Um braço por vez, girando levemente o tronco para alongar no alto.', Corda: 'Abra a corda no fim, levando as mãos para os lados do peito.', Máquina: 'Ajuste o assento para as alças ficarem ao alcance com os braços esticados.' },
  ],
  'Barra Fixa': [
    'Pendure com os braços esticados, abdômen firme. Puxe até o queixo passar da barra levando o peito em direção a ela e desça devagar até esticar.',
    'Balançar as pernas para dar impulso, fazer meia repetição e soltar o corpo na descida.',
    { Pronada: 'Palmas para a frente, um pouco mais abertas que os ombros.', Supinada: 'Palmas para você, na largura dos ombros: mais fácil, usa mais bíceps.', Neutra: 'Palmas frente a frente: costuma ser a mais confortável para o ombro.', 'Com Carga': 'Prenda a carga num cinto só quando fizer 8 repetições limpas sem ela.', 'Máquina Assistida': 'Quanto mais peso na máquina, mais fácil. Tire peso aos poucos.' },
  ],
  'Remada Baixa': [
    'Sente com os joelhos levemente dobrados e coluna reta. Puxe a pegada até a barriga levando os cotovelos para trás e juntando as escápulas. Volte até esticar os braços sem curvar as costas.',
    'Balançar o tronco para frente e para trás, curvar a lombar ao voltar e encolher os ombros.',
    { Triângulo: 'Pegada neutra fechada, puxando até o umbigo.', 'Pegada Aberta': 'Barra larga e pronada, puxando na altura do peito: foca a parte de cima das costas.', 'Barra Reta': 'Pegada na largura dos ombros, puxando até a parte de baixo do peito.', Corda: 'Abra a corda no fim, cotovelos para os lados.', Unilateral: 'Um braço por vez, sem girar o tronco para alcançar mais.' },
  ],
  'Remada Curvada': [
    'Joelhos levemente dobrados, quadril para trás e tronco inclinado com coluna reta. Puxe a carga até a barriga levando os cotovelos para trás e desça controlando.',
    'Arredondar a lombar, levantar o tronco a cada repetição para ajudar e puxar só com os braços.',
    { 'Barra Pronada': 'Palmas para baixo, na largura dos ombros, puxando até a parte de baixo do peito.', 'Barra Supinada': 'Palmas para cima, puxando até o umbigo, cotovelos perto do corpo.', Halteres: 'Palmas viradas uma para a outra, cotovelos rentes ao corpo.', Smith: 'A barra guiada deixa focar no puxar; ajuste a altura das travas.', Pendlay: 'A barra volta ao chão em toda repetição, tronco quase paralelo ao chão, puxada explosiva.', 'Halteres no Banco Inclinado': 'Peito apoiado no banco inclinado: tira a carga da lombar.' },
  ],
  'Remada Unilateral': [
    'Apoie a mão e o joelho do mesmo lado no banco, coluna reta. Puxe a carga até o quadril com o cotovelo rente ao corpo e desça até alongar.',
    'Girar o tronco para levantar mais peso, puxar só com o braço e curvar as costas.',
    { 'Serrote com Halter': 'Leve o halter em direção ao quadril, não ao ombro.', Polia: 'Em pé ou sentado, puxe a alça da polia média até a cintura.', 'Máquina Articulada': 'Peito no apoio; um braço por vez.', Landmine: 'Uma ponta da barra presa; puxe a outra ponta até o quadril com o tronco inclinado.' },
  ],
  'Remada Cavalinho': [
    'Pés firmes, joelhos dobrados e tronco inclinado com coluna reta. Puxe a pegada até o peito juntando as escápulas e desça controlando.',
    'Arredondar a lombar, levantar o tronco para ajudar e usar o quadril para dar impulso.',
    { 'Barra T Livre': 'A barra fica presa numa ponta; mantenha a lombar firme o tempo todo.', 'Com Apoio de Peito': 'Peito no apoio: protege a lombar e isola as costas.' },
  ],
  'Remada na Máquina': [
    'Ajuste o assento para as pegadas ficarem na altura do peito, com o peito no apoio. Puxe levando os cotovelos para trás, junte as escápulas e volte até alongar.',
    'Tirar o peito do apoio, encolher os ombros e voltar a carga de uma vez.',
    { Pronada: 'Palmas para baixo e cotovelos abertos: foca a parte de cima das costas.', Neutra: 'Palmas frente a frente e cotovelos perto do corpo: foca o meio das costas.', Articulada: 'Cada lado se move sozinho: o lado mais fraco não se esconde.' },
  ],
  'Pulldown Braços Estendidos': [
    'Em pé, de frente para a polia alta, quadril um pouco para trás. Com os braços quase retos, leve a pegada até as coxas usando as costas e volte até a altura da cabeça.',
    'Dobrar os cotovelos (vira tríceps), balançar o tronco e subir a pegada além da cabeça.',
    { 'Barra Reta': 'Mãos na largura dos ombros.', Corda: 'Abra a corda no fim, levando as mãos para os lados das coxas.' },
  ],
  'Levantamento Terra': [
    'Pés na largura do quadril, barra sobre o meio do pé. Segure, empurre o chão com as pernas mantendo coluna reta e barra colada ao corpo, e trave em pé com glúteo contraído. Desça pelo mesmo caminho.',
    'Arredondar a lombar, afastar a barra do corpo, puxar com os braços e inclinar para trás no topo.',
    { Convencional: 'Mãos por fora das pernas.', 'Sumô': 'Pés bem abertos e pontas para fora, mãos por dentro das pernas: tronco mais em pé.', 'Trap Bar': 'Fique no centro da barra hexagonal com pegada neutra: mais fácil de manter a postura.', Halteres: 'Halteres ao lado das pernas; ótimo para aprender o movimento.', 'Rack Pull': 'Barra apoiada no rack na altura do joelho: começa do meio do movimento e permite mais carga.' },
  ],
  'Hiperextensão Lombar': [
    'Apoie o quadril no banco e cruze os braços no peito. Desça o tronco com coluna reta dobrando no quadril e suba até alinhar com as pernas.',
    'Subir além da linha do corpo arqueando a lombar, fazer rápido e arredondar as costas na descida.',
    { 'Banco 45º': 'Comece só com o peso do corpo.', 'Com Carga': 'Abrace uma anilha ou um halter junto ao peito.' },
  ],

  // Ombros
  Desenvolvimento: [
    'Abdômen firme e costas apoiadas ou retas. Empurre a carga da altura do queixo até em cima, sem travar os cotovelos, e desça controlando.',
    'Arquear a lombar para empurrar, descer muito abaixo do queixo com dor no ombro e jogar a carga com impulso das pernas.',
    { 'Barra em Pé': 'Contraia glúteos e abdômen; tire a cabeça do caminho e passe-a por baixo da barra no topo.', 'Barra Sentado': 'Banco com encosto quase reto; barra desce à frente do rosto.', Halteres: 'Comece com os halteres na altura das orelhas, palmas para a frente ou levemente viradas.', Arnold: 'Comece com as palmas para você e gire até ficarem para a frente enquanto sobe.', Máquina: 'Ajuste o assento para as pegadas ficarem na altura do ombro.', Smith: 'Banco posicionado para a barra descer à frente do rosto.', 'Unilateral na Polia': 'Um braço por vez, de costas para a polia baixa.', Landmine: 'Empurre a ponta da barra para a frente e para cima, um braço por vez: amigável para o ombro.' },
  ],
  'Elevação Lateral': [
    'Braços ao lado do corpo, cotovelos levemente dobrados. Suba os braços para os lados até a altura do ombro, guiando pelos cotovelos, e desça devagar.',
    'Balançar o corpo, subir acima do ombro encolhendo o trapézio e usar carga que não deixa descer controlando.',
    { Halteres: 'Em pé, tronco levemente à frente.', 'Sentado com Halteres': 'Sentado, sem ajuda do corpo: mais isolado.', Polia: 'Polia baixa do lado oposto ao braço; tensão constante.', 'Polia por Trás do Corpo': 'O cabo passa por trás das pernas: começa com o ombro mais alongado.', Máquina: 'Ajuste o assento para o ombro ficar alinhado ao eixo.', 'Deitado no Banco Inclinado': 'Deitado de lado no banco inclinado, um braço por vez: mais tensão no começo do movimento.' },
  ],
  'Elevação Frontal': [
    'Em pé, abdômen firme. Suba a carga à frente do corpo até a altura dos olhos com cotovelos levemente dobrados e desça devagar.',
    'Balançar o tronco, subir muito acima da cabeça e usar carga alta: é um exercício leve.',
    { Halteres: 'Alternado ou os dois juntos.', Barra: 'Pegada na largura dos ombros.', Anilha: 'Segure a anilha pelas laterais.', 'Polia com Corda': 'De costas para a polia baixa, com a corda entre as pernas.' },
  ],
  'Crucifixo Inverso': [
    'Tronco inclinado ou peito apoiado, braços levemente dobrados. Abra os braços para os lados até a linha do corpo, apertando a parte de trás do ombro, e volte devagar.',
    'Juntar as escápulas e puxar com as costas, subir o tronco para ajudar e usar carga pesada.',
    { Halteres: 'Em pé, tronco inclinado à frente com coluna reta.', 'Peck Deck Inverso': 'Peito no encosto, pegadas na altura dos ombros.', Polia: 'Cabos cruzados na altura dos ombros; abra para os lados.', 'Banco Inclinado': 'Peito apoiado no banco inclinado: tira o balanço.' },
  ],
  'Face Pull na Polia': [
    'Corda na polia alta, na altura do rosto. Puxe em direção à testa abrindo a corda e levando as mãos para trás das orelhas, cotovelos altos. Volte devagar.',
    'Puxar até o peito com os cotovelos baixos, inclinar o corpo para trás e usar carga pesada.',
  ],
  'Remada Alta': [
    'Pegada um pouco mais aberta que os ombros. Puxe a carga rente ao corpo até a parte de baixo do peito, cotovelos guiando para os lados, e desça devagar.',
    'Pegada muito fechada, subir acima do peito com dor no ombro e balançar o tronco.',
    { 'Barra W': 'Pegada na largura dos ombros ou um pouco mais.', Halteres: 'Cada braço livre: costuma ser mais confortável.', Polia: 'Barra na polia baixa: tensão constante.' },
  ],
  Encolhimento: [
    'Em pé, braços esticados segurando a carga. Suba os ombros em direção às orelhas, segure um instante e desça devagar.',
    'Girar os ombros, dobrar os cotovelos e mexer a cabeça para ajudar.',
    { Barra: 'Barra à frente das coxas.', Halteres: 'Halteres ao lado do corpo.', Máquina: 'Ajuste a altura das alças.', Smith: 'Barra guiada à frente do corpo.', Polia: 'Barra na polia baixa: tensão constante.' },
  ],

  // Bíceps e antebraço
  'Rosca Direta': [
    'Em pé, cotovelos colados ao corpo. Suba a carga dobrando só o cotovelo até o bíceps contrair e desça até quase esticar o braço.',
    'Balançar o tronco, levar o cotovelo para a frente e descer rápido sem controlar.',
    { 'Barra Reta': 'Pegada na largura dos ombros; se o punho reclamar, use a barra W.', 'Barra W': 'Pegada nas curvas da barra: mais confortável para o punho.', 'Halteres Alternada': 'Um braço por vez, girando a palma para cima enquanto sobe.', 'Halteres Simultânea': 'Os dois braços juntos, sem balançar.', Polia: 'Barra na polia baixa: tensão em todo o movimento.', Máquina: 'Ajuste o assento para o cotovelo ficar alinhado ao eixo.' },
  ],
  'Rosca Martelo': [
    'Palmas viradas uma para a outra o movimento todo. Cotovelos colados ao corpo; suba dobrando o cotovelo e desça devagar.',
    'Balançar o corpo, girar o punho e levar o cotovelo para a frente.',
    { Halteres: 'Alternado ou os dois juntos.', 'Corda na Polia': 'Corda na polia baixa, palmas frente a frente.', 'Cruzada no Corpo': 'Leve o halter em direção ao ombro oposto.', 'Banco Inclinado': 'Sentado no banco inclinado, braços pendurados para trás: mais alongamento.' },
  ],
  'Rosca Scott': [
    'Axilas encostadas no topo do banco Scott, braços apoiados. Suba até o bíceps contrair e desça devagar até quase esticar.',
    'Esticar o braço de uma vez embaixo (força o cotovelo), tirar o braço do apoio e levantar o quadril.',
    { 'Barra W': 'Pegada nas curvas da barra.', 'Halter Unilateral': 'Um braço por vez, com o outro segurando o banco.', Máquina: 'Ajuste o assento para o cotovelo ficar no eixo.', Polia: 'Banco Scott de frente para a polia baixa.' },
  ],
  'Rosca Inclinada': [
    'Sentado no banco a 45°–60°, braços pendurados ao lado do corpo. Suba sem levar o cotovelo à frente e desça até alongar bem o bíceps.',
    'Tirar as costas do banco, levar o cotovelo à frente e usar carga alta: o alongamento já deixa difícil.',
    { Halteres: 'Os dois braços juntos ou alternados.', Unilateral: 'Um braço por vez, com mais atenção à descida.' },
  ],
  'Rosca Concentrada': [
    'Sentado, cotovelo apoiado na parte de dentro da coxa. Suba até contrair bem o bíceps e desça devagar.',
    'Usar o ombro ou o tronco para subir e tirar o cotovelo do apoio.',
    { Halter: 'Um halter por vez.', Polia: 'Alça na polia baixa: tensão constante.' },
  ],
  'Rosca Bayesian na Polia': [
    'De costas para a polia baixa, um passo à frente, braço levemente atrás do corpo. Suba dobrando o cotovelo sem levar o braço à frente e desça até alongar.',
    'Deixar o cotovelo ir para a frente, girar o tronco e voltar de uma vez.',
  ],
  'Rosca Spider': [
    'Deite de bruços no banco inclinado, braços pendurados na vertical. Suba dobrando só o cotovelo e desça até quase esticar.',
    'Levar o cotovelo para trás para ajudar e tirar o peito do banco.',
    { 'Barra W': 'Pegada nas curvas da barra.', Halteres: 'Palmas para cima, os dois juntos.' },
  ],
  'Rosca 21 (Barra W)': [
    'Faça 7 repetições da metade de baixo até a metade, 7 da metade até em cima e 7 completas, sem descanso.',
    'Usar carga alta (são 21 repetições seguidas) e balançar o corpo nas últimas.',
  ],
  'Rosca Invertida': [
    'Palmas para baixo, cotovelos colados ao corpo. Suba dobrando o cotovelo com o punho reto e desça devagar.',
    'Dobrar o punho, balançar o corpo e usar carga alta: é um exercício de antebraço.',
    { 'Barra W': 'Pegada na largura dos ombros.', Polia: 'Barra na polia baixa.' },
  ],
  'Rosca Punho': [
    'Sentado, antebraços apoiados nas coxas ou num banco, palmas para cima. Deixe a carga rolar até os dedos e suba dobrando só o punho.',
    'Levantar o antebraço do apoio e fazer rápido.',
    { Barra: 'Os dois punhos juntos.', Halteres: 'Um punho por vez ou os dois.', Polia: 'Barra na polia baixa.' },
  ],
  'Rosca Punho Invertida': [
    'Antebraços apoiados, palmas para baixo. Suba o dorso da mão dobrando só o punho e desça devagar.',
    'Usar carga alta e tirar o antebraço do apoio.',
    { Barra: 'Barra leve, pegada na largura dos ombros.', Halteres: 'Um punho por vez.' },
  ],
  'Caminhada do Fazendeiro': [
    'Segure dois halteres pesados ao lado do corpo, ombros para trás e abdômen firme. Caminhe com passos curtos por 20 a 40 metros ou segundos.',
    'Inclinar o tronco, encolher os ombros e soltar a carga no chão de qualquer jeito.',
  ],

  // Tríceps
  'Tríceps na Polia': [
    'Em pé, cotovelos colados ao corpo. Empurre a pegada para baixo até esticar os braços e volte até o cotovelo dobrar a 90°, sem mexer os ombros.',
    'Abrir os cotovelos, inclinar o tronco sobre a carga e deixar o cotovelo subir na volta.',
    { Corda: 'Abra a corda no fim, mãos para os lados das coxas.', 'Barra Reta': 'Palmas para baixo, mãos na largura dos ombros.', 'Barra V': 'Pegada em V: costuma ser confortável para o punho.', 'Pegada Invertida': 'Palmas para cima: carga mais leve.', Unilateral: 'Um braço por vez com a alça.' },
  ],
  'Tríceps Francês': [
    'Braços acima da cabeça, cotovelos apontando para a frente. Desça a carga atrás da cabeça dobrando só o cotovelo e estique de volta.',
    'Abrir os cotovelos, arquear a lombar e descer rápido atrás da cabeça.',
    { 'Corda na Polia': 'De costas para a polia, um pé à frente, estique a corda para a frente e para cima.', 'Halter com as Duas Mãos': 'Segure um halter pela parte de cima, sentado com encosto.', 'Halter Unilateral': 'Um braço por vez, a outra mão segurando o cotovelo.', 'Barra W': 'Sentado, pegada fechada nas curvas.' },
  ],
  'Tríceps Testa': [
    'Deitado, braços apontados para o teto. Desça a carga em direção à testa dobrando só o cotovelo e estique de volta.',
    'Abrir os cotovelos, mexer o ombro junto e descer rápido em direção ao rosto.',
    { 'Barra W': 'Pegada fechada nas curvas.', Halteres: 'Palmas viradas uma para a outra.', Polia: 'Deitado de frente para a polia baixa: tensão constante.' },
  ],
  'Tríceps Coice': [
    'Tronco inclinado e braço colado ao corpo, paralelo ao chão. Estique o cotovelo levando a carga para trás e volte até 90°.',
    'Deixar o braço cair, balançar a carga e usar peso alto.',
    { Halter: 'Mão livre apoiada num banco.', Polia: 'Alça na polia baixa: tensão constante.' },
  ],
  'Tríceps na Máquina': [
    'Ajuste o assento para o cotovelo ficar alinhado ao eixo. Empurre até esticar e volte devagar.',
    'Tirar as costas do encosto e mexer os ombros para empurrar.',
  ],
  Mergulho: [
    'Tronco o mais reto possível e cotovelos para trás. Desça até o cotovelo ficar a 90° e empurre até esticar.',
    'Descer muito fundo com dor no ombro e abrir os cotovelos.',
    { Paralelas: 'Tronco em pé: foca o tríceps.', Banco: 'Mãos num banco atrás do corpo, pernas à frente; quadril perto do banco.', 'Máquina Assistida': 'Quanto mais peso na máquina, mais fácil.' },
  ],
  'Supino Fechado': [
    'Pegada na largura dos ombros, cotovelos perto do corpo. Desça até a parte de baixo do peito e empurre esticando os braços.',
    'Pegada fechada demais (machuca o punho), abrir os cotovelos e quicar no peito.',
    { Barra: 'Tenha ajuda ou travas para cargas altas.', Smith: 'Trajetória fixa: ajuste o banco antes.' },
  ],

  // Pernas
  'Agachamento Livre': [
    'Pés na largura dos ombros, pontas levemente para fora. Desça levando o quadril para trás e para baixo, joelhos seguindo a linha dos pés, até onde mantiver a coluna reta, e suba empurrando o chão.',
    'Joelhos entrando para dentro, calcanhar saindo do chão, arredondar a lombar no fundo e jogar o tronco à frente na subida.',
    { Barra: 'Barra apoiada no trapézio, não no pescoço. Use as travas de segurança do rack.', 'Frontal com Barra': 'Barra apoiada na frente dos ombros, cotovelos altos: tronco mais em pé.', 'Com Pausa': 'Pare 2 segundos no fundo sem relaxar e suba.', 'Goblet com Halter': 'Segure um halter junto ao peito: ótimo para aprender.', 'Sumô com Halter': 'Pés bem abertos, pontas para fora, halter pendurado entre as pernas.' },
  ],
  'Agachamento no Smith': [
    'Ajuste a altura das travas e a posição dos pés antes. Desça controlando até onde mantiver a coluna reta e suba empurrando o chão.',
    'Pés na posição errada para a trajetória fixa, joelhos entrando e tirar o calcanhar do chão.',
    { Tradicional: 'Pés logo abaixo da barra.', 'Pés à Frente': 'Pés um passo à frente: foca mais o quadríceps e alivia a lombar.', 'Sumô': 'Pés bem abertos, pontas para fora: foca adutores e glúteos.', Frontal: 'Barra na frente dos ombros, cotovelos altos.' },
  ],
  'Agachamento Hack': [
    'Costas e ombros no encosto, pés no meio da plataforma. Destrave, desça até as coxas passarem de 90° se o joelho permitir e suba sem travar os joelhos.',
    'Tirar o quadril do encosto, calcanhar saindo da plataforma e travar os joelhos no topo.',
    { Tradicional: 'Pés na largura dos ombros.', 'Pés Juntos': 'Pés próximos e mais baixos: foca o quadríceps.', 'Pés Afastados': 'Pés abertos e pontas para fora: foca adutores e glúteos.', Unilateral: 'Uma perna por vez, com carga mais leve.' },
  ],
  'Agachamento Pendular': [
    'Costas no apoio e pés no meio da plataforma. Desça fundo controlando, joelhos seguindo os pés, e suba empurrando.',
    'Tirar o calcanhar da plataforma, voltar de uma vez e travar os joelhos.',
  ],
  'Belt Squat na Máquina': [
    'Prenda o cinto no quadril, pés na plataforma. Agache mantendo o tronco em pé e suba empurrando o chão. A coluna fica sem carga.',
    'Deixar os joelhos entrarem e inclinar o tronco à frente.',
  ],
  'Leg Press': [
    'Costas e quadril colados no encosto, pés na plataforma. Desça até onde o quadril não sair do encosto e empurre sem travar os joelhos.',
    'Descer tanto que o quadril sai do encosto (força a lombar), travar os joelhos no topo e empurrar com as mãos nos joelhos.',
    { '45º': 'Pés na largura dos ombros, no meio da plataforma.', '45º Pés Juntos': 'Pés próximos: foca o quadríceps.', '45º Pés Altos': 'Pés no alto da plataforma: foca glúteos e posterior.', '45º Unilateral': 'Uma perna por vez, pé no meio da plataforma; a outra fica apoiada fora dela.', Horizontal: 'Sentado: ajuste o encosto para descer bem.', 'Horizontal Unilateral': 'Uma perna por vez, carga mais leve.', Vertical: 'Deitado, empurrando para cima: comece leve.' },
  ],
  'Cadeira Extensora': [
    'Ajuste o encosto para o joelho ficar alinhado ao eixo e o rolo acima do tornozelo. Estique as pernas até em cima, segure um instante e desça devagar.',
    'Chutar a carga, tirar o quadril do assento e descer rápido.',
    { Tradicional: 'As duas pernas juntas.', Unilateral: 'Uma perna por vez: o lado mais fraco não se esconde.', 'Com Isometria': 'Segure 2 a 3 segundos no topo em cada repetição.' },
  ],
  Afundo: [
    'Dê um passo largo e desça o joelho de trás em direção ao chão, tronco em pé e joelho da frente seguindo a linha do pé. Suba empurrando com a perna da frente.',
    'Passo curto demais, joelho da frente entrando para dentro e bater o joelho de trás no chão.',
    { Halteres: 'Halteres ao lado do corpo, parado no lugar ou alternando.', Barra: 'Barra no trapézio: só com bom equilíbrio.', Smith: 'Barra guiada: mais estável.', 'Reverso no Smith': 'Dê o passo para trás: mais fácil para o joelho.', 'Caminhando com Halteres': 'Avance alternando as pernas pelo espaço.' },
  ],
  'Agachamento Búlgaro': [
    'Pé de trás apoiado num banco, pé da frente um passo grande à frente. Desça na vertical até a coxa da frente ficar paralela ao chão e suba.',
    'Pé da frente perto demais do banco, joelho entrando e perder o equilíbrio por pressa.',
    { Halteres: 'Halteres ao lado do corpo.', Barra: 'Barra no trapézio: exige bom equilíbrio.', Smith: 'Barra guiada: mais estável.' },
  ],
  'Subida no Banco': [
    'Pé inteiro no banco ou caixa. Suba empurrando com a perna de cima, sem impulso da de baixo, e desça devagar.',
    'Dar impulso com a perna de baixo, banco alto demais e joelho entrando.',
    { Halteres: 'Halteres ao lado do corpo.', Smith: 'Barra guiada nos ombros.' },
  ],
  'Agachamento Sissy': [
    'Calcanhares presos ou elevados, joelhos indo para a frente e corpo reto dos joelhos à cabeça. Desça devagar e suba.',
    'Dobrar o quadril, ir rápido e forçar com dor no joelho.',
    { Máquina: 'Prenda as pernas no apoio.', 'Peso do Corpo': 'Segure em algo firme para o equilíbrio.' },
  ],
  'Mesa Flexora': [
    'Deitado de bruços, joelho na beira do banco e rolo acima do calcanhar. Dobre as pernas trazendo o rolo até o glúteo e desça devagar.',
    'Tirar o quadril do banco, chutar a carga e descer rápido.',
    { Tradicional: 'As duas pernas juntas.', Unilateral: 'Uma perna por vez.' },
  ],
  'Cadeira Flexora': [
    'Sentado, joelho alinhado ao eixo, coxa presa pelo apoio. Dobre as pernas puxando o rolo para baixo e volte devagar.',
    'Tirar o quadril do assento e voltar de uma vez.',
    { Tradicional: 'As duas pernas juntas.', Unilateral: 'Uma perna por vez.' },
  ],
  'Flexora em Pé na Máquina': [
    'Joelho apoiado na almofada e rolo atrás do tornozelo. Dobre a perna trazendo o calcanhar ao glúteo, segure um instante e volte devagar. Uma perna por vez.',
    'Mexer o quadril para ajudar, tirar o joelho do apoio e voltar de uma vez.',
  ],
  Stiff: [
    'Joelhos quase retos. Leve o quadril para trás descendo a carga rente às pernas com a coluna reta, até sentir o posterior alongar, e suba contraindo o glúteo.',
    'Arredondar a lombar, afastar a carga das pernas e descer além do que a flexibilidade deixa.',
    { Barra: 'Pegada na largura dos ombros.', Halteres: 'Halteres à frente das coxas.', Smith: 'Barra guiada à frente do corpo.', 'Unilateral com Halter': 'Uma perna no chão, a outra vai para trás: exige equilíbrio.' },
  ],
  'Levantamento Terra Romeno': [
    'Joelhos levemente dobrados e fixos. Desça a carga rente às coxas levando o quadril para trás, coluna reta, até abaixo dos joelhos, e suba empurrando o quadril para a frente.',
    'Arredondar a lombar, dobrar mais os joelhos (vira agachamento) e afastar a carga do corpo.',
    { Barra: 'Pegada na largura dos ombros.', Halteres: 'Halteres à frente das coxas.', Smith: 'Barra guiada: mais estável.' },
  ],
  'Good Morning': [
    'Barra no trapézio, joelhos levemente dobrados. Leve o quadril para trás inclinando o tronco com coluna reta até quase paralelo ao chão e suba.',
    'Arredondar as costas, usar carga alta e dobrar muito os joelhos.',
    { Barra: 'Comece bem leve.', Smith: 'Barra guiada: mais estável.' },
  ],
  'Flexão Nórdica': [
    'Ajoelhado com os tornozelos presos. Desça o corpo reto para a frente o mais devagar possível, usando o posterior, apoie as mãos no chão e volte.',
    'Dobrar o quadril e cair rápido. Comece com poucas repetições: é muito intenso.',
  ],
  'Elevação Pélvica': [
    'Costas apoiadas no banco na altura das escápulas, pés firmes e carga sobre o quadril. Suba o quadril até alinhar com o tronco, aperte o glúteo e desça.',
    'Arquear a lombar no topo, pés longe ou perto demais e subir empurrando com as costas.',
    { Barra: 'Use uma proteção na barra.', 'Máquina': 'Ajuste o cinto ou o apoio no quadril.', Smith: 'Barra guiada: mais estável.', Halter: 'Halter apoiado no quadril.', Unilateral: 'Uma perna por vez.' },
  ],
  'Glúteo na Polia': [
    'Tornozeleira na polia baixa, de frente para a máquina e segurando nela. Leve a perna para trás contraindo o glúteo, sem arquear a lombar, e volte devagar.',
    'Arquear a lombar para subir mais, balançar a perna e girar o quadril.',
    { 'Joelho Flexionado': 'Joelho dobrado a 90°, empurrando o calcanhar para o teto.', 'Perna Estendida': 'Perna esticada, levando-a para trás e para cima.' },
  ],
  'Glúteo na Máquina': [
    'Ajuste a máquina, apoie o peito ou os braços e empurre a plataforma para trás com o pé, contraindo o glúteo. Volte devagar.',
    'Arquear a lombar e voltar a carga de uma vez.',
  ],
  'Pull-through na Polia': [
    'De costas para a polia baixa, corda entre as pernas. Leve o quadril para trás com coluna reta e suba empurrando o quadril para a frente, contraindo o glúteo.',
    'Puxar com os braços, agachar em vez de levar o quadril para trás e arquear a lombar no topo.',
  ],
  'Cadeira Abdutora': [
    'Costas no encosto, apoios por fora dos joelhos. Abra as pernas o máximo que controlar, segure um instante e feche devagar.',
    'Voltar de uma vez batendo os pesos e mexer o tronco para abrir.',
    { Tradicional: 'Costas apoiadas.', 'Tronco à Frente': 'Tronco inclinado à frente: foca mais o glúteo.' },
  ],
  'Abdução na Polia': [
    'Tornozeleira na polia baixa, de lado para a máquina. Leve a perna de fora para o lado, sem inclinar o tronco, e volte devagar.',
    'Inclinar o tronco, girar o pé para cima e balançar.',
  ],
  'Cadeira Adutora': [
    'Costas no encosto, apoios por dentro dos joelhos. Feche as pernas apertando, segure um instante e abra devagar até onde for confortável.',
    'Abrir demais com dor na virilha e soltar a carga na volta.',
    { Tradicional: 'As duas pernas juntas.', Unilateral: 'Uma perna por vez.' },
  ],
  'Adução na Polia': [
    'Tornozeleira na polia baixa, de lado para a máquina com a perna de dentro presa. Traga a perna para dentro cruzando à frente da outra e volte devagar.',
    'Inclinar o tronco e balançar a perna.',
  ],

  // Panturrilha
  'Panturrilha em Pé': [
    'Ponta dos pés no degrau, joelhos esticados mas não travados. Desça o calcanhar até alongar bem, pare um instante e suba o máximo possível.',
    'Fazer rápido quicando embaixo, dobrar os joelhos para ajudar e fazer meia repetição.',
    { 'Máquina': 'Ombros sob o apoio.', Smith: 'Barra nos ombros e um degrau sob os pés.', 'Halter Unilateral': 'Um pé por vez, segurando o halter do mesmo lado.', Burrinho: 'Tronco inclinado à frente, quadril sob o apoio: mais alongamento.' },
  ],
  'Panturrilha Sentado': [
    'Sentado, apoio sobre as coxas perto dos joelhos e ponta dos pés no degrau. Desça o calcanhar até alongar e suba o máximo possível.',
    'Quicar embaixo e fazer meia repetição.',
    { 'Máquina': 'Ajuste o apoio para encaixar firme nas coxas.', 'Halter nos Joelhos': 'Halter ou anilha sobre os joelhos, pés num degrau.' },
  ],
  'Panturrilha no Leg Press': [
    'Só a ponta dos pés na borda da plataforma, joelhos quase esticados. Empurre com a ponta dos pés e volte até alongar. Mantenha a trava de segurança perto.',
    'Deixar os pés escorregarem, dobrar os joelhos e fazer rápido.',
    { '45º': 'No leg press 45°.', Horizontal: 'No leg press sentado.', Unilateral: 'Um pé por vez, carga mais leve.' },
  ],
  'Panturrilha no Hack': [
    'De frente para o encosto do hack, ponta dos pés na borda da plataforma. Desça o calcanhar até alongar e suba o máximo possível.',
    'Dobrar os joelhos e quicar embaixo.',
  ],

  // Abdômen
  'Abdominal na Polia': [
    'Corda na polia alta, mãos junto à cabeça. Enrole o tronco levando os cotovelos em direção às coxas, contraindo o abdômen, e volte devagar.',
    'Puxar com os braços, sentar sobre os calcanhares para descer e não enrolar a coluna.',
    { Ajoelhado: 'Ajoelhado de frente para a polia.', 'Em Pé': 'Em pé de costas para a polia, joelhos levemente dobrados.' },
  ],
  'Abdominal na Máquina': [
    'Ajuste o assento e enrole o tronco contraindo o abdômen. Volte devagar.',
    'Puxar com os braços e voltar a carga de uma vez.',
    { Crunch: 'Flexão do tronco para a frente.', 'Rotação de Tronco': 'Gire o tronco para um lado e depois para o outro: foca os oblíquos.' },
  ],
  'Abdominal Supra': [
    'Deitado, joelhos dobrados. Enrole o tronco tirando as escápulas do chão, contraindo o abdômen, e desça devagar.',
    'Puxar a cabeça com as mãos, subir com impulso e soltar o corpo na descida.',
    { Solo: 'Pés no chão.', 'Banco Declinado': 'Pés presos no banco declinado: mais difícil.', 'Com Carga': 'Segure uma anilha no peito.' },
  ],
  'Elevação de Pernas': [
    'Suba as pernas levando o quadril para cima no fim e desça devagar, sem balançar.',
    'Usar impulso, arquear a lombar na descida e fazer só com o quadril parado.',
    { 'Barra Fixa': 'Pendurado na barra; joelhos dobrados se ainda for difícil.', 'Cadeira do Capitão': 'Antebraços apoiados e costas no encosto.', Solo: 'Deitado, mãos sob o quadril e lombar no chão.' },
  ],
  Prancha: [
    'Antebraços no chão sob os ombros, corpo reto da cabeça ao pé, abdômen e glúteos contraídos. Segure o tempo combinado respirando.',
    'Deixar o quadril cair ou subir e prender a respiração.',
    { Frontal: 'De frente para o chão.', Lateral: 'De lado, apoiado num antebraço, quadril alto.', 'Com Anilha': 'Alguém coloca uma anilha nas suas costas.' },
  ],
  'Abdominal com Roda': [
    'Ajoelhado, segure a roda e role para a frente com abdômen firme até onde não arquear a lombar. Volte puxando com o abdômen.',
    'Arquear a lombar, ir longe demais no começo e voltar com o quadril primeiro.',
  ],
  'Woodchopper na Polia': [
    'De lado para a polia, braços quase retos. Gire o tronco levando a pegada na diagonal, com o quadril acompanhando, e volte devagar.',
    'Puxar só com os braços, girar só a lombar e usar carga alta.',
    { Alta: 'De cima para baixo, da polia até o lado do joelho oposto.', Baixa: 'De baixo para cima, até acima do ombro oposto.' },
  ],
  'Pallof Press na Polia': [
    'De lado para a polia na altura do peito, pegada junto ao peito. Estique os braços à frente sem deixar o tronco girar, segure um instante e volte.',
    'Deixar o tronco girar e afastar demais da polia.',
  ],
  'Russian Twist': [
    'Sentado, tronco inclinado para trás com coluna reta e pés no chão ou elevados. Gire o tronco levando a carga de um lado ao outro.',
    'Arredondar a coluna e mexer só os braços.',
    { Halter: 'Halter seguro pelas pontas.', Anilha: 'Anilha segura com as duas mãos.' },
  ],
};
