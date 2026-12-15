import { describe, expect, it } from 'vitest';
import { detailedExerciseGroup, exerciseEquipment, exerciseGuidance } from '../js/modules/exercise-presentation.js';

describe('apresentação de exercícios', () => {
  it('classifica equipamento e grupo detalhado de forma previsível', () => {
    expect(exerciseEquipment({ nome: 'Agachamento no Smith' })).toBe('Máquina');
    expect(exerciseEquipment({ nome: 'Supino com Halteres' })).toBe('Halteres');
    expect(detailedExerciseGroup({ nome: 'Mesa Flexora', grupo: 'Pernas' })).toBe('Posterior');
    expect(detailedExerciseGroup({ nome: 'Rosca Scott', grupo: 'Bíceps' })).toBe('Braços');
  });

  it('entrega orientação específica e fallback seguro', () => {
    expect(exerciseGuidance({ nome: 'Supino Reto' }).execucao).toContain('escápulas');
    expect(exerciseGuidance({ nome: 'Exercício personalizado' }).erros).toContain('carga');
  });
});

describe('como fazer cada exercício da biblioteca', () => {
  it('todo exercício tem explicação e cuidados próprios, e toda variação diz o que muda', async () => {
    const { bibliotecaDeExercicios } = await import('../js/data/exercicios-data.js');
    const { GUIA_EXERCICIOS } = await import('../js/data/exercicios-guia.js');
    for (const item of bibliotecaDeExercicios) {
      const guide = GUIA_EXERCICIOS[item.base];
      expect(guide?.[0] && guide?.[1], item.base).toBeTruthy();
      if (item.variacao) expect(guide[2]?.[item.variacao], item.nome).toBeTruthy();
      expect(exerciseGuidance(item).execucao).toBe(guide[0]);
    }
    expect(Object.keys(GUIA_EXERCICIOS).every(base => bibliotecaDeExercicios.some(item => item.base === base))).toBe(true);
    expect(exerciseGuidance({ nome: 'Cadeira Flexora Vertical' }).execucao).toBe(GUIA_EXERCICIOS['Flexora em Pé na Máquina'][0]);
  });
});
