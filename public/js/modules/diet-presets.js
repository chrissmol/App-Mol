// Atalhos da Dieta (nomes de refeição, combinações e trocas), usados pelo app atual e pelo Mol novo.
import { FOOD_CATALOG, mealFoods } from './nutrition.js';

export const MEAL_NAMES = ['Café da manhã', 'Lanche da manhã', 'Almoço', 'Pré-treino', 'Pós-treino', 'Lanche da tarde', 'Jantar', 'Ceia'];
export const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const MEAL_COMBINATIONS = [
  { label: 'Ovos + café', foods: [['Ovo cozido', 100], ['Café coado sem açúcar', 200]] },
  { label: 'Pão + carne', foods: [['Pão francês', 50], ['Carne bovina magra grelhada', 100]] },
  { label: 'Iogurte + aveia + banana', foods: [['Iogurte natural integral', 170], ['Aveia em flocos', 40], ['Banana', 100]] },
  { label: 'Arroz + feijão + frango', foods: [['Arroz branco cozido', 150], ['Feijão carioca cozido', 100], ['Peito de frango grelhado', 150]] },
  { label: 'Tapioca + ovos', foods: [['Tapioca pronta', 100], ['Ovo cozido', 100]] },
  { label: 'Whey + banana', foods: [['Whey protein', 30], ['Banana', 100]] }
];
export const FOOD_EQUIVALENTS = [
  ['Peito de frango grelhado', ['Patinho moído refogado', 'Tilápia grelhada', 'Atum em água', 'Ovo cozido']],
  ['Arroz branco cozido', ['Arroz integral cozido', 'Batata inglesa cozida', 'Mandioca cozida', 'Macarrão cozido']],
  ['Feijão carioca cozido', ['Feijão preto cozido', 'Lentilha cozida', 'Grão-de-bico cozido']],
  ['Pão de forma', ['Pão integral', 'Pão francês', 'Tapioca pronta', 'Cuscuz de milho cozido']],
  ['Banana', ['Maçã', 'Mamão', 'Morango', 'Uva']],
  ['Leite integral', ['Leite desnatado', 'Leite sem lactose integral', 'Bebida de soja sem açúcar']]
];
export const catalogFood = name => FOOD_CATALOG.find(food => food.nome === name);
export function equivalentSuggestions(meal) {
  const names = mealFoods(meal).map(food => food.nome);
  return FOOD_EQUIVALENTS.filter(([base]) => names.includes(base)).map(([base, options]) => ({ base, options: options.filter(name => catalogFood(name)).slice(0, 4) })).filter(item => item.options.length).slice(0, 4);
}
