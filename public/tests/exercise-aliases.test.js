import { describe, expect, it } from 'vitest';
import { execSync } from 'node:child_process';
import { bibliotecaDeExercicios } from '../js/data/exercicios-data.js';
import { EXERCISE_ALIASES, canonicalExerciseName } from '../js/modules/exercise-aliases.js';
import { buildExercisePerformanceHistory, normalizeExerciseLibraryPreferences } from '../js/modules/exercise-library.js';
import { normalizeRoutineExercises } from '../js/modules/workout-session.js';
import { sessionRecords } from '../js/modules/workout-flow.js';

const names = new Set(bibliotecaDeExercicios.map(item => item.nome));

describe('exercícios removidos da biblioteca', () => {
  it('todo nome antigo aponta para um exercício que existe e nenhum alias é circular', () => {
    for (const [old, novo] of Object.entries(EXERCISE_ALIASES)) {
      expect(names.has(novo), `${old} → ${novo}`).toBe(true);
      expect(names.has(old), `${old} ainda está na biblioteca`).toBe(false);
      expect(EXERCISE_ALIASES[novo]).toBeUndefined();
    }
  });

  it('o histórico do nome antigo conta no exercício que ficou, sem perder séries', () => {
    const set = (kg, reps) => ({ concluida: true, kg, reps, rir: 2 });
    const sessions = [
      { concluidoEm: { seconds: 200 }, exercicios: [{ nome: 'Face Pull com Corda na Polia', series: [set(20, 12)] }] },
      { concluidoEm: { seconds: 100 }, exercicios: [{ nome: 'Face Pull na Polia', series: [set(15, 12), set(15, 10)] }] },
    ];
    const { history, latest } = buildExercisePerformanceHistory(sessions);
    expect(history.get('Face Pull com Corda na Polia')).toHaveLength(2);
    expect(history.has('Face Pull na Polia')).toBe(false);
    expect(latest.get('Face Pull com Corda na Polia').kg).toBe(20);
  });

  it('rotina salva, favoritos e recentes com nome antigo passam para o nome novo', () => {
    expect(normalizeRoutineExercises([{ nome: 'Face Pull na Polia', grupo: 'Ombros' }])[0].nome).toBe('Face Pull com Corda na Polia');
    const prefs = normalizeExerciseLibraryPreferences({ favoritosExercicios: ['Face Pull na Polia', 'Face Pull com Corda na Polia'] });
    expect(prefs.favoritosExercicios).toEqual(['Face Pull com Corda na Polia']);
    expect(canonicalExerciseName('Exercício personalizado')).toBe('Exercício personalizado');
  });

  it('recorde considera a carga feita no nome antigo', () => {
    const history = new Map([['Face Pull com Corda na Polia', [{ kg: 30, reps: 10 }]]]);
    const ex = [{ nome: 'Face Pull na Polia', series: [{ concluida: true, kg: 20, reps: 10 }] }];
    expect(sessionRecords(ex, history)).toEqual([]);
  });

  it('nenhum exercício removido da biblioteca ficou sem alias', () => {
    const antigos = execSync('git show 3927e6d~1:public/js/data/exercicios-data.js 2>/dev/null || true', { encoding: 'utf8' });
    if (!antigos) return; // clone raso no CI: sem o histórico do git, só vale a checagem local
    const antes = [...antigos.matchAll(/nome: '((?:[^'\\]|\\.)*)'/g)].map(m => m[1]);
    for (const nome of antes) expect(names.has(nome) || EXERCISE_ALIASES[nome], nome).toBeTruthy();
  });
});
