// Estado da Dieta no Mol novo: mesmas coleções (dietas, diario, users, pesos, sessoes) e regras do app atual.
import { collection, doc, getDoc, getDocsFromServer, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { getDb } from '../../../../js/config/firebase-config.js';
import { saveOnline, withTimeout } from '../../../../js/utils/timeout.js';
import { getLocalItem, setLocalItem } from '../../../../js/utils/storage.js';
import { normalizeDietMeals, normalizeFastingSettings } from '../../../../js/modules/nutrition.js';
import { flushDiary, hasPendingDiary, recordDiaryChange, withPendingDiary } from '../../../../js/utils/diary-sync.js';
import { applyDiaryChange, dayKey, diaryChange, diaryDocId, normalizeDiary, rememberFood, waterGoalMl, workoutOnDay } from '../../../../js/modules/food-diary.js';
import { recentWeightTrend } from '../../../../js/modules/dashboard-analytics.js';
import { toast } from '../../lib/overlay.svelte';

export interface Food { id: string; nome: string; gramas: number; kcal100: number; proteina100: number; carbo100: number; gordura100: number; quantidade?: number; unidade?: string; gramasUnidade?: number }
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
  private lastKg: unknown = null;
  private weightsLoaded = false;
  workoutToday = $state('');
  private diaryKey = dayKey();
  private diaryVersion = 0;
  private diaryReadAt = 0;

  constructor(uid: string) { this.uid = uid; }

  private get cacheKey() { return `mol-diet-cache-${this.uid}`; }
  private get diaryCacheKey() { return `mol-diary-cache-${this.uid}`; }

  async load() {
    try {
      const cached = JSON.parse(getLocalItem(this.cacheKey) || 'null');
      const diary = JSON.parse(getLocalItem(this.diaryCacheKey) || 'null');
      if (cached && Array.isArray(cached.meals)) {
        this.meals = normalizeDietMeals(cached.meals);
        if (cached.goals) this.goals = cached.goals;
        this.fasting = normalizeFastingSettings(cached.fasting);
        // Diário de hoje guardado: a tela já abre em "Consumido hoje", sem passar por "Planejado".
        if (diary?.key === dayKey() && !this.diaryReady) { this.diary = normalizeDiary(diary.diary); this.waterGoal = diary.waterGoal || this.waterGoal; this.diaryReady = true; }
        this.status = 'ready';
      }
    } catch { /* cache estragado: espera a rede */ }
    // Diário junto com a dieta (antes vinha depois): a tela não troca de "Planejado" para "Consumido" na frente da pessoa.
    const diaryLoad = this.loadDiary();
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
    await diaryLoad;
    // O perfil pode chegar depois do diário: a meta de água sem peso registrado usa o peso do perfil.
    if (this.weightsLoaded && this.lastKg == null && this.profileKg != null) { this.waterGoal = waterGoalMl(this.profileKg); this.writeDiaryCache(); }
    this.status = 'ready';
  }

  /** Lê o diário de hoje. `full: false` (voltar à tela) não relê pesos e treinos, a não ser que o dia tenha virado. */
  async loadDiary(full = true) {
    const newDay = dayKey() !== this.diaryKey;
    if (newDay) { this.diaryKey = dayKey(); this.diary = normalizeDiary(); this.workoutToday = ''; }
    full ||= newDay;
    this.diaryReadAt = Date.now();
    const key = this.diaryKey;
    const db = await getDb();
    const version = this.diaryVersion;
    const none = Promise.resolve(null);
    try {
      const [snapshot, weights, sessions] = await Promise.all([
        withTimeout(getDoc(doc(db, 'diario', diaryDocId(this.uid, key))), 'O diário'),
        full ? withTimeout(getDocsFromServer(query(collection(db, 'pesos'), where('userId', '==', this.uid))), 'Os pesos').catch(() => null) : none,
        full ? withTimeout(getDocsFromServer(query(collection(db, 'sessoes'), where('userId', '==', this.uid))), 'O histórico').catch(() => null) : none,
      ]);
      if (sessions) this.workoutToday = workoutOnDay(sessions.docs.map((item: { data: () => unknown }) => item.data()), key);
      // Se a pessoa já registrou algo enquanto carregava, a gravação dela vale mais que a leitura antiga.
      if (version === this.diaryVersion) this.diary = withPendingDiary(this.uid, key, snapshot.data());
      if (weights) {
        this.weightsLoaded = true;
        this.lastKg = recentWeightTrend(weights.docs.map((item: { data: () => unknown }) => item.data())).last?.pesoKg ?? null;
        this.waterGoal = waterGoalMl(this.lastKg ?? this.profileKg);
      }
      this.diaryReady = true;
      this.writeDiaryCache();
    } catch (error) { console.warn('Diário não carregado:', (error as Error).message); }
  }

  /** Com a tela aberta: vira o dia à meia-noite, relê ao voltar para o app e envia o que ficou guardado quando a internet volta. */
  watch() {
    const refresh = () => { if (!document.hidden && (dayKey() !== this.diaryKey || Date.now() - this.diaryReadAt > 60_000)) void this.loadDiary(false); };
    const midnight = setInterval(() => { if (dayKey() !== this.diaryKey) refresh(); }, 30_000);
    const send = () => { flushDiary(this.uid).then(() => this.loadDiary(false)).catch((error: Error) => console.warn('Diário guardado no aparelho:', error.message)); };
    document.addEventListener('visibilitychange', refresh);
    addEventListener('online', send);
    if (hasPendingDiary(this.uid)) send();
    return () => { clearInterval(midnight); document.removeEventListener('visibilitychange', refresh); removeEventListener('online', send); };
  }

  private writeDiaryCache() {
    setLocalItem(this.diaryCacheKey, JSON.stringify({ key: this.diaryKey, diary: this.diary, waterGoal: this.waterGoal }));
  }

  private writeCache() {
    setLocalItem(this.cacheKey, JSON.stringify({ meals: this.meals, goals: this.goals, fasting: this.fasting, updatedAt: Date.now() }));
  }

  /** Grava a dieta inteira; só troca a tela se gravou. */
  async persist(meals: Meal[], fasting = this.fasting) {
    try {
      const reference = doc(await getDb(), 'dietas', this.uid);
      await saveOnline(() => setDoc(reference, { userId: this.uid, refeicoes: normalizeDietMeals(meals), jejum: normalizeFastingSettings(fasting), atualizadoEm: serverTimestamp() }));
      this.meals = normalizeDietMeals(meals);
      this.fasting = normalizeFastingSettings(fasting);
      this.writeCache();
      return true;
    } catch (error) {
      console.error('Dieta não salva:', error);
      toast((error as { code?: string }).code === 'permission-denied' ? 'A dieta passou dos limites permitidos.' : !navigator.onLine ? 'Sem internet: a dieta não foi salva.' : 'Não foi possível salvar a dieta.');
      return false;
    }
  }

  /** Grava o que mudou no diário; a tela muda na hora e, sem internet, a mudança espera no aparelho. */
  async saveDiary(next: Diary, message = '') {
    const before = this.diary;
    // O dia virou com a tela aberta: só o que entrou agora vai para hoje, não o diário de ontem inteiro.
    if (dayKey() !== this.diaryKey) { this.diaryKey = dayKey(); this.diary = normalizeDiary(); }
    this.diary = applyDiaryChange(this.diary, diaryChange(before, next));
    const version = ++this.diaryVersion;
    this.writeDiaryCache();
    try {
      const { saved, diary } = await recordDiaryChange(this.uid, before, next);
      // O que voltou da conta já inclui o que outro aparelho registrou.
      if (diary && version === this.diaryVersion) { this.diary = diary; this.diaryVersion++; this.writeDiaryCache(); }
      if (!saved) toast('Sem internet: guardado no aparelho e enviado quando a conexão voltar.');
      else if (message) toast(message);
      return true;
    } catch (error) {
      console.error('Diário não salvo:', error);
      void this.loadDiary(false);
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
