// Leitura do Firestore com as mesmas coleções e regras do app atual (users, diario, treinos).
import { collection, doc, getDoc, getDocsFromServer, query, where } from 'firebase/firestore';
import { getDb } from '../../../js/config/firebase-config.js';
import { dayKey, normalizeDiary, diaryDocId, diaryTotals, waterGoalMl } from '../../../js/modules/food-diary.js';
import { selectRoutine, estimatedWorkoutMinutes, recentWeightTrend } from '../../../js/modules/dashboard-analytics.js';
import { workoutDate } from '../../../js/modules/workout-analytics.js';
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
interface Source { profile: Record<string, unknown>; diary: { key: string; diary: unknown }; routines: Record<string, any>[]; weightKg: number | null; sessions: Doc[] | null }
export interface TodayView { day: Today; sessions: Doc[] | null }

const cacheKey = (uid: string) => `mol-today-cache-${uid}`;
const parse = (key: string) => { try { return JSON.parse(getLocalItem(key) || 'null'); } catch { return null; } };

/** As contas são refeitas ao abrir: depois da meia-noite, comida e água começam do zero e a rotina é a do novo dia. */
function view({ profile, diary, routines, weightKg, sessions }: Source): TodayView {
  const today = normalizeDiary(diary?.key === dayKey() ? diary.diary as object : {});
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
  };
}

/** O último Hoje visto neste aparelho; null na primeira vez. O diário da Dieta, se for de hoje, é o mais novo. */
export function cachedToday(uid: string): TodayView | null {
  const source = parse(cacheKey(uid)) as Source | null;
  if (!source?.profile || !Array.isArray(source.routines)) return null;
  const diary = parse(`mol-diary-cache-${uid}`);
  return view({ ...source, diary: diary?.key === dayKey() ? diary : source.diary });
}

export async function loadToday(uid: string): Promise<TodayView> {
  const db = await getDb();
  const key = dayKey();
  const [profile, diary, routines, weightKg, sessions] = await Promise.all([
    getDoc(doc(db, 'users', uid)).then(snap => snap.data() || {}),
    getDoc(doc(db, 'diario', diaryDocId(uid, key))).then(snap => normalizeDiary(snap.data() || {})),
    getDocsFromServer(query(collection(db, 'treinos'), where('userId', '==', uid))).then(snap => snap.docs.map(item => ({ id: item.id, ...item.data() }))),
    recentWeights(uid).then(list => recentWeightTrend(list).last?.pesoKg ?? null).catch(() => null),
    recentSessions(uid).catch(() => null),
  ]);
  const { metaCalorias, dailyCalorieGoal, pesoKg, peso } = profile;
  // Só os últimos 31 dias: é o que o mapa dos músculos mostra.
  const since = Date.now() - 31 * 86400000;
  const source: Source = { profile: { metaCalorias, dailyCalorieGoal, pesoKg, peso }, diary: { key, diary }, routines, weightKg, sessions: sessions && sessions.filter(item => Number(workoutDate(item)) >= since) };
  // Sem os treinos (falha de rede), não guarda por cima do que já estava bom.
  if (sessions) setLocalItem(cacheKey(uid), JSON.stringify(source));
  return view(source);
}

/** Mesmo campo que Configurações grava; o aparelho guarda o espelho (rememberPet). */
export async function savePet(uid: string, pet: string) {
  const { setDoc } = await import('firebase/firestore');
  await setDoc(doc(await getDb(), 'users', uid), { assistentePet: pet }, { merge: true });
}
