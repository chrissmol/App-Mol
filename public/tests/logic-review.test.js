import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildExercisePerformanceHistory } from '../js/modules/exercise-library.js';
import { isPersonalRecord, nextOpenSet, restContext, sessionRecords, suggestNextSet } from '../js/modules/workout-flow.js';
import { estimate1RM, exerciseProgress } from '../js/modules/workout-analytics.js';
import { progressionAdvice } from '../js/modules/workout-coach.js';
import { discardedRoutineExercises } from '../js/modules/workout-session.js';
import { weeklyStreak } from '../js/modules/dashboard-analytics.js';
import { workoutStats } from '../js/modules/evolution-analytics.js';
import { fastingStatus, normalizeFastingSettings } from '../js/modules/nutrition.js';
import { buildRoutineProposal } from '../js/modules/assistant.js';
import { applyDiaryChange, addFood, changeWater, diaryChange, normalizeDiary, toggleMeal } from '../js/modules/food-diary.js';
import { flushPendingSessions, pendingSessions, queueSession } from '../js/utils/pending-sessions.js';

const done = (kg, reps, extra = {}) => ({ tipo: 'N', concluida: true, kg, reps, rir: '', ...extra });
const session = (day, series, nome = 'Supino') => ({ concluidoEm: { seconds: Date.UTC(2026, 9, day) / 1000 }, exercicios: [{ nome, series }] });

describe('recordes e 1RM', () => {
  it('compara com a melhor série dos treinos passados, não com a última', () => {
    const { history } = buildExercisePerformanceHistory([session(1, [done(100, 5), done(80, 5)])]);
    expect(isPersonalRecord(done(90, 5), history.get('Supino'))).toBe(false);
    expect(sessionRecords([{ nome: 'Supino', series: [done(90, 5)] }], history)).toEqual([]);
    expect(isPersonalRecord(done(105, 5), history.get('Supino'))).toBe(true);
  });
  it('1 repetição com 100 kg é 1RM de 100 kg', () => {
    expect(estimate1RM(100, 1)).toBe(100);
  });
  it('só fala em "mesma carga e repetições" quando são mesmo iguais', () => {
    const item = reps => ({ kg: 50, reps, rir: 2 });
    expect(progressionAdvice({ repsMin: 15, repsMax: 25 }, [item(20), item(18), item(16)]).state).not.toBe('plateau');
    expect(progressionAdvice({}, [item(9), item(9), item(9)]).state).toBe('plateau');
  });
  it('volume do exercício conta os drops', () => {
    const drop = done(50, 10, { tipo: 'D', method: 'DROP_SET', details: { primary: { kg: 50, reps: 10 }, drops: [{ kg: 30, reps: 10 }] } });
    expect(exerciseProgress([session(1, [drop])], 'Supino')[0].volume).toBe(800);
  });
});

describe('treino em andamento', () => {
  it('carga caindo não sugere zero quilo', () => {
    const set = kg => ({ tipo: 'N', kg, reps: '10' });
    expect(suggestNextSet([set('100'), set('50')])).toEqual({ kg: '37.5', reps: '10' });
  });
  it('no superset a próxima é a série do outro exercício', () => {
    const open = () => ({ tipo: 'N', concluida: false });
    const list = [
      { nome: 'A', supersetComProximo: true, series: [done(10, 10), open()] },
      { nome: 'B', series: [open(), open()] },
      { nome: 'C', series: [open()] },
    ];
    expect(nextOpenSet(list, 0, 0)).toEqual({ exercise: list[1], setIndex: 0 });
    list[1].series[0].concluida = true;
    expect(nextOpenSet(list, 1, 0)).toEqual({ exercise: list[0], setIndex: 1 });
    list[0].series[1].concluida = true; list[1].series[1].concluida = true;
    expect(nextOpenSet(list, 1, 1)).toEqual({ exercise: list[2], setIndex: 0 });
  });
  it('aponta a série que ficou para trás em vez de mandar finalizar', () => {
    const list = [{ nome: 'A', series: [{ concluida: false }] }, { nome: 'B', series: [done(10, 10)] }];
    expect(restContext(list, 1, 0).next).toContain('A, série 1');
  });
  it('treino cancelado não vira a carga anterior da rotina', () => {
    const [exercise] = discardedRoutineExercises([{ nome: 'Supino', grupo: 'Peito', series: [done(999, 1, { anteriorKg: 60, anteriorReps: 8, anteriorRir: 2 })] }]);
    expect(exercise.series[0]).toMatchObject({ anteriorKg: 60, anteriorReps: 8, anteriorRir: 2, kg: '', reps: '', concluida: false });
  });
});

describe('fila de treinos sem internet', () => {
  beforeEach(() => {
    const data = new Map();
    vi.stubGlobal('window', { localStorage: { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) } });
  });
  afterEach(() => vi.unstubAllGlobals());
  const entry = n => ({ session: { userId: 'u', n } });

  it('não envia duas vezes quando dois envios começam juntos', async () => {
    queueSession(entry(1));
    const sent = [];
    const send = async item => { await new Promise(resolve => setTimeout(resolve, 5)); sent.push(item.session.n); };
    await Promise.all([flushPendingSessions('u', send), flushPendingSessions('u', send)]);
    expect(sent).toEqual([1]);
  });
  it('não perde o treino guardado durante o envio', async () => {
    queueSession(entry(1));
    await flushPendingSessions('u', async () => { queueSession(entry(2)); });
    expect(pendingSessions('u').map(item => item.session.n)).toEqual([2]);
  });
  it('guarda todos, mesmo com mais de 20', () => {
    for (let n = 0; n < 25; n++) queueSession(entry(n));
    expect(pendingSessions('u')).toHaveLength(25);
  });
});

describe('semanas e jejum', () => {
  it('sequência não quebra na mudança de horário de verão', () => {
    const zone = process.env.TZ;
    process.env.TZ = 'America/New_York';
    try {
      // Horário de verão nos EUA acaba em 1/11/2026.
      const now = new Date(2026, 10, 4, 12);
      const sessions = [new Date(2026, 10, 3, 12), new Date(2026, 9, 28, 12), new Date(2026, 9, 21, 12)].map(date => ({ concluidoEm: date, exercicios: [] }));
      expect(weeklyStreak(sessions, now, 1)).toBe(3);
      expect(workoutStats(sessions, 1, now).streak).toBe(3);
    } finally { if (zone === undefined) delete process.env.TZ; else process.env.TZ = zone; }
  });
  it('"Pausar hoje" só vale hoje', () => {
    const paused = { ativo: true, pausadoHoje: true, pausadoEm: '2026-12-21' };
    expect(fastingStatus(paused, new Date(2026, 11, 21, 10)).active).toBe(false);
    expect(fastingStatus(paused, new Date(2026, 11, 22, 10)).active).toBe(true);
    expect(normalizeFastingSettings(paused, new Date(2026, 11, 22)).pausadoHoje).toBe(false);
  });
});

describe('assistente', () => {
  it('alterar a rotina mantém observação, superset e método do exercício que continua', () => {
    const existing = { id: 'r1', nome: 'A', exercicios: [{ nome: 'Supino reto com barra', grupo: 'Peito', notas: 'Banco no 3', supersetComProximo: true, repsMin: 6, repsMax: 8, rirAlvo: 1, descansoSegundos: 150, series: [{ tipo: 'W', anteriorKg: 40, anteriorReps: 10 }, { tipo: 'N', anteriorKg: 80, anteriorReps: 6 }] }, { nome: 'Rosca direta', grupo: 'Bíceps', series: [{ tipo: 'N' }] }] };
    const { routine } = buildRoutineProposal({ id: 'r1', nome: 'A', exercicios: [{ nome: 'Supino reto com barra', series: 3 }, { nome: 'Rosca direta', series: 2 }] }, [existing]);
    expect(routine.exercicios[0]).toMatchObject({ notas: 'Banco no 3', supersetComProximo: true, repsMin: 6, descansoSegundos: 150 });
    expect(routine.exercicios[0].series.map(set => [set.tipo, set.anteriorKg])).toEqual([['W', 40], ['N', 80], ['N', '']]);
  });
});

describe('diário em dois aparelhos', () => {
  const food = nome => ({ nome, gramas: 100, kcal100: 100, proteina100: 1, carbo100: 1, gordura100: 1 });
  it('grava só a diferença: não apaga o que o outro aparelho registrou', () => {
    const morning = addFood(normalizeDiary(), food('Café'));
    const onPc = changeWater(addFood(morning, food('Almoço')), 500);
    const onPhone = changeWater(addFood(morning, food('Lanche')), 250);
    const merged = applyDiaryChange(onPc, diaryChange(morning, onPhone));
    expect(merged.itens.map(item => item.nome)).toEqual(['Café', 'Almoço', 'Lanche']);
    expect(merged.aguaMl).toBe(750);
  });
  it('tirar um item não mexe nos outros e repetir a mudança não duplica', () => {
    const both = addFood(addFood(normalizeDiary(), food('A')), food('B'));
    const change = diaryChange(both, { ...both, itens: both.itens.slice(1) });
    expect(applyDiaryChange(applyDiaryChange(both, change), change).itens.map(item => item.nome)).toEqual(['B']);
    const add = { ...diaryChange(both, addFood(both, food('C'))) };
    expect(applyDiaryChange(applyDiaryChange(both, add), add).itens).toHaveLength(3);
  });
  it('a mesma refeição marcada nos dois aparelhos conta uma vez', () => {
    const meal = { id: 'm1', alimentos: [food('Ovo'), food('Pão')] };
    const phone = toggleMeal(normalizeDiary(), meal); const pc = toggleMeal(normalizeDiary(), meal);
    expect(applyDiaryChange(pc, diaryChange(normalizeDiary(), phone)).itens).toHaveLength(2);
  });
});
