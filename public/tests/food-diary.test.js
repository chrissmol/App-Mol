import { describe, expect, it } from 'vitest';
import { DIARY_LIMITS, addFood, changeWater, dayKey, diaryDocId, diaryTotals, mealLogged, normalizeDiary, removeItem, toggleMeal, waterGoalMl, workoutOnDay, logAllMeals, rememberFood } from '../js/modules/food-diary.js';

const meal = { id: 'almoco', nome: 'Almoço', alimentos: [
  { nome: 'Arroz', gramas: 200, kcal100: 128, proteina100: 2.5, carbo100: 28, gordura100: 0.2 },
  { nome: 'Frango', gramas: 150, kcal100: 159, proteina100: 32, carbo100: 0, gordura100: 2.5 }
] };

describe('diário de refeições', () => {
  it('usa a data local e um documento por dia', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
    expect(diaryDocId('u1', '2026-01-05')).toBe('u1_2026-01-05');
  });

  it('marca e desmarca a refeição inteira do plano', () => {
    const logged = toggleMeal({}, meal, '12:10');
    expect(logged.itens).toHaveLength(2);
    expect(mealLogged(logged, 'almoco')).toBe(true);
    expect(Math.round(diaryTotals(logged).kcal)).toBe(Math.round(256 + 238.5));
    expect(toggleMeal(logged, meal).itens).toEqual([]);
  });

  it('soma alimento fora do plano e remove por id', () => {
    const diary = addFood(toggleMeal({}, meal), { nome: 'Chocolate', gramas: 30, kcal100: 540, proteina100: 7, carbo100: 57, gordura100: 31 });
    expect(diary.itens.at(-1)).toMatchObject({ nome: 'Chocolate', refeicaoId: null });
    expect(removeItem(diary, diary.itens.at(-1).id).itens).toHaveLength(2);
  });

  it('limita itens e água e descarta valores inválidos', () => {
    const many = { itens: Array.from({ length: DIARY_LIMITS.items }, () => ({ nome: 'x', gramas: 1 })) };
    expect(() => addFood(many, { nome: 'y', gramas: 1 })).toThrow('80 itens');
    expect(changeWater({ aguaMl: 9900 }, 250).aguaMl).toBe(10000);
    expect(changeWater({ aguaMl: 0 }, -250).aguaMl).toBe(0);
    expect(normalizeDiary({ itens: [{ nome: 'x', gramas: -5, kcal100: 'abc', hora: '25h' }] }).itens[0]).toMatchObject({ gramas: 0, kcal100: 0, hora: '' });
  });

  it('calcula a meta de água pelo peso', () => {
    expect(waterGoalMl(80)).toBe(2750);
    expect(waterGoalMl(null)).toBe(2000);
  });
});

describe('atalhos do diário', () => {
  it('acha o treino concluído no dia', () => {
    const sessions = [{ nomeRotina: 'Perna', concluidoEm: new Date(2026, 0, 5, 18) }, { nomeRotina: 'Peito', concluidoEm: { seconds: new Date(2026, 0, 4, 9).getTime() / 1000 } }];
    expect(workoutOnDay(sessions, '2026-01-05')).toBe('Perna');
    expect(workoutOnDay(sessions, '2026-01-04')).toBe('Peito');
    expect(workoutOnDay(sessions, '2026-01-06')).toBe('');
  });

  it('marca todas as refeições que faltam sem desmarcar as já comidas', () => {
    const lanche = { id: 'lanche', nome: 'Lanche', alimentos: [meal.alimentos[0]] };
    const vazia = { id: 'vazia', nome: 'Vazia', alimentos: [] };
    const start = toggleMeal(normalizeDiary(), meal, '12:00');
    const next = logAllMeals(start, [meal, lanche, vazia], '20:00');
    expect(mealLogged(next, 'almoco')).toBe(true);
    expect(mealLogged(next, 'lanche')).toBe(true);
    expect(next.itens).toHaveLength(3);
  });
});

describe('alimentos recentes', () => {
  it('põe o último no topo, sem repetir o nome, e limita a lista', () => {
    const base = Array.from({ length: 8 }, (_, i) => ({ nome: `Item ${i}`, gramas: 100 }));
    const list = rememberFood(rememberFood(base, { nome: 'arroz', gramas: 150, kcal100: 130 }), { nome: 'Arroz', gramas: 200, kcal100: 130 });
    expect(list).toHaveLength(8);
    expect(list.filter(item => item.nome.toLowerCase() === 'arroz')).toHaveLength(1);
    expect(list[0]).toMatchObject({ nome: 'Arroz', gramas: 200 });
    expect(rememberFood(null, { nome: 'Ovo' })).toHaveLength(1);
  });
});

describe('diário com porção por unidade', () => {
  it('mantém a quantidade no diário e nos recentes', () => {
    const ovo = { nome: 'Ovo cozido', gramas: 100, kcal100: 146, quantidade: 2, unidade: 'unidade', gramasUnidade: 50 };
    expect(addFood(normalizeDiary(), ovo).itens[0]).toMatchObject({ gramas: 100, quantidade: 2, gramasUnidade: 50 });
    expect(rememberFood([], ovo)[0]).toMatchObject({ nome: 'Ovo cozido', quantidade: 2, unidade: 'unidade' });
    expect(rememberFood([], ovo)[0]).not.toHaveProperty('id');
  });
});
