import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, Timestamp, updateDoc, where } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteUserData } from '../js/modules/account.js';

vi.mock('../js/config/firebase-config.js', () => ({ googleProvider: {} }));
vi.mock('../js/utils/push.js', () => ({ forgetPush: async () => {} }));

const projectId = 'demo-mol';
let environment;

beforeAll(async () => {
  environment = await initializeTestEnvironment({
    projectId,
    firestore: { rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8') }
  });
});

beforeEach(async () => environment.clearFirestore());
afterAll(async () => environment.cleanup());

const user = uid => environment.authenticatedContext(uid).firestore();
const routine = uid => ({ userId: uid, nome: 'Treino A', exercicios: [] });

describe('exclusão da conta', () => {
  it('apaga tudo o que é da pessoa, inclusive diário, conversa e lembretes', async () => {
    const db = user('user-a'); const at = new Date().toISOString();
    const own = [
      ['users/user-a', { name: 'A' }], ['treinos/t', routine('user-a')], ['sessoes/s', { userId: 'user-a', nomeRotina: 'A', exercicios: [] }], ['pesos/p', { userId: 'user-a', pesoKg: 80 }],
      ['dietas/user-a', { userId: 'user-a', refeicoes: [] }], ['diario/user-a_2026-12-22', { userId: 'user-a', data: '2026-12-22', itens: [], aguaMl: 0 }],
      ['lembretes/user-a', { userId: 'user-a', enabled: true, workoutTime: '18:00', mealTime: '12:00' }], ['treinoRascunho/user-a', { userId: 'user-a', draft: null, atualizadoEm: at }],
      ['assistenteConversa/user-a', { userId: 'user-a', mensagens: [], atualizadoEm: at }], ['presence/user-a', { userId: 'user-a' }],
      ['users/user-a/customFoods/f', { nome: 'X', kcal100: 1, proteina100: 1, carbo100: 1, gordura100: 1, yieldFactor: 1, yieldConfirmed: true }],
    ];
    for (const [path, data] of own) await assertSucceeds(setDoc(doc(db, path), data));
    await setDoc(doc(user('user-b'), 'pesos', 'outro'), { userId: 'user-b', pesoKg: 70 });
    await assertSucceeds(deleteUserData(db, { uid: 'user-a' }));
    await environment.withSecurityRulesDisabled(async context => {
      const left = await Promise.all(own.map(async ([path]) => ((await getDoc(doc(context.firestore(), path))).exists() ? path : null)));
      expect(left.filter(Boolean)).toEqual([]);
      expect((await getDoc(doc(context.firestore(), 'pesos/outro'))).exists()).toBe(true);
    });
  });
});

describe('regras do Firestore', () => {
  it('isola perfis entre contas e bloqueia visitantes', async () => {
    await assertSucceeds(setDoc(doc(user('user-a'), 'users', 'user-a'), { name: 'A' }));
    await assertFails(getDoc(doc(user('user-b'), 'users', 'user-a')));
    await assertFails(getDoc(doc(environment.unauthenticatedContext().firestore(), 'users', 'user-a')));
  });

  it('bloqueia campos extras no perfil do usuário', async () => {
    const owner = user('user-a');
    await assertSucceeds(setDoc(doc(owner, 'users', 'user-a'), { name: 'A', metaSemanal: 3 }));
    await assertFails(setDoc(doc(owner, 'users', 'user-a'), { name: 'A', role: 'admin' }));
    await assertFails(setDoc(doc(owner, 'users', 'user-a'), { name: 'A', metaSemanal: 99 }));
  });

  it('diário: só o dono, um documento por dia e itens limitados', async () => {
    const a = user('user-a'); const b = user('user-b');
    const entry = { userId: 'user-a', data: '2026-10-11', itens: [{ nome: 'Arroz', gramas: 100 }], aguaMl: 500 };
    await assertSucceeds(getDoc(doc(a, 'diario', 'user-a_2026-10-10')));
    await assertFails(getDoc(doc(b, 'diario', 'user-a_2026-10-10')));
    await assertSucceeds(setDoc(doc(a, 'diario', 'user-a_2026-10-11'), entry));
    await assertFails(getDoc(doc(b, 'diario', 'user-a_2026-10-11')));
    await assertFails(setDoc(doc(b, 'diario', 'user-a_2026-10-11'), { ...entry, userId: 'user-b' }));
    await assertFails(setDoc(doc(a, 'diario', 'user-a_2026-10-12'), entry));
    await assertFails(setDoc(doc(a, 'diario', 'user-a_2026-10-11'), { ...entry, aguaMl: 20000 }));
    await assertFails(setDoc(doc(a, 'diario', 'user-a_2026-10-11'), { ...entry, itens: Array.from({ length: 81 }, () => ({})) }));
    await assertFails(setDoc(doc(a, 'diario', 'user-a_2026-10-11'), { ...entry, extra: true }));
  });

  it('aceita dados da meta calculada e do assistente só com valores válidos', async () => {
    const reference = doc(user('user-a'), 'users', 'user-a');
    await assertSucceeds(setDoc(reference, { name: 'A', sexo: 'feminino', nascimento: '1996-10-11', nivelAtividade: 'em-pe', assistentePet: 'marlo', onboardingConcluido: true }));
    await assertFails(setDoc(reference, { name: 'A', sexo: 'outro-valor' }));
    await assertFails(setDoc(reference, { name: 'A', nascimento: '11/10/1996' }));
    await assertFails(setDoc(reference, { name: 'A', nivelAtividade: 'extremo' }));
    await assertFails(setDoc(reference, { name: 'A', assistentePet: 'gato' }));
    await assertSucceeds(setDoc(reference, { assistenteMemoria: ['Não come carne'] }, { merge: true }));
    await assertFails(setDoc(reference, { assistenteMemoria: Array.from({ length: 16 }, (_, index) => `p${index}`) }, { merge: true }));
    await assertFails(setDoc(reference, { name: 'A', onboardingConcluido: 'sim' }));
  });


  it('valida campos estruturados do perfil e bloqueia preferências inválidas', async () => {
    const owner = user('user-a');
    const reference = doc(owner, 'users', 'user-a');
    await assertSucceeds(setDoc(reference, {
      name: 'A',
      metaSemanal: 3,
      dailyCalorieGoal: 2400,
      metaCalorias: 2400,
      macroGoals: { protein: 180, carbs: 250, fat: 70 },
      preferenciasAcessibilidade: { theme: 'system', contrast: false, largeText: true, reduceMotion: false, language: { mode: 'pt-BR', value: 'pt-BR' } },
      dashboardCards: [{ id: 'today-card', visible: true }],
      dashboardCardsUpdatedAt: '2026-09-02T12:00:00.000Z',
      exerciseLibraryPreferences: { favoritosExercicios: ['Supino'], recentesExercicios: [], exerciciosPersonalizados: [] },
      appModules: { treino: true, dieta: true, progresso: false, evolucao: false, conquistas: true },
      unidadePeso: 'kg',
      perfilPrivado: true,
      compartilharEstatisticas: false
    }));
    await assertFails(updateDoc(reference, { unidadePeso: 'stone' }));
    await assertFails(updateDoc(reference, { macroGoals: { protein: 9999 } }));
    await assertFails(updateDoc(reference, { preferenciasAcessibilidade: { theme: 'solarized' } }));
    await assertFails(updateDoc(reference, { preferenciasAcessibilidade: { language: { mode: 'fr-FR', value: 'fr-FR' } } }));
    await assertFails(updateDoc(reference, { dashboardCards: Array.from({ length: 11 }, (_, index) => ({ id: `card-${index}`, visible: true })) }));
    await assertFails(updateDoc(reference, { exerciseLibraryPreferences: { favoritosExercicios: Array.from({ length: 301 }, (_, index) => `ex-${index}`) } }));
    // O app aceita 100 exercícios próprios; a regra em 30 recusava a biblioteca inteira a partir do 31º.
    const custom = count => ({ exerciseLibraryPreferences: { favoritosExercicios: [], recentesExercicios: [], exerciciosPersonalizados: Array.from({ length: count }, (_, index) => ({ nome: `ex-${index}`, grupo: 'Outros', personalizado: true })) } });
    await assertSucceeds(updateDoc(reference, custom(100)));
    await assertFails(updateDoc(reference, custom(101)));
    // Dados pessoais sem "treinos por semana" grava null.
    await assertSucceeds(updateDoc(reference, { metaSemanal: null, alturaCm: 180, metaPesoKg: null, ritmoMetaKg: null, sexo: '', nascimento: '', nivelAtividade: '', objetivo: 'Saúde' }));
    const measures = count => ({ medidasHistorico: Array.from({ length: count }, () => ({ registradoEm: '2026-12-22T12:00:00.000Z', waist: 80 })) });
    await assertSucceeds(updateDoc(reference, measures(500)));
    await assertFails(updateDoc(reference, measures(501)));
    await assertSucceeds(updateDoc(reference, { appModules: { treino: false, dieta: true, assistente: true } }));
    await assertFails(updateDoc(reference, { appModules: { treino: false, dieta: false } }));
    await assertFails(updateDoc(reference, { appModules: { treino: true, financeiro: true } }));
  });

  it('perfil completo continua editável (limite de 1.000 expressões do Firestore)', async () => {
    const reference = doc(user('user-a'), 'users', 'user-a');
    const full = {
      name: 'A', email: 'a@a.com', photoURL: 'x', createdAt: 'x', dailyCalorieGoal: 2400, metaCalorias: 2400, macroGoals: { protein: 180, carbs: 250, fat: 70 }, metaSemanal: 3, alturaCm: 180, metaPesoKg: 80, objetivo: 'Saúde',
      preferenciasAcessibilidade: { theme: 'system', sound: true, contrast: false, largeText: true, reduceMotion: false, language: { mode: 'pt-BR', value: 'pt-BR' }, units: 'metric' },
      dashboardCards: [{ id: 'a' }], dashboardCardsUpdatedAt: 'x', exerciseLibraryPreferences: { favoritosExercicios: ['a'], recentesExercicios: ['a'], exerciciosPersonalizados: [{ nome: 'a' }] },
      medidasHistorico: [{ waist: 80 }], appModules: { treino: true, dieta: true, progresso: true, evolucao: true, conquistas: true, assistente: true }, avatarFrame: 'gold',
      sexo: 'masculino', nascimento: '1990-01-01', nivelAtividade: 'sedentario', assistentePet: 'marlo', onboardingConcluido: true, assistenteMemoria: ['x'], ritmoMetaKg: 0.25
    };
    await environment.withSecurityRulesDisabled(context => setDoc(doc(context.firestore(), 'users', 'user-a'), full));
    await assertSucceeds(updateDoc(reference, { medidasHistorico: [{ waist: 80 }, { waist: 79 }] }));
    await assertSucceeds(updateDoc(reference, { sexo: 'feminino', nascimento: '1991-01-01', nivelAtividade: 'em-pe', alturaCm: 181, metaPesoKg: 79, objetivo: 'Hipertrofia', metaSemanal: 4, ritmoMetaKg: 0.5, metaCalorias: 2500, dailyCalorieGoal: 2500, macroGoals: { protein: 150, carbs: 240, fat: 60 } }));
    await assertFails(updateDoc(reference, { avatarFrame: 'boss' }));
    await assertFails(updateDoc(reference, { metaSemanal: 9 }));
  });

  it('espelhos de treino em andamento e conversa do assistente são só do dono', async () => {
    const owner = user('user-a');
    const now = new Date().toISOString();
    await assertSucceeds(setDoc(doc(owner, 'lembretes', 'user-a'), { userId: 'user-a', enabled: true, workoutTime: '18:30', mealTime: '12:00' }));
    await assertFails(setDoc(doc(owner, 'lembretes', 'user-a'), { userId: 'user-a', enabled: true, workoutTime: '25:00', mealTime: '12:00' }));
    await assertFails(setDoc(doc(owner, 'lembretes', 'user-b'), { userId: 'user-b', enabled: true, workoutTime: '18:30', mealTime: '12:00' }));
    await assertSucceeds(setDoc(doc(owner, 'treinoRascunho', 'user-a'), { userId: 'user-a', draft: '{"versao":2}', atualizadoEm: now }));
    await assertSucceeds(setDoc(doc(owner, 'treinoRascunho', 'user-a'), { userId: 'user-a', draft: null, atualizadoEm: now }));
    await assertFails(setDoc(doc(owner, 'treinoRascunho', 'user-b'), { userId: 'user-b', draft: null, atualizadoEm: now }));
    await assertFails(setDoc(doc(owner, 'treinoRascunho', 'user-a'), { userId: 'user-a', draft: 'x'.repeat(200001), atualizadoEm: now }));
    await assertFails(getDoc(doc(user('user-b'), 'treinoRascunho', 'user-a')));
    await assertSucceeds(setDoc(doc(owner, 'assistenteConversa', 'user-a'), { userId: 'user-a', mensagens: [{ role: 'user', text: 'oi' }], atualizadoEm: now }));
    await assertFails(setDoc(doc(owner, 'assistenteConversa', 'user-a'), { userId: 'user-a', mensagens: Array.from({ length: 31 }, () => ({ role: 'user', text: 'x' })), atualizadoEm: now }));
    await assertFails(getDoc(doc(user('user-b'), 'assistenteConversa', 'user-a')));
    await assertSucceeds(deleteDoc(doc(owner, 'assistenteConversa', 'user-a')));
  });

  it('valida dono, nome e limite estrutural das rotinas', async () => {
    const owner = user('user-a');
    await assertSucceeds(setDoc(doc(owner, 'treinos', 'rotina-a'), routine('user-a')));
    await assertSucceeds(setDoc(doc(owner, 'treinos', 'rotina-com-horario'), { ...routine('user-a'), horario: '18:30' }));
    await assertFails(setDoc(doc(owner, 'treinos', 'rotina-b'), routine('user-b')));
    await assertFails(setDoc(doc(owner, 'treinos', 'sem-nome'), { ...routine('user-a'), nome: '' }));
    await assertFails(setDoc(doc(owner, 'treinos', 'horario-invalido'), { ...routine('user-a'), horario: '25:99' }));
    await assertFails(setDoc(doc(owner, 'treinos', 'grande'), { ...routine('user-a'), exercicios: Array.from({ length: 61 }, () => ({})) }));
    await assertFails(setDoc(doc(owner, 'treinos', 'admin'), { ...routine('user-a'), admin: true }));
    await assertFails(getDoc(doc(user('user-b'), 'treinos', 'rotina-a')));
  });

  it('mantém sessões concluídas imutáveis', async () => {
    const owner = user('user-a');
    const reference = doc(owner, 'sessoes', 'sessao-a');
    await assertSucceeds(setDoc(reference, { userId: 'user-a', nomeRotina: 'Treino A', exercicios: [] }));
    await assertFails(setDoc(doc(owner, 'sessoes', 'sessao-extra'), { userId: 'user-a', nomeRotina: 'Treino A', exercicios: [], internalFlag: true }));
    await assertFails(updateDoc(reference, { nomeRotina: 'Alterado' }));
    // Reenvio do mesmo treino (mesmo id) é recusado, e o app confere pela leitura que ele já está salvo.
    await assertFails(setDoc(reference, { userId: 'user-a', nomeRotina: 'Treino A', exercicios: [] }));
    await assertSucceeds(getDoc(reference));
    await assertFails(setDoc(doc(owner, 'sessoes', 'sessao-longa'), { userId: 'user-a', nomeRotina: 'Treino A', exercicios: [], duracaoSegundos: 86401 }));
    await assertSucceeds(deleteDoc(reference));
  });

  it('aceita somente pesos plausíveis do próprio usuário', async () => {
    const owner = user('user-a');
    await assertSucceeds(setDoc(doc(owner, 'pesos', 'peso-a'), { userId: 'user-a', pesoKg: 75.5 }));
    await assertFails(setDoc(doc(owner, 'pesos', 'peso-baixo'), { userId: 'user-a', pesoKg: 10 }));
    await assertFails(setDoc(doc(owner, 'pesos', 'peso-alheio'), { userId: 'user-b', pesoKg: 80 }));
    await assertFails(setDoc(doc(owner, 'pesos', 'peso-extra'), { userId: 'user-a', pesoKg: 80, privado: false }));
  });

  it('protege a dieta pelo ID da conta e limita sua estrutura', async () => {
    const owner = user('user-a');
    const reference = doc(owner, 'dietas', 'user-a');
    await assertSucceeds(getDoc(reference));
    await assertSucceeds(setDoc(reference, { userId: 'user-a', refeicoes: [], atualizadoEm: 'agora' }));
    await assertSucceeds(setDoc(reference, { userId: 'user-a', refeicoes: [], jejum: { ativo: true, protocolo: '16:8', inicioJanela: '12:00', fimJanela: '20:00', diasSemana: [1, 2, 3], treino: 'flexivel', pausadoHoje: true, pausadoEm: '2026-12-22' }, atualizadoEm: 'agora' }));
    await assertFails(setDoc(doc(owner, 'dietas', 'outro-id'), { userId: 'user-a', refeicoes: [], atualizadoEm: 'agora' }));
    await assertFails(setDoc(reference, { userId: 'user-a', refeicoes: [], atualizadoEm: 'agora', campoExtra: true }));
    await assertFails(setDoc(reference, { userId: 'user-a', refeicoes: [], jejum: { ativo: true, role: 'admin' }, atualizadoEm: 'agora' }));
    await assertSucceeds(getDoc(reference));
    await assertFails(getDocs(query(collection(owner, 'dietas'), where('userId', '==', 'user-a'))));
    await assertFails(getDoc(doc(user('user-b'), 'dietas', 'user-a')));
  });

  it('limita expiresAt de clientErrors a até um ano no futuro e mantém isolamento entre contas', async () => {
    const owner = user('user-a');
    const admin = environment.authenticatedContext('admin-uid', { email: 'chrisouzamol@gmail.com', email_verified: true }).firestore();
    const days = value => Timestamp.fromMillis(Date.now() + value * 24 * 60 * 60 * 1000);
    await assertSucceeds(setDoc(doc(owner, 'clientErrors', 'erro-a'), { userId: 'user-a', message: 'falha', createdAt: days(0), expiresAt: days(90) }));
    await assertSucceeds(setDoc(doc(owner, 'clientErrors', 'erro-apk'), { userId: 'user-a', message: 'falha', mode: 'apk', createdAt: days(0), expiresAt: days(90) }));
    await assertFails(setDoc(doc(owner, 'clientErrors', 'erro-modo'), { userId: 'user-a', message: 'falha', mode: 'x'.repeat(50), createdAt: days(0), expiresAt: days(90) }));
    await assertFails(setDoc(doc(owner, 'clientErrors', 'erro-longo'), { userId: 'user-a', message: 'falha', createdAt: days(0), expiresAt: days(400) }));
    await assertFails(setDoc(doc(owner, 'clientErrors', 'erro-alheio'), { userId: 'user-b', message: 'falha', createdAt: days(0), expiresAt: days(90) }));
    await assertFails(getDoc(doc(owner, 'clientErrors', 'erro-a')));
    await assertSucceeds(getDoc(doc(admin, 'clientErrors', 'erro-a')));
    await assertFails(deleteDoc(doc(owner, 'clientErrors', 'erro-a')));
    await assertSucceeds(deleteDoc(doc(admin, 'clientErrors', 'erro-a')));
  });

  it('permite ao dono apagar o próprio presence e bloqueia acesso alheio', async () => {
    const owner = user('user-a');
    const other = user('user-b');
    const admin = environment.authenticatedContext('admin-uid', { email: 'chrisouzamol@gmail.com', email_verified: true }).firestore();
    const reference = doc(owner, 'presence', 'user-a');
    await assertSucceeds(setDoc(reference, { userId: 'user-a', online: true }));
    await assertFails(getDoc(doc(other, 'presence', 'user-a')));
    await assertSucceeds(getDoc(doc(admin, 'presence', 'user-a')));
    await assertFails(deleteDoc(doc(other, 'presence', 'user-a')));
    await assertSucceeds(deleteDoc(reference));
  });
});

describe('alimentos personalizados', () => {
  it('isola alimentos por perfil e valida nutrientes', async () => {
    const a = user('a'); const b = user('b');
    const ref = doc(a, 'users', 'a', 'customFoods', 'molho');
    const food = { nome: 'Molho cozido', kcal100: 80, proteina100: 2, carbo100: 6, gordura100: 5, yieldFactor: 1, yieldConfirmed: false };
    await assertSucceeds(setDoc(ref, food));
    await assertSucceeds(getDocs(collection(a, 'users', 'a', 'customFoods')));
    await assertFails(getDoc(doc(b, 'users', 'a', 'customFoods', 'molho')));
    await assertFails(setDoc(doc(b, 'users', 'a', 'customFoods', 'molho'), food));
    await assertFails(setDoc(ref, { ...food, proteina100: null }));
    await assertFails(setDoc(ref, { ...food, gordura100: 101 }));
    await assertFails(setDoc(ref, { ...food, extra: true }));
    await assertFails(getDocs(collection(environment.unauthenticatedContext().firestore(), 'users', 'a', 'customFoods')));
    await assertSucceeds(setDoc(ref, { ...food, proteina100: 0 }));
  });
});
