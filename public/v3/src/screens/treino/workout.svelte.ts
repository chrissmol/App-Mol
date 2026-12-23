// Treino no Mol novo: mesmas coleções (treinos, sessoes, users, treinoRascunho) e chaves do aparelho do Treino atual,
// então um treino começado em um continua no outro. Um estado só por conta, vivo enquanto o app estiver aberto:
// trocar de aba não para a sessão nem o descanso.
import { addDoc, collection, deleteDoc, doc, getDoc, getDocsFromServer, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { getDb } from '../../../../js/config/firebase-config.js';
import { saveOnline, withTimeout } from '../../../../js/utils/timeout.js';
import { getLocalItem, removeLocalItems, setLocalItem } from '../../../../js/utils/storage.js';
import { clearWorkoutDraftRemote, pullWorkoutDraft, pushWorkoutDraft } from '../../../../js/utils/workout-draft-sync.js';
import { flushPendingSessions, newSessionId, queueSession } from '../../../../js/utils/pending-sessions.js';
import { notify, skipWorkoutReminderToday } from '../../../../js/utils/reminders.js';
import { getAccessibilityPreferences } from '../../../../js/utils/accessibility.js';
import { haptic } from '../../lib/haptic';
import { getPet } from '../../../../js/utils/pet.js';
import { clearCaches, recentSessions } from '../voce/data';
import { plural } from '../../../../js/utils/plural.js';
import { bibliotecaDeExercicios } from '../../../../js/data/exercicios-data.js';
import { WORKOUT_TEMPLATES } from '../../../../js/modules/workout-templates.js';
import { buildExercisePerformanceHistory, MAX_CUSTOM_EXERCISES, normalizeExerciseLibraryPreferences } from '../../../../js/modules/exercise-library.js';
import {
  SET_METHODS, WORKOUT_LIMITS, WORKOUT_STRUCTURE_LIMITS, cleanRoutineExercises, completedWorkoutSnapshot, defaultMethodDetails, discardedRoutineExercises, elapsedSeconds,
  isRecoverableWorkoutDraft, normalizeRoutineExercises, normalizeRoutineRecord, validateContextualSet, validateExerciseTargets, validateSet, workoutTotals,
} from '../../../../js/modules/workout-session.js';
import { fillFromPrevious, isPersonalRecord, previousSet, restContext, sessionHighlight, sessionRecords, suggestNextSet, syncSetLegacyFields, volumeComparison } from '../../../../js/modules/workout-flow.js';
import { toast, confirmAction } from '../../lib/overlay.svelte';

export interface WorkoutSet {
  tipo: string; method?: string; details?: Record<string, unknown>;
  kg: number | string; reps: number | string; rir: number | string;
  anteriorKg?: number | string; anteriorReps?: number | string; anteriorRir?: number | string; concluida: boolean; sugerida?: boolean;
}
export interface Exercise {
  nome: string; grupo: string; notas: string; repsMin: number; repsMax: number; rirAlvo: number; descansoSegundos: number;
  supersetComProximo?: boolean; series: WorkoutSet[];
}
export interface Routine { id: string; nome: string; descricao?: string; horario: string; diasSemana: number[]; exercicios: Exercise[] }
export interface CatalogExercise { nome: string; grupo: string; personalizado?: boolean; base?: string; variacao?: string; equipamento?: string; apelidos?: string }
type PerfSet = { index: number; kg: number; reps: number; rir?: number };
type Latest = { kg: number; reps: number; sets: PerfSet[] };
type HistoryItem = { kg: number; reps: number; rir?: number; best?: number };
export type Checkin = { energia: number; sono: number; dor: number };
export interface Summary {
  name: string; groups: string[]; series: number; volume: number; exercises: number; minutes: number; records: { nome: string; e1rm: number }[];
  highlight: ReturnType<typeof sessionHighlight>; comparison: string; snapshot: Exercise[];
}

export const WEEKDAYS: [number, string][] = [[0, 'Dom'], [1, 'Seg'], [2, 'Ter'], [3, 'Qua'], [4, 'Qui'], [5, 'Sex'], [6, 'Sáb']];
const HOUR = 3_600_000;
const MAX_SECONDS = 86400; // teto das regras do banco: acima disso o treino não era aceito no histórico
const codeOf = (error: unknown) => (error as { code?: string })?.code;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const errorText = (error: unknown, fallback: string) => ((error as { code?: string })?.code === 'permission-denied' ? 'O banco recusou a mudança. Confira os limites da rotina.' : fallback);
const snap = <T>(value: T): T => JSON.parse(JSON.stringify(value));
// Resultado das validações de js/modules/workout-session.js.
type Check = { valid: boolean; message?: string; value?: number; values?: any };

export class WorkoutState {
  uid: string;
  status = $state<'loading' | 'ready' | 'error'>('loading');
  routines = $state<Routine[]>([]);
  favorites = $state<string[]>([]);
  recents = $state<string[]>([]);
  custom = $state<CatalogExercise[]>([]);
  latest = $state.raw(new Map<string, Latest>());
  history = $state.raw(new Map<string, HistoryItem[]>());
  /** Sessão em andamento: a rotina aberta guarda as séries; aqui ficam o relógio e o check-in. */
  session = $state<{ routineId: string; startedAt: number; checkin: Checkin | null; answered: string[]; checkinDone: boolean } | null>(null);
  rest = $state<{ endsAt: number; left: number; total: number; paused: boolean; title: string; next: string; hint: string } | null>(null);
  now = $state(Date.now());
  compact = $state(getLocalItem('mol-workout-compact') === 'true');
  summary = $state<Summary | null>(null);
  finishing = $state(false);
  private loaded = false;
  private fetchedAt = 0;
  private lastDraft = 0;
  private clock: ReturnType<typeof setInterval> | undefined;
  private wakeLock: WakeLockSentinel | null = null;

  constructor(uid: string) {
    this.uid = uid;
    this.readLibrary();
    try {
      const cached = JSON.parse(getLocalItem(this.routinesKey) || 'null');
      if (Array.isArray(cached?.routines)) { this.routines = cached.routines.map((item: Routine) => ({ id: item.id, ...normalizeRoutineRecord(item) })); this.status = 'ready'; }
    } catch { removeLocalItems(this.routinesKey); }
    document.addEventListener('visibilitychange', () => {
      if (!this.session) return;
      this.saveDraft(true);
      if (document.visibilityState === 'visible') { void this.keepAwake(); this.tick(); }
    });
    addEventListener('pagehide', () => this.saveDraft(true));
    addEventListener('beforeunload', event => { if (!this.session) return; this.saveDraft(true); event.preventDefault(); });
    addEventListener('online', () => void this.sendPending());
  }

  private get routinesKey() { return `mol-workout-routines-${this.uid}`; }
  private get draftKey() { return `mol-workout-draft-${this.uid}`; }
  private get libraryKey() { return `mol-exercise-library-${this.uid}`; }

  get catalog(): CatalogExercise[] {
    const names = new Set(bibliotecaDeExercicios.map((item: CatalogExercise) => item.nome.toLocaleLowerCase('pt-BR')));
    return [...bibliotecaDeExercicios, ...this.custom.filter(item => !names.has(item.nome.toLocaleLowerCase('pt-BR')))];
  }
  routine(id: string) { return this.routines.find(item => item.id === id); }
  active(id: string) { return this.session?.routineId === id; }
  get elapsed() { return this.session ? elapsedSeconds(this.session.startedAt, this.now) : 0; }

  // ---------- carregar ----------
  /** Carrega rotinas, histórico e preferências; devolve o rascunho recuperável, se houver, para a tela perguntar. */
  async load(force = false) {
    // Trocar de tela dentro do Treino não relê o banco a cada toque.
    if (!force && this.loaded && Date.now() - this.fetchedAt < 60_000) return null;
    this.fetchedAt = Date.now();
    const db = await getDb();
    void this.loadAccount(db);
    let online = true;
    try {
      const snapshot = await withTimeout(getDocsFromServer(query(collection(db, 'treinos'), where('userId', '==', this.uid))), 'As rotinas');
      const fresh: Routine[] = snapshot.docs.map((item: { id: string; data: () => unknown }) => ({ id: item.id, ...normalizeRoutineRecord(item.data() as object) }) as Routine);
      // A rotina da sessão aberta fica como está no aparelho: no banco ela está com as séries vazias.
      this.routines = fresh.map(item => (this.active(item.id) && this.routine(item.id)) || item);
      this.writeCache();
      this.status = 'ready';
    } catch (error) {
      console.error('Rotinas não carregadas:', error);
      if (this.status !== 'ready') this.status = 'error';
      this.fetchedAt = 0;
      if (this.status === 'error') { toast(codeOf(error) === 'permission-denied' ? 'Sem permissão para ler treinos.' : 'Não foi possível carregar suas rotinas.'); return null; }
      online = false; // rotinas do aparelho: o treino em andamento ainda pode ser retomado
    }
    if (online) void this.sendPending();
    if (this.session || this.loaded) return null;
    if (online) { this.loaded = true; await pullWorkoutDraft(this.uid); }
    // Começou a treinar enquanto a conta respondia: o rascunho é do próprio treino, não há o que perguntar.
    if (this.session) return null;
    const draft = this.localDraft();
    if (!draft) { if (online && getLocalItem(this.draftKey)) this.clearDraft(); return null; }
    this.loaded = true;
    return draft;
  }

  /** Treino interrompido guardado no aparelho, se ainda dá para retomar. */
  private localDraft() {
    let draft;
    try { draft = JSON.parse(getLocalItem(this.draftKey) || 'null'); } catch { draft = null; }
    if (!isRecoverableWorkoutDraft(draft, this.routines.map(item => item.id))) return null;
    return draft as { rotinaId: string; nomeRotina: string; exercicios: Exercise[]; iniciadaEm: string; atualizadoEm: string; checkinPreTreino?: Checkin | null };
  }

  private async loadAccount(db: Awaited<ReturnType<typeof getDb>>) {
    const [profile, sessions] = await Promise.allSettled([
      withTimeout(getDoc(doc(db, 'users', this.uid)), 'As preferências da conta'),
      recentSessions(this.uid),
    ]);
    if (profile.status === 'fulfilled') {
      const prefs = profile.value.data()?.exerciseLibraryPreferences;
      if (prefs) {
        // Exercício criado aqui e ainda não aceito pela conta não some: junta as duas listas.
        const mine = snap(this.custom);
        const saved = prefs.exerciciosPersonalizados || [];
        this.applyLibrary({ ...prefs, exerciciosPersonalizados: [...saved, ...mine] });
        setLocalItem(this.libraryKey, JSON.stringify(this.libraryPrefs()));
        if (this.custom.length > saved.length) void this.saveLibrary();
      }
    }
    if (sessions.status === 'fulfilled') {
      const performance = buildExercisePerformanceHistory(sessions.value);
      this.latest = new Map(performance.latest);
      this.history = new Map(performance.history);
    }
  }

  resume(draft: NonNullable<Awaited<ReturnType<WorkoutState['load']>>>) {
    const routine = this.routine(draft.rotinaId);
    if (!routine) return;
    routine.exercicios = normalizeRoutineExercises(snap(draft.exercicios));
    // Parado há mais de 12 h: o tempo fora do treino não conta na duração.
    const away = Date.now() - new Date(draft.atualizadoEm).getTime();
    this.begin(draft.rotinaId, new Date(draft.iniciadaEm).getTime() + (away > 12 * HOUR ? away : 0), draft.checkinPreTreino || null);
  }

  private writeCache() { setLocalItem(this.routinesKey, JSON.stringify({ routines: snap(this.routines), updatedAt: Date.now() })); }

  // ---------- biblioteca ----------
  private readLibrary() { try { this.applyLibrary(JSON.parse(getLocalItem(this.libraryKey) || '{}')); } catch { this.applyLibrary({}); } }
  private applyLibrary(value: unknown) {
    const prefs = normalizeExerciseLibraryPreferences(value as object);
    this.favorites = prefs.favoritosExercicios; this.recents = prefs.recentesExercicios; this.custom = prefs.exerciciosPersonalizados;
  }
  private libraryPrefs() { return normalizeExerciseLibraryPreferences({ favoritosExercicios: snap(this.favorites), recentesExercicios: snap(this.recents), exerciciosPersonalizados: snap(this.custom) }); }
  private async saveLibrary() {
    const prefs = this.libraryPrefs();
    this.applyLibrary(prefs);
    setLocalItem(this.libraryKey, JSON.stringify(prefs));
    try { await setDoc(doc(await getDb(), 'users', this.uid), { exerciseLibraryPreferences: prefs }, { merge: true }); }
    catch (error) { console.warn('Preferências locais não sincronizadas:', (error as Error).message); }
  }
  toggleFavorite(name: string) {
    this.favorites = this.favorites.includes(name) ? this.favorites.filter(item => item !== name) : [...this.favorites, name];
    void this.saveLibrary();
  }
  addCustom(nome: string, grupo: string) {
    if (!nome) return toast('Digite o nome do exercício.'), false;
    if (this.custom.length >= MAX_CUSTOM_EXERCISES) return toast(`Você pode salvar até ${MAX_CUSTOM_EXERCISES} exercícios personalizados.`), false;
    if (this.catalog.some(item => item.nome.toLocaleLowerCase('pt-BR') === nome.toLocaleLowerCase('pt-BR'))) return toast('Esse exercício já existe na biblioteca.'), false;
    this.custom = [...this.custom, { nome, grupo: grupo || 'Outros', personalizado: true }];
    void this.saveLibrary();
    toast('Exercício personalizado criado.');
    return true;
  }

  // ---------- rotinas ----------
  /** Grava os exercícios da rotina. Na sessão vale o rascunho do aparelho: a versão limpa vai para a conta sem travar a tela. */
  async persist(routine: Routine, fallback: string) {
    const exercicios = this.active(routine.id) ? cleanRoutineExercises(snap(routine.exercicios)) : snap(routine.exercicios);
    this.saveDraft(true);
    const live = this.active(routine.id);
    try {
      const reference = doc(await getDb(), 'treinos', routine.id);
      const save = () => updateDoc(reference, { exercicios });
      if (live) { save().catch(error => console.warn('Rotina não sincronizada durante o treino:', error.message)); return true; }
      await saveOnline(save);
      this.writeCache();
      return true;
    } catch (error) { console.error(error); toast(errorText(error, fallback)); return false; }
  }

  async create({ nome, horario, diasSemana }: { nome: string; horario: string; diasSemana: number[] }) {
    nome = nome.trim();
    if (!nome) return toast('Dê um nome para a rotina.'), null;
    if (nome.length > 60) return toast('Use no máximo 60 caracteres no nome da rotina.'), null;
    if (this.routines.length >= WORKOUT_STRUCTURE_LIMITS.routines) return toast(`Você pode salvar até ${WORKOUT_STRUCTURE_LIMITS.routines} rotinas.`), null;
    if (horario && !TIME.test(horario)) return toast('Use um horário válido ou deixe em branco.'), null;
    const data = { userId: this.uid, nome, descricao: 'Treino Personalizado', horario, diasSemana: [...diasSemana].sort((a, b) => a - b), exercicios: [] };
    try {
      const db = await getDb();
      const reference = await saveOnline(() => addDoc(collection(db, 'treinos'), { ...data, criadoEm: serverTimestamp() }));
      this.routines = [...this.routines, { id: reference.id, ...normalizeRoutineRecord(data) } as Routine];
      this.writeCache();
      toast('Rotina criada.');
      return reference.id as string;
    } catch (error) { console.error(error); toast(errorText(error, 'Não foi possível criar a rotina. Tente de novo.')); return null; }
  }

  async createTemplate(name: string) {
    const template = (WORKOUT_TEMPLATES as unknown as Record<string, { description: string; progression: string; routines: { name: string; days: number[]; exercises: [string, string, number, number, number, number, number, string?][] }[] }>)[name];
    if (!template) return toast('Modelo não encontrado.'), false;
    if (this.routines.length + template.routines.length > WORKOUT_STRUCTURE_LIMITS.routines) return toast(`Você pode salvar até ${WORKOUT_STRUCTURE_LIMITS.routines} rotinas.`), false;
    try {
      const db = await getDb();
      for (const routine of template.routines) {
        await saveOnline(() => addDoc(collection(db, 'treinos'), {
          userId: this.uid, nome: `${name} · ${routine.name}`.slice(0, 60), descricao: template.description, diasSemana: routine.days, criadoEm: serverTimestamp(),
          exercicios: routine.exercises.map(([nome, grupo, repsMin, repsMax, rirAlvo, descansoSegundos, sets, nota]) => ({
            nome, grupo, repsMin, repsMax, rirAlvo, descansoSegundos, notas: [nota, template.progression].filter(Boolean).join(' '),
            series: Array.from({ length: sets }, () => ({ tipo: 'N', method: SET_METHODS.NORMAL, kg: '', reps: '', rir: String(rirAlvo), anteriorKg: '', anteriorReps: '', anteriorRir: '', concluida: false })),
          })),
        }));
      }
      toast('Modelo criado. Ajuste para a sua realidade.');
      await this.load(true);
      return true;
    } catch (error) { console.error(error); toast('Não foi possível criar o modelo.'); return false; }
  }

  async duplicate(id: string) {
    const source = this.routine(id);
    if (!source) return;
    if (this.routines.length >= WORKOUT_STRUCTURE_LIMITS.routines) return toast(`Você pode salvar até ${WORKOUT_STRUCTURE_LIMITS.routines} rotinas.`);
    const exercicios = snap(source.exercicios).map(exercise => ({ ...exercise, series: exercise.series.map(set => ({ ...set, kg: '', reps: '', concluida: false })) }));
    try {
      const db = await getDb();
      await saveOnline(() => addDoc(collection(db, 'treinos'), { userId: this.uid, nome: `${source.nome} (cópia)`.slice(0, 60), descricao: source.descricao || '', horario: source.horario, diasSemana: snap(source.diasSemana), exercicios, criadoEm: serverTimestamp() }));
      await this.load(true);
      toast('Rotina duplicada.');
    } catch (error) { console.error(error); toast('Não foi possível duplicar a rotina.'); }
  }

  /** Exclui na hora e oferece Desfazer (regrava o mesmo documento). */
  async remove(id: string) {
    if (this.active(id)) return toast('Finalize ou descarte o treino em andamento antes de excluir a rotina.');
    const reference = doc(await getDb(), 'treinos', id);
    try {
      const backup = (await getDoc(reference)).data();
      await saveOnline(() => deleteDoc(reference));
      this.routines = this.routines.filter(item => item.id !== id);
      this.writeCache();
      if (!backup) return;
      toast(`Rotina excluída: ${backup.nome || 'sem nome'}.`, { label: 'Desfazer', run: async () => {
        try { await saveOnline(() => setDoc(reference, backup)); await this.load(true); toast('Rotina restaurada.'); }
        catch (error) { console.error(error); toast('Não foi possível restaurar a rotina.'); }
      } });
    } catch (error) { console.error(error); toast('Não foi possível excluir a rotina.'); }
  }

  async saveDetails(routine: Routine, { nome, horario, diasSemana }: { nome: string; horario: string; diasSemana: number[] }) {
    nome = nome.trim();
    if (!nome) return toast('Digite um nome para a rotina.'), false;
    if (nome.length > 60) return toast('Use no máximo 60 caracteres no nome da rotina.'), false;
    if (horario && !TIME.test(horario)) return toast('Use um horário válido ou deixe em branco.'), false;
    const days = [...diasSemana].sort((a, b) => a - b);
    try {
      const reference = doc(await getDb(), 'treinos', routine.id);
      await saveOnline(() => updateDoc(reference, { nome, horario, diasSemana: days }));
      Object.assign(routine, { nome, horario, diasSemana: days });
      this.writeCache();
      toast('Rotina atualizada.');
      return true;
    } catch (error) { console.error(error); toast('Não foi possível salvar a rotina.'); return false; }
  }

  // ---------- exercícios ----------
  async addExercise(routine: Routine, name: string, replaceIndex: number | null) {
    const latest = this.latest.get(name);
    const bySet = (index: number) => latest?.sets?.find(item => item.index === index) || null;
    const previous = replaceIndex == null ? null : snap(routine.exercicios[replaceIndex]);
    if (!previous && routine.exercicios.length >= WORKOUT_STRUCTURE_LIMITS.exercises) return toast(`Cada rotina pode ter até ${WORKOUT_STRUCTURE_LIMITS.exercises} exercícios.`), false;
    // Exercício já feito antes entra com o mesmo número de séries da última vez (as cargas ficam em cinza, como "anterior").
    const count = Math.min(WORKOUT_STRUCTURE_LIMITS.setsPerExercise, Math.max(0, ...(latest?.sets ?? []).map(item => item.index)) + 1);
    const base = previous?.series?.length ? previous.series : Array.from({ length: count }, () => ({ tipo: 'N', kg: '', reps: '', rir: '', concluida: false }) as WorkoutSet);
    const [exercise] = normalizeRoutineExercises([{
      nome: name, grupo: this.catalog.find(item => item.nome === name)?.grupo || 'Outros',
      descansoSegundos: previous?.descansoSegundos || 90, notas: previous?.notas || '', repsMin: previous?.repsMin || 8, repsMax: previous?.repsMax || 12, rirAlvo: previous?.rirAlvo ?? 2,
      series: base.map((set, index) => ({ ...set, kg: '', reps: '', rir: '', anteriorKg: bySet(index)?.kg ?? '', anteriorReps: bySet(index)?.reps ?? '', anteriorRir: bySet(index)?.rir ?? '', concluida: false })),
    }]);
    if (previous) routine.exercicios[replaceIndex!] = exercise; else routine.exercicios.push(exercise);
    this.recents = [name, ...this.recents.filter(item => item !== name)].slice(0, 12);
    void this.saveLibrary();
    if (await this.persist(routine, previous ? 'Não foi possível trocar o exercício.' : 'Não foi possível adicionar o exercício.')) {
      toast(previous ? 'Exercício trocado.' : 'Exercício adicionado.');
      return true;
    }
    if (previous) routine.exercicios[replaceIndex!] = previous; else routine.exercicios.pop();
    return false;
  }

  async removeExercise(routine: Routine, index: number) {
    const [removed] = routine.exercicios.splice(index, 1);
    if (!await this.persist(routine, 'Não foi possível excluir o exercício.')) { routine.exercicios.splice(index, 0, removed); return; }
    toast(`Exercício removido: ${removed.nome}.`, { label: 'Desfazer', run: async () => {
      routine.exercicios.splice(index, 0, removed);
      if (!await this.persist(routine, 'Não foi possível desfazer.')) routine.exercicios.splice(index, 1);
    } });
  }

  async move(routine: Routine, index: number, step: number) {
    const target = index + step;
    if (target < 0 || target >= routine.exercicios.length) return;
    const swap = () => { [routine.exercicios[index], routine.exercicios[target]] = [routine.exercicios[target], routine.exercicios[index]]; };
    swap();
    if (!await this.persist(routine, 'Não foi possível reordenar o exercício.')) swap();
  }

  async toggleSuperset(routine: Routine, index: number) {
    const exercise = routine.exercicios[index];
    if (!exercise || index >= routine.exercicios.length - 1) return;
    exercise.supersetComProximo = !exercise.supersetComProximo;
    if (!await this.persist(routine, 'Não foi possível atualizar o superset.')) exercise.supersetComProximo = !exercise.supersetComProximo;
  }

  async setTarget(routine: Routine, index: number, field: 'repsMin' | 'repsMax' | 'rirAlvo' | 'descansoSegundos', raw: string) {
    const exercise = routine.exercicios[index];
    const check: Check = validateExerciseTargets(exercise, field, raw);
    if (!check.valid) return toast(check.message ?? 'Confira os valores.'), false;
    const before = exercise[field];
    exercise[field] = check.value!;
    if (await this.persist(routine, 'Não foi possível salvar a meta.')) return toast('Meta atualizada.'), true;
    exercise[field] = before;
    return false;
  }

  async setNote(routine: Routine, index: number, raw: string) {
    const exercise = routine.exercicios[index];
    const note = raw.trim().slice(0, 500);
    if (note === (exercise.notas || '')) return;
    const before = exercise.notas;
    exercise.notas = note;
    if (await this.persist(routine, 'Não foi possível salvar a observação.')) toast(note ? 'Observação salva.' : 'Observação removida.');
    else exercise.notas = before;
  }

  // ---------- séries ----------
  async addSet(routine: Routine, index: number) {
    const exercise = routine.exercicios[index];
    if (exercise.series.length >= WORKOUT_STRUCTURE_LIMITS.setsPerExercise) return toast(`Cada exercício pode ter até ${WORKOUT_STRUCTURE_LIMITS.setsPerExercise} séries.`);
    const last = exercise.series.at(-1);
    exercise.series.push(normalizeRoutineExercises([{ ...exercise, series: [{ tipo: 'N', kg: '', reps: '', rir: '', anteriorKg: '', anteriorReps: '', anteriorRir: '', concluida: false }] }])[0].series[0]);
    // Em sessão a série nova sugere (em cinza) a carga seguindo o padrão das séries de hoje; vira valor ao concluir ou digitar.
    const suggestion = this.active(routine.id) && last ? suggestNextSet(exercise.series.slice(0, -1)) : null;
    if (suggestion) Object.assign(exercise.series.at(-1)!, { anteriorKg: suggestion.kg, anteriorReps: suggestion.reps, sugerida: true });
    if (!await this.persist(routine, 'Não foi possível adicionar a série.')) exercise.series.pop();
  }

  async removeSet(routine: Routine, index: number, setIndex: number) {
    const exercise = routine.exercicios[index];
    if (exercise.series.length === 1) return toast('O exercício precisa de ao menos uma série. Para tirá-lo, use Excluir exercício.');
    if (!await confirmAction({ title: 'Excluir série?', message: 'Os dados preenchidos nesta série serão removidos.', confirmText: 'Excluir', danger: true })) return;
    const [removed] = exercise.series.splice(setIndex, 1);
    if (!await this.persist(routine, 'Não foi possível excluir a série.')) exercise.series.splice(setIndex, 0, removed);
  }

  /** Troca o tipo (W/N/F/D) ou o método da série; devolve true se o método pede o editor. */
  async setKind(routine: Routine, index: number, setIndex: number, choice: { tipo: string } | { method: string }) {
    const set = routine.exercicios[index].series[setIndex];
    const method = 'method' in choice ? choice.method : choice.tipo === 'D' ? SET_METHODS.DROP_SET : SET_METHODS.NORMAL;
    set.tipo = 'tipo' in choice ? choice.tipo : method === SET_METHODS.DROP_SET ? 'D' : 'N';
    set.method = method;
    set.details = defaultMethodDetails(method, set);
    if (method !== SET_METHODS.NORMAL) syncSetLegacyFields(set);
    if (this.active(routine.id)) this.saveDraft(true); else await this.persist(routine, 'Não foi possível alterar o tipo da série.');
    return method !== SET_METHODS.NORMAL;
  }

  async saveMethod(routine: Routine, index: number, setIndex: number, details: Record<string, unknown>) {
    const set = routine.exercicios[index].series[setIndex];
    const check: Check = validateContextualSet({ ...snap(set), details });
    if (!check.valid) return toast(check.message ?? 'Confira os valores.'), false;
    set.details = check.values.details;
    syncSetLegacyFields(set);
    if (!await this.persist(routine, 'Não foi possível salvar o método.')) return false;
    toast('Método salvo.');
    return true;
  }

  /** Digitou numa série: em treino vai para o rascunho; montando a rotina, grava ao sair do campo (`done`). */
  typed(routine: Routine, done = false) {
    if (this.active(routine.id)) this.saveDraft();
    else if (done) void this.persist(routine, 'Não foi possível salvar a série.');
  }

  /** Marca ou desmarca a série; devolve 'editor' quando um método avançado ainda precisa de dados. */
  complete(routine: Routine, index: number, setIndex: number): 'ok' | 'editor' | 'blocked' {
    if (!this.active(routine.id)) { toast('Comece o treino para marcar séries.', { label: 'Começar', run: () => this.start(routine.id) }); return 'blocked'; }
    const exercise = routine.exercicios[index];
    const set = exercise.series[setIndex];
    if (set.concluida) { set.concluida = false; haptic(); this.saveDraft(true); return 'ok'; }
    if ((set.method || SET_METHODS.NORMAL) !== SET_METHODS.NORMAL) {
      const check: Check = validateContextualSet(snap(set));
      if (!check.valid) { toast(check.message ?? 'Confira os valores.'); return 'editor'; }
      set.details = check.values.details;
      syncSetLegacyFields(set);
    } else {
      const filled = fillFromPrevious({ kg: String(set.kg ?? ''), reps: String(set.reps ?? ''), rir: String(set.rir ?? '') }, previousSet(exercise, setIndex, this.latest.get(exercise.nome)));
      const check: Check = validateSet(filled);
      if (!check.valid) { toast(check.message ?? 'Confira os valores.'); return 'blocked'; }
      Object.assign(set, { kg: check.values.kg, reps: check.values.reps, rir: check.values.rir ?? '' });
      if (filled.usedPrevious) toast('Série concluída com os dados do último treino.');
    }
    set.concluida = true;
    const record = isPersonalRecord(set, this.history.get(exercise.nome));
    haptic(record ? 'success' : 'tap');
    if (record) toast(`${exercise.nome}: ${getPet().lines.record}`);
    this.saveDraft(true);
    this.startRest(routine, index, setIndex);
    return 'ok';
  }

  copyPrevious(routine: Routine, index: number, setIndex: number) {
    const exercise = routine.exercicios[index];
    const previous = previousSet(exercise, setIndex, this.latest.get(exercise.nome));
    if (!previous) return toast('Ainda não há carga anterior para copiar.');
    Object.assign(exercise.series[setIndex], { kg: previous.kg, reps: previous.reps });
    this.typed(routine, true);
    toast('Carga anterior copiada.');
  }

  // ---------- sessão ----------
  /** Começa (ou volta para) a sessão da rotina; outra sessão aberta é retomada, não substituída. */
  start(id: string) {
    if (this.session && this.session.routineId !== id) {
      toast('Termine ou descarte o treino em andamento antes de começar outro.');
      return this.session.routineId;
    }
    if (this.session) return id;
    // Tocou em Começar antes de o app perguntar: retoma o treino interrompido em vez de apagar as séries dele.
    const draft = this.localDraft();
    if (draft) { this.resume(draft); toast(draft.rotinaId === id ? 'Treino retomado de onde parou.' : `"${draft.nomeRotina}" ficou pela metade. Finalize ou cancele antes de começar outro.`); return draft.rotinaId; }
    if (!this.routine(id)?.exercicios.length) { toast('Adicione um exercício antes de começar.'); return id; }
    this.begin(id, Date.now(), null);
    return id;
  }

  private begin(routineId: string, startedAt: number, checkin: Checkin | null) {
    this.session = { routineId, startedAt, checkin, answered: checkin ? ['energia', 'sono', 'dor'] : [], checkinDone: Boolean(checkin) };
    this.now = Date.now();
    clearInterval(this.clock);
    this.clock = setInterval(() => this.tick(), 1000);
    this.saveDraft(true);
    void this.keepAwake();
  }

  answerCheckin(key: keyof Checkin, value: number) {
    if (!this.session) return;
    const session = this.session;
    session.checkin = { energia: 3, sono: 3, dor: 0, ...(session.checkin || {}), [key]: value };
    if (!session.answered.includes(key)) session.answered.push(key);
    if (session.answered.length === 3) {
      session.checkinDone = true;
      toast(session.checkin.energia <= 1 || session.checkin.dor >= 4 ? 'Hoje priorize técnica e reduza a carga se precisar.' : 'Anotado. Bom treino!');
    }
    this.saveDraft(true);
  }

  saveDraft(force = false) {
    const routine = this.session && this.routine(this.session.routineId);
    if (!routine || (!force && Date.now() - this.lastDraft < 5000)) return;
    const raw = JSON.stringify({
      versao: 2, rotinaId: routine.id, nomeRotina: routine.nome, exercicios: snap(routine.exercicios), tempoSegundos: this.elapsed,
      atualizadoEm: new Date().toISOString(), iniciadaEm: new Date(this.session!.startedAt).toISOString(), checkinPreTreino: snap(this.session!.checkin),
    });
    if (setLocalItem(this.draftKey, raw)) { this.lastDraft = Date.now(); pushWorkoutDraft(this.uid, raw, { force }); }
  }
  private clearDraft() { removeLocalItems(this.draftKey); clearWorkoutDraftRemote(this.uid); }

  private tick() {
    this.now = Date.now();
    if (this.session) this.saveDraft();
    const rest = this.rest;
    if (!rest || rest.paused) return;
    rest.left = Math.max(0, Math.ceil((rest.endsAt - this.now) / 1000));
    if (rest.left > 0) return;
    const alertDevice = document.hidden && 'Notification' in window && Notification.permission === 'granted';
    this.rest = null;
    if (getAccessibilityPreferences().vibration) navigator.vibrate?.([200, 100, 200]);
    toast('Descanso concluído. Vamos para a próxima!');
    if (alertDevice) notify('Descanso concluído', `Hora de voltar para ${rest.title}.`, { vibrate: [300, 150, 300, 150, 300], autoCloseMs: 30000 }).catch(() => {});
  }

  private startRest(routine: Routine, index: number, setIndex: number) {
    const context = restContext(routine.exercicios, index, setIndex);
    this.rest = { endsAt: Date.now() + context.seconds * 1000, left: context.seconds, total: context.seconds, paused: false, title: context.title, next: context.next, hint: context.hint };
    // Pedido no toque da série (gesto da pessoa) para o fim do descanso avisar com a tela apagada.
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
  }
  adjustRest(delta: number) {
    const rest = this.rest;
    if (!rest) return;
    if (delta > 0 && rest.total >= WORKOUT_LIMITS.rest) return toast('O descanso máximo é de 60 minutos.');
    rest.left = Math.max(0, Math.min(WORKOUT_LIMITS.rest, rest.left + delta));
    rest.total = Math.max(15, Math.min(WORKOUT_LIMITS.rest, rest.total + delta));
    if (!rest.paused) rest.endsAt = Date.now() + rest.left * 1000;
  }
  toggleRestPause() {
    const rest = this.rest;
    if (!rest) return;
    if (rest.paused) rest.endsAt = Date.now() + rest.left * 1000;
    else rest.left = Math.max(0, Math.ceil((rest.endsAt - Date.now()) / 1000));
    rest.paused = !rest.paused;
  }
  skipRest() { this.rest = null; }

  toggleCompact() { this.compact = !this.compact; setLocalItem('mol-workout-compact', String(this.compact)); }

  private async keepAwake() {
    if (!this.session || document.visibilityState !== 'visible' || !navigator.wakeLock?.request || this.wakeLock) return;
    try {
      this.wakeLock = await navigator.wakeLock.request('screen');
      this.wakeLock.addEventListener('release', () => { this.wakeLock = null; }, { once: true });
    } catch (error) {
      if (!/wake lock|permission|denied|notallowed/i.test(`${(error as Error)?.name} ${(error as Error)?.message}`)) console.warn('Tela ativa indisponível:', (error as Error).message);
    }
  }

  private stop() {
    clearInterval(this.clock);
    this.session = null;
    this.rest = null;
    this.clearDraft();
    this.wakeLock?.release().catch(() => {});
    this.wakeLock = null;
  }

  /** Descarta a sessão: limpa as séries preenchidas da rotina e o rascunho. */
  async discard() {
    const session = this.session;
    if (!session) return true;
    if (!await confirmAction({ title: 'Cancelar treino?', message: 'Tudo que você preencheu nesta sessão será apagado e nada será salvo no histórico.', confirmText: 'Cancelar treino', cancelText: 'Continuar treino', danger: true })) return false;
    const routine = this.routine(session.routineId);
    this.stop();
    if (routine) {
      routine.exercicios = discardedRoutineExercises(snap(routine.exercicios)) as Exercise[];
      this.writeCache();
      updateDoc(doc(await getDb(), 'treinos', routine.id), { exercicios: snap(routine.exercicios) }).catch(error => console.warn('Limpeza remota do treino descartado falhou:', error.message));
    }
    return true;
  }

  private async record({ id, session, exerciciosLimpos, concluidoEm }: { id: string; session: Record<string, unknown> & { rotinaId: string; iniciadaEm: string | null }; exerciciosLimpos: Exercise[]; concluidoEm: string | null }) {
    const db = await getDb();
    const reference = doc(db, 'sessoes', id);
    try { await setDoc(reference, { ...session, iniciadaEm: session.iniciadaEm ? new Date(session.iniciadaEm) : serverTimestamp(), concluidoEm: concluidoEm ? new Date(concluidoEm) : serverTimestamp() }); }
    catch (error) {
      // Sessão é imutável: recusada porque um envio anterior já chegou = está salva.
      if (codeOf(error) !== 'permission-denied' || !await getDoc(reference).then((saved: { exists: () => boolean }) => saved.exists(), () => false)) throw error;
    }
    // Separado do histórico: rotina excluída em outro aparelho não pode impedir o treino de ser salvo.
    updateDoc(doc(db, 'treinos', session.rotinaId), { exercicios: exerciciosLimpos, ultimoTreinoEm: serverTimestamp() }).catch((error: Error) => console.warn('Rotina não atualizada depois do treino:', error.message));
  }

  async sendPending() {
    if (!navigator.onLine) return;
    const sent = await flushPendingSessions(this.uid, (entry: Parameters<WorkoutState['record']>[0]) => saveOnline(() => this.record(entry)));
    if (!sent) return;
    toast(`${plural(sent, 'treino pendente enviado', 'treinos pendentes enviados')}.`);
    clearCaches(this.uid);
    if (this.loaded) void this.load(true);
  }

  /** Finaliza: grava a sessão (ou guarda para enviar sem internet) e abre o resumo. */
  async finish() {
    const session = this.session;
    const routine = session && this.routine(session.routineId);
    if (!session || !routine || this.finishing) return false;
    const totals = workoutTotals(routine.exercicios);
    if (!totals.completed) return this.discard();
    const missing = totals.total - totals.completed;
    if (missing && !await confirmAction({ title: 'Finalizar treino?', message: `${plural(missing, 'série ficará', 'séries ficarão')} como não ${missing === 1 ? 'feita' : 'feitas'}.`, confirmText: 'Finalizar assim' })) return false;
    this.finishing = true;
    const snapshot = completedWorkoutSnapshot(snap(routine.exercicios)) as Exercise[];
    const exerciciosLimpos = cleanRoutineExercises(snap(routine.exercicios)) as Exercise[];
    const duration = Math.min(MAX_SECONDS, this.elapsed);
    const record = {
      id: newSessionId(),
      session: { userId: this.uid, rotinaId: routine.id, nomeRotina: routine.nome, exercicios: snapshot, volumeTotal: totals.volume, duracaoSegundos: duration, checkinPreTreino: snap(session.checkin), iniciadaEm: new Date(session.startedAt).toISOString() },
      exerciciosLimpos,
    };
    try {
      // Sem internet, ou com sinal que não responde, o envio ficaria pendurado: guarda no aparelho e envia quando a conexão voltar.
      const sent = await saveOnline(() => this.record({ ...record, concluidoEm: null })).then(() => true, error => {
        if (codeOf(error) === 'permission-denied') throw error;
        return false;
      });
      if (!sent) {
        if (!queueSession({ ...record, concluidoEm: new Date().toISOString() })) throw new Error('Fila offline indisponível.');
        toast('Sem conexão: treino salvo no aparelho e enviado quando a internet voltar.');
      }
      clearCaches(this.uid);
      const records = sessionRecords(snapshot, this.history);
      this.summary = {
        name: routine.nome, groups: [...new Set(snapshot.filter(exercise => exercise.series.some(set => set.concluida) && exercise.grupo).map(exercise => exercise.grupo))],
        series: totals.completed, volume: totals.volume, minutes: Math.max(1, Math.round(duration / 60)), records, snapshot,
        exercises: snapshot.filter(exercise => exercise.series.some(set => set.concluida)).length,
        highlight: sessionHighlight(snapshot), comparison: volumeComparison(totals.volume),
      };
      haptic('success');
      routine.exercicios = exerciciosLimpos;
      this.writeCache();
      this.stop();
      skipWorkoutReminderToday();
      void this.loadAccount(await getDb());
      return true;
    } catch (error) { console.error('Treino não salvo:', error); toast('Não foi possível concluir o treino.'); return false; }
    finally { this.finishing = false; }
  }
}

const holder = $state<{ store: WorkoutState | null }>({ store: null });
/** Um estado por conta enquanto o app estiver aberto. */
export function workoutFor(uid: string) {
  if (holder.store?.uid !== uid) holder.store = new WorkoutState(uid);
  return holder.store;
}
/** Para a barra de treino em andamento e o descanso, fora da tela de Treino. */
export const currentWorkout = () => holder.store;
