// Biblioteca do Mol: exercício base → variações (máquina, halteres, barra, Smith e polia).
// Cada variação vira um exercício "Base (Variação)". Nomes que saíram estão em modules/exercise-aliases.js.
// [grupo, base, equipamento da base, variações]
const BASES = [
  // Peito
  ['Peito', 'Supino Reto', 'Barra', ['Barra', 'Halteres', 'Máquina', 'Smith']],
  ['Peito', 'Supino Inclinado', 'Barra', ['Barra', 'Halteres', 'Máquina', 'Smith']],
  ['Peito', 'Supino Declinado', 'Barra', ['Barra', 'Halteres', 'Máquina']],
  ['Peito', 'Chest Press', 'Máquina', ['Máquina Sentado', 'Máquina Convergente', 'Unilateral']],
  ['Peito', 'Crucifixo', 'Halteres', ['Halteres no Banco Reto', 'Halteres no Banco Inclinado', 'Peck Deck', 'Polia em Pé']],
  ['Peito', 'Crossover', 'Polia', ['Polia Alta', 'Polia Média', 'Polia Baixa', 'Unilateral', 'Banco Inclinado']],
  ['Peito', 'Pullover', 'Halteres', ['Halter', 'Polia com Barra', 'Máquina']],
  ['Peito', 'Paralelas', 'Peso corporal', ['Peso do Corpo', 'Com Carga', 'Máquina Assistida']],
  ['Peito', 'Flexão de Braço', 'Peso corporal', ['Solo', 'Inclinada', 'Declinada']],
  ['Peito', 'Squeeze Press com Halteres', 'Halteres', []],
  // Costas
  ['Costas', 'Puxada Alta', 'Polia', ['Pegada Aberta', 'Triângulo', 'Supinada', 'Neutra Fechada', 'Unilateral', 'Corda', 'Máquina']],
  ['Costas', 'Barra Fixa', 'Peso corporal', ['Pronada', 'Supinada', 'Neutra', 'Com Carga', 'Máquina Assistida']],
  ['Costas', 'Remada Baixa', 'Polia', ['Triângulo', 'Pegada Aberta', 'Barra Reta', 'Corda', 'Unilateral']],
  ['Costas', 'Remada Curvada', 'Barra', ['Barra Pronada', 'Barra Supinada', 'Halteres', 'Smith', 'Pendlay', 'Halteres no Banco Inclinado']],
  ['Costas', 'Remada Unilateral', 'Halteres', ['Serrote com Halter', 'Polia', 'Máquina Articulada', 'Landmine']],
  ['Costas', 'Remada Cavalinho', 'Barra', ['Barra T Livre', 'Com Apoio de Peito']],
  ['Costas', 'Remada na Máquina', 'Máquina', ['Pronada', 'Neutra', 'Articulada']],
  ['Costas', 'Pulldown Braços Estendidos', 'Polia', ['Barra Reta', 'Corda']],
  ['Costas', 'Levantamento Terra', 'Barra', ['Convencional', 'Sumô', 'Trap Bar', 'Halteres', 'Rack Pull']],
  ['Costas', 'Hiperextensão Lombar', 'Peso corporal', ['Banco 45º', 'Com Carga']],
  // Ombros
  ['Ombros', 'Desenvolvimento', 'Halteres', ['Barra em Pé', 'Barra Sentado', 'Halteres', 'Arnold', 'Máquina', 'Smith', 'Unilateral na Polia', 'Landmine']],
  ['Ombros', 'Elevação Lateral', 'Halteres', ['Halteres', 'Sentado com Halteres', 'Polia', 'Polia por Trás do Corpo', 'Máquina', 'Deitado no Banco Inclinado']],
  ['Ombros', 'Elevação Frontal', 'Halteres', ['Halteres', 'Barra', 'Anilha', 'Polia com Corda']],
  ['Ombros', 'Crucifixo Inverso', 'Halteres', ['Halteres', 'Peck Deck Inverso', 'Polia', 'Banco Inclinado']],
  ['Ombros', 'Face Pull na Polia', 'Polia', []],
  ['Ombros', 'Remada Alta', 'Barra', ['Barra W', 'Halteres', 'Polia']],
  ['Ombros', 'Encolhimento', 'Barra', ['Barra', 'Halteres', 'Máquina', 'Smith', 'Polia']],
  // Bíceps
  ['Bíceps', 'Rosca Direta', 'Barra', ['Barra Reta', 'Barra W', 'Halteres Alternada', 'Halteres Simultânea', 'Polia', 'Máquina']],
  ['Bíceps', 'Rosca Martelo', 'Halteres', ['Halteres', 'Corda na Polia', 'Cruzada no Corpo', 'Banco Inclinado']],
  ['Bíceps', 'Rosca Scott', 'Barra', ['Barra W', 'Halter Unilateral', 'Máquina', 'Polia']],
  ['Bíceps', 'Rosca Inclinada', 'Halteres', ['Halteres', 'Unilateral']],
  ['Bíceps', 'Rosca Concentrada', 'Halteres', ['Halter', 'Polia']],
  ['Bíceps', 'Rosca Bayesian na Polia', 'Polia', []],
  ['Bíceps', 'Rosca Spider', 'Barra', ['Barra W', 'Halteres']],
  ['Bíceps', 'Rosca 21 (Barra W)', 'Barra', []],
  // Antebraço
  ['Antebraço', 'Rosca Invertida', 'Barra', ['Barra W', 'Polia']],
  ['Antebraço', 'Rosca Punho', 'Barra', ['Barra', 'Halteres', 'Polia']],
  ['Antebraço', 'Rosca Punho Invertida', 'Barra', ['Barra', 'Halteres']],
  ['Antebraço', 'Caminhada do Fazendeiro', 'Halteres', []],
  // Tríceps
  ['Tríceps', 'Tríceps na Polia', 'Polia', ['Corda', 'Barra Reta', 'Barra V', 'Pegada Invertida', 'Unilateral']],
  ['Tríceps', 'Tríceps Francês', 'Halteres', ['Corda na Polia', 'Halter com as Duas Mãos', 'Halter Unilateral', 'Barra W']],
  ['Tríceps', 'Tríceps Testa', 'Barra', ['Barra W', 'Halteres', 'Polia']],
  ['Tríceps', 'Tríceps Coice', 'Halteres', ['Halter', 'Polia']],
  ['Tríceps', 'Tríceps na Máquina', 'Máquina', []],
  ['Tríceps', 'Mergulho', 'Peso corporal', ['Paralelas', 'Banco', 'Máquina Assistida']],
  ['Tríceps', 'Supino Fechado', 'Barra', ['Barra', 'Smith']],
  // Pernas
  ['Pernas', 'Agachamento Livre', 'Barra', ['Barra', 'Frontal com Barra', 'Com Pausa', 'Goblet com Halter', 'Sumô com Halter']],
  ['Pernas', 'Agachamento no Smith', 'Máquina', ['Tradicional', 'Pés à Frente', 'Sumô', 'Frontal']],
  ['Pernas', 'Agachamento Hack', 'Máquina', ['Tradicional', 'Pés Juntos', 'Pés Afastados', 'Unilateral']],
  ['Pernas', 'Agachamento Pendular', 'Máquina', []],
  ['Pernas', 'Belt Squat na Máquina', 'Máquina', []],
  ['Pernas', 'Leg Press', 'Máquina', ['45º', '45º Pés Juntos', '45º Pés Altos', '45º Unilateral', 'Horizontal', 'Horizontal Unilateral', 'Vertical']],
  ['Pernas', 'Cadeira Extensora', 'Máquina', ['Tradicional', 'Unilateral', 'Com Isometria']],
  ['Pernas', 'Afundo', 'Halteres', ['Halteres', 'Barra', 'Smith', 'Reverso no Smith', 'Caminhando com Halteres']],
  ['Pernas', 'Agachamento Búlgaro', 'Halteres', ['Halteres', 'Barra', 'Smith']],
  ['Pernas', 'Subida no Banco', 'Halteres', ['Halteres', 'Smith']],
  ['Pernas', 'Agachamento Sissy', 'Máquina', ['Máquina', 'Peso do Corpo']],
  ['Pernas', 'Mesa Flexora', 'Máquina', ['Tradicional', 'Unilateral']],
  ['Pernas', 'Cadeira Flexora', 'Máquina', ['Tradicional', 'Unilateral']],
  ['Pernas', 'Flexora em Pé na Máquina', 'Máquina', []],
  ['Pernas', 'Stiff', 'Barra', ['Barra', 'Halteres', 'Smith', 'Unilateral com Halter']],
  ['Pernas', 'Levantamento Terra Romeno', 'Barra', ['Barra', 'Halteres', 'Smith']],
  ['Pernas', 'Good Morning', 'Barra', ['Barra', 'Smith']],
  ['Pernas', 'Flexão Nórdica', 'Peso corporal', []],
  ['Pernas', 'Elevação Pélvica', 'Barra', ['Barra', 'Máquina', 'Smith', 'Halter', 'Unilateral']],
  ['Pernas', 'Glúteo na Polia', 'Polia', ['Joelho Flexionado', 'Perna Estendida']],
  ['Pernas', 'Glúteo na Máquina', 'Máquina', []],
  ['Pernas', 'Pull-through na Polia', 'Polia', []],
  ['Pernas', 'Cadeira Abdutora', 'Máquina', ['Tradicional', 'Tronco à Frente']],
  ['Pernas', 'Abdução na Polia', 'Polia', []],
  ['Pernas', 'Cadeira Adutora', 'Máquina', ['Tradicional', 'Unilateral']],
  ['Pernas', 'Adução na Polia', 'Polia', []],
  // Panturrilha
  ['Panturrilha', 'Panturrilha em Pé', 'Máquina', ['Máquina', 'Smith', 'Halter Unilateral', 'Burrinho']],
  ['Panturrilha', 'Panturrilha Sentado', 'Máquina', ['Máquina', 'Halter nos Joelhos']],
  ['Panturrilha', 'Panturrilha no Leg Press', 'Máquina', ['45º', 'Horizontal', 'Unilateral']],
  ['Panturrilha', 'Panturrilha no Hack', 'Máquina', []],
  // Abdômen
  ['Abdômen', 'Abdominal na Polia', 'Polia', ['Ajoelhado', 'Em Pé']],
  ['Abdômen', 'Abdominal na Máquina', 'Máquina', ['Crunch', 'Rotação de Tronco']],
  ['Abdômen', 'Abdominal Supra', 'Peso corporal', ['Solo', 'Banco Declinado', 'Com Carga']],
  ['Abdômen', 'Elevação de Pernas', 'Peso corporal', ['Barra Fixa', 'Cadeira do Capitão', 'Solo']],
  ['Abdômen', 'Prancha', 'Peso corporal', ['Frontal', 'Lateral', 'Com Anilha']],
  ['Abdômen', 'Abdominal com Roda', 'Peso corporal', []],
  ['Abdômen', 'Woodchopper na Polia', 'Polia', ['Alta', 'Baixa']],
  ['Abdômen', 'Pallof Press na Polia', 'Polia', []],
  ['Abdômen', 'Russian Twist', 'Halteres', ['Halter', 'Anilha']],
];

// A variação só troca o equipamento da base quando o nome dela diz outro ("Remada Baixa (Barra Reta)" continua na polia).
const EQUIPMENT_TERMS = [['Máquina', /máquina|smith|peck deck|burrinho/i], ['Polia', /polia/i], ['Halteres', /halter/i], ['Anilha', /anilha/i], ['Barra', /barra(?! fixa)|landmine|trap bar|pendlay/i]];
function variationEquipment(base, variation) {
  const found = EQUIPMENT_TERMS.find(([, term]) => term.test(variation))?.[0];
  return !found || (base === 'Polia' && found === 'Barra') ? base : found;
}

// Como as pessoas chamam o exercício na academia, para a busca achar (por base ou pelo nome completo).
const APELIDOS = {
  'Supino Reto': 'bench press', 'Chest Press': 'supino maquina', 'Crucifixo (Peck Deck)': 'voador', Crossover: 'cross over cruzamento',
  'Paralelas (Máquina Assistida)': 'graviton', 'Barra Fixa (Máquina Assistida)': 'graviton', 'Mergulho (Máquina Assistida)': 'graviton', 'Barra Fixa': 'pull up chin up',
  'Puxada Alta': 'puxador pulldown pulley costas', 'Remada Baixa': 'remada sentada pulley', 'Remada Cavalinho': 't bar', 'Levantamento Terra': 'deadlift',
  'Desenvolvimento (Barra em Pé)': 'militar', Desenvolvimento: 'shoulder press', 'Crucifixo Inverso (Peck Deck Inverso)': 'voador inverso', Encolhimento: 'trapezio shrug',
  'Rosca Scott': 'preacher', 'Tríceps na Polia': 'triceps pulley pushdown', 'Tríceps Francês': 'overhead',
  'Agachamento Livre': 'squat', 'Agachamento Hack': 'hack squat', 'Cadeira Extensora': 'leg extension', 'Mesa Flexora': 'leg curl', 'Cadeira Flexora': 'leg curl',
  Afundo: 'passada avanco lunge', 'Agachamento Búlgaro': 'bulgaro split squat', 'Subida no Banco': 'step up', 'Levantamento Terra Romeno': 'rdl',
  'Elevação Pélvica': 'hip thrust ponte gluteo', 'Glúteo na Polia': 'coice kickback', 'Glúteo na Máquina': 'coice extensao de quadril', 'Cadeira Abdutora': 'abducao', 'Cadeira Adutora': 'aducao',
  'Panturrilha em Pé': 'gemeos', 'Panturrilha Sentado': 'gemeos soleo', 'Panturrilha no Leg Press': 'gemeos', 'Elevação de Pernas': 'abdominal infra', 'Abdominal na Polia': 'crunch',
};

export const bibliotecaDeExercicios = BASES.flatMap(([grupo, base, equipamento, variacoes]) => (variacoes.length
  ? variacoes.map(variacao => ({ nome: `${base} (${variacao})`, grupo, base, variacao, equipamento: variationEquipment(equipamento, variacao) }))
  : [{ nome: base, grupo, base, equipamento }]
).map(item => ({ ...item, apelidos: [APELIDOS[base], APELIDOS[item.nome]].filter(Boolean).join(' ') })));
