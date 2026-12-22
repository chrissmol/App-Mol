import { locale, tr } from '../utils/language-preference.js';
import { dayKey } from './evolution-analytics.js';

export const FOOD_CATALOG = [
  ['Arroz branco cozido', 128, 2.5, 28.1, 0.2], ['Feijão carioca cozido', 76, 4.8, 13.6, 0.5],
  ['Peito de frango grelhado', 159, 32, 0, 2.5], ['Ovo cozido', 146, 13.3, 0.6, 9.5],
  ['Carne bovina magra grelhada', 219, 35.9, 0, 7.3], ['Batata-doce cozida', 77, 0.6, 18.4, 0.1],
  ['Aveia em flocos', 394, 13.9, 66.6, 8.5], ['Banana', 98, 1.3, 26, 0.1],
  ['Leite integral', 61, 2.9, 4.5, 3.2], ['Iogurte natural integral', 51, 4.1, 1.9, 3],
  ['Pão francês', 300, 8, 58.6, 3.1], ['Queijo muçarela', 330, 22.6, 3, 25.2],
  ['Azeite de oliva', 884, 0, 0, 100], ['Brócolis cozido', 25, 2.1, 4.4, 0.5],
  ['Whey protein', 400, 80, 10, 6],
  ['Café coado sem açúcar', 2, 0.1, 0, 0], ['Pão integral', 253, 9.4, 44.1, 3.4],
  ['Tapioca pronta', 130, 0.2, 32, 0], ['Cuscuz de milho cozido', 113, 2.2, 25.3, 0.7],
  ['Queijo cottage', 98, 11, 3.4, 4.3], ['Requeijão light', 174, 9, 5, 12],
  ['Peito de peru', 94, 17, 2, 2], ['Atum em água', 116, 26, 0, 1],
  ['Salmão grelhado', 208, 20, 0, 13], ['Tilápia grelhada', 128, 26, 0, 2.7],
  ['Patinho moído refogado', 219, 35.9, 0, 7.3], ['Carne suína magra grelhada', 242, 27, 0, 14],
  ['Macarrão cozido', 158, 5.8, 30.9, 0.9], ['Pão de forma', 253, 9.4, 44.1, 3.4],
  ['Mandioca cozida', 125, 0.6, 30.1, 0.3], ['Batata inglesa cozida', 52, 1.2, 11.9, 0],
  ['Abóbora cozida', 48, 1.4, 10.8, 0.7], ['Milho cozido', 98, 3.2, 17.1, 2.4],
  ['Lentilha cozida', 93, 6.3, 16.3, 0.4], ['Grão-de-bico cozido', 164, 8.9, 27.4, 2.6],
  ['Tofu', 76, 8.1, 1.9, 4.8], ['Leite desnatado', 35, 3.4, 5, 0.1],
  ['Iogurte grego natural', 97, 9, 4, 5], ['Kefir natural', 63, 3.5, 4.8, 3.5],
  ['Maçã', 52, 0.3, 13.8, 0.2], ['Mamão', 43, 0.5, 10.8, 0.3],
  ['Morango', 32, 0.7, 7.7, 0.3], ['Uva', 69, 0.7, 18.1, 0.2],
  ['Abacate', 160, 2, 8.5, 14.7], ['Pasta de amendoim', 588, 25, 20, 50],
  ['Amendoim torrado', 567, 25.8, 16.1, 49.2], ['Castanha-do-pará', 643, 14.5, 15.1, 63.5],
  ['Chia', 486, 16.5, 42.1, 30.7], ['Granola', 471, 10, 64, 20],
  ['Tomate', 18, 0.9, 3.9, 0.2], ['Alface', 15, 1.4, 2.9, 0.2],
  ['Cenoura cozida', 30, 0.8, 6.7, 0.2], ['Abobrinha cozida', 15, 1.1, 3.1, 0.4],
  ['Arroz integral cozido', 124, 2.6, 25.8, 1], ['Feijão preto cozido', 77, 4.5, 14, 0.5],
  ['Feijão-fradinho cozido', 78, 5.1, 13.5, 0.6], ['Ervilha cozida', 84, 5.4, 15, 0.2],
  ['Quinoa cozida', 120, 4.4, 21.3, 1.9], ['Farofa de mandioca', 365, 2.1, 80, 4.2],
  ['Polenta cozida', 70, 1.5, 15.7, 0.3], ['Inhame cozido', 116, 1.5, 27.5, 0.1],
  ['Acém bovino cozido', 215, 27.3, 0, 11.2], ['Coxão mole grelhado', 219, 32.4, 0, 9],
  ['Filé de frango grelhado', 159, 32, 0, 2.5], ['Coxa de frango assada sem pele', 209, 28.5, 0, 9.7],
  ['Sardinha assada', 164, 32.2, 0, 3.5], ['Merluza assada', 122, 26.6, 0, 1.2],
  ['Ovo mexido', 212, 13.8, 1.6, 16.2], ['Clara de ovo cozida', 59, 13.4, 0, 0.1],
  ['Ricota', 140, 12.6, 3.8, 8.1], ['Queijo minas frescal', 264, 17.4, 3.2, 20.2],
  ['Leite sem lactose integral', 61, 3, 4.7, 3.2], ['Bebida de soja sem açúcar', 33, 3.3, 1.8, 1.6],
  ['Laranja', 47, 0.9, 11.8, 0.1], ['Manga', 60, 0.8, 15, 0.4],
  ['Melancia', 30, 0.6, 7.6, 0.2], ['Pera', 57, 0.4, 15.2, 0.1],
  ['Beterraba cozida', 32, 1.3, 7.2, 0.1], ['Couve refogada', 90, 1.7, 8.7, 6.6],
  ['Espinafre cozido', 23, 3, 3.8, 0.3], ['Pepino', 15, 0.7, 3.6, 0.1],
  ['Creatina monohidratada', 0, 0, 0, 0]
].map(([nome, kcal100, proteina100, carbo100, gordura100]) => ({ nome, kcal100, proteina100, carbo100, gordura100 }));

// Peso médio de uma unidade (TACO e tabelas caseiras, arredondado) dos alimentos que se costuma contar.
export const UNIT_WEIGHTS = {
  'Ovo cozido': ['unidade', 50], 'Ovo mexido': ['unidade', 50], 'Clara de ovo cozida': ['unidade', 33],
  'Banana': ['unidade', 80], 'Maçã': ['unidade', 130], 'Laranja': ['unidade', 160], 'Pera': ['unidade', 130],
  'Morango': ['unidade', 12], 'Castanha-do-pará': ['unidade', 4], 'Pão francês': ['unidade', 50],
  'Pão de forma': ['fatia', 25], 'Pão integral': ['fatia', 25], 'Queijo muçarela': ['fatia', 20],
  'Queijo minas frescal': ['fatia', 30], 'Peito de peru': ['fatia', 15], 'Whey protein': ['dose', 30],
  'Tapioca pronta': ['unidade', 70]
};
export const UNIT_LABELS = { unidade: 'unidades', fatia: 'fatias', dose: 'doses' };
const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const bounded = (value, min, max, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : fallback;
};
const validTime = value => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(value || '')) ? String(value) : '12:00';
const validDays = value => {
  const days = Array.isArray(value) ? [...new Set(value.map(Number).filter(day => Number.isInteger(day) && day >= 0 && day <= 6))] : [0, 1, 2, 3, 4, 5, 6];
  return days.length ? days.slice(0, 7) : [0, 1, 2, 3, 4, 5, 6];
};
const cleanText = (value, fallback, max) => String(value || fallback).trim().slice(0, max) || fallback;
const timeToMinutes = value => {
  const time = validTime(value);
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};
const minutesToTime = value => {
  const minutes = ((Math.round(Number(value) || 0) % 1440) + 1440) % 1440;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
};

export const FASTING_PROTOCOLS = [
  { id: '12:12', label: '12:12', fastingHours: 12, eatingHours: 12 },
  { id: '14:10', label: '14:10', fastingHours: 14, eatingHours: 10 },
  { id: '16:8', label: '16:8', fastingHours: 16, eatingHours: 8 },
  { id: '18:6', label: '18:6', fastingHours: 18, eatingHours: 6 },
  { id: '20:4', label: '20:4', fastingHours: 20, eatingHours: 4 },
  { id: 'custom', label: 'Personalizado', fastingHours: 16, eatingHours: 8 }
];

export function normalizeFastingSettings(settings = {}, now = new Date()) {
  const source = settings && typeof settings === 'object' ? settings : {};
  const protocolo = FASTING_PROTOCOLS.some(item => item.id === source.protocolo) ? source.protocolo : '16:8';
  const inicioJanela = validTime(source.inicioJanela || '12:00');
  const selected = FASTING_PROTOCOLS.find(item => item.id === protocolo) || FASTING_PROTOCOLS[2];
  const fimJanela = protocolo === 'custom' ? validTime(source.fimJanela || '20:00') : minutesToTime(timeToMinutes(inicioJanela) + selected.eatingHours * 60);
  const diasSemana = Array.isArray(source.diasSemana)
    ? [...new Set(source.diasSemana.map(Number).filter(day => Number.isInteger(day) && day >= 0 && day <= 6))].slice(0, 7)
    : [0, 1, 2, 3, 4, 5, 6];
  // "Pausar hoje" vale só no dia em que foi ligado; sem a data ficava pausado para sempre.
  const pausadoHoje = Boolean(source.pausadoHoje) && source.pausadoEm === dayKey(now);
  return {
    ativo: Boolean(source.ativo),
    protocolo,
    inicioJanela,
    fimJanela,
    diasSemana,
    treino: ['jejum', 'alimentado', 'flexivel'].includes(source.treino) ? source.treino : 'flexivel',
    pausadoHoje,
    ...(pausadoHoje && { pausadoEm: source.pausadoEm })
  };
}

function minutesUntil(current, target) {
  return (target - current + 1440) % 1440;
}

function isTimeInsideWindow(current, start, end) {
  if (start === end) return true;
  return start < end ? current >= start && current < end : current >= start || current < end;
}

export function fastingPhase(hours) {
  const value = Math.max(0, Number(hours) || 0);
  if (value < 4) return { id: 'post-meal', title: 'Pós-refeição', text: 'Seu corpo ainda tende a digerir e usar energia da última refeição.' };
  if (value < 8) return { id: 'between-meals', title: 'Entre refeições', text: 'A glicose tende a estabilizar e o corpo usa reservas imediatas.' };
  if (value < 12) return { id: 'early-fast', title: 'Início do jejum', text: 'O uso de glicogênio pode ganhar mais importância como fonte de energia.' };
  if (value < 16) return { id: 'light-metabolic', title: 'Jejum metabólico leve', text: 'Para algumas pessoas, o uso de gordura como energia pode começar a aumentar.' };
  if (value < 20) return { id: 'advanced-window', title: 'Janela avançada', text: 'Seu corpo pode estar mais adaptado ao jejum, mas a resposta varia bastante.' };
  return { id: 'long-fast', title: 'Jejum prolongado', text: 'Exige mais atenção. Hidrate-se e evite exageros sem orientação profissional.' };
}

export function fastingStatus(settings, now = new Date()) {
  const config = normalizeFastingSettings(settings, now);
  if (!config.ativo || config.pausadoHoje) return { active: false, config };
  const day = now.getDay();
  if (!config.diasSemana.includes(day)) return { active: false, config, offDay: true };
  const current = now.getHours() * 60 + now.getMinutes();
  const start = timeToMinutes(config.inicioJanela);
  const end = timeToMinutes(config.fimJanela);
  const eating = isTimeInsideWindow(current, start, end);
  const elapsedFastMinutes = eating ? 0 : minutesUntil(end, current);
  const remainingMinutes = eating ? minutesUntil(current, end) : minutesUntil(current, start);
  const phase = fastingPhase(elapsedFastMinutes / 60);
  return {
    active: true,
    config,
    eating,
    phase,
    elapsedFastMinutes,
    remainingMinutes,
    nextTime: eating ? config.fimJanela : config.inicioJanela
  };
}

export function mealIsOutsideFastingWindow(meal, settings) {
  const config = normalizeFastingSettings(settings);
  if (!config.ativo || config.pausadoHoje) return false;
  return !isTimeInsideWindow(timeToMinutes(meal?.hora), timeToMinutes(config.inicioJanela), timeToMinutes(config.fimJanela));
}
export function foodNutrients(food) {
  const factor = bounded(food?.gramas, 0, 5000) / 100;
  return {
    kcal: bounded(food?.kcal100, 0, 1000) * factor,
    protein: bounded(food?.proteina100, 0, 100) * factor,
    carbs: bounded(food?.carbo100, 0, 100) * factor,
    fat: bounded(food?.gordura100, 0, 100) * factor
  };
}
/** Porção contada (2 ovos, 3 fatias): só vale com quantidade e peso de 1 unidade; gramas continua sendo a conta. */
export function unitPortion(food) {
  const quantidade = bounded(food?.quantidade, 0.25, 100);
  const gramasUnidade = bounded(food?.gramasUnidade, 1, 2000);
  if (!quantidade || !gramasUnidade) return null;
  return { quantidade, unidade: UNIT_LABELS[food?.unidade] ? food.unidade : 'unidade', gramasUnidade };
}
export const unitFields = food => unitPortion(food) ?? {};
/** "2 unidades · 100 g", "1 fatia · 25 g" ou só "100 g". */
export function portionText(food) {
  const grams = `${Math.round(number(food?.gramas))} g`;
  const unit = unitPortion(food);
  if (!unit) return grams;
  const count = unit.quantidade.toLocaleString(locale(), { maximumFractionDigits: 2 });
  return `${count} ${unit.quantidade > 1 ? UNIT_LABELS[unit.unidade] : unit.unidade} · ${grams}`;
}
export function normalizeDietFood(foodValue, foodIndex = 0) {
  const food = foodValue && typeof foodValue === 'object' ? foodValue : {};
  return {
    id: String(food.id || `legacy-food-${foodIndex}`).slice(0, 100),
    nome: cleanText(food.nome, 'Alimento', 80),
    gramas: bounded(food.gramas ?? food.porcao, 1, 5000, 100),
    kcal100: bounded(food.kcal100 ?? food.calorias, 0, 1000),
    proteina100: bounded(food.proteina100 ?? food.proteinas, 0, 100),
    carbo100: bounded(food.carbo100 ?? food.carboidratos, 0, 100),
    gordura100: bounded(food.gordura100 ?? food.gorduras, 0, 100),
    ...unitFields(food)
  };
}
export function mealOptionGroups(meal) {
  return (Array.isArray(meal?.gruposOpcoes) ? meal.gruposOpcoes : []).slice(0, 8).map((groupValue, groupIndex) => {
    const group = groupValue && typeof groupValue === 'object' ? groupValue : {};
    return {
      id: String(group.id || `option-group-${groupIndex}`).slice(0, 100),
      nome: cleanText(group.nome, 'Opcoes', 60),
      modo: group.modo === 'somar' ? 'somar' : 'alternativas',
      opcoes: (Array.isArray(group.opcoes) ? group.opcoes : []).slice(0, 8).map((optionValue, optionIndex) => {
        const option = optionValue && typeof optionValue === 'object' ? optionValue : {};
        return {
          id: String(option.id || `option-${optionIndex}`).slice(0, 100),
          nome: cleanText(option.nome, 'Opcao', 60),
          alimentos: (Array.isArray(option.alimentos) ? option.alimentos : []).slice(0, 50).map(normalizeDietFood)
        };
      }).filter(option => option.alimentos.length)
    };
  }).filter(group => group.opcoes.length);
}
export function mealFoods(meal) {
  const base = Array.isArray(meal?.alimentos) ? meal.alimentos : [];
  const options = mealOptionGroups(meal).flatMap(group => group.modo === 'somar' ? group.opcoes.flatMap(option => option.alimentos) : (group.opcoes[0]?.alimentos || []));
  return [...base, ...options];
}
export function mealAppliesToDay(meal, day = new Date().getDay()) {
  return validDays(meal?.diasSemana).includes(Number(day));
}
export function mealsForDay(meals, day = new Date().getDay()) {
  return (Array.isArray(meals) ? meals : []).filter(meal => mealAppliesToDay(meal, day));
}
export function nutritionTotals(meals) {
  return (Array.isArray(meals) ? meals : []).flatMap(mealFoods).reduce((total, food) => { const value = foodNutrients(food); Object.keys(total).forEach(key => { total[key] += value[key]; }); return total; }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });
}
export function normalizeDietMeals(meals) {
  return (Array.isArray(meals) ? meals : []).slice(0, 12).map((mealValue, mealIndex) => {
    const meal = mealValue && typeof mealValue === 'object' ? mealValue : {};
    return {
      id: String(meal.id || `legacy-meal-${mealIndex}`).slice(0, 100),
      nome: cleanText(meal.nome, 'Refeicao', 60),
      hora: validTime(meal.hora),
      diasSemana: validDays(meal.diasSemana),
      observacao: String(meal.observacao || '').trim().slice(0, 500),
      alimentos: (Array.isArray(meal.alimentos) ? meal.alimentos : Array.isArray(meal.itens) ? meal.itens : []).slice(0, 50).map(normalizeDietFood),
      gruposOpcoes: mealOptionGroups(meal)
    };
  });
}
export function validateMeal(meal) {
  if (!String(meal.nome || '').trim() || String(meal.nome).trim().length > 60) return 'Informe um nome de até 60 caracteres.';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(meal.hora || '')) return 'Informe um horário válido.';
  return '';
}
export function validateFood(food) {
  if (!String(food.nome || '').trim() || String(food.nome).trim().length > 80) return 'Informe um nome de até 80 caracteres.';
  if (number(food.gramas) <= 0 || number(food.gramas) > 5000) return 'A porção deve ficar entre 1 g e 5.000 g.';
  if (number(food.kcal100) < 0 || number(food.kcal100) > 1000) return 'As calorias devem ficar entre 0 e 1.000 por 100 g.';
  for (const value of [food.proteina100, food.carbo100, food.gordura100]) if (number(value) < 0 || number(value) > 100) return 'Cada macronutriente deve ficar entre 0 e 100 g por 100 g.';
  return '';
}
export function nextMeal(meals, time) {
  const ordered = [...(Array.isArray(meals) ? meals : [])].filter(meal => meal && typeof meal.hora === 'string').sort((a, b) => a.hora.localeCompare(b.hora));
  return { meal: ordered.find(meal => meal.hora >= time) || ordered[0] || null, tomorrow: !!ordered.length && !ordered.some(meal => meal.hora >= time) };
}

const normalizedFoodText = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g, ' ').trim();

export function searchFoodCatalog(query, catalog = FOOD_CATALOG, limit = 50) {
  const term = normalizedFoodText(query);
  const tokens = term.split(' ').filter(Boolean);
  const source = Array.isArray(catalog) ? catalog : [];
  return source.map(food => {
    // Vale o nome gravado (português) e o que aparece na tela.
    const scoreOf = name => !term ? 0 : name === term ? 3 : name.startsWith(term) ? 2 : tokens.every(token => name.includes(token)) ? 1 : -1;
    return { food, score: Math.max(...[food?.nome, tr(food?.nome)].map(name => scoreOf(normalizedFoodText(name)))) };
  }).filter(item => item.score >= 0).sort((a, b) => b.score - a.score || String(tr(a.food.nome)).localeCompare(String(tr(b.food.nome)), locale())).slice(0, Math.max(1, Number(limit) || 50)).map(item => item.food);
}
// Plano do dia em texto simples, para compartilhar ou colar em outro lugar.
export function dietPlanText(meals, title) {
  const n = value => Math.round(value).toLocaleString(locale());
  const foods = list => list.map(food => `- ${tr(food.nome)}: ${tr(portionText(food))}`);
  const total = nutritionTotals(meals);
  const lines = [tr(title), tr(`Total: ${n(total.kcal)} kcal · P ${n(total.protein)} g · C ${n(total.carbs)} g · G ${n(total.fat)} g`)];
  [...meals].sort((a, b) => String(a.hora).localeCompare(String(b.hora))).forEach(meal => {
    lines.push('', `${meal.hora} ${tr(meal.nome)} (${n(nutritionTotals([meal]).kcal)} kcal)`, ...foods(meal.alimentos || []));
    mealOptionGroups(meal).forEach(group => {
      lines.push(`${tr(group.nome)} (${tr(group.modo === 'somar' ? 'some todas' : 'escolha uma')}):`);
      group.opcoes.forEach(option => lines.push(`* ${tr(option.nome)}`, ...foods(option.alimentos).map(line => `  ${line}`)));
    });
    if (meal.observacao) lines.push(tr(`Obs.: ${meal.observacao}`));
  });
  return lines.join('\n');
}
