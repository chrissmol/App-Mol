// Leitura do Firestore com as mesmas coleções e regras do app atual (users, diario, treinos).
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { getDb } from '../../../js/config/firebase-config.js';
import { DIARY_LIMITS, changeWater, dayKey, normalizeDiary, diaryDocId, diaryTotals, waterGoalMl } from '../../../js/modules/food-diary.js';
import { showWeeklyReview, weeklyReview } from '../../../js/modules/weekly-review.js';
import { selectRoutine, estimatedWorkoutMinutes, recentWeightTrend } from '../../../js/modules/dashboard-analytics.js';

export interface Today {
  kcalEaten: number;
  kcalGoal: number;
  waterMl: number;
  waterGoalMl: number;
  routine: { id: string; name: string; minutes: number; exercises: number } | null;
  weights: Record<string, unknown>[];
  weeklyGoal: number;
}

const goalValue = (value: unknown, fallback: number) => (Number(value) > 0 && Number(value) <= 10000 ? Number(value) : fallback);

export async function loadToday(uid: string): Promise<Today> {
  const db = await getDb();
  const [profile, diary, routines, weights] = await Promise.all([
    getDoc(doc(db, 'users', uid)).then(snap => snap.data() || {}),
    getDoc(doc(db, 'diario', diaryDocId(uid))).then(snap => normalizeDiary(snap.data() || {})),
    getDocs(query(collection(db, 'treinos'), where('userId', '==', uid))).then(snap => snap.docs.map(item => ({ id: item.id, ...item.data() }))),
    getDocs(query(collection(db, 'pesos'), where('userId', '==', uid))).then(snap => snap.docs.map(item => item.data())).catch(() => []),
  ]);
  const routine = selectRoutine(routines);
  return {
    kcalEaten: diaryTotals(diary).kcal,
    kcalGoal: goalValue(profile.metaCalorias ?? profile.dailyCalorieGoal, 2400),
    waterMl: diary.aguaMl,
    // Mesma regra da Dieta: último peso registrado; sem registro, o peso do perfil.
    waterGoalMl: waterGoalMl(recentWeightTrend(weights).last?.pesoKg ?? profile.pesoKg ?? profile.peso),
    routine: routine && { id: String(routine.id), name: String(routine.nome || 'Treino'), minutes: estimatedWorkoutMinutes(routine), exercises: Array.isArray(routine.exercicios) ? routine.exercicios.length : 0 },
    weights,
    weeklyGoal: Number(profile.metaSemanal) || 3,
  };
}

/** Soma um copo no diário de hoje (lê antes de gravar, para não perder o que foi registrado na Dieta). Devolve o total em ml. */
export async function addWater(uid: string): Promise<number> {
  const reference = doc(await getDb(), 'diario', diaryDocId(uid));
  const next = changeWater((await getDoc(reference)).data() || {}, DIARY_LIMITS.waterStep);
  await setDoc(reference, { userId: uid, data: dayKey(), ...next, atualizadoEm: serverTimestamp() });
  return next.aguaMl;
}

/** Mesmo campo que Configurações grava; o aparelho guarda o espelho (rememberPet). */
export async function savePet(uid: string, pet: string) {
  await setDoc(doc(await getDb(), 'users', uid), { assistentePet: pet }, { merge: true });
}

/** Treinos feitos (mesma coleção e filtro da tela Progresso), para o boneco dos músculos. */
export async function loadSessions(uid: string): Promise<Record<string, unknown>[]> {
  const db = await getDb();
  const snap = await getDocs(query(collection(db, 'sessoes'), where('userId', '==', uid)));
  return snap.docs.map(item => ({ id: item.id, ...item.data() }));
}

/** Resumo dos últimos 7 dias, no domingo e na segunda; nos outros dias (ou sem treinos) é null. */
export async function loadWeek(uid: string, day: Today, sessions: Record<string, unknown>[], withDiet: boolean) {
  if (!showWeeklyReview(sessions)) return null;
  let mealDays: number | null = null;
  if (withDiet) {
    const db = await getDb();
    const now = new Date();
    const keys = Array.from({ length: 7 }, (_, back) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back)));
    const diaries = await Promise.all(keys.map(key => getDoc(doc(db, 'diario', diaryDocId(uid, key))).then(snap => normalizeDiary(snap.data() || {})).catch(() => null)));
    mealDays = diaries.filter(diary => diary?.itens.length).length;
  }
  return weeklyReview({ sessions, weights: day.weights, mealDays, goal: day.weeklyGoal });
}
