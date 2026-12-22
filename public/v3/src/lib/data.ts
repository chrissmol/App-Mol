// Leitura do Firestore com as mesmas coleções e regras do app atual (users, diario, treinos).
import { collection, doc, getDoc, getDocsFromServer, query, setDoc, where } from 'firebase/firestore';
import { getDb } from '../../../js/config/firebase-config.js';
import { DIARY_LIMITS, changeWater, dayKey, normalizeDiary, diaryDocId, diaryTotals, waterGoalMl } from '../../../js/modules/food-diary.js';
import { selectRoutine, estimatedWorkoutMinutes, recentWeightTrend } from '../../../js/modules/dashboard-analytics.js';
import { showWeeklyReview, weeklyReview } from '../../../js/modules/weekly-review.js';
import { workoutDate } from '../../../js/modules/workout-analytics.js';
import { flushDiary, hasPendingDiary, recordDiaryChange, withPendingDiary } from '../../../js/utils/diary-sync.js';
import { getLocalItem, setLocalItem } from '../../../js/utils/storage.js';
import { recentSessions, recentWeights, type Doc } from '../screens/voce/data';

export interface Today {
  kcalEaten: number;
  kcalGoal: number;
  waterMl: number;
  waterGoalMl: number;
  routine: { id: string; name: string; minutes: number; exercises: number } | null;
}

const goalValue = (value: unknown, fallback: number) => (Number(value) > 0 && Number(value) <= 10000 ? Number(value) : fallback);

// O que o Hoje precisa, como veio do banco. Guardado no aparelho para o Hoje abrir na hora (sai no logout, com os outros caches).
interface Source { profile: Record<string, unknown>; diary: { key: string; diary: unknown }; routines: Record<string, any>[]; weightKg: number | null; sessions: Doc[] | null; week: Week | null }
export type Week = ReturnType<typeof weeklyReview>;
export interface TodayView { day: Today; sessions: Doc[] | null; week: Week | null }

const cacheKey = (uid: string) => `mol-today-cache-${uid}`;
const parse = (key: string) => { try { return JSON.parse(getLocalItem(key) || 'null'); } catch { return null; } };

/** As contas são refeitas ao abrir: depois da meia-noite, comida e água começam do zero e a rotina é a do novo dia. */
function view({ profile, diary, routines, weightKg, sessions, week }: Source): TodayView {
  const sameDay = diary?.key === dayKey();
  const today = normalizeDiary(sameDay ? diary.diary as object : {});
  const routine = selectRoutine(routines);
  return {
    day: {
      kcalEaten: diaryTotals(today).kcal,
      kcalGoal: goalValue(profile.metaCalorias ?? profile.dailyCalorieGoal, 2400),
      waterMl: today.aguaMl,
      // Mesma regra da Dieta: último peso registrado; sem registro, o peso do perfil.
      waterGoalMl: waterGoalMl(weightKg ?? profile.pesoKg ?? profile.peso),
      routine: routine && { id: String(routine.id), name: String(routine.nome || 'Treino'), minutes: estimatedWorkoutMinutes(routine), exercises: Array.isArray(routine.exercicios) ? routine.exercicios.length : 0 },
    },
    sessions,
    week: sameDay ? week : null,
  };
}

/** Soma um copo no diário de hoje, sem apagar o que outra tela ou aparelho registrou. Sem internet, fica guardado (`saved: false`). */
export async function addWater(uid: string): Promise<{ ml: number; saved: boolean }> {
  const { saved, diary } = await recordDiaryChange(uid, {}, { aguaMl: DIARY_LIMITS.waterStep });
  // As cópias do aparelho acompanham: voltar ao Hoje não mostra a água de antes.
  let ml = diary?.aguaMl ?? DIARY_LIMITS.waterStep;
  for (const cache of [cacheKey(uid), `mol-diary-cache-${uid}`]) {
    const copy = parse(cache);
    const local = cache === cacheKey(uid) ? copy?.diary : copy;
    if (local?.key !== dayKey() || !local.diary) continue;
    ml = diary?.aguaMl ?? changeWater(local.diary, DIARY_LIMITS.waterStep).aguaMl;
    local.diary.aguaMl = ml;
    setLocalItem(cache, JSON.stringify(copy));
  }
  return { ml, saved };
}

/** O último Hoje visto neste aparelho; null na primeira vez. O diário da Dieta, se for de hoje, é o mais novo. */
export function cachedToday(uid: string): TodayView | null {
  const source = parse(cacheKey(uid)) as Source | null;
  if (!source?.profile || !Array.isArray(source.routines)) return null;
  const diary = parse(`mol-diary-cache-${uid}`);
  const shown = view(source);
  return diary?.key === dayKey() ? { ...shown, day: view({ ...source, diary }).day } : shown;
}

export async function loadToday(uid: string, withTraining = true, withDiet = true): Promise<TodayView> {
  const db = await getDb();
  const key = dayKey();
  const [profile, diary, routines, weights, sessions] = await Promise.all([
    getDoc(doc(db, 'users', uid)).then(snap => snap.data() || {}),
    (hasPendingDiary(uid) ? flushDiary(uid).catch(() => null) : Promise.resolve()).then(() => getDoc(doc(db, 'diario', diaryDocId(uid, key)))).then(snap => withPendingDiary(uid, key, snap.data() || {})),
    getDocsFromServer(query(collection(db, 'treinos'), where('userId', '==', uid))).then(snap => snap.docs.map(item => ({ id: item.id, ...item.data() }))),
    recentWeights(uid).catch((): Doc[] => []),
    recentSessions(uid).catch(() => null),
  ]);
  const week = withTraining && sessions ? await loadWeek(uid, sessions, weights, Number(profile.metaSemanal) || 3, withDiet).catch(() => null) : null;
  const { metaCalorias, dailyCalorieGoal, pesoKg, peso } = profile;
  // Só os últimos 31 dias: é o que o mapa dos músculos mostra.
  const since = Date.now() - 31 * 86400000;
  const source: Source = { profile: { metaCalorias, dailyCalorieGoal, pesoKg, peso }, diary: { key, diary }, routines, week, weightKg: recentWeightTrend(weights).last?.pesoKg ?? null, sessions: sessions && sessions.filter(item => Number(workoutDate(item)) >= since) };
  // Sem os treinos (falha de rede), não guarda por cima do que já estava bom.
  if (sessions) setLocalItem(cacheKey(uid), JSON.stringify(source));
  return view(source);
}

/** Resumo dos últimos 7 dias, no domingo e na segunda; nos outros dias (ou sem treinos) é null. */
async function loadWeek(uid: string, sessions: Doc[], weights: Doc[], goal: number, withDiet: boolean) {
  if (!showWeeklyReview(sessions)) return null;
  let mealDays: number | null = null;
  if (withDiet) {
    const db = await getDb();
    const now = new Date();
    const keys = Array.from({ length: 7 }, (_, back) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back)));
    const diaries = await Promise.all(keys.map(key => getDoc(doc(db, 'diario', diaryDocId(uid, key))).then(snap => normalizeDiary(snap.data() || {})).catch(() => null)));
    mealDays = diaries.filter(diary => diary?.itens.length).length;
  }
  return weeklyReview({ sessions, weights, mealDays, goal });
}

/** Mesmo campo que Configurações grava; o aparelho guarda o espelho (rememberPet). */
export async function savePet(uid: string, pet: string) {
  await setDoc(doc(await getDb(), 'users', uid), { assistentePet: pet }, { merge: true });
}
