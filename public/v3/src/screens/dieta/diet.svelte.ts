// Estado da Dieta no Mol novo: mesmas coleções (dietas, diario, users, pesos, sessoes) e regras do app atual.
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { getDb } from '../../../../js/config/firebase-config.js';
import { withTimeout } from '../../../../js/utils/timeout.js';
import { getLocalItem, setLocalItem } from '../../../../js/utils/storage.js';
import { normalizeDietMeals, normalizeFastingSettings } from '../../../../js/modules/nutrition.js';
import { dayKey, diaryDocId, normalizeDiary, rememberFood, waterGoalMl, workoutOnDay } from '../../../../js/modules/food-diary.js';
import { recentWeightTrend } from '../../../../js/modules/dashboard-analytics.js';
import { toast } from '../../lib/overlay.svelte';

export interface Food { id: string; nome: string; gramas: number; kcal100: number; proteina100: number; carbo100: number; gordura100: number }
export interface Meal { id: string; nome: string; hora: string; diasSemana?: number[]; observacao?: string; alimentos: Food[]; opcoes?: unknown }
export type Fasting = ReturnType<typeof normalizeFastingSettings>;
export type Diary = ReturnType<typeof normalizeDiary>;
export interface Goals { kcal: number; protein: number; carbs: number; fat: number }

export { DAY_LABELS } from '../../../../js/modules/diet-presets.js';
export const newId = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const rounded = (value: number) => Math.round(Number(value) || 0);
export const nowTime = () => new Date().toTimeString().slice(0, 5);
const goalValue = (value: unknown, fallback: number, max: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 && parsed <= max ? parsed : fallback;
};

export class DietState {
  uid: string;
  status = $state<'loading' | 'ready' | 'error'>('loading');
  error = $state('');
  meals = $state<Meal[]>([]);
  goals = $state<Goals>({ kcal: 2400, protein: 180, carbs: 250, fat: 70 });
  fasting = $state<Fasting>(normalizeFastingSettings());
  diary = $state<Diary>(normalizeDiary());
  diaryReady = $state(false);
  waterGoal = $state(2000);
  private profileKg: unknown;
  workoutToday = $state('');
  private diaryKey = dayKey();
  private diaryVersion = 0;

  constructor(uid: string) { this.uid = uid; }

  private get cacheKey() { return `mol-diet-cache-${this.uid}`; }

  async load() {
    try {
      const cached = JSON.parse(getLocalItem(this.cacheKey) || 'null');
      if (cached && Array.isArray(cached.meals)) {
        this.meals = normalizeDietMeals(cached.meals);
        if (cached.goals) this.goals = cached.goals;
        this.fasting = normalizeFastingSettings(cached.fasting);
        this.status = 'ready';
      }
    } catch { /* cache estragado: espera a rede */ }
    const db = await getDb();
    const [dietResult, profileResult] = await Promise.allSettled([
      withTimeout(getDoc(doc(db, 'dietas', this.uid)), 'A dieta'),
      withTimeout(getDoc(doc(db, 'users', this.uid)), 'O perfil'),
    ]);
    if (dietResult.status === 'rejected') {
      if (this.status !== 'ready') {
        this.error = dietResult.reason?.code === 'permission-denied' ? 'Sua dieta ainda não está liberada pelas regras do banco.' : 'Não foi possível carregar sua dieta.';
        this.status = 'error';
      }
      return;
    }
    const data = dietResult.value.data() || {};
    this.meals = normalizeDietMeals(data.refeicoes || []);
    this.fasting = normalizeFastingSettings(data.jejum);
    if (profileResult.status === 'fulfilled') {
      const profile = profileResult.value.data() || {};
      this.profileKg = profile.pesoKg ?? profile.peso;
      this.goals = {
        kcal: goalValue(profile.metaCalorias ?? profile.dailyCalorieGoal, 2400, 10000),
        protein: goalValue(profile.macroGoals?.protein, 180, 1000),
        carbs: goalValue(profile.macroGoals?.carbs, 250, 1000),
        fat: goalValue(profile.macroGoals?.fat, 70, 1000),
      };
    }
    this.writeCache();
    this.status = 'ready';
    void this.loadDiary();
  }

  async loadDiary() {
    this.diaryKey = dayKey();
    const db = await getDb();
    try {
      const [snapshot, weights, sessions] = await Promise.all([
        withTimeout(getDoc(doc(db, 'diario', diaryDocId(this.uid, this.diaryKey))), 'O diário'),
        withTimeout(getDocs(query(collection(db, 'pesos'), where('userId', '==', this.uid))), 'Os pesos').catch(() => null),
        withTimeout(getDocs(query(collection(db, 'sessoes'), where('userId', '==', this.uid))), 'O histórico').catch(() => null),
      ]);
      if (sessions) this.workoutToday = workoutOnDay(sessions.docs.map((item: { data: () => unknown }) => item.data()), this.diaryKey);
      this.diary = normalizeDiary(snapshot.data());
      if (weights) this.waterGoal = waterGoalMl(recentWeightTrend(weights.docs.map((item: { data: () => unknown }) => item.data())).last?.pesoKg ?? this.profileKg);
      this.diaryReady = true;
    } catch (error) { console.warn('Diário não carregado:', (error as Error).message); }
  }

  private writeCache() {
    setLocalItem(this.cacheKey, JSON.stringify({ meals: this.meals, goals: this.goals, fasting: this.fasting, updatedAt: Date.now() }));
  }

  /** Grava a dieta inteira; só troca a tela se gravou. */
  async persist(meals: Meal[], fasting = this.fasting) {
    try {
      await setDoc(doc(await getDb(), 'dietas', this.uid), { userId: this.uid, refeicoes: normalizeDietMeals(meals), jejum: normalizeFastingSettings(fasting), atualizadoEm: serverTimestamp() });
      this.meals = normalizeDietMeals(meals);
      this.fasting = normalizeFastingSettings(fasting);
      this.writeCache();
      return true;
    } catch (error) {
      console.error('Dieta não salva:', error);
      toast((error as { code?: string }).code === 'permission-denied' ? 'A dieta passou dos limites permitidos.' : 'Não foi possível salvar a dieta.');
      return false;
    }
  }

  /** Grava o diário do dia; a tela muda na hora e volta atrás se falhar. */
  async saveDiary(next: Diary, message = '') {
    if (dayKey() !== this.diaryKey) { this.diary = normalizeDiary(); this.diaryKey = dayKey(); }
    const previous = this.diary;
    this.diary = normalizeDiary(next);
    const version = ++this.diaryVersion;
    try {
      await setDoc(doc(await getDb(), 'diario', diaryDocId(this.uid, this.diaryKey)), { userId: this.uid, data: this.diaryKey, ...this.diary, atualizadoEm: serverTimestamp() });
      if (message) toast(message);
      return true;
    } catch (error) {
      console.error('Diário não salvo:', error);
      // Só volta atrás se nada mudou depois; senão a próxima gravação já leva o estado certo.
      if (version === this.diaryVersion) this.diary = previous;
      toast('Não foi possível salvar no diário. Tente de novo.');
      return false;
    }
  }

  recentFoods(): Food[] {
    try { const list = JSON.parse(localStorage.getItem(`mol-recent-foods-${this.uid}`) || '[]'); return Array.isArray(list) ? list : []; } catch { return []; }
  }
  rememberFood(food: Food) {
    try { localStorage.setItem(`mol-recent-foods-${this.uid}`, JSON.stringify(rememberFood(this.recentFoods(), food))); } catch { /* sem armazenamento: só não lembra */ }
  }
}
