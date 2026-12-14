import { describe, expect, it } from 'vitest';
import { fillFromPrevious, isPersonalRecord, nextOpenSet, previousSet, restContext, sessionHighlight, sessionRecords, setLabels, suggestNextSet, suggestedRest, syncSetLegacyFields } from '../js/modules/workout-flow.js';

describe('regras da sessão de treino', () => {
  it('numera só as séries normais', () => {
    expect(setLabels([{ tipo: 'W' }, { tipo: 'N' }, { tipo: 'F' }, { tipo: 'N' }, { tipo: 'D' }])).toEqual(['W', '1', 'F', '2', 'D']);
  });

  it('usa a série anterior da rotina e depois o histórico', () => {
    const exercise = { series: [{ anteriorKg: 40, anteriorReps: 10, anteriorRir: 2 }, { anteriorKg: '', anteriorReps: '' }] };
    const latest = { sets: [{ index: 1, kg: 35, reps: 8 }] };
    expect(previousSet(exercise, 0, latest)).toEqual({ kg: 40, reps: 10, rir: 2 });
    expect(previousSet(exercise, 1, latest)).toEqual({ index: 1, kg: 35, reps: 8 });
    expect(previousSet(exercise, 2, null)).toBeNull();
    expect(fillFromPrevious({ kg: '', reps: '', rir: '' }, { kg: 40, reps: 10, rir: 2 })).toEqual({ kg: 40, reps: 10, rir: 2, usedPrevious: true });
    expect(fillFromPrevious({ kg: '50', reps: '6', rir: '' }, null).usedPrevious).toBe(false);
  });

  it('ajusta o descanso pelo tipo da série, RIR e superset', () => {
    expect(suggestedRest({ descansoSegundos: 90 }, { tipo: 'N', rir: '' })).toBe(90);
    expect(suggestedRest({ descansoSegundos: 90 }, { tipo: 'W' })).toBe(60);
    expect(suggestedRest({ descansoSegundos: 90 }, { tipo: 'F', rir: 0 })).toBe(150);
    expect(suggestedRest({ descansoSegundos: 30 }, { tipo: 'W', rir: 5 })).toBe(15);
    expect(suggestedRest({ supersetComProximo: true, descansoSegundos: 120 }, {})).toBe(20);
  });

  it('acha a próxima série aberta e descreve o descanso', () => {
    const exercises = [
      { nome: 'Supino', descansoSegundos: 90, series: [{ concluida: true, kg: 60, reps: 8 }, { concluida: true, kg: 60, reps: 8 }] },
      { nome: 'Remada', descansoSegundos: 90, series: [{ concluida: false, anteriorKg: 50, anteriorReps: 10 }] }
    ];
    expect(nextOpenSet(exercises, 0, 1)).toEqual({ exercise: exercises[1], setIndex: 0 });
    const context = restContext(exercises, 0, 1);
    expect(context.seconds).toBe(90);
    expect(context.next).toContain('Remada, série 1 de 1');
    exercises[1].series[0].concluida = true;
    expect(restContext(exercises, 1, 0).next).toContain('Última série');
  });

  it('copia os detalhes do método para kg e reps', () => {
    expect(syncSetLegacyFields({ method: 'DROP_SET', details: { primary: { kg: 50, reps: 10 } } })).toMatchObject({ kg: 50, reps: 10 });
    expect(syncSetLegacyFields({ method: 'CLUSTER', details: { kg: 70, blocks: ['', 3, 3] } })).toMatchObject({ kg: 70, reps: 3 });
    expect(syncSetLegacyFields({ method: 'MYO_REPS', details: { activation: { kg: 20, reps: 15 } } })).toMatchObject({ kg: 20, reps: 15 });
  });

  it('acha recordes e o destaque da sessão', () => {
    const history = new Map([['Supino', [{ kg: 60, reps: 8 }]]]);
    expect(isPersonalRecord({ kg: 65, reps: 8 }, history.get('Supino'))).toBe(true);
    expect(isPersonalRecord({ kg: 65, reps: 8 }, [])).toBe(false);
    const exercises = [
      { nome: 'Supino', series: [{ concluida: true, kg: 65, reps: 8 }] },
      { nome: 'Rosca', series: [{ concluida: true, kg: 10, reps: 12 }, { concluida: false, kg: 99, reps: 9 }] }
    ];
    expect(sessionRecords(exercises, history).map(item => item.nome)).toEqual(['Supino', 'Rosca']);
    expect(sessionHighlight(exercises)?.nome).toBe('Supino');
  });

  it('sugere a carga da série nova seguindo o padrão de hoje', () => {
    const set = (kg, reps, tipo = 'N') => ({ tipo, kg, reps, anteriorKg: '', anteriorReps: '' });
    expect(suggestNextSet([set('120', '12'), set('160', '10'), set('200', '8')])).toEqual({ kg: '240', reps: '8' });
    expect(suggestNextSet([set('60', '10'), set('60', '8')])).toEqual({ kg: '60', reps: '8' });
    expect(suggestNextSet([set('20', '10', 'W'), set('40', '10')])).toEqual({ kg: '40', reps: '10' });
    expect(suggestNextSet([set('100', '10'), set('200', '8')])).toEqual({ kg: '250', reps: '8' });
    expect(suggestNextSet([set('80', '10'), set('70', '10')])).toEqual({ kg: '60', reps: '10' });
    expect(suggestNextSet([{ tipo: 'N', kg: '', reps: '', anteriorKg: '50', anteriorReps: '9' }])).toEqual({ kg: '50', reps: '9' });
    expect(suggestNextSet([set('', '')])).toBeNull();
  });
});
