// js/pages/treino.js
document.title = 'Mol';
import { getDb } from '../config/firebase-config.js';
const db = await getDb();
import { withTimeout } from '../utils/timeout.js';
import { watchProtectedPage } from '../modules/auth.js';
import { collection, addDoc, getDocs, getDoc, setDoc, query, where, serverTimestamp, doc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { activateDialog, celebrate, showToast, showUndoToast, confirmAction, escapeHTML } from '../utils/ui.js';
import { setupAppShell } from '../utils/app-shell.js';
import { createAssistantButton } from '../utils/assistant-chat.js';
import { SET_METHODS, cleanRoutineExercises, cloneValue, completedWorkoutSnapshot, defaultMethodDetails, elapsedSeconds, isRecoverableWorkoutDraft, normalizeRoutineExercises, normalizeRoutineRecord, setMethod, setSummary, setVolume, validateContextualSet, validateExerciseTargets, validateSet, WORKOUT_LIMITS, WORKOUT_STRUCTURE_LIMITS, workoutTotals } from '../modules/workout-session.js';
import { matchesExerciseSearch, progressionAdvice, rankExerciseSubstitutes } from '../modules/workout-coach.js';
import { completedSets, estimate1RM, muscleZoneScores } from '../modules/workout-analytics.js';
import { muscleMapLegendEntries, renderMuscleMap } from '../modules/muscle-map.js';
import { WORKOUT_TEMPLATES } from '../modules/workout-templates.js';
import { detailedExerciseGroup as grupoDetalhado, exerciseEquipment as equipamentoDo, exerciseGuidance as orientacaoDo } from '../modules/exercise-presentation.js';
import { buildExercisePerformanceHistory, MAX_CUSTOM_EXERCISES, normalizeExerciseLibraryPreferences } from '../modules/exercise-library.js';
import { getLocalItem, removeLocalItems, removeSessionItems, setLocalItem } from '../utils/storage.js';
import { notify as notifyDevice } from '../utils/reminders.js';
import { flushPendingSessions, queueSession } from '../utils/pending-sessions.js';
setupAppShell();
const renderIcons = (root = document) => window.lucide?.createIcons({ root });

let usuarioAtual = null;
let rotinasReais = [];
let rotinaAbertaId = null;

let tempoSegundos = 0;
let timerInterval = null;
let treinoIniciado = false;
let sessaoIniciadaEm = null;
let descansoSegundos = 90;
let descansoTotal = 90;
let descansoInterval = null;
let descansoPausado = false;
let finalizandoTreino = false;
let checkinPreTreino = null;
// Check-in opcional: aparece no topo da sessão, em toques; quem não quiser responder segue treinando.
let checkinRespostas = new Set();
let checkinDispensado = false;
const CHECKIN_OPCOES = [
  { chave: 'energia', titulo: 'Energia', opcoes: [['Baixa', 1], ['Normal', 3], ['Alta', 5]] },
  { chave: 'sono', titulo: 'Sono', opcoes: [['Ruim', 1], ['Ok', 3], ['Bom', 5]] },
  { chave: 'dor', titulo: 'Dor muscular', opcoes: [['Nenhuma', 0], ['Leve', 2], ['Forte', 4]] }
];
let descansoTerminaEm = null;
let descansoContexto = null;
let ultimoRascunhoSalvoEm = 0;
let wakeLock = null;
let modoCompacto = getLocalItem('mol-workout-compact') === 'true';
let substituirExercicioIndex = null;
const requestedWorkout = new URLSearchParams(window.location.search);

const draftKey = (id) => `mol-workout-draft-${id}`;
const routinesCacheKey = id => `mol-workout-routines-${id}`;
function readRoutinesCache(id) {
  try {
    const cached = JSON.parse(getLocalItem(routinesCacheKey(id)) || 'null');
    return Array.isArray(cached?.routines) ? cached.routines.map(item => ({ id: item.id, ...normalizeRoutineRecord(item) })) : null;
  } catch {
    removeLocalItems(routinesCacheKey(id));
    return null;
  }
}
function writeRoutinesCache() {
  if (!usuarioAtual) return;
  setLocalItem(routinesCacheKey(usuarioAtual.uid), JSON.stringify({ routines: rotinasReais, updatedAt: Date.now() }));
}
function lerRascunho(id) {
  try { return JSON.parse(getLocalItem(draftKey(id)) || 'null'); }
  catch { removeLocalItems(draftKey(id)); return null; }
}
function salvarRascunho({ force = false } = {}) {
  if (!usuarioAtual || !rotinaAbertaId) return;
  if (!force && Date.now() - ultimoRascunhoSalvoEm < 5000) return;
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  if (!rotina) return;
  const raw = JSON.stringify({ versao: 2, rotinaId: rotinaAbertaId, nomeRotina: rotina.nome, exercicios: rotina.exercicios, tempoSegundos, atualizadoEm: new Date().toISOString(), iniciadaEm: sessaoIniciadaEm?.toISOString(), checkinPreTreino });
  if (setLocalItem(draftKey(usuarioAtual.uid), raw)) { ultimoRascunhoSalvoEm = Date.now(); pushWorkoutDraft(usuarioAtual.uid, raw, { force }); }
}
function limparRascunho() { if (usuarioAtual) { removeLocalItems(draftKey(usuarioAtual.uid)); clearWorkoutDraftRemote(usuarioAtual.uid); } }
function exerciciosParaPersistir(rotina) { return treinoIniciado ? cleanRoutineExercises(rotina.exercicios) : rotina.exercicios; }

import { bibliotecaDeExercicios } from '../data/exercicios-data.js';
import { exercisePoseFrames, exercisePoseLabel } from '../modules/exercise-poses.js';
import { plural } from '../utils/plural.js';
import { clearWorkoutDraftRemote, pullWorkoutDraft, pushWorkoutDraft } from '../utils/workout-draft-sync.js';
import { getPet, petAvatarHTML, showPetMoment } from '../utils/pet.js';
import { formatWeight, fromDisplayWeight, toDisplayWeight, weightUnit } from '../utils/units.js';
let favoritosExercicios = [];
let recentesExercicios = [];
let exerciciosPersonalizados = [];
const ultimaPerformance = new Map();
const historicoPerformance = new Map();
const bibliotecaKey = () => `mol-exercise-library-${usuarioAtual?.uid || 'guest'}`;
function applyLibraryPreferences(value) {
  ({ favoritosExercicios, recentesExercicios, exerciciosPersonalizados } = normalizeExerciseLibraryPreferences(value));
  exerciciosPersonalizados.forEach(ex => { if (!bibliotecaDeExercicios.some(item => item.nome.toLocaleLowerCase('pt-BR') === ex.nome.toLocaleLowerCase('pt-BR'))) bibliotecaDeExercicios.push(ex); });
}
function salvarPreferenciasBiblioteca() {
  const preferences = normalizeExerciseLibraryPreferences({ favoritosExercicios, recentesExercicios, exerciciosPersonalizados });
  ({ favoritosExercicios, recentesExercicios, exerciciosPersonalizados } = preferences);
  setLocalItem(bibliotecaKey(), JSON.stringify(preferences));
  if (usuarioAtual) setDoc(doc(db, 'users', usuarioAtual.uid), { exerciseLibraryPreferences: preferences }, { merge: true }).catch(error => console.warn('Preferências locais não sincronizadas:', error.message));
}
function carregarPreferenciasBiblioteca() {
  try { applyLibraryPreferences(JSON.parse(getLocalItem(bibliotecaKey()) || '{}')); }
  catch { applyLibraryPreferences(); }
}
async function carregarPreferenciasDaConta() {
  try {
    const snapshot = await withTimeout(getDoc(doc(db, 'users', usuarioAtual.uid)), 'As preferências da conta');
    const prefs = snapshot.data()?.exerciseLibraryPreferences;
    if (!prefs) return;
    applyLibraryPreferences(prefs);
    setLocalItem(bibliotecaKey(), JSON.stringify({ favoritosExercicios, recentesExercicios, exerciciosPersonalizados }));
    renderizarBiblioteca(inputBuscaExercicio?.value || '');
  } catch (error) { console.warn('Preferências da conta não carregadas:', error.message); }
}
async function carregarUltimasPerformances() {
  try {
    const snapshot = await withTimeout(getDocs(query(collection(db, 'sessoes'), where('userId', '==', usuarioAtual.uid))), 'As últimas performances');
    const performance = buildExercisePerformanceHistory(snapshot.docs.map(item => item.data()));
    ultimaPerformance.clear();
    historicoPerformance.clear();
    performance.latest.forEach((value, key) => ultimaPerformance.set(key, value));
    performance.history.forEach((value, key) => historicoPerformance.set(key, value));
    renderizarBiblioteca(inputBuscaExercicio?.value || '');
  } catch (error) {
    console.warn('Últimas performances não carregadas:', error.message);
  }
}
function registrarRecente(nome) { recentesExercicios = [nome, ...recentesExercicios.filter(item => item !== nome)].slice(0, 12); salvarPreferenciasBiblioteca(); }

function valorAnteriorDaSerie(exercicio, indexSerie) {
  const serie = exercicio?.series?.[indexSerie] || {};
  const direto = {
    kg: serie.anteriorKg,
    reps: serie.anteriorReps,
    rir: serie.anteriorRir,
  };
  if (direto.kg !== '' && direto.kg != null && Number(direto.reps) > 0) return direto;

  const ultimoExercicio = ultimaPerformance.get(exercicio?.nome);
  const porIndice = ultimoExercicio?.sets?.find(item => item.index === indexSerie);
  if (porIndice && porIndice.kg >= 0 && Number(porIndice.reps) > 0) return porIndice;

  return null;
}

function completarComAnteriorSeVazio({ exercicio, indexSerie, kg, reps, rir }) {
  const anterior = valorAnteriorDaSerie(exercicio, indexSerie);
  return {
    kg: kg || (anterior?.kg ?? ''),
    reps: reps || (anterior?.reps ?? ''),
    rir: rir || (anterior?.rir ?? ''),
    usadoAnterior: (!kg || !reps) && Boolean(anterior),
  };
}

const methodMeta = {
  [SET_METHODS.DROP_SET]: { label: 'Drop Set', badge: 'DS', tone: 'mol-soft text-gray-300' },
  [SET_METHODS.REST_PAUSE]: { label: 'Rest-Pause', badge: 'RP', tone: 'text-neon bg-neon/10' },
  [SET_METHODS.MYO_REPS]: { label: 'Myo-Reps', badge: 'MY', tone: 'text-neon bg-neon/10' },
  [SET_METHODS.CLUSTER]: { label: 'Cluster', badge: 'CL', tone: 'text-neon bg-neon/10' },
  [SET_METHODS.ISOMETRIC]: { label: 'Isometria', badge: 'ISO', tone: 'mol-soft text-gray-300' }
};

function isAdvancedSet(serie) { return setMethod(serie) !== SET_METHODS.NORMAL; }

function syncSetLegacyFields(serie) {
  const method = setMethod(serie);
  const details = serie.details || {};
  if (method === SET_METHODS.DROP_SET) {
    serie.kg = details.primary?.kg ?? '';
    serie.reps = details.primary?.reps ?? '';
  } else if (method === SET_METHODS.REST_PAUSE || method === SET_METHODS.CLUSTER || method === SET_METHODS.ISOMETRIC) {
    serie.kg = details.kg ?? '';
    serie.reps = method === SET_METHODS.ISOMETRIC ? (details.reps ?? '') : ((details.blocks || []).filter(Boolean)[0] ?? '');
  } else if (method === SET_METHODS.MYO_REPS) {
    serie.kg = details.activation?.kg ?? '';
    serie.reps = details.activation?.reps ?? '';
  }
}

async function manterTelaAtiva() {
  if (!treinoIniciado || document.visibilityState !== 'visible' || !navigator.wakeLock?.request) return;
  try {
    if (!wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; }, { once: true });
    }
  } catch (error) {
    if (!/wake lock|permission|denied|notallowed/i.test(`${error?.name || ''} ${error?.message || ''}`)) console.warn('Tela ativa indisponível:', error.message);
  }
}

async function liberarTelaAtiva() {
  if (!wakeLock) return;
  try { await wakeLock.release(); }
  catch (error) { console.warn('Bloqueio de tela não liberado:', error.message); }
  finally { wakeLock = null; }
}

document.addEventListener('visibilitychange', () => {
  if (treinoIniciado) salvarRascunho({ force: true });
  if (document.visibilityState === 'visible' && treinoIniciado) void manterTelaAtiva();
});

// Evita perder séries preenchidas ao trocar de página ou fechar o app.
window.addEventListener('pagehide', () => salvarRascunho({ force: true }));
window.addEventListener('beforeunload', event => {
  if (!treinoIniciado) return;
  salvarRascunho({ force: true });
  event.preventDefault();
  event.returnValue = '';
});

window.alternarModoCompacto = () => {
  modoCompacto = !modoCompacto;
  setLocalItem('mol-workout-compact', String(modoCompacto));
  if (rotinaAbertaId) abrirRotina(rotinaAbertaId);
};
window.alternarFavoritoExercicio = nome => { favoritosExercicios = favoritosExercicios.includes(nome) ? favoritosExercicios.filter(item => item !== nome) : [...favoritosExercicios, nome]; salvarPreferenciasBiblioteca(); renderizarBiblioteca(inputBuscaExercicio?.value || ''); };

const viewRotinas = document.getElementById('view-rotinas');
const viewDetalhe = document.getElementById('view-detalhe');
const viewNovaRotina = document.getElementById('view-nova-rotina');
const viewExplorar = document.getElementById('view-explorar');
const viewBiblioteca = document.getElementById('view-biblioteca');

const rotinasList = document.getElementById('rotinas-list');
const exerciciosList = document.getElementById('exercicios-list');
const bibliotecaList = document.getElementById('biblioteca-list');
const detalheTitulo = document.getElementById('detalhe-titulo');
const inputNomeRotina = document.getElementById('input-nome-rotina');
const inputHorarioRotina = document.getElementById('input-horario-rotina');
const routineDays = document.getElementById('routine-days');

const btnNovaRotina = document.getElementById('btn-nova-rotina');
const btnExplorar = document.getElementById('btn-explorar');
const btnVoltar = document.getElementById('btn-voltar');
const btnVoltarNova = document.getElementById('btn-voltar-nova');
const btnVoltarExplorar = document.getElementById('btn-voltar-explorar');
const btnVoltarBiblioteca = document.getElementById('btn-voltar-biblioteca');
const btnSalvarNova = document.getElementById('btn-salvar-nova');
const btnAddExercicio = document.getElementById('btn-add-exercicio');
const inputBuscaExercicio = document.getElementById('input-busca-exercicio');
const inputBuscaRotina = document.getElementById('input-busca-rotina');
const libraryResultsSummary = document.getElementById('library-results-summary');

function configurarPainelDescanso() {
  const panel = document.getElementById('rest-timer');
  if (!panel) return;
  panel.className = 'rest-timer-panel hidden rounded-3xl border border-neon/30 mol-dialog-surface p-3 shadow-2xl backdrop-blur-xl';
  panel.setAttribute('aria-label', 'Cronômetro de descanso');
  panel.innerHTML = `
    <div class="rest-mini">
      <button type="button" id="btn-open-rest" class="rest-mini-button flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 text-left">
        <span class="rest-mini-ring shrink-0"><i data-lucide="timer-reset" class="h-4 w-4"></i></span>
        <span class="min-w-0 flex-1"><span class="block text-[10px] font-bold uppercase tracking-[.16em] text-neon">Descanso</span><span id="rest-mini-title" class="block truncate text-xs font-bold text-gray-400">Proxima serie</span></span>
        <span id="rest-mini-time" class="shrink-0 text-lg font-extrabold tabular-nums">01:30</span>
      </button>
      <div class="mt-2 h-1 overflow-hidden rounded-full bg-white/10"><div id="rest-mini-progress" class="h-full w-full bg-neon transition-[width] duration-1000 ease-linear"></div></div>
    </div>
    <div class="rest-expanded">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p id="rest-label" class="text-[10px] font-bold uppercase tracking-[.16em] text-neon">Descanso inteligente</p>
          <h2 id="rest-exercise" class="mt-1 truncate text-lg font-extrabold">Exercicio</h2>
          <p id="rest-next" class="mt-1 text-xs text-gray-400">Proxima serie</p>
        </div>
        <button type="button" id="btn-collapse-rest" class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-gray-300" aria-label="Minimizar descanso"><i data-lucide="chevron-down" class="h-4 w-4"></i></button>
      </div>
      <div class="mt-5 grid place-items-center">
        <div id="rest-ring" class="rest-ring relative">
          <div class="text-center">
            <span class="rest-ring-label block text-[10px] font-bold uppercase tracking-[.12em] text-neon">Tempo</span>
            <span id="rest-time" class="rest-time-display mt-1 block font-extrabold leading-none tabular-nums">01:30</span>
          </div>
        </div>
      </div>
      <p id="rest-hint" class="mt-4 min-h-5 text-center text-xs font-semibold text-gray-400">Recupere a respiracao</p>
      <div class="mt-5 grid grid-cols-4 gap-2">
        <button type="button" id="btn-sub-rest" aria-label="Tirar 15 segundos" class="rest-action-btn"><i data-lucide="minus" class="h-4 w-4"></i><span class="rest-action-label">15s</span></button>
        <button type="button" id="btn-pause-rest" class="rest-action-btn"><i data-lucide="pause" class="h-4 w-4 rest-icon-pause"></i><i data-lucide="play" class="h-4 w-4 rest-icon-play"></i><span id="rest-pause-label" class="rest-action-label">Pausar</span></button>
        <button type="button" id="btn-add-rest" aria-label="Adicionar 15 segundos" class="rest-action-btn"><i data-lucide="plus" class="h-4 w-4"></i><span class="rest-action-label">15s</span></button>
        <button type="button" id="btn-skip-rest" class="rest-action-btn rest-action-btn--primary"><i data-lucide="skip-forward" class="h-4 w-4"></i><span class="rest-action-label">Pular</span></button>
      </div>
      <div class="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div id="rest-progress" class="h-full w-full bg-neon transition-[width] duration-1000 ease-linear"></div></div>
    </div>`;
}

configurarPainelDescanso();
const restTimer = document.getElementById('rest-timer');
const restTime = document.getElementById('rest-time');
const restProgress = document.getElementById('rest-progress');
const restMiniTime = document.getElementById('rest-mini-time');
const restMiniTitle = document.getElementById('rest-mini-title');
const restMiniProgress = document.getElementById('rest-mini-progress');
const restRing = document.getElementById('rest-ring');
const restExercise = document.getElementById('rest-exercise');
const restNext = document.getElementById('rest-next');
const restHint = document.getElementById('rest-hint');
const restPauseLabel = document.getElementById('rest-pause-label');
document.getElementById('btn-concluir-treino')?.addEventListener('click', () => window.finalizarEConcluirTreino());
document.getElementById('btn-minimizar-treino')?.addEventListener('click', () => {
  salvarRascunho({ force: true });
  window.location.href = '../index.html';
});

// Atalho para o assistente sem sair do Treino; recarrega as rotinas quando uma mudança é confirmada.
{
  const entry = document.createElement('div');
  entry.className = 'mt-3';
  entry.dataset.requiresModule = 'assistente';
  entry.append(createAssistantButton('Montar ou ajustar treino com o assistente', {
    title: 'Assistente do treino',
    block: true,
    intro: 'Posso montar rotinas novas, ajustar séries e exercícios das suas rotinas ou **importar um treino** de foto, PDF ou planilha (use o clipe). Nada muda sem você confirmar.',
    context: 'A pessoa está na tela de Treinos. Priorize ajudar a montar ou ajustar rotinas (leia com ver_meus_treinos antes de alterar) e responder sobre exercícios. Ela pode anexar foto, PDF ou planilha do treino.',
    suggestions: ['Monta um treino de pernas para quarta', 'Adiciona remada curvada na minha rotina', 'Qual o melhor exercício para costas?'],
    onDataChanged: tipo => {
      if (tipo !== 'rotina' || !usuarioAtual) return;
      removeLocalItems(routinesCacheKey(usuarioAtual.uid));
      void carregarRotinasDoBanco();
    }
  }));
  document.getElementById('btn-explorar')?.after(entry);
}

watchProtectedPage(user => {
    usuarioAtual = user;
    carregarPreferenciasBiblioteca();
    void carregarPreferenciasDaConta();
    void carregarUltimasPerformances();
    carregarRotinasDoBanco();
    void enviarTreinosPendentes();
    renderizarBiblioteca();
    document.body.setAttribute('aria-busy', 'false');
    renderIcons();
});

async function carregarRotinasDoBanco() {
  const cachedRoutines = readRoutinesCache(usuarioAtual.uid);
  if (cachedRoutines) {
    rotinasReais = cachedRoutines;
    renderRotinas();
  } else {
    rotinasList.innerHTML = '<p class="text-sm text-gray-500 text-center mt-4">Carregando seus treinos...</p>';
  }
  try {
    const q = query(collection(db, "treinos"), where("userId", "==", usuarioAtual.uid));
    const querySnapshot = await withTimeout(getDocs(q), 'As rotinas');
    rotinasReais = [];
    querySnapshot.forEach(item => { rotinasReais.push({ id: item.id, ...normalizeRoutineRecord(item.data()) }); });
    writeRoutinesCache();
    renderRotinas();
    await pullWorkoutDraft(usuarioAtual.uid);
    let draft = lerRascunho(usuarioAtual.uid);
    if (draft && !isRecoverableWorkoutDraft(draft, rotinasReais.map(routine => routine.id))) { limparRascunho(); draft = null; }
    if (draft) {
      // Vindo da barra "Treino em andamento" (?retomar=1) a pessoa já escolheu voltar: sem perguntar.
      const recuperar = requestedWorkout.get('retomar') === '1' || await confirmAction({ title: 'Retomar treino?', message: 'Encontramos um treino que ficou em andamento.', confirmText: 'Retomar', cancelText: 'Descartar' });
      if (!recuperar) { limparRascunho(); return; }
      const routine = rotinasReais.find(r => r.id === draft.rotinaId);
      routine.exercicios = normalizeRoutineExercises(cloneValue(draft.exercicios));
      sessaoIniciadaEm = new Date(draft.iniciadaEm);
      tempoSegundos = elapsedSeconds(sessaoIniciadaEm);
      checkinPreTreino = draft.checkinPreTreino || null;
      treinoIniciado = true;
      if (!timerInterval) timerInterval = setInterval(atualizarCronometro, 1000);
      void manterTelaAtiva();
      showToast(`Treino em andamento recuperado: ${routine.nome}`, 'success'); abrirRotina(routine.id); return;
    }
    const requestedRoutineId = requestedWorkout.get('rotina');
    if (requestedWorkout.get('acao') === 'nova') btnNovaRotina.click();
    else if (requestedRoutineId && rotinasReais.some(routine => routine.id === requestedRoutineId)) await iniciarRotinaComCheckin(requestedRoutineId);
  } catch (error) {
    console.error("Erro ao buscar:", error);
    if (cachedRoutines) return;
    rotinasList.innerHTML = '<div class="mol-state my-10"><p class="mol-state-title text-red-300">Não foi possível carregar suas rotinas.</p><button id="retry-routines" type="button" class="mol-state-action mt-4">Tentar novamente</button></div>';
    document.getElementById('retry-routines')?.addEventListener('click', carregarRotinasDoBanco);
    showToast(error.code === 'permission-denied' ? 'Sem permissão para ler treinos. Revise as regras do Firestore.' : 'Não foi possível carregar suas rotinas.');
  }
}

function esconderTudo() {
  viewRotinas.classList.add('hidden');
  viewDetalhe.classList.add('hidden');
  viewNovaRotina.classList.add('hidden');
  viewExplorar.classList.add('hidden');
  viewBiblioteca.classList.add('hidden');
}

function renderWorkoutTemplates() {
  viewExplorar.querySelector('.text-center')?.remove();
  let list = document.getElementById('templates-list');
  if (!list) {
    list = document.createElement('div');
    list.id = 'templates-list';
    list.className = 'space-y-3';
    viewExplorar.appendChild(list);
  }
  list.innerHTML = `<p class="text-sm text-gray-400">Comece com uma estrutura editável e ajuste depois.</p>${Object.entries(WORKOUT_TEMPLATES).map(([name, template]) => `<button type="button" data-template-name="${escapeHTML(name)}" class="w-full rounded-2xl border border-white/10 mol-panel p-4 text-left active:scale-[.98]"><span class="block font-bold">${escapeHTML(name)}</span><span class="mt-1 block text-xs text-gray-500">${escapeHTML(template.description)}</span><span class="mt-3 inline-flex rounded-full bg-neon/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-neon">${template.routines.length} treino${template.routines.length > 1 ? 's' : ''}</span></button>`).join('')}`;
  list.querySelectorAll('[data-template-name]').forEach(button => button.addEventListener('click', () => void window.criarTemplate(button.dataset.templateName)));
}

btnNovaRotina.addEventListener("click", () => { esconderTudo(); viewNovaRotina.classList.remove("hidden"); inputNomeRotina.focus(); renderIcons(); });
btnExplorar?.addEventListener("click", () => {
  esconderTudo();
  viewExplorar.classList.remove("hidden");
  renderWorkoutTemplates();
  renderIcons();
});
inputBuscaRotina?.addEventListener('input', renderRotinas);

if (btnVoltar) {
  btnVoltar.addEventListener('click', async () => {
    if (treinoIniciado && rotinaAbertaId) {
      const confirmar = await confirmAction({ title: 'Encerrar treino?', message: 'Todos os dados preenchidos nesta sessão serão descartados.', confirmText: 'Encerrar', danger: true });
      if (!confirmar) return; // Se cancelar, não faz nada

      // Reseta os rascunhos da sessão atual no banco para não acumular lixo
      const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
      if (rotina && rotina.exercicios) {
        const exerciciosLimpos = cleanRoutineExercises(rotina.exercicios);
        const rotinaIdCancelada = rotinaAbertaId;
        rotina.exercicios = exerciciosLimpos;
        updateDoc(doc(db, "treinos", rotinaIdCancelada), { exercicios: exerciciosLimpos })
          .catch(error => console.warn('Limpeza remota do treino cancelado falhou:', error.message));
      }
    }

    limparRascunho(); pararCronometro();
    pararDescanso();
    esconderTudo();
    viewRotinas.classList.remove('hidden');
    rotinaAbertaId = null;
    carregarRotinasDoBanco();
  });
}

btnVoltarNova.addEventListener('click', () => { esconderTudo(); viewRotinas.classList.remove('hidden'); });
btnVoltarExplorar.addEventListener('click', () => { esconderTudo(); viewRotinas.classList.remove('hidden'); });
btnVoltarBiblioteca.addEventListener('click', () => { substituirExercicioIndex = null; filtroMuscular = ''; esconderTudo(); viewDetalhe.classList.remove('hidden'); });

function resetarScrollBiblioteca() {
  viewBiblioteca?.scrollTo?.(0, 0);
  document.querySelector('.app-surface main')?.scrollTo?.(0, 0);
  window.scrollTo(0, 0);
}

const formatarDescanso = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

function proximaSerie(indexExercicio, indexSerie) {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const exercicios = rotina?.exercicios || [];
  for (let exIndex = indexExercicio; exIndex < exercicios.length; exIndex++) {
    const startSet = exIndex === indexExercicio ? indexSerie + 1 : 0;
    const nextSetIndex = (exercicios[exIndex].series || []).findIndex((serie, setIndex) => setIndex >= startSet && !serie.concluida);
    if (nextSetIndex >= 0) return { exercicio: exercicios[exIndex], indexSerie: nextSetIndex };
  }
  return null;
}

function descansoSugerido(exercicio, serie) {
  // Em superset, o descanso "de verdade" acontece só depois do exercicio
  // seguinte — entre os dois, é só o tempo de trocar de estacao/equipamento.
  if (exercicio?.supersetComProximo) return 20;
  const base = Number(exercicio?.descansoSegundos) || 90;
  let ajuste = 0;
  if (serie?.tipo === 'W') ajuste -= 30;
  if (serie?.tipo === 'F') ajuste += 30;
  if (serie?.tipo === 'D') ajuste += 45;
  const rir = Number(serie?.rir);
  if (Number.isFinite(rir) && rir <= 1) ajuste += 30;
  if (Number.isFinite(rir) && rir >= 4) ajuste -= 15;
  return Math.max(15, Math.min(WORKOUT_LIMITS.rest, base + ajuste));
}

function contextoDescanso(indexExercicio, indexSerie) {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const exercicio = rotina?.exercicios?.[indexExercicio] || rotina?.exercicios?.find(ex => ex.series?.some(s => s.concluida));
  const serie = exercicio?.series?.[indexSerie] || null;
  const next = proximaSerie(indexExercicio, indexSerie);
  const nextSet = next?.exercicio?.series?.[next.indexSerie];
  const nextKg = nextSet?.kg || nextSet?.anteriorKg || serie?.kg || '';
  const nextReps = nextSet?.reps || nextSet?.anteriorReps || serie?.reps || '';
  return {
    seconds: descansoSugerido(exercicio, serie),
    title: exercicio?.nome || 'Descanso',
    nextTitle: next
      ? `Proxima: serie ${next.indexSerie + 1} de ${next.exercicio.series.length}${nextKg || nextReps ? ` - ${formatWeight(nextKg || '-')} - ${nextReps || '-'} reps` : ''}`
      : 'Última série registrada. Você pode finalizar o treino.',
    hint: serie?.tipo === 'W'
      ? 'Aquecimento: mantenha o ritmo'
      : Number(serie?.rir) <= 1 || ['F', 'D'].includes(serie?.tipo)
        ? 'Série pesada: recupere de verdade'
        : 'Recupere a respiracao'
  };
}

function ajustarDescanso(delta) {
  if (!descansoTerminaEm && !descansoPausado) return;
  descansoSegundos = Math.max(0, Math.min(WORKOUT_LIMITS.rest, descansoSegundos + delta));
  descansoTotal = Math.max(15, Math.min(WORKOUT_LIMITS.rest, descansoTotal + delta));
  if (!descansoPausado) descansoTerminaEm = Date.now() + descansoSegundos * 1000;
  atualizarDescanso();
}

function atualizarDescanso() {
  if (descansoTerminaEm && !descansoPausado) descansoSegundos = Math.max(0, Math.ceil((descansoTerminaEm - Date.now()) / 1000));
  const display = formatarDescanso(descansoSegundos);
  const progress = Math.max(0, Math.min(1, descansoTotal ? descansoSegundos / descansoTotal : 0));
  restTime.textContent = display;
  if (restMiniTime) restMiniTime.textContent = display;
  if (restProgress) restProgress.style.width = `${progress * 100}%`;
  if (restMiniProgress) restMiniProgress.style.width = `${progress * 100}%`;
  if (restRing) {
    restRing.style.setProperty('--rest-progress', String(progress));
    restRing.style.setProperty('--rest-deg', `${progress * 360}deg`);
  }
  if (restTimer) {
    restTimer.style.setProperty('--rest-progress', String(progress));
    restTimer.style.setProperty('--rest-deg', `${progress * 360}deg`);
  }
  if (restTimer) {
    restTimer.classList.toggle('is-ending', descansoSegundos > 0 && descansoSegundos <= 10 && !descansoPausado);
    restTimer.classList.toggle('is-paused', descansoPausado);
  }
  if (restExercise && descansoContexto) restExercise.textContent = descansoContexto.title;
  if (restNext && descansoContexto) restNext.textContent = descansoContexto.nextTitle;
  if (restMiniTitle && descansoContexto) restMiniTitle.textContent = descansoContexto.title;
  if (restHint && descansoContexto) restHint.textContent = descansoPausado ? 'Descanso pausado' : descansoContexto.hint;
  if (restPauseLabel) restPauseLabel.textContent = descansoPausado ? 'Retomar' : 'Pausar';
}

function pararDescanso() {
  clearInterval(descansoInterval);
  descansoInterval = null;
  descansoTerminaEm = null;
  descansoPausado = false;
  descansoContexto = null;
  restTimer.classList.add('hidden');
  restTimer.classList.remove('is-expanded');
}

function tickDescanso() {
  if (!descansoTerminaEm) return;
  atualizarDescanso();
  if (descansoSegundos > 0) return;
  const exercicioEmDescanso = descansoContexto?.title;
  const avisarDispositivo = document.hidden && 'Notification' in window && Notification.permission === 'granted';
  pararDescanso();
  navigator.vibrate?.([200, 100, 200]);
  showToast('Descanso concluído. Vamos para a próxima!', 'success');
  if (avisarDispositivo) {
    notifyDevice('Descanso concluído', exercicioEmDescanso ? `Hora de voltar para ${exercicioEmDescanso}.` : 'Hora de continuar o treino.', { vibrate: [300, 150, 300, 150, 300], autoCloseMs: 30000 }).catch(() => {});
  }
}

// Navegadores congelam o setInterval com a tela apagada; ao voltar, fecha na hora um descanso que já acabou.
document.addEventListener('visibilitychange', () => { if (!document.hidden) tickDescanso(); });

function iniciarDescanso(indexExercicio, indexSerie = 0) {
  clearInterval(descansoInterval);
  descansoContexto = contextoDescanso(indexExercicio, indexSerie);
  descansoSegundos = descansoContexto.seconds;
  descansoTotal = descansoSegundos;
  descansoTerminaEm = Date.now() + descansoSegundos * 1000;
  descansoPausado = false;
  restTimer.classList.remove('hidden');
  restTimer.classList.remove('is-expanded');
  atualizarDescanso();
  descansoInterval = setInterval(tickDescanso, 1000);
  // Pede permissão no toque da série (gesto do usuário) para o fim do descanso avisar com a tela apagada e espelhar no relógio.
  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
  renderIcons(restTimer);
}

document.getElementById('btn-skip-rest')?.addEventListener('click', pararDescanso);
document.getElementById('btn-sub-rest')?.addEventListener('click', () => ajustarDescanso(-15));
document.getElementById('btn-add-rest')?.addEventListener('click', () => {
  if (descansoTotal >= WORKOUT_LIMITS.rest) return showToast('O descanso máximo é de 60 minutos.');
  ajustarDescanso(15);
});
document.getElementById('btn-pause-rest')?.addEventListener('click', () => {
  if (!descansoTerminaEm && !descansoPausado) return;
  if (descansoPausado) {
    descansoTerminaEm = Date.now() + descansoSegundos * 1000;
    descansoPausado = false;
  } else {
    descansoSegundos = Math.max(0, Math.ceil((descansoTerminaEm - Date.now()) / 1000));
    descansoTerminaEm = null;
    descansoPausado = true;
  }
  atualizarDescanso();
});
document.getElementById('btn-collapse-rest')?.addEventListener('click', () => restTimer.classList.remove('is-expanded'));
document.getElementById('btn-open-rest')?.addEventListener('click', () => restTimer.classList.add('is-expanded'));

document.addEventListener('input', (event) => {
  const match = event.target.id?.match(/^(kg|reps|rir)-(\d+)-(\d+)$/);
  if (!match || !rotinaAbertaId) return;
  const [, campo, exIndex, serieIndex] = match;
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  if (!rotina?.exercicios?.[exIndex]?.series?.[serieIndex]) return;
  const { value } = /** @type {HTMLInputElement} */ (event.target);
  rotina.exercicios[exIndex].series[serieIndex][campo] = campo === 'kg' ? fromDisplayWeight(value) : value;
  salvarRascunho({ force: true });
});

const numberFromDataset = (element, key) => Number(element?.dataset?.[key]);

document.addEventListener('click', event => {
  const button = event.target.closest('[data-workout-action]');
  if (!button) return;
  const action = button.dataset.workoutAction;
  const exIndex = numberFromDataset(button, 'exIndex');
  const setIndex = numberFromDataset(button, 'setIndex');
  const direction = numberFromDataset(button, 'direction');
  if (action === 'save-routine-days') return void window.salvarDiasRotina();
  if (action === 'toggle-compact') return void window.alternarModoCompacto();
  if (action === 'start-edit-workout') return void window.iniciarTreinoDaEdicao();
  if (action === 'save-routine-name') return void window.salvarNomeRotina();
  if (action === 'move-exercise') return void window.moverExercicio(exIndex, direction);
  if (action === 'toggle-superset') return void window.alternarSuperset(exIndex);
  if (action === 'delete-exercise') return void window.excluirExercicio(exIndex);
  if (action === 'replace-exercise') return void window.abrirSubstituicao(exIndex);
  if (action === 'show-workout-info') return void window.mostrarInfoTreino(button.dataset.info);
  if (action === 'open-method-editor') return void window.abrirEditorMetodoSerie(exIndex, setIndex);
  if (action === 'complete-set') return void window.concluirSerie(exIndex, setIndex);
  if (action === 'delete-set') return void window.excluirSerie(exIndex, setIndex);
  if (action === 'open-set-type') return void window.abrirModalTipoSerie(exIndex, setIndex);
  if (action === 'copy-previous') return void window.copiarAnterior(exIndex, setIndex);
  if (action === 'add-set') return void window.adicionarSerie(exIndex);
  if (action === 'checkin-pick') return void responderCheckin(button.dataset.checkinKey, Number(button.dataset.checkinValue));
  if (action === 'checkin-skip') { checkinDispensado = true; if (rotinaAbertaId) abrirRotina(rotinaAbertaId); return; }
});

document.addEventListener('change', event => {
  const field = event.target.closest('[data-workout-action="update-exercise-target"]');
  if (!field) return;
  void window.atualizarMetaExercicio(numberFromDataset(field, 'exIndex'), field.dataset.field, field.value);
});

document.addEventListener('blur', event => {
  const field = event.target.closest('[data-workout-action="update-exercise-note"]');
  if (!field) return;
  void window.atualizarNotaExercicio(numberFromDataset(field, 'exIndex'), field.value);
}, true);

function atualizarCronometro() {
  if (!treinoIniciado || !sessaoIniciadaEm) return;
  tempoSegundos = elapsedSeconds(sessaoIniciadaEm);
  atualizarDisplayTempo();
  salvarRascunho();
}

function iniciarCronometroGlobal() {
  if (treinoIniciado) return;
  treinoIniciado = true;
  sessaoIniciadaEm = new Date();
  tempoSegundos = 0;
  if (timerInterval) clearInterval(timerInterval);
  salvarRascunho({ force: true });
  timerInterval = setInterval(atualizarCronometro, 1000);
  void manterTelaAtiva();
}

function pararCronometro() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  treinoIniciado = false;
  document.documentElement.classList.remove('mol-workout-focus');
  tempoSegundos = 0;
  sessaoIniciadaEm = null;
  checkinPreTreino = null;
  checkinRespostas = new Set();
  checkinDispensado = false;
  void liberarTelaAtiva();
}

function atualizarDisplayTempo() {
  const elTempo = document.getElementById('treino-tempo');
  if (!elTempo) return;

  const hrs = Math.floor(tempoSegundos / 3600);
  const mins = Math.floor((tempoSegundos % 3600) / 60);
  const secs = tempoSegundos % 60;

  if (hrs > 0) {
    elTempo.textContent = `${hrs}h ${mins}m`;
  } else if (mins > 0) {
    elTempo.textContent = `${mins}m ${secs < 10 ? '0' : ''}${secs}s`;
  } else {
    elTempo.textContent = `${secs}s`;
  }
}

function resumoComparativo(volume) {
  const comparisons = [
    [2500, 'um carro compacto'],
    [1200, 'um piano de cauda'],
    [600, 'um dinossauro pequeno'],
    [250, 'um gorila adulto'],
    [100, 'um halter pesado']
  ];
  const match = comparisons.find(([threshold]) => volume >= threshold);
  return match ? `Seu volume foi equivalente a levantar ${match[1]} (comparação divertida).` : 'Cada quilo conta — hoje você colocou a força em movimento.';
}

function melhorE1rmHistorico(nomeExercicio) {
  return (historicoPerformance.get(nomeExercicio) || []).reduce((best, item) => Math.max(best, estimate1RM(item.kg, item.reps)), 0);
}

function avisarSeRecordePessoal(nomeExercicio, serie) {
  const atual = estimate1RM(serie.kg, serie.reps);
  if (!atual) return;
  const anterior = melhorE1rmHistorico(nomeExercicio);
  if (anterior > 0 && atual > anterior) { celebrate(); showPetMoment({ state: 'conquista', message: `${nomeExercicio}: ${getPet().lines.record}` }); }
}

function novosRecordesDaSessao(exercicios) {
  const lista = [];
  exercicios.forEach(exercicio => {
    const anterior = (historicoPerformance.get(exercicio.nome) || []).reduce((best, item) => Math.max(best, estimate1RM(item.kg, item.reps)), 0);
    const atual = (exercicio.series || []).reduce((best, serie) => serie.concluida ? Math.max(best, estimate1RM(serie.kg, serie.reps)) : best, 0);
    if (atual > 0 && atual > anterior) lista.push({ nome: exercicio.nome, e1rm: atual });
  });
  return lista;
}

function destaqueDaSessao(exercicios = []) {
  return (Array.isArray(exercicios) ? exercicios : []).map(exercicio => {
    const volume = (exercicio.series || []).filter(serie => serie.concluida).reduce((sum, serie) => sum + setVolume(serie), 0);
    const best = (exercicio.series || []).reduce((max, serie) => serie.concluida ? Math.max(max, estimate1RM(serie.kg, serie.reps)) : max, 0);
    return { nome: exercicio.nome, volume, best };
  }).filter(item => item.volume > 0 || item.best > 0).sort((a, b) => b.volume - a.volume || b.best - a.best)[0] || null;
}

function proximaSerieTexto(exercicio, conselho) {
  const ultimo = ultimaPerformance.get(exercicio.nome);
  const latest = ultimo?.sets?.find(item => Number(item.kg) >= 0 && Number(item.reps) > 0);
  if (!latest) return ''; // sem histórico, a mensagem do conselho ("Primeira referência") já orienta
  if (conselho?.state === 'increase' && conselho.suggestedWeight) return `Próxima: ${formatWeight(conselho.suggestedWeight)} tentando ${exercicio.repsMin || 8}+ reps.`;
  if (conselho?.state === 'reduce' && conselho.suggestedWeight) return `Próxima: reduza para ${formatWeight(conselho.suggestedWeight)} e recupere a execução.`;
  return `Próxima: ${formatWeight(latest.kg)} buscando ${Number(latest.reps) + 1} reps ou mesmo RIR.`;
}

async function compartilharResumoTreino(summary) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080; canvas.height = 1350;
  const context = canvas.getContext('2d');
  if (!context) return showToast('Não foi possível criar a imagem do resumo.');
  const background = context.createLinearGradient(0, 0, 1080, 1350);
  const fillCard = (x, y, width, height, radius = 26) => { context.beginPath(); if (context.roundRect) context.roundRect(x, y, width, height, radius); else context.rect(x, y, width, height); context.fill(); };
  background.addColorStop(0, '#0b1710'); background.addColorStop(1, '#050806');
  context.fillStyle = background; context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#57d493'; context.font = '700 34px Inter, sans-serif'; context.fillText('MOL', 72, 100);
  context.fillStyle = '#f8fafc'; context.font = '800 62px Inter, sans-serif'; context.fillText('Treino concluído', 72, 205);
  context.fillStyle = '#8b9a91'; context.font = '400 30px Inter, sans-serif'; context.fillText('Seu esforço de hoje ficou registrado.', 72, 255);
  const cards = [['SÉRIES', summary.series], ['VOLUME', `${formatWeight(Math.round(summary.volume))}`], ['DURAÇÃO', `${summary.minutos} min`], ['EXERCÍCIOS', summary.exercicios], ['NOVOS RECORDES', summary.records]];
  cards.forEach(([label, value], index) => { const x = 72 + (index % 2) * 480; const y = 350 + Math.floor(index / 2) * 190; context.fillStyle = '#142219'; fillCard(x, y, 420, 140); context.fillStyle = '#8b9a91'; context.font = '700 22px Inter, sans-serif'; context.fillText(label, x + 28, y + 42); context.fillStyle = index === 1 || index === 4 ? '#57d493' : '#f8fafc'; context.font = '800 42px Inter, sans-serif'; context.fillText(String(value), x + 28, y + 98); });
  context.fillStyle = '#1d3b28'; fillCard(72, 890, 936, 190);
  context.fillStyle = '#57d493'; context.font = '700 24px Inter, sans-serif'; context.fillText('COMPARAÇÃO MOL', 104, 945);
  context.fillStyle = '#f8fafc'; context.font = '600 30px Inter, sans-serif';
  const comparison = summary.comparison; const words = comparison.match(/.{1,48}(?:\s|$)/g) || [comparison];
  words.slice(0, 3).forEach((line, index) => context.fillText(line.trim(), 104, 995 + index * 38));
  context.fillStyle = '#52645a'; context.font = '400 22px Inter, sans-serif'; context.fillText(new Date().toLocaleDateString('pt-BR'), 72, 1240);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png')); if (!blob) return showToast('Não foi possível exportar a imagem.');
  const file = new File([blob], 'mol-resumo-treino.png', { type: 'image/png' });
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ title: 'Meu treino no Mol', files: [file] }); return; }
    const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = file.name; link.click(); URL.revokeObjectURL(url); showToast('Imagem do resumo baixada.', 'success');
  } catch (error) { if (error?.name !== 'AbortError') showToast('Não foi possível compartilhar o resumo.'); }
}

function mostrarResumoTreino({ series, volume, exercicios, duracao, exerciciosDetalhados = [] }) {
  document.getElementById('mol-workout-summary')?.remove();
  const minutos = Math.max(1, Math.round(duracao / 60));
  const listaRecordes = novosRecordesDaSessao(exerciciosDetalhados);
  const records = listaRecordes.length;
  const recordesHTML = records ? `<ul class="mt-3 space-y-1 rounded-2xl mol-soft p-3 text-left text-xs" aria-label="Novos recordes">${listaRecordes.slice(0, 5).map(item => `<li class="flex items-center justify-between gap-3"><span class="truncate text-gray-300"><i data-lucide="trophy" class="mr-1 inline h-3 w-3 text-neon"></i>${escapeHTML(item.nome)}</span><strong class="shrink-0 text-neon">e1RM ${formatWeight(item.e1rm)}</strong></li>`).join('')}</ul>` : '';
  const comparison = resumoComparativo(volume);
  const destaque = destaqueDaSessao(exerciciosDetalhados);
  const destaqueHTML = destaque ? `<p class="mt-3 rounded-2xl mol-soft p-3 text-xs leading-relaxed text-gray-300"><strong class="text-neon">Destaque:</strong> ${escapeHTML(destaque.nome)} com ${formatWeight(Math.round(destaque.volume))} de volume${destaque.best ? ` · e1RM ${formatWeight(destaque.best)}` : ''}.</p>` : '';
  const musculosDaSessao = muscleZoneScores(completedSets({ exercicios: exerciciosDetalhados }));
  const legendaMusculos = muscleMapLegendEntries(musculosDaSessao);
  const mapaMuscularHTML = legendaMusculos.length ? `<div class="mt-4 rounded-2xl mol-soft p-3"><p class="text-[10px] font-bold uppercase tracking-wider text-gray-400">Músculos trabalhados</p><div class="mt-2 mx-auto max-w-[11rem]">${renderMuscleMap(musculosDaSessao)}</div><div class="mol-muscle-legend mt-2">${legendaMusculos.map(item => `<span class="mol-muscle-legend-item">${escapeHTML(item.label)}</span>`).join('')}</div></div>` : '';
  const pet = getPet();
  const modal = document.createElement('div');
  modal.id = 'mol-workout-summary';
  modal.className = 'fixed inset-0 z-[200] flex items-end bg-black/70 p-4 backdrop-blur-sm sm:items-center sm:justify-center';
  modal.setAttribute('aria-labelledby', 'workout-summary-title');
  modal.setAttribute('aria-describedby', 'workout-summary-description');
  modal.innerHTML = `<section class="w-full max-w-sm rounded-3xl mol-dialog-surface border-neon/30 p-6 text-center animate-slide-up">${pet.id === 'nenhum' ? '<div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neon text-black"><i data-lucide="trophy" class="h-7 w-7"></i></div>' : petAvatarHTML(pet, { size: 112, state: 'conquista', className: 'mx-auto' })}<p class="mt-4 text-xs font-bold uppercase tracking-[.16em] text-neon">Sessão concluída</p><h2 id="workout-summary-title" class="mt-1 text-2xl font-extrabold">${escapeHTML(pet.lines.workoutDone)}</h2><div class="mt-6 grid grid-cols-2 gap-2"><div class="rounded-2xl mol-soft p-3"><strong class="block text-lg">${series}</strong><span class="text-[10px] text-gray-400">SÉRIES</span></div><div class="rounded-2xl mol-soft p-3"><strong class="block text-lg">${Math.round(volume).toLocaleString('pt-BR')}</strong><span class="text-[10px] text-gray-400">${weightUnit().toUpperCase()}</span></div><div class="rounded-2xl mol-soft p-3"><strong class="block text-lg">${minutos}m</strong><span class="text-[10px] text-gray-400">DURAÇÃO</span></div><div class="rounded-2xl mol-soft p-3"><strong class="block text-lg text-neon">${records}</strong><span class="text-[10px] text-gray-400">NOVOS RECORDES</span></div></div><p id="workout-summary-description" class="mt-4 text-sm text-gray-400">${plural(exercicios, 'exercício registrado', 'exercícios registrados')} no seu histórico.</p>${recordesHTML}${destaqueHTML}${mapaMuscularHTML}<p class="mt-3 rounded-2xl bg-neon/10 p-3 text-xs leading-relaxed text-neon">${comparison}</p><div class="mt-5 grid grid-cols-2 gap-2"><button type="button" data-share class="min-h-12 rounded-2xl mol-soft text-sm font-bold"><i data-lucide="share-2" class="mr-1 inline h-4 w-4"></i>Compartilhar</button><button type="button" data-close class="min-h-12 rounded-2xl bg-neon text-sm font-bold text-black active:scale-[.98]">Concluído</button></div></section>`;
  document.body.appendChild(modal);
  if (records > 0) celebrate({ count: 32 });
  const close = activateDialog(modal, { initialFocus: modal.querySelector('[data-close]') });
  modal.querySelector('[data-close]').onclick = close;
  modal.querySelector('[data-share]').onclick = () => void compartilharResumoTreino({ series, volume, exercicios, minutos, records, comparison });
  modal.onclick = event => { if (event.target === modal) close(); };
  renderIcons();
}

window.mostrarInfoTreino = (tipo) => {
  const infos = {
    serie: ['Série', 'Uma tentativa do exercício. W é aquecimento; números são séries de trabalho; F indica falha e D, drop set.'],
    anterior: ['Anterior', 'Mostra a última carga e repetições registradas para esta série. Toque no valor para copiar.'],
    kg: [weightUnit().toUpperCase(), `A carga usada na série, em ${weightUnit() === 'lb' ? 'libras' : 'quilogramas'}.`],
    reps: ['Repetições', 'Quantas repetições você fez com a carga informada.'],
    rir: ['RIR — repetições em reserva', 'Quantas repetições você ainda conseguiria fazer antes da falha. RIR 2 significa que sobrariam cerca de duas reps.'],
    check: ['Concluir série', 'Toque quando peso e repetições estiverem registrados. O descanso inicia automaticamente.']
  };
  const [titulo, texto] = infos[tipo] || infos.serie;
  document.getElementById('mol-training-info')?.remove();
  const sheet = document.createElement('div');
  sheet.id = 'mol-training-info';
  sheet.className = 'fixed inset-0 z-[210] flex items-end bg-black/65 p-4 backdrop-blur-sm';
  sheet.setAttribute('aria-labelledby', 'training-info-title');
  sheet.setAttribute('aria-describedby', 'training-info-description');
  sheet.innerHTML = `<section class="w-full max-w-md mx-auto rounded-3xl mol-dialog-surface p-6 animate-slide-up"><div class="mx-auto mb-5 h-1.5 w-11 rounded-full bg-white/20"></div><p class="text-xs font-bold uppercase tracking-[.16em] text-neon">Guia rápido</p><h2 id="training-info-title" class="mt-1 text-xl font-extrabold">${titulo}</h2><p id="training-info-description" class="mt-3 text-sm leading-relaxed text-gray-300">${texto}</p><button type="button" data-close class="mt-6 min-h-12 w-full rounded-2xl mol-soft text-sm font-bold active:bg-white/15">Entendi</button></section>`;
  document.body.appendChild(sheet);
  const close = activateDialog(sheet, { initialFocus: sheet.querySelector('[data-close]') });
  sheet.querySelector('[data-close]').onclick = close;
  sheet.addEventListener('click', event => { if (event.target === sheet) close(); });
};

function renderRotinas() {
  if (rotinasReais.length === 0) {
    rotinasList.innerHTML = '<div class="mol-state my-10"><p class="mol-state-title">Você ainda não tem treinos.</p><p class="mol-state-copy">Crie uma rotina ou use um modelo para começar.</p></div>';
    return;
  }
  const termo = inputBuscaRotina?.value.trim().toLocaleLowerCase('pt-BR') || '';
  const rotinasFiltradas = rotinasReais.filter(rotina => rotina.nome.toLocaleLowerCase('pt-BR').includes(termo));
  if (rotinasFiltradas.length === 0) {
    rotinasList.innerHTML = '<div class="mol-state my-10"><p class="mol-state-title">Nenhuma rotina encontrada.</p><p class="mol-state-copy">Tente outro termo de busca.</p></div>';
    return;
  }
  rotinasList.innerHTML = rotinasFiltradas.map(rotina => `
    <article class="routine-card mol-card rounded-3xl p-5 relative">
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <h3 class="line-clamp-2 font-extrabold text-lg text-white">${escapeHTML(rotina.nome)}</h3>
          <p class="text-xs text-gray-500">${plural(rotina.exercicios ? rotina.exercicios.length : 0, 'exercício', 'exercícios')}${rotina.horario ? ` · ${escapeHTML(rotina.horario)}` : ''}</p>
        </div>
        <div class="routine-menu">
          <button type="button" class="routine-menu__trigger" data-routine-menu aria-haspopup="menu" aria-expanded="false" aria-label="Mais opções de ${escapeHTML(rotina.nome)}"><i data-lucide="ellipsis" class="h-5 w-5"></i></button>
          <div class="routine-menu__list" role="menu" hidden>
            <button type="button" role="menuitem" data-routine-action="edit" data-routine-id="${escapeHTML(rotina.id)}"><i data-lucide="pencil" aria-hidden="true"></i>Editar</button>
            <button type="button" role="menuitem" data-routine-action="duplicate" data-routine-id="${escapeHTML(rotina.id)}"><i data-lucide="copy" aria-hidden="true"></i>Duplicar</button>
            <button type="button" role="menuitem" data-routine-action="delete" data-routine-id="${escapeHTML(rotina.id)}" class="is-danger" aria-label="Excluir ${escapeHTML(rotina.nome)}"><i data-lucide="trash-2" aria-hidden="true"></i>Excluir</button>
          </div>
        </div>
      </div>

      <button type="button" data-routine-action="start" data-routine-id="${escapeHTML(rotina.id)}" class="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-neon px-3 text-sm font-bold text-black active:scale-[0.98]"><i data-lucide="play" class="h-4 w-4 fill-current" aria-hidden="true"></i>Iniciar treino</button>
    </article>
  `).join('');
  const actions = {
    delete: window.deletarRotina,
    start: window.clicarIniciarRotina,
    edit: window.editarRotina,
    duplicate: window.duplicarRotina
  };
  rotinasList.querySelectorAll('[data-routine-action]').forEach((/** @type {HTMLElement} */ button) => button.addEventListener('click', () => {
    fecharMenusRotina();
    const action = actions[button.dataset.routineAction];
    if (action) void action(button.dataset.routineId);
  }));
  rotinasList.querySelectorAll('[data-routine-menu]').forEach(trigger => trigger.addEventListener('click', event => {
    event.stopPropagation();
    const list = /** @type {HTMLElement} */ (trigger.nextElementSibling);
    const abrir = list.hidden;
    fecharMenusRotina();
    if (!abrir) return;
    list.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    list.querySelector('[role="menuitem"]')?.focus();
  }));
  renderIcons();
}

// Menu "⋯" da rotina: fecha ao escolher, com Esc, setas para navegar ou toque fora.
function fecharMenusRotina({ devolverFoco = false } = {}) {
  document.querySelectorAll('.routine-menu__list:not([hidden])').forEach((/** @type {HTMLElement} */ list) => {
    list.hidden = true;
    const trigger = list.previousElementSibling;
    trigger?.setAttribute('aria-expanded', 'false');
    if (devolverFoco) trigger?.focus();
  });
}
document.addEventListener('click', event => { if (!event.target.closest?.('.routine-menu')) fecharMenusRotina(); });
document.addEventListener('keydown', event => {
  const list = document.querySelector('.routine-menu__list:not([hidden])');
  if (!list) return;
  if (event.key === 'Escape') return fecharMenusRotina({ devolverFoco: true });
  const items = [...list.querySelectorAll('[role="menuitem"]')];
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (step) { event.preventDefault(); items[(items.indexOf(document.activeElement) + step + items.length) % items.length]?.focus(); }
});

function checkinCardHTML() {
  if (!treinoIniciado || checkinDispensado) return '';
  const atual = checkinPreTreino || {};
  return `<section class="workout-checkin mb-4" aria-labelledby="checkin-title"><div class="flex items-start justify-between gap-3"><div><h2 id="checkin-title" class="text-base font-extrabold">Como você está hoje?</h2><p class="mt-1 text-xs text-gray-400">Opcional. Ajuda a ajustar a intensidade.</p></div><button type="button" data-workout-action="checkin-skip" class="min-h-11 shrink-0 rounded-xl px-3 text-xs font-bold text-gray-400">Pular</button></div>${CHECKIN_OPCOES.map(grupo => `<div class="mt-3" role="group" aria-label="${grupo.titulo}"><p class="text-[11px] font-bold uppercase tracking-wider text-gray-500">${grupo.titulo}</p><div class="mt-1.5 grid grid-cols-3 gap-2">${grupo.opcoes.map(([rotulo, valor]) => `<button type="button" data-workout-action="checkin-pick" data-checkin-key="${grupo.chave}" data-checkin-value="${valor}" aria-pressed="${checkinRespostas.has(grupo.chave) && atual[grupo.chave] === valor}" class="workout-checkin__option">${rotulo}</button>`).join('')}</div></div>`).join('')}</section>`;
}

function responderCheckin(chave, valor) {
  checkinPreTreino = { energia: 3, sono: 3, dor: 0, ...(checkinPreTreino || {}), [chave]: valor };
  checkinRespostas.add(chave);
  if (checkinRespostas.size === CHECKIN_OPCOES.length) {
    checkinDispensado = true;
    if (checkinPreTreino.energia <= 1 || checkinPreTreino.dor >= 4) showToast('Hoje priorize técnica e reduza a carga se precisar.');
    else showToast('Anotado. Bom treino!', 'success');
  }
  salvarRascunho({ force: true });
  if (rotinaAbertaId) abrirRotina(rotinaAbertaId);
}

async function iniciarRotinaComCheckin(id) {
  checkinPreTreino = null;
  checkinRespostas = new Set();
  checkinDispensado = false;
  iniciarCronometroGlobal(); abrirRotina(id);
}

window.clicarIniciarRotina = iniciarRotinaComCheckin;

// Editar abre a ficha sem iniciar cronômetro, sessão ou descanso.
window.editarRotina = (id) => {
  pararDescanso();
  abrirRotina(id);
};

window.iniciarTreinoDaEdicao = async () => {
  if (!rotinaAbertaId) return;
  await iniciarRotinaComCheckin(rotinaAbertaId);
};

window.salvarNomeRotina = async () => {
  const input = document.getElementById('input-editar-nome-rotina');
  const timeInput = document.getElementById('input-editar-horario-rotina');
  const nome = input?.value.trim();
  const horario = timeInput?.value || '';
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  if (!rotina || !nome) return showToast('Digite um nome para a rotina.');
  if (nome.length > 60) return showToast('Use no máximo 60 caracteres no nome da rotina.');
  if (horario && !/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)) return showToast('Use um horário válido ou deixe em branco.');
  if (nome === rotina.nome && horario === (rotina.horario || '')) return;
  try {
    await updateDoc(doc(db, 'treinos', rotinaAbertaId), { nome, horario });
    rotina.nome = nome;
    rotina.horario = horario;
    detalheTitulo.textContent = nome;
    showToast('Rotina atualizada.', 'success');
  } catch (error) {
    console.error(error);
    showToast('Não foi possível salvar a rotina.');
  }
};

const WEEKDAYS = [[1, 'Segunda'], [2, 'Terça'], [3, 'Quarta'], [4, 'Quinta'], [5, 'Sexta'], [6, 'Sábado'], [0, 'Domingo']];

function routineDaysEditor(days = []) {
  const selected = new Set((Array.isArray(days) ? days : []).map(Number));
  return `<div class="mt-4"><p class="text-xs font-bold uppercase tracking-wider text-gray-400">Dias de treino</p><div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">${WEEKDAYS.map(([day, label]) => `<label><input class="peer sr-only" type="checkbox" value="${day}" ${selected.has(day) ? 'checked' : ''}><span class="flex min-h-11 items-center justify-center rounded-xl mol-soft px-2 text-xs font-bold text-gray-400 peer-checked:bg-neon peer-checked:text-black">${label}</span></label>`).join('')}</div><button type="button" data-workout-action="save-routine-days" class="mt-3 min-h-11 rounded-xl border border-white/10 px-3 text-xs font-bold text-gray-200">Salvar dias</button></div>`;
}

window.salvarDiasRotina = async () => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const selector = document.getElementById('routine-days-editor');
  if (!rotina || !selector) return;
  const diasSemana = [...selector.querySelectorAll('input:checked')].map(input => Number(input.value)).sort((a, b) => a - b);
  try {
    await updateDoc(doc(db, 'treinos', rotina.id), { diasSemana });
    rotina.diasSemana = diasSemana;
    showToast('Dias de treino atualizados.', 'success');
  } catch (error) {
    console.error('Dias da rotina não salvos:', error);
    showToast('Não foi possível salvar os dias de treino.');
  }
};

// Exclui na hora e oferece "Desfazer" (regrava o mesmo documento com o mesmo id).
window.deletarRotina = async (id) => {
  const ref = doc(db, 'treinos', id);
  try {
    const snapshot = await getDoc(ref);
    const backup = snapshot.exists() ? snapshot.data() : null;
    await deleteDoc(ref);
    await carregarRotinasDoBanco();
    if (!backup) return;
    showUndoToast(`Rotina excluída: ${backup.nome || 'sem nome'}.`, async () => {
      try { await setDoc(ref, backup); await carregarRotinasDoBanco(); showToast('Rotina restaurada.', 'success'); }
      catch (error) { console.error('Rotina não restaurada:', error); showToast('Não foi possível restaurar a rotina.'); }
    });
  } catch (error) {
    console.error("Erro ao deletar treino:", error);
    showToast('Não foi possível excluir o treino.');
  }
};

btnSalvarNova.addEventListener('click', async () => {
  const nome = inputNomeRotina.value.trim();
  if (!nome) return showToast('Dê um nome para a rotina.');
  if (rotinasReais.length >= WORKOUT_STRUCTURE_LIMITS.routines) return showToast(`Você pode salvar até ${WORKOUT_STRUCTURE_LIMITS.routines} rotinas.`);
  if (!usuarioAtual) return showToast('A sessão expirou. Entre novamente.');
  btnSalvarNova.disabled = true;
  btnSalvarNova.textContent = "Salvando...";
  try {
    const diasSemana = [...routineDays.querySelectorAll('input:checked')].map(input => Number(input.value));
    const horario = inputHorarioRotina?.value || '';
    const novaRotina = { userId: usuarioAtual.uid, nome, descricao: 'Treino Personalizado', horario, diasSemana, exercicios: [], criadoEm: new Date() };
    const reference = await addDoc(collection(db, 'treinos'), { ...novaRotina, criadoEm: serverTimestamp() });
    rotinasReais = [...rotinasReais, { id: reference.id, ...novaRotina }];
    writeRoutinesCache();
    inputNomeRotina.value = '';
    if (inputHorarioRotina) inputHorarioRotina.value = '';
    routineDays.querySelectorAll('input').forEach(input => input.checked = false);
    esconderTudo();
    viewRotinas.classList.remove('hidden');
    renderRotinas();
    void carregarRotinasDoBanco();
    showToast('Rotina criada com sucesso.', 'success');
  } catch (error) {
    console.error('Erro ao criar rotina:', error);
    showToast(error.code === 'permission-denied' ? 'O Firestore bloqueou a criação. Revise as regras de treinos.' : 'Não foi possível criar a rotina. Tente novamente.');
  } finally { btnSalvarNova.textContent = "Salvar"; btnSalvarNova.disabled = false; }
});

window.criarTemplate = async (nome) => {
  const template = WORKOUT_TEMPLATES[nome];
  if (!template) return showToast('Modelo não encontrado.');
  if (!usuarioAtual) return showToast('A sessão ainda está carregando.');
  if (rotinasReais.length + template.routines.length > WORKOUT_STRUCTURE_LIMITS.routines) return showToast(`Você pode salvar até ${WORKOUT_STRUCTURE_LIMITS.routines} rotinas.`);
  const rotinas = template.routines.map(routine => ({
    nome: `${nome} · ${routine.name}`.slice(0, 60),
    diasSemana: routine.days,
    exercicios: routine.exercises.map(([exerciseName, group, repsMin, repsMax, rirAlvo, descansoSegundos, sets, nota]) => ({
      nome: exerciseName,
      grupo: group,
      repsMin,
      repsMax,
      rirAlvo,
      descansoSegundos,
      notas: [nota, template.progression].filter(Boolean).join(' '),
      series: Array.from({ length: sets }, () => ({ tipo: 'N', method: SET_METHODS.NORMAL, kg: '', reps: '', rir: String(rirAlvo), anteriorKg: '', anteriorReps: '', anteriorRir: '', concluida: false }))
    }))
  }));
  try {
    for (const rotina of rotinas) await addDoc(collection(db, 'treinos'), { userId: usuarioAtual.uid, nome: rotina.nome, descricao: template.description, diasSemana: rotina.diasSemana, exercicios: rotina.exercicios, criadoEm: serverTimestamp() });
    showToast('Modelo criado. Ajuste-o para sua realidade.', 'success'); await carregarRotinasDoBanco(); esconderTudo(); viewRotinas.classList.remove('hidden');
  } catch (error) { console.error(error); showToast('Não foi possível criar o modelo.'); }
};

window.duplicarRotina = async (id) => {
  const origem = rotinasReais.find(r => r.id === id);
  if (!origem) return;
  if (rotinasReais.length >= WORKOUT_STRUCTURE_LIMITS.routines) return showToast(`Você pode salvar até ${WORKOUT_STRUCTURE_LIMITS.routines} rotinas.`);
  const exercicios = JSON.parse(JSON.stringify(origem.exercicios || [])).map(ex => ({ ...ex, series: (ex.series || []).map(s => ({ ...s, kg: '', reps: '', concluida: false })) }));
  const nome = `${origem.nome || 'Rotina'} (cópia)`.slice(0, 60);
  try { await addDoc(collection(db, 'treinos'), { userId: usuarioAtual.uid, nome, descricao: origem.descricao || '', exercicios, criadoEm: serverTimestamp() }); await carregarRotinasDoBanco(); showToast('Rotina duplicada.', 'success'); }
  catch (error) { console.error(error); showToast('Não foi possível duplicar a rotina.'); }
};

window.escolherExercicio = async (nomeExercicio) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  if (!rotina) return;

  const catalogo = bibliotecaDeExercicios.find(ex => ex.nome === nomeExercicio);
  const ultimo = ultimaPerformance.get(nomeExercicio);
  const substituindo = Number.isInteger(substituirExercicioIndex);
  const anterior = substituindo ? cloneValue(rotina.exercicios[substituirExercicioIndex]) : null;
  const ultimoPorSerie = (index) => ultimo?.sets?.find(item => item.index === index) || null;
  const seriesBase = substituindo && anterior?.series?.length
    ? anterior.series.map((serie, index) => {
      const serieAnterior = ultimoPorSerie(index);
      return { ...serie, kg: '', reps: '', rir: '', anteriorKg: serieAnterior?.kg ?? '', anteriorReps: serieAnterior?.reps ?? '', anteriorRir: serieAnterior?.rir ?? '', concluida: false };
    })
    : [{ tipo: 'N', kg: '', reps: '', rir: '', anteriorKg: ultimoPorSerie(0)?.kg ?? '', anteriorReps: ultimoPorSerie(0)?.reps ?? '', anteriorRir: ultimoPorSerie(0)?.rir ?? '', concluida: false }];
  const novoExercicio = {
    nome: nomeExercicio,
    grupo: catalogo?.grupo || 'Outros',
    descansoSegundos: anterior?.descansoSegundos || 90,
    notas: anterior?.notas || '',
    repsMin: anterior?.repsMin || 8,
    repsMax: anterior?.repsMax || 12,
    rirAlvo: anterior?.rirAlvo ?? 2,
    series: seriesBase
  };
  if (!rotina.exercicios) rotina.exercicios = [];
  if (!substituindo && rotina.exercicios.length >= WORKOUT_STRUCTURE_LIMITS.exercises) return showToast(`Cada rotina pode ter até ${WORKOUT_STRUCTURE_LIMITS.exercises} exercícios.`);
  if (substituindo) rotina.exercicios[substituirExercicioIndex] = novoExercicio;
  else rotina.exercicios.push(novoExercicio);
  registrarRecente(nomeExercicio);

  try {
    await updateDoc(doc(db, 'treinos', rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) });
    substituirExercicioIndex = null;
    filtroMuscular = '';
    abrirRotina(rotinaAbertaId);
    showToast(substituindo ? 'Exercício substituído.' : 'Exercício adicionado.', 'success');
  } catch (error) {
    if (substituindo) rotina.exercicios[substituirExercicioIndex] = anterior;
    else rotina.exercicios.pop();
    console.error(error);
    showToast(substituindo ? 'Não foi possível substituir o exercício.' : 'Não foi possível adicionar o exercício.');
  }
};

window.abrirSubstituicao = indexEx => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const exercicio = rotina?.exercicios?.[indexEx];
  if (!exercicio) return;
  if (exercicio.series?.some(serie => serie.concluida)) return showToast('Conclua o treino antes de trocar um exercício que já possui séries registradas.');
  substituirExercicioIndex = indexEx;
  const origem = bibliotecaDeExercicios.find(item => item.nome === exercicio.nome) || exercicio;
  const recomendados = rankExerciseSubstitutes(origem, bibliotecaDeExercicios, grupoDetalhado);
  filtroMuscular = grupoDetalhado(origem);
  esconderTudo();
  prepararAtalhosBiblioteca();
  if (inputBuscaExercicio) inputBuscaExercicio.value = '';
  renderizarBiblioteca('');
  if (libraryResultsSummary) libraryResultsSummary.insertAdjacentHTML('afterbegin', `<span class="text-neon">Substituindo ${escapeHTML(exercicio.nome)}</span>`);
  viewBiblioteca.classList.remove('hidden');
  resetarScrollBiblioteca();
  if (recomendados[0]) showToast(`Sugestão: ${recomendados[0].nome}`, 'success');
  renderIcons();
};
// ---------------------------------------------
// RENDERIZAR BIBLIOTECA DE EXERCÍCIOS (COM BUSCA AO DIGITAR)
// ---------------------------------------------
let filtroMuscular = '';

function atualizarEstadoFiltrosBiblioteca() {
  document.querySelectorAll('[data-exercise-filter]').forEach(item => {
    const ativo = (item.dataset.exerciseFilter || '') === filtroMuscular;
    item.classList.toggle('bg-neon', ativo); item.classList.toggle('text-black', ativo);
    item.classList.toggle('bg-white/5', !ativo); item.classList.toggle('text-gray-300', !ativo);
    item.setAttribute('aria-pressed', String(ativo));
  });
  document.querySelectorAll('[data-library-filter]').forEach(item => {
    const ativo = item.dataset.libraryFilter === filtroMuscular;
    item.classList.toggle('bg-neon', ativo); item.classList.toggle('text-black', ativo);
    item.classList.toggle('bg-white/5', !ativo); item.classList.toggle('text-gray-300', !ativo);
    item.setAttribute('aria-pressed', String(ativo));
  });
}

window.abrirDetalheExercicio = (nome) => {
  const exercicio = bibliotecaDeExercicios.find(item => item.nome === nome); if (!exercicio) return;
  const grupo = grupoDetalhado(exercicio); const equipamento = equipamentoDo(exercicio);
  const orientacao = orientacaoDo(exercicio);
  const historico = (historicoPerformance.get(nome) || []).slice(0, 6).reverse();
  const cargas = historico.map(item => item.kg); const maxCarga = Math.max(...cargas, 1);
  const pontos = cargas.map((carga, index) => `${index * (100 / Math.max(cargas.length - 1, 1))},${40 - (carga / maxCarga) * 34}`).join(' ');
  const melhor = historico.reduce((max, item) => Math.max(max, item.kg * (1 + item.reps / 30)), 0);
  const substitutos = rankExerciseSubstitutes(exercicio, bibliotecaDeExercicios, grupoDetalhado).slice(0, 3);
  const frames = exercisePoseFrames(exercicio);
  const poseLabel = exercisePoseLabel(exercicio);
  document.getElementById('exercise-detail')?.remove();
  const modal = document.createElement('div'); modal.id = 'exercise-detail'; modal.className = 'fixed inset-0 z-[210] flex items-end bg-black/70 p-4 backdrop-blur-sm';
  modal.setAttribute('aria-labelledby', 'exercise-detail-title');
  modal.innerHTML = `<section class="mx-auto w-full max-w-md rounded-3xl mol-dialog-surface p-6"><div class="mx-auto h-1.5 w-11 rounded-full bg-white/20"></div><div id="exercise-detail-media" class="mt-5 h-40 w-full rounded-2xl mol-soft p-2" aria-label="${escapeHTML(poseLabel)}">${frames[0]}</div><p class="mt-3 text-xs font-bold uppercase tracking-wider text-neon">${escapeHTML(grupo)}</p><h2 id="exercise-detail-title" class="mt-1 text-xl font-extrabold">${escapeHTML(nome)}</h2><p class="mt-1 text-sm text-gray-400">${equipamento}</p>${historico.length ? `<section class="mt-5 rounded-2xl mol-soft p-4"><p class="text-xs font-bold uppercase tracking-wider text-gray-400">Evolução recente</p><p class="mt-1 text-sm font-bold text-neon">e1RM estimado: ${formatWeight(melhor.toFixed(1))}</p><svg viewBox="0 0 100 44" class="mt-3 h-16 w-full"><polyline points="${pontos}" fill="none" stroke="#1E7349" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><p class="text-xs text-gray-500">${historico.map(item => `${formatWeight(item.kg)} × ${item.reps}`).join(' · ')}</p></section>` : ''}<div class="mt-6 space-y-4 text-sm"><div><strong>Execução</strong><p class="mt-1 text-gray-400">${orientacao.execucao}</p></div><div><strong>Erros para evitar</strong><p class="mt-1 text-gray-400">${orientacao.erros}</p></div><div><strong>Substituições</strong><p class="mt-1 text-gray-400">${substitutos.map(item => escapeHTML(item.nome)).join(' · ') || 'Sem substituições cadastradas.'}</p></div></div><div class="mt-6 grid grid-cols-2 gap-3"><button type="button" data-close class="min-h-12 rounded-2xl mol-soft font-bold text-gray-300">Fechar</button><button type="button" data-add class="min-h-12 rounded-2xl bg-neon font-bold text-black">Adicionar</button></div></section>`;
  document.body.appendChild(modal);
  const mediaContainer = modal.querySelector('#exercise-detail-media');
  let frameIndex = 0;
  const mediaInterval = window.setInterval(() => { frameIndex = 1 - frameIndex; mediaContainer.innerHTML = frames[frameIndex]; }, 900);
  const closeDialog = activateDialog(modal, { initialFocus: modal.querySelector('[data-close]') });
  const close = () => { if (mediaInterval) window.clearInterval(mediaInterval); closeDialog(); };
  modal.onclick = event => { if (event.target === modal) close(); };
  modal.querySelector('[data-close]').onclick = close; modal.querySelector('[data-add]').onclick = () => { close(); window.escolherExercicio(nome); };
};

function renderizarBiblioteca(filtro = '') {
  if (!bibliotecaList) return;

  const termo = filtro.trim();
  let exerciciosFiltrados = bibliotecaDeExercicios.filter(ex =>
    matchesExerciseSearch(ex, termo, grupoDetalhado, equipamentoDo) &&
    (!filtroMuscular || (filtroMuscular === 'Favoritos' ? favoritosExercicios.includes(ex.nome) : filtroMuscular === 'Recentes' ? recentesExercicios.includes(ex.nome) : grupoDetalhado(ex) === filtroMuscular || equipamentoDo(ex) === filtroMuscular))
  );

  if (libraryResultsSummary) {
    const contexto = filtroMuscular || (termo ? `Busca: ${filtro}` : 'Todos os exercícios');
    libraryResultsSummary.innerHTML = `<span>${exerciciosFiltrados.length} ${exerciciosFiltrados.length === 1 ? 'exercício' : 'exercícios'}</span><span class="rounded-full mol-soft px-2 py-1 font-bold text-gray-400">${escapeHTML(contexto)}</span>`;
  }

  if (exerciciosFiltrados.length === 0) {
    bibliotecaList.innerHTML = '<div class="mol-state my-10"><p class="mol-state-title">Nenhum exercício encontrado.</p><p class="mol-state-copy">Tente outro nome, grupo muscular ou crie um exercício personalizado.</p></div>';
    return;
  }

  bibliotecaList.innerHTML = exerciciosFiltrados.map((ex, index) => `
    <article class="exercise-library-card rounded-2xl border border-white/5 mol-panel p-3 transition-colors active:bg-white/5">
      <div class="flex items-start gap-3">
        <div class="h-14 w-12 shrink-0 rounded-xl mol-soft p-1" aria-hidden="true">${exercisePoseFrames(ex)[0]}</div>
        <div class="min-w-0 flex-1 text-left">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="line-clamp-2 text-sm font-extrabold leading-snug text-white">${escapeHTML(ex.nome)}</p>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <span class="rounded-full bg-neon/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-neon">${escapeHTML(grupoDetalhado(ex))}</span>
                <span class="rounded-full mol-soft px-2 py-1 text-[10px] font-semibold text-gray-400">${escapeHTML(equipamentoDo(ex))}</span>
              </div>
            </div>
            <div class="flex shrink-0 gap-1">
              <button type="button" data-exercise-action="favorite" data-exercise-index="${index}" aria-label="Favoritar ${escapeHTML(ex.nome)}" class="flex h-10 w-10 items-center justify-center rounded-xl mol-soft active:bg-white/10 ${favoritosExercicios.includes(ex.nome) ? 'text-neon' : 'text-gray-500'}"><i data-lucide="star" class="h-5 w-5 ${favoritosExercicios.includes(ex.nome) ? 'fill-current' : ''}"></i></button>
              <button type="button" data-exercise-action="detail" data-exercise-index="${index}" aria-label="Ver detalhes de ${escapeHTML(ex.nome)}" class="flex h-10 w-10 items-center justify-center rounded-xl mol-soft text-gray-400 active:bg-white/10"><i data-lucide="info" class="h-5 w-5"></i></button>
            </div>
          </div>
          <div class="mt-3 flex items-center justify-between gap-3">
            ${ultimaPerformance.has(ex.nome) ? `<p class="min-w-0 text-xs font-semibold text-neon">Último: ${formatWeight(ultimaPerformance.get(ex.nome).kg)} × ${ultimaPerformance.get(ex.nome).reps}</p>` : '<p class="min-w-0 text-xs text-gray-600">Sem histórico ainda</p>'}
            <button type="button" data-exercise-action="add" data-exercise-index="${index}" aria-label="Adicionar ${escapeHTML(ex.nome)}" class="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-neon px-3 text-xs font-extrabold text-black active:scale-[.98]"><i data-lucide="plus" class="h-4 w-4"></i><span>Adicionar</span></button>
          </div>
        </div>
      </div>
    </article>
  `).join('');
  bibliotecaList.querySelectorAll('[data-exercise-action]').forEach(button => button.onclick = () => {
    const exercise = exerciciosFiltrados[Number(button.dataset.exerciseIndex)];
    if (!exercise) return;
    if (button.dataset.exerciseAction === 'favorite') window.alternarFavoritoExercicio(exercise.nome);
    if (button.dataset.exerciseAction === 'detail') window.abrirDetalheExercicio(exercise.nome);
    if (button.dataset.exerciseAction === 'add') window.escolherExercicio(exercise.nome);
  });

  renderIcons();
}

// Ouvinte do input de busca para filtrar em tempo real
if (inputBuscaExercicio) {
  inputBuscaExercicio.addEventListener('input', (e) => {
    renderizarBiblioteca(e.target.value);
  });
}

document.querySelectorAll('[data-exercise-filter]').forEach(button => button.addEventListener('click', () => {
  filtroMuscular = button.dataset.exerciseFilter || '';
  atualizarEstadoFiltrosBiblioteca();
  renderizarBiblioteca(inputBuscaExercicio?.value || '');
  resetarScrollBiblioteca();
}));

function prepararAtalhosBiblioteca() {
  if (document.getElementById('library-shortcuts')) return;
  bibliotecaList.insertAdjacentHTML('beforebegin', '<div id="library-shortcuts" class="mb-4 flex gap-2 overflow-x-auto px-px pb-1"><button type="button" data-library-filter="Favoritos" aria-pressed="false" class="library-filter-chip rounded-full mol-soft px-4 py-2 text-xs font-bold text-gray-300">Favoritos</button><button type="button" data-library-filter="Recentes" aria-pressed="false" class="library-filter-chip rounded-full mol-soft px-4 py-2 text-xs font-bold text-gray-300">Recentes</button><button type="button" data-library-filter="Máquina" aria-pressed="false" class="library-filter-chip rounded-full mol-soft px-4 py-2 text-xs font-bold text-gray-300">Máquinas</button><button type="button" data-library-filter="Polia" aria-pressed="false" class="library-filter-chip rounded-full mol-soft px-4 py-2 text-xs font-bold text-gray-300">Polia</button><button type="button" id="create-custom-exercise" class="rounded-full bg-neon/15 px-4 py-2 text-xs font-bold text-neon">+ Personalizado</button></div>');
  document.querySelectorAll('[data-library-filter]').forEach(button => button.onclick = () => {
    filtroMuscular = filtroMuscular === button.dataset.libraryFilter ? '' : button.dataset.libraryFilter;
    atualizarEstadoFiltrosBiblioteca();
    renderizarBiblioteca(inputBuscaExercicio?.value || '');
    resetarScrollBiblioteca();
  });
  document.getElementById('create-custom-exercise').onclick = abrirCriadorExercicio;
}

function abrirCriadorExercicio() {
  if (exerciciosPersonalizados.length >= MAX_CUSTOM_EXERCISES) return showToast(`Você pode salvar até ${MAX_CUSTOM_EXERCISES} exercícios personalizados.`);
  document.getElementById('custom-exercise-modal')?.remove();
  const modal = document.createElement('div');
  modal.id = 'custom-exercise-modal'; modal.className = 'fixed inset-0 z-[220] flex items-end bg-black/70 p-4 backdrop-blur-sm sm:items-center sm:justify-center';
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'custom-exercise-title');
  modal.innerHTML = `<section class="mx-auto w-full max-w-sm rounded-3xl mol-dialog-surface p-6"><p class="text-xs font-bold uppercase tracking-[.16em] text-neon">Biblioteca pessoal</p><h2 id="custom-exercise-title" class="mt-1 text-xl font-extrabold">Novo exercício</h2><label class="mt-5 block text-xs font-bold text-gray-400" for="custom-exercise-name">Nome</label><input id="custom-exercise-name" maxlength="80" autocomplete="off" class="mt-2 min-h-12 w-full rounded-xl mol-field px-4 text-white" placeholder="Ex.: Remada unilateral"><label class="mt-4 block text-xs font-bold text-gray-400" for="custom-exercise-group">Grupo muscular</label><input id="custom-exercise-group" maxlength="40" autocomplete="off" class="mt-2 min-h-12 w-full rounded-xl mol-field px-4 text-white" value="Outros"><div class="mt-6 grid grid-cols-2 gap-3"><button type="button" data-cancel class="min-h-12 rounded-xl mol-soft text-sm font-bold text-gray-300">Cancelar</button><button type="button" data-save class="min-h-12 rounded-xl bg-neon text-sm font-bold text-black">Criar</button></div></section>`;
  let close;
  modal.querySelector('[data-save]').onclick = () => {
    const nome = modal.querySelector('#custom-exercise-name').value.trim();
    const grupo = modal.querySelector('#custom-exercise-group').value.trim() || 'Outros';
    if (!nome) return showToast('Digite o nome do exercício.');
    if (exerciciosPersonalizados.length >= MAX_CUSTOM_EXERCISES) return showToast(`Você pode salvar até ${MAX_CUSTOM_EXERCISES} exercícios personalizados.`);
    if (bibliotecaDeExercicios.some(item => item.nome.toLocaleLowerCase('pt-BR') === nome.toLocaleLowerCase('pt-BR'))) return showToast('Esse exercício já existe na biblioteca.');
    const novo = { nome, grupo, personalizado: true };
    exerciciosPersonalizados.push(novo); bibliotecaDeExercicios.push(novo); salvarPreferenciasBiblioteca(); renderizarBiblioteca(inputBuscaExercicio?.value || ''); close(); showToast('Exercício personalizado criado.', 'success');
  };
  modal.onclick = event => { if (event.target === modal) close(); };
  document.body.appendChild(modal);
  close = activateDialog(modal, { initialFocus: modal.querySelector('#custom-exercise-name') });
  modal.querySelector('[data-cancel]').onclick = close;
}

// Garantir que a busca limpa ao abrir a tela de adicionar exercício
if (btnAddExercicio) {
  btnAddExercicio.addEventListener('click', () => {
    substituirExercicioIndex = null;
    filtroMuscular = '';
    esconderTudo();
    prepararAtalhosBiblioteca();
    if (inputBuscaExercicio) inputBuscaExercicio.value = '';
    atualizarEstadoFiltrosBiblioteca();
    renderizarBiblioteca('');
    viewBiblioteca.classList.remove('hidden');
    resetarScrollBiblioteca();
    renderIcons();
  });
}

function abrirRotina(id) {
  rotinaAbertaId = id;
  const rotina = rotinasReais.find(r => r.id === id);
  if (!rotina) {
    rotinaAbertaId = null;
    esconderTudo();
    viewRotinas.classList.remove('hidden');
    showToast('Esta rotina não está mais disponível.');
    return;
  }
  detalheTitulo.textContent = rotina.nome;

  let totalSeries = 0;
  let seriesFeitas = 0;
  let volumeTotal = 0;

  if (rotina.exercicios) {
    rotina.exercicios.forEach(ex => {
      if (ex.series) {
        ex.series.forEach(s => {
          totalSeries++;
          if (s.concluida) {
            seriesFeitas++;
            const kg = parseFloat(s.kg) || 0;
            const reps = parseFloat(s.reps) || 0;
            volumeTotal += (kg * reps);
          }
        });
      }
    });
  }

  // REQUISITO 1 & 2: O botão só fica com fundo neon sólido se 100% das séries estiverem concluídas
  // Sessão em andamento ocupa a tela (sem dock no celular) e oferece minimizar.
  document.documentElement.classList.toggle('mol-workout-focus', treinoIniciado);
  const btnMinimizar = document.getElementById('btn-minimizar-treino');
  btnMinimizar?.classList.toggle('hidden', !treinoIniciado);
  btnMinimizar?.classList.toggle('flex', treinoIniciado);
  const btnConcluir = document.getElementById('btn-concluir-treino');
  if (btnConcluir) {
    if (!treinoIniciado) {
      btnConcluir.classList.add('hidden');
    } else if (totalSeries > 0 && seriesFeitas === totalSeries) {
      btnConcluir.classList.remove('hidden');
      btnConcluir.disabled = false;
      btnConcluir.className = "min-h-11 px-4 py-2 rounded-xl text-xs font-bold bg-neon text-black transition-all active:scale-95 shadow-lg shadow-neon/20 cursor-pointer";
      btnConcluir.textContent = 'Finalizar';
    } else if (seriesFeitas > 0) {
      btnConcluir.classList.remove('hidden');
      btnConcluir.disabled = false;
      btnConcluir.className = "min-h-11 px-4 py-2 rounded-xl text-xs font-bold border border-neon/50 text-neon transition-all active:scale-95";
      btnConcluir.textContent = `Finalizar ${seriesFeitas}/${totalSeries}`;
    } else {
      btnConcluir.classList.remove('hidden');
      // Sempre ativo, como nos apps de treino: sem série feita, oferece descartar a sessão.
      btnConcluir.disabled = false;
      btnConcluir.className = "min-h-11 px-4 py-2 rounded-xl text-xs font-bold border border-white/15 text-gray-300 transition-all active:scale-95";
      btnConcluir.textContent = 'Concluir';
    }
  }

  const seriesPlanejadas = (rotina.exercicios || []).reduce((total, ex) => total + (ex.series || []).length, 0);
  const minutosEstimados = Math.max(15, Math.round(seriesPlanejadas * 3.25));
  const indiceExercicioAtual = Math.max(0, (rotina.exercicios || []).findIndex(exercicio => (exercicio.series || []).some(serie => !serie.concluida)));
  const musculosDaSessaoAtual = muscleZoneScores(completedSets({ exercicios: rotina.exercicios || [] }));
  const miniMapaMuscularHTML = `<div class="w-12 shrink-0" aria-hidden="true">${renderMuscleMap(musculosDaSessaoAtual)}</div>`;
  const painelMetricasHTML = treinoIniciado ? `
    <div class="mb-4 overflow-hidden rounded-2xl border border-white/5 mol-panel p-3 text-center"><div class="flex items-center gap-3"><div class="grid flex-1 grid-cols-3 gap-2">
      <div>
        <p class="text-[10px] text-gray-400 font-semibold uppercase">Duração</p>
        <p id="treino-tempo" class="text-sm font-bold text-white mt-0.5">0s</p>
      </div>
      <div class="border-x border-white/10">
        <p class="text-[10px] text-gray-400 font-semibold uppercase">Volume</p>
        <p class="text-sm font-bold text-neon mt-0.5">${formatWeight(volumeTotal)}</p>
      </div>
      <div>
        <p class="text-[10px] text-gray-400 font-semibold uppercase">Séries</p>
        <p class="text-sm font-bold text-white mt-0.5">${seriesFeitas}/${totalSeries}</p>
      </div>
    </div>${miniMapaMuscularHTML}</div><div class="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div class="h-full rounded-full bg-neon transition-all duration-300" style="width:${totalSeries ? (seriesFeitas / totalSeries) * 100 : 0}%"></div></div><div class="mt-2 flex items-center justify-between gap-3"><p class="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Progresso da sessão · tela ativa</p><button type="button" data-workout-action="toggle-compact" aria-pressed="${modoCompacto}" class="min-h-11 rounded-xl mol-soft px-3 text-xs font-bold text-gray-300">${modoCompacto ? 'Mostrar todos' : 'Modo foco'}</button></div></div>
  ` : `<div class="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 mol-soft p-4"><div><p class="text-sm font-bold">Modo edição</p><p class="mt-1 text-xs text-gray-400">${plural(seriesPlanejadas, 'série', 'séries')} · cerca de ${minutosEstimados} min</p></div><button type="button" data-workout-action="start-edit-workout" class="min-h-11 shrink-0 rounded-xl bg-neon px-3 text-xs font-bold text-black active:scale-[.98]">Iniciar</button></div>`;
  const painelComCheckinHTML = painelMetricasHTML + checkinCardHTML();
  const editorNomeHTML = treinoIniciado ? '' : `<div class="mb-4 rounded-2xl border border-white/10 mol-panel p-4"><label for="input-editar-nome-rotina" class="text-xs font-bold uppercase tracking-wider text-gray-400">Nome da rotina</label><div class="mt-2 flex gap-2"><input id="input-editar-nome-rotina" type="text" maxlength="60" class="min-w-0 flex-1 rounded-xl border border-white/10 mol-field px-3 py-3 text-sm font-bold text-white outline-none focus:border-neon"><button type="button" data-workout-action="save-routine-name" class="min-h-11 rounded-xl bg-neon px-4 text-sm font-bold text-black active:scale-[.98]">Salvar</button></div><label for="input-editar-horario-rotina" class="mt-4 block text-xs font-bold uppercase tracking-wider text-gray-400">Horário do treino <span class="font-normal normal-case tracking-normal text-gray-500">(opcional)</span><input id="input-editar-horario-rotina" type="time" class="mt-2 min-h-12 w-full rounded-xl mol-field px-3 text-white"></label><div id="routine-days-editor">${routineDaysEditor(rotina.diasSemana)}</div></div>`;

  if (!rotina.exercicios || rotina.exercicios.length === 0) {
    exerciciosList.innerHTML = `
      ${painelComCheckinHTML}
      ${editorNomeHTML}
      <div class="mol-state my-10"><p class="mol-state-title">Nenhum exercício.</p><p class="mol-state-copy">Adicione exercícios para montar esta rotina.</p></div>
    `;
  } else {
    let exerciciosHtml = rotina.exercicios.map((ex, indexEx) => {
      let contadorNormal = 0;
      const conselho = progressionAdvice(ex, historicoPerformance.get(ex.nome) || []);
      const conselhoTom = conselho.state === 'increase' ? 'bg-neon/10 text-neon' : conselho.state === 'reduce' ? 'mol-soft text-gray-300' : 'mol-soft text-gray-400';
      // Estado também no ícone, não só na cor (branding book: verde é a única cor de destaque).
      const conselhoIcone = conselho.state === 'increase' ? 'trending-up' : conselho.state === 'reduce' ? 'trending-down' : 'sparkles';
      const sugestaoProxima = proximaSerieTexto(ex, conselho);
      const currentClass = indexEx === indiceExercicioAtual ? 'is-current' : '';
      const notaExercicio = typeof ex.notas === 'string' ? ex.notas.trim() : '';
      const notaHTML = notaExercicio ? `<section class="mb-3 rounded-xl border border-neon/15 bg-neon/5 p-3 text-neon"><div class="flex items-start gap-2"><i data-lucide="clipboard-list" class="mt-0.5 h-4 w-4 shrink-0"></i><p class="text-[11px] leading-relaxed">${escapeHTML(notaExercicio)}</p></div></section>` : '';
      const editorNotaHTML = treinoIniciado ? '' : `<details class="mb-3 rounded-xl mol-soft p-3"><summary class="cursor-pointer text-xs font-bold text-gray-400">Observações do exercício</summary><label class="mt-3 block text-[10px] font-bold uppercase tracking-wider text-gray-500" for="nota-exercicio-${indexEx}">Orientação, ajuste de máquina ou detalhe técnico</label><textarea id="nota-exercicio-${indexEx}" maxlength="500" rows="3" class="mt-2 min-h-24 w-full resize-y rounded-xl border border-white/10 mol-field p-3 text-sm text-white outline-none transition-colors focus:border-neon" placeholder="Ex.: usar máquina Technogym, polia abaixo das escápulas, atenção ao desconforto..." data-workout-action="update-exercise-note" data-ex-index="${indexEx}">${escapeHTML(notaExercicio)}</textarea><p class="mt-2 text-[11px] text-gray-500">Salva automaticamente ao sair do campo.</p></details>`;

      const exercicioAnterior = rotina.exercicios[indexEx - 1];
      const continuaSupersetDoAnterior = exercicioAnterior?.supersetComProximo === true;
      const supersetClass = continuaSupersetDoAnterior ? 'workout-superset-linked' : '';
      const cardMargin = ex.supersetComProximo ? 'mb-1' : 'mb-4';
      const supersetBadgeHTML = ex.supersetComProximo || continuaSupersetDoAnterior
        ? '<span class="workout-superset-badge">SUPERSET</span>'
        : '';
      const toggleSupersetHTML = !treinoIniciado && indexEx < rotina.exercicios.length - 1
        ? `<button type="button" data-workout-action="toggle-superset" data-ex-index="${indexEx}" aria-pressed="${ex.supersetComProximo ? 'true' : 'false'}" aria-label="${ex.supersetComProximo ? 'Desfazer superset com o próximo exercício' : 'Unir com o próximo exercício em superset'}" class="h-10 w-10 rounded-xl ${ex.supersetComProximo ? 'text-neon' : 'text-gray-400'} active:bg-white/10"><i data-lucide="link-2" class="w-4 h-4"></i></button>`
        : '';

      return `
      <article class="workout-exercise-card ${currentClass} ${supersetClass} mol-panel rounded-2xl pt-4 pb-2 px-4 border border-white/5 ${cardMargin}">
        <div class="flex items-center justify-between mb-4">
          <div>${supersetBadgeHTML}<h4 class="font-bold text-sm text-neon">${escapeHTML(ex.nome)}</h4><p class="mt-1 text-[11px] text-gray-500">Meta: ${ex.repsMin || 8}–${ex.repsMax || 12} reps · RIR ${ex.rirAlvo ?? 2} · ${ex.descansoSegundos || 90}s</p></div>
          <div class="flex gap-1">${toggleSupersetHTML}<button type="button" data-workout-action="move-exercise" data-ex-index="${indexEx}" data-direction="-1" aria-label="Mover ${escapeHTML(ex.nome)} para cima" class="h-10 w-10 rounded-xl text-gray-400 active:bg-white/10"><i data-lucide="chevron-up" class="w-5 h-5"></i></button><button type="button" data-workout-action="move-exercise" data-ex-index="${indexEx}" data-direction="1" aria-label="Mover ${escapeHTML(ex.nome)} para baixo" class="h-10 w-10 rounded-xl text-gray-400 active:bg-white/10"><i data-lucide="chevron-down" class="w-5 h-5"></i></button><button type="button" data-workout-action="delete-exercise" data-ex-index="${indexEx}" aria-label="Excluir ${escapeHTML(ex.nome)}" class="h-10 w-10 rounded-xl text-gray-500 active:bg-red-500/10 active:text-red-400"><i data-lucide="trash-2" class="w-4 h-4"></i></button></div>
        </div>
        ${notaHTML}
        <section class="coach-advice mb-3 rounded-xl ${conselhoTom} p-3"><div class="flex items-start gap-2"><i data-lucide="${conselhoIcone}" class="mt-0.5 h-4 w-4 shrink-0"></i><div><p class="text-xs font-extrabold">${escapeHTML(conselho.title)}</p><p class="mt-1 text-[11px] leading-relaxed opacity-90">${escapeHTML(conselho.message)}</p>${sugestaoProxima ? `<p class="mt-2 rounded-xl bg-black/10 px-3 py-2 text-[11px] font-bold opacity-95">${escapeHTML(sugestaoProxima)}</p>` : ''}</div></div></section>
        <button type="button" data-workout-action="replace-exercise" data-ex-index="${indexEx}" class="mb-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-xs font-bold text-gray-400"><i data-lucide="replace" class="h-4 w-4"></i> Substituir exercício</button>
        ${editorNotaHTML}
        <details class="mb-4 rounded-xl mol-soft p-3"><summary class="cursor-pointer text-xs font-bold text-gray-400">Ajustar metas e progressão</summary><div class="workout-target-grid mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4"><label class="text-[10px] text-gray-500">REPS mín.<input min="1" max="1000" step="1" data-workout-action="update-exercise-target" data-ex-index="${indexEx}" data-field="repsMin" type="number" value="${ex.repsMin || 8}" class="mt-1 w-full rounded-lg mol-field p-2 text-center text-sm text-white"></label><label class="text-[10px] text-gray-500">REPS máx.<input min="1" max="1000" step="1" data-workout-action="update-exercise-target" data-ex-index="${indexEx}" data-field="repsMax" type="number" value="${ex.repsMax || 12}" class="mt-1 w-full rounded-lg mol-field p-2 text-center text-sm text-white"></label><label class="text-[10px] text-gray-500">RIR alvo<input min="0" max="10" step="1" data-workout-action="update-exercise-target" data-ex-index="${indexEx}" data-field="rirAlvo" type="number" value="${ex.rirAlvo ?? 2}" class="mt-1 w-full rounded-lg mol-field p-2 text-center text-sm text-white"></label><label class="text-[10px] text-gray-500">DESC. (s)<input min="15" max="3600" step="5" data-workout-action="update-exercise-target" data-ex-index="${indexEx}" data-field="descansoSegundos" type="number" value="${ex.descansoSegundos || 90}" class="mt-1 w-full rounded-lg mol-field p-2 text-center text-sm text-white"></label></div></details>

        <div class="workout-set-header flex items-center gap-1 mb-2 px-1"><div class="workout-set-grid grid flex-1 grid-cols-[1.2fr_2.4fr_1.7fr_1.7fr_1.2fr_1.2fr] gap-1 text-[10px] text-gray-500 font-semibold text-center tracking-wider items-center">
          <button type="button" data-workout-action="show-workout-info" data-info="serie" class="min-h-8 rounded-md active:bg-white/10">SÉRIE</button>
          <button type="button" data-workout-action="show-workout-info" data-info="anterior" class="min-h-8 rounded-md active:bg-white/10">ANTERIOR</button>
          <button type="button" data-workout-action="show-workout-info" data-info="kg" class="min-h-8 rounded-md active:bg-white/10">${weightUnit().toUpperCase()}</button>
          <button type="button" data-workout-action="show-workout-info" data-info="reps" class="min-h-8 rounded-md active:bg-white/10">REPS</button>
          <button type="button" data-workout-action="show-workout-info" data-info="rir" class="min-h-8 rounded-md active:bg-white/10">RIR</button>
          <button type="button" data-workout-action="show-workout-info" data-info="check" aria-label="O que é concluir série" class="min-h-8 rounded-md active:bg-white/10"><i data-lucide="check" class="w-3 h-3 mx-auto"></i></button>
        </div><div class="w-8 shrink-0"></div></div>

        <div class="space-y-1">
          ${ex.series.map((serie, indexSerie) => {
            let label = '';
            let corFundo = 'mol-field text-white';

            if (serie.tipo === 'N' || serie.tipo === '1') {
              contadorNormal++;
              label = contadorNormal;
            } else if (serie.tipo === 'W') {
              label = 'W'; corFundo = 'mol-soft text-gray-300';
            } else if (serie.tipo === 'F') {
              label = 'F'; corFundo = 'mol-soft text-gray-300';
            } else if (serie.tipo === 'D') {
              label = 'D'; corFundo = 'mol-soft text-gray-300';
            }

            const metodo = setMethod(serie);
            if (metodo !== SET_METHODS.NORMAL) {
              const meta = methodMeta[metodo] || methodMeta[SET_METHODS.DROP_SET];
              const bgLinhaMetodo = serie.concluida ? 'bg-neon/10' : 'mol-soft';
              const bgBotaoCheckMetodo = serie.concluida ? 'bg-neon text-black' : 'mol-field border border-white/10 text-transparent';
              return `
              <div class="relative flex items-stretch gap-1 mb-1">
                <button type="button" data-workout-action="open-method-editor" data-ex-index="${indexEx}" data-set-index="${indexSerie}" class="${bgLinhaMetodo} flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-3 text-left active:bg-white/10">
                  <span class="set-type-badge shrink-0 text-[10px] font-extrabold ${meta.tone}">${meta.badge}</span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-[10px] font-bold uppercase tracking-wider text-neon">${meta.label}</span>
                    <strong class="mt-1 block truncate text-sm text-white">${escapeHTML(setSummary(serie))}</strong>
                  </span>
                  <i data-lucide="chevron-right" class="h-4 w-4 shrink-0 text-gray-500"></i>
                </button>
                <button type="button" data-workout-action="complete-set" data-ex-index="${indexEx}" data-set-index="${indexSerie}" aria-label="Concluir ${meta.label}" class="flex h-auto w-11 shrink-0 items-center justify-center rounded-xl ${bgBotaoCheckMetodo} transition-colors active:scale-95">
                  <i data-lucide="check" class="w-4 h-4 ${serie.concluida ? 'text-white' : 'text-gray-600'}"></i>
                </button>
                <button type="button" data-workout-action="delete-set" data-ex-index="${indexEx}" data-set-index="${indexSerie}" aria-label="Excluir série" class="flex h-auto w-9 shrink-0 items-center justify-center rounded-xl text-gray-400 active:bg-red-500/10 active:text-red-400">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              </div>`;
            }

            const anteriorSerie = valorAnteriorDaSerie(ex, indexSerie);
            const temAnterior = anteriorSerie?.kg != null && Number(anteriorSerie.reps) > 0;
            const textoAnterior = temAnterior ? `${formatWeight(anteriorSerie.kg)} x ${anteriorSerie.reps}` : '-';

            const bgLinha = serie.concluida ? 'bg-neon/10' : 'mol-soft';
            const bgBotaoCheck = serie.concluida ? 'bg-neon text-black' : 'mol-field border border-white/10 text-transparent';
            const bgInput = serie.concluida ? 'bg-transparent text-white' : 'mol-field text-white';

            return `
            <div class="relative flex items-center gap-1 mb-1">
              <div class="workout-set-grid flex-1 ${bgLinha} grid items-center grid-cols-[1.2fr_2.4fr_1.7fr_1.7fr_1.2fr_1.2fr] gap-1 py-1.5 px-1 rounded transition-colors">

                <div class="set-type-badge is-editable mx-auto cursor-pointer text-xs font-bold transition-colors ${corFundo}"
                     data-workout-action="open-set-type" data-ex-index="${indexEx}" data-set-index="${indexSerie}">
                  ${label}
                </div>

                <button type="button" data-workout-action="copy-previous" data-ex-index="${indexEx}" data-set-index="${indexSerie}" class="min-w-0 text-center text-gray-400 text-xs font-medium flex min-h-11 w-full items-center justify-center rounded-lg active:bg-white/10" aria-label="Copiar carga anterior">
                  <span>${textoAnterior}</span>
                </button>

                <input type="number" min="0" step="any" inputmode="decimal" aria-label="Carga em ${weightUnit()} da série ${label}" id="kg-${indexEx}-${indexSerie}" placeholder="${toDisplayWeight(anteriorSerie?.kg ?? '-')}" value="${toDisplayWeight(serie.kg ?? '')}" class="${bgInput} w-full text-center py-1.5 rounded text-sm font-semibold outline-none focus:border-neon border border-transparent transition-colors">
                <input type="number" min="1" max="1000" step="1" inputmode="numeric" aria-label="Repetições da série ${label}" id="reps-${indexEx}-${indexSerie}" placeholder="${anteriorSerie?.reps ?? '-'}" value="${serie.reps ?? ''}" class="${bgInput} w-full text-center py-1.5 rounded text-sm font-semibold outline-none focus:border-neon border border-transparent transition-colors">
                <input type="number" min="0" max="10" step="1" inputmode="numeric" aria-label="RIR da série ${label}" id="rir-${indexEx}-${indexSerie}" placeholder="-" value="${serie.rir ?? ''}" class="${bgInput} w-full text-center py-1.5 rounded text-sm font-semibold outline-none focus:border-neon border border-transparent transition-colors">

                <button type="button" data-workout-action="complete-set" data-ex-index="${indexEx}" data-set-index="${indexSerie}" aria-label="Concluir série ${label}" class="h-11 w-11 mx-auto rounded-xl ${bgBotaoCheck} flex items-center justify-center transition-colors active:scale-95">
                  <i data-lucide="check" class="w-4 h-4 ${serie.concluida ? 'text-white' : 'text-gray-600'}"></i>
                </button>
              </div>


              <button type="button" data-workout-action="delete-set" data-ex-index="${indexEx}" data-set-index="${indexSerie}" aria-label="Excluir série" class="flex h-11 w-9 items-center justify-center rounded-xl text-gray-400 active:bg-red-500/10 active:text-red-400">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          `}).join('')}
        </div>

        <button type="button" data-workout-action="add-set" data-ex-index="${indexEx}" class="w-full text-center py-3 mt-2 text-xs font-semibold text-gray-500 hover:text-white transition-colors flex items-center justify-center gap-1">
          <i data-lucide="plus" class="w-3 h-3"></i> Adicionar série
        </button>
      </article>
    `}).join('');

    exerciciosList.innerHTML = painelComCheckinHTML + editorNomeHTML + exerciciosHtml;
  }
  const inputEditarNome = document.getElementById('input-editar-nome-rotina');
  if (inputEditarNome) inputEditarNome.value = rotina.nome;

  esconderTudo();
  viewDetalhe.classList.remove('hidden');
  viewDetalhe.classList.toggle('workout-compact', treinoIniciado && modoCompacto);
  renderIcons();
  atualizarDisplayTempo();
  if (treinoIniciado) salvarRascunho({ force: true });
}
window.abrirRotina = abrirRotina;

window.atualizarMetaExercicio = async (indexEx, campo, valor) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const exercicio = rotina?.exercicios?.[indexEx];
  if (!exercicio) return;
  const validacao = validateExerciseTargets(exercicio, campo, valor);
  if (!validacao.valid) { showToast(validacao.message); abrirRotina(rotinaAbertaId); return; }
  const anterior = exercicio[campo];
  exercicio[campo] = validacao.value;
  salvarRascunho({ force: true });
  try { await updateDoc(doc(db, 'treinos', rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) }); showToast('Meta atualizada.', 'success'); }
  catch (error) { exercicio[campo] = anterior; abrirRotina(rotinaAbertaId); console.error(error); showToast('Não foi possível salvar a meta.'); }
};

window.atualizarNotaExercicio = async (indexEx, valor) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const exercicio = rotina?.exercicios?.[indexEx];
  if (!exercicio) return;
  const nota = String(valor || '').trim().slice(0, 500);
  const anterior = exercicio.notas || '';
  if (nota === anterior) return;
  exercicio.notas = nota;
  salvarRascunho({ force: true });
  try {
    await updateDoc(doc(db, 'treinos', rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) });
    showToast(nota ? 'Observação salva.' : 'Observação removida.', 'success');
  } catch (error) {
    exercicio.notas = anterior;
    abrirRotina(rotinaAbertaId);
    console.error(error);
    showToast('Não foi possível salvar a observação.');
  }
};

window.copiarAnterior = (indexEx, indexSerie) => {
  const exercicio = rotinasReais.find(r => r.id === rotinaAbertaId)?.exercicios[indexEx];
  const anterior = valorAnteriorDaSerie(exercicio, indexSerie);
  if (!anterior) return showToast('Ainda não há carga anterior para copiar.');
  const kg = document.getElementById(`kg-${indexEx}-${indexSerie}`);
  const reps = document.getElementById(`reps-${indexEx}-${indexSerie}`);
  kg.value = toDisplayWeight(anterior.kg); reps.value = anterior.reps;
  kg.dispatchEvent(new Event('input', { bubbles: true })); reps.dispatchEvent(new Event('input', { bubbles: true }));
  showToast('Carga anterior copiada.', 'success');
};

// ---------------------------------------------
// REQUISITO 1: VALIDAÇÃO RÍGIDA DE CARGA/REPS NO CHECK
// ---------------------------------------------
window.concluirSerie = async (indexEx, indexSerie) => {
  if (!treinoIniciado) return showToast('Você está editando a rotina. Toque em Iniciar para registrar séries.');
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const serie = rotina.exercicios[indexEx].series[indexSerie];

  if (isAdvancedSet(serie)) {
    if (serie.concluida) {
      serie.concluida = false;
    } else {
      const validacao = validateContextualSet(serie);
      if (!validacao.valid) {
        showToast(validacao.message);
        window.abrirEditorMetodoSerie(indexEx, indexSerie);
        return;
      }
      serie.details = validacao.values.details;
      syncSetLegacyFields(serie);
      serie.concluida = true;
      avisarSeRecordePessoal(rotina.exercicios[indexEx].nome, serie);
    }
    salvarRascunho({ force: true });
    abrirRotina(rotinaAbertaId);
    if (serie.concluida) iniciarDescanso(indexEx, indexSerie);
    return;
  }

  const inputKg = String(fromDisplayWeight(document.getElementById(`kg-${indexEx}-${indexSerie}`).value));
  const inputReps = document.getElementById(`reps-${indexEx}-${indexSerie}`).value.trim();
  const inputRir = document.getElementById(`rir-${indexEx}-${indexSerie}`).value.trim();

  // Se a série JÁ ESTÁ concluída, permitir desmarcar livremente
  if (serie.concluida) {
    serie.concluida = false;
  } else {
    const dadosDaSerie = completarComAnteriorSeVazio({
      exercicio: rotina.exercicios[indexEx],
      indexSerie,
      kg: inputKg,
      reps: inputReps,
      rir: inputRir,
    });
    const validacao = validateSet(dadosDaSerie);
    if (!validacao.valid) return showToast(validacao.message);

    serie.concluida = true;
    serie.kg = validacao.values.kg;
    serie.reps = validacao.values.reps;
    serie.rir = validacao.values.rir ?? '';
    if (dadosDaSerie.usadoAnterior) showToast('Série concluída com os dados do último treino.', 'success');
    avisarSeRecordePessoal(rotina.exercicios[indexEx].nome, serie);
  }
  salvarRascunho({ force: true });
  abrirRotina(rotinaAbertaId);
  if (serie.concluida) iniciarDescanso(indexEx, indexSerie);
};

// ---------------------------------------------
// REQUISITO 2 & 3: SALVAMENTO COM RESET DE CHECKS E HISTÓRICO LIMPO PARA A PRÓXIMA SEMANA
// ---------------------------------------------
async function gravarSessao({ session, exerciciosLimpos, concluidoEm }) {
  const batch = writeBatch(db);
  batch.set(doc(collection(db, 'sessoes')), {
    ...session,
    iniciadaEm: session.iniciadaEm ? new Date(session.iniciadaEm) : serverTimestamp(),
    concluidoEm: concluidoEm ? new Date(concluidoEm) : serverTimestamp()
  });
  batch.update(doc(db, 'treinos', session.rotinaId), { exercicios: exerciciosLimpos, ultimoTreinoEm: serverTimestamp() });
  await batch.commit();
}

async function enviarTreinosPendentes() {
  if (!usuarioAtual || !navigator.onLine) return;
  const enviados = await flushPendingSessions(usuarioAtual.uid, gravarSessao);
  if (enviados) { showToast(`${plural(enviados, 'treino pendente enviado', 'treinos pendentes enviados')}.`, 'success'); carregarRotinasDoBanco(); }
}
window.addEventListener('online', enviarTreinosPendentes);

window.finalizarEConcluirTreino = async () => {
  if (finalizandoTreino) return;
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  if (!rotina || !rotina.exercicios) return;

  const totais = workoutTotals(rotina.exercicios);
  if (totais.completed === 0) return void btnVoltar?.click();
  if (totais.completed < totais.total) {
    const confirmar = await confirmAction({ title: 'Finalizar treino?', message: `${plural(totais.total - totais.completed, 'série ficará', 'séries ficarão')} como não realizada${totais.total - totais.completed === 1 ? '' : 's'}.`, confirmText: 'Finalizar assim' });
    if (!confirmar) return;
  }
  finalizandoTreino = true;
  const btnFinalizar = document.getElementById('btn-concluir-treino');
  if (btnFinalizar) { btnFinalizar.disabled = true; btnFinalizar.textContent = 'Salvando...'; }

  atualizarCronometro();
  const sessaoConcluida = completedWorkoutSnapshot(rotina.exercicios);
  const resumoVolume = totais.volume;
  const duracaoConcluida = tempoSegundos;
  const exerciciosLimpos = cleanRoutineExercises(rotina.exercicios);

  try {
    // A sessão é um registro imutável: rotinas podem mudar, o histórico não.
    const session = {
      userId: usuarioAtual.uid,
      rotinaId: rotinaAbertaId,
      nomeRotina: rotina.nome,
      exercicios: sessaoConcluida,
      volumeTotal: resumoVolume,
      duracaoSegundos: duracaoConcluida,
      checkinPreTreino,
      iniciadaEm: sessaoIniciadaEm ? sessaoIniciadaEm.toISOString() : null
    };
    if (navigator.onLine) await gravarSessao({ session, exerciciosLimpos, concluidoEm: null });
    else {
      // Sem internet o commit ficaria pendurado: guarda no aparelho e envia quando a conexão voltar.
      if (!queueSession({ session, exerciciosLimpos, concluidoEm: new Date().toISOString() })) throw new Error('Fila offline indisponível.');
      showToast('Sem conexão: treino salvo no aparelho e enviado quando a internet voltar.', 'success');
    }

    removeSessionItems(
      `mol-progress-cache-${usuarioAtual.uid}`,
      `mol-history-cache-${usuarioAtual.uid}`,
      `mol-profile-cache-${usuarioAtual.uid}`
    );
    rotina.exercicios = exerciciosLimpos;
    limparRascunho();
    pararCronometro();
    pararDescanso();
    mostrarResumoTreino({ series: totais.completed, volume: resumoVolume, exercicios: sessaoConcluida.filter(ex => ex.series?.some(serie => serie.concluida)).length, duracao: duracaoConcluida, exerciciosDetalhados: sessaoConcluida });

    esconderTudo();
    viewRotinas.classList.remove('hidden');
    carregarRotinasDoBanco();
  } catch (error) {
    console.error("Erro ao salvar treino:", error);
    showToast('Não foi possível concluir o treino.');
  } finally {
    finalizandoTreino = false;
    if (btnFinalizar) { btnFinalizar.disabled = false; btnFinalizar.textContent = 'Finalizar'; }
  }
};

window.adicionarSerie = async (indexEx) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  if (!rotina?.exercicios?.[indexEx]) return;
  if (rotina.exercicios[indexEx].series.length >= WORKOUT_STRUCTURE_LIMITS.setsPerExercise) return showToast(`Cada exercício pode ter até ${WORKOUT_STRUCTURE_LIMITS.setsPerExercise} séries.`);
  rotina.exercicios[indexEx].series.push({ tipo: 'N', kg: '', reps: '', concluida: false });

  try {
    await updateDoc(doc(db, "treinos", rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) });
    abrirRotina(rotinaAbertaId);
  } catch (error) { console.error(error); showToast('Não foi possível adicionar a série.'); await carregarRotinasDoBanco(); }
};

async function excluirSerie(indexEx, indexSerie) {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  if (!rotina?.exercicios?.[indexEx]?.series?.[indexSerie]) return;
  if (rotina.exercicios[indexEx].series.length === 1) return showToast('O exercício precisa manter ao menos uma série. Para removê-lo, use a lixeira do exercício.');
  if (!await confirmAction({ title: 'Excluir série?', message: 'Os dados preenchidos nesta série serão removidos.', confirmText: 'Excluir', danger: true })) return;
  rotina.exercicios[indexEx].series.splice(indexSerie, 1);

  try {
    await updateDoc(doc(db, "treinos", rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) });
    abrirRotina(rotinaAbertaId);
  } catch (error) { console.error(error); showToast('Não foi possível excluir a série.'); await carregarRotinasDoBanco(); }
};

window.moverExercicio = async (indexEx, direcao) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const destino = indexEx + direcao;
  if (!rotina || destino < 0 || destino >= rotina.exercicios.length) return;
  [rotina.exercicios[indexEx], rotina.exercicios[destino]] = [rotina.exercicios[destino], rotina.exercicios[indexEx]];
  try { await updateDoc(doc(db, 'treinos', rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) }); abrirRotina(rotinaAbertaId); }
  catch (error) { [rotina.exercicios[indexEx], rotina.exercicios[destino]] = [rotina.exercicios[destino], rotina.exercicios[indexEx]]; abrirRotina(rotinaAbertaId); console.error(error); showToast('Não foi possível reordenar o exercício.'); }
};

window.alternarSuperset = async (indexEx) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  if (!rotina?.exercicios?.[indexEx] || indexEx >= rotina.exercicios.length - 1) return;
  const anterior = rotina.exercicios[indexEx].supersetComProximo === true;
  rotina.exercicios[indexEx].supersetComProximo = !anterior;
  try { await updateDoc(doc(db, 'treinos', rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) }); abrirRotina(rotinaAbertaId); }
  catch (error) { rotina.exercicios[indexEx].supersetComProximo = anterior; abrirRotina(rotinaAbertaId); console.error(error); showToast('Não foi possível atualizar o superset.'); }
};

window.excluirExercicio = async (indexEx) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  if (!rotina?.exercicios?.[indexEx]) return;
  const routineId = rotinaAbertaId;
  const [removido] = rotina.exercicios.splice(indexEx, 1);

  try {
    await updateDoc(doc(db, "treinos", routineId), { exercicios: exerciciosParaPersistir(rotina) });
    abrirRotina(routineId);
    showUndoToast(`Exercício removido: ${removido.nome}.`, async () => {
      rotina.exercicios.splice(indexEx, 0, removido);
      try { await updateDoc(doc(db, 'treinos', routineId), { exercicios: exerciciosParaPersistir(rotina) }); if (rotinaAbertaId === routineId) abrirRotina(routineId); }
      catch (error) { rotina.exercicios.splice(indexEx, 1); console.error(error); showToast('Não foi possível desfazer.'); }
    });
  } catch (error) { console.error(error); showToast('Não foi possível excluir o exercício.'); await carregarRotinasDoBanco(); }
};

const modalTipoSerie = document.getElementById('modal-tipo-serie');
const modalTipoSerieContent = document.getElementById('modal-tipo-serie-content');
let editandoSerie = { ex: null, serie: null };
let focoAntesDoModal = null;
let modalTipoScrollY = 0;

function travarFundoModalTipo() {
  modalTipoScrollY = window.scrollY || document.documentElement.scrollTop || 0;
  document.body.classList.add('mol-modal-open');
  document.body.style.position = 'fixed';
  document.body.style.top = `-${modalTipoScrollY}px`;
  document.body.style.left = '0';
  document.body.style.right = '0';
  document.body.style.width = '100%';
}

function liberarFundoModalTipo() {
  document.body.classList.remove('mol-modal-open');
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.left = '';
  document.body.style.right = '';
  document.body.style.width = '';
  window.scrollTo(0, modalTipoScrollY);
}

function prepararCabecalhoModalTipo() {
  if (!modalTipoSerieContent || modalTipoSerieContent.querySelector('.series-type-sheet-header')) return;
  const title = modalTipoSerieContent.querySelector('#modal-tipo-serie-title');
  const eyebrow = title?.previousElementSibling;
  if (!title || !eyebrow) return;
  const header = document.createElement('div');
  header.className = 'series-type-sheet-header';
  const copy = document.createElement('div');
  copy.append(eyebrow, title);
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'series-type-close';
  close.dataset.closeSeriesType = 'true';
  close.setAttribute('aria-label', 'Fechar seleção de tipo');
  close.innerHTML = '<i data-lucide="x" class="h-5 w-5"></i>';
  header.append(copy, close);
  modalTipoSerieContent.prepend(header);
}

function fecharModalTipoSerie() {
  modalTipoSerie.classList.add('opacity-0');
  modalTipoSerieContent.classList.add('translate-y-full');
  setTimeout(() => {
    modalTipoSerie.classList.add('hidden');
    liberarFundoModalTipo();
    focoAntesDoModal?.focus();
  }, 300);
}

window.abrirModalTipoSerie = (indexEx, indexSerie) => {
  editandoSerie = { ex: indexEx, serie: indexSerie };
  focoAntesDoModal = document.activeElement;
  prepararCabecalhoModalTipo();
  travarFundoModalTipo();
  modalTipoSerie.classList.remove('hidden');
  setTimeout(() => {
    modalTipoSerie.classList.remove('opacity-0');
    modalTipoSerieContent.classList.remove('translate-y-full');
    modalTipoSerieContent.querySelector('[data-close-series-type]')?.focus();
    renderIcons(modalTipoSerieContent);
  }, 10);
}
window.excluirSerie = excluirSerie;

window.mudarTipoSerie = async (novoTipo) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const serie = rotina.exercicios[editandoSerie.ex].series[editandoSerie.serie];
  serie.tipo = novoTipo;
  serie.method = novoTipo === 'D' ? SET_METHODS.DROP_SET : SET_METHODS.NORMAL;
  serie.details = defaultMethodDetails(serie.method, serie);

  fecharModalTipoSerie();
  salvarRascunho({ force: true });

  if (treinoIniciado) {
    abrirRotina(rotinaAbertaId);
    return;
  }

  try {
    await updateDoc(doc(db, "treinos", rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) });
    abrirRotina(rotinaAbertaId);
  } catch (error) { console.error(error); showToast('Não foi possível alterar o tipo da série.'); await carregarRotinasDoBanco(); }
};

function instalarOpcoesContextuais() {
  const list = modalTipoSerieContent?.querySelector('.series-type-grid');
  const remove = modalTipoSerie?.querySelector('[data-remove-series]');
  if (!list || !remove || modalTipoSerie.querySelector('[data-series-method]')) return;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="series-type-divider"></div>
    <p class="series-type-label">Métodos contextuais</p>
    ${Object.entries(methodMeta).map(([method, meta]) => `<button type="button" data-series-method="${method}" class="series-type-option"><span class="set-type-badge ${meta.tone}">${meta.badge}</span><span><strong>${meta.label}</strong><small>${meta.description || 'Campos adaptados para este método.'}</small></span></button>`).join('')}
  `;
  [...wrapper.children].forEach(child => list.insertBefore(child, remove.previousElementSibling));
}

window.mudarMetodoSerie = async (method) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const serie = rotina?.exercicios?.[editandoSerie.ex]?.series?.[editandoSerie.serie];
  if (!serie || !methodMeta[method]) return;
  serie.tipo = method === SET_METHODS.DROP_SET ? 'D' : 'N';
  serie.method = method;
  serie.details = defaultMethodDetails(method, serie);
  syncSetLegacyFields(serie);
  fecharModalTipoSerie();
  salvarRascunho({ force: true });
  if (treinoIniciado) {
    abrirRotina(rotinaAbertaId);
    window.abrirEditorMetodoSerie(editandoSerie.ex, editandoSerie.serie);
    return;
  }
  try {
    await updateDoc(doc(db, "treinos", rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) });
    abrirRotina(rotinaAbertaId);
    window.abrirEditorMetodoSerie(editandoSerie.ex, editandoSerie.serie);
  } catch (error) { console.error(error); showToast('Não foi possível alterar o método da série.'); await carregarRotinasDoBanco(); }
};

function numberField(name, label, value, attrs = '') {
  return `<label class="text-[10px] font-bold uppercase tracking-wider text-gray-500">${label}<input name="${name}" value="${/kg$/i.test(name) ? toDisplayWeight(value ?? '') : value ?? ''}" type="number" inputmode="decimal" ${attrs} class="mt-1 min-h-12 w-full rounded-xl mol-field px-3 text-sm font-bold text-white outline-none focus:border-neon"></label>`;
}

function valuesFromForm(form, names) {
  return Object.fromEntries(names.map(name => { const value = form.elements[name]?.value?.trim() ?? ''; return [name, /kg$/i.test(name) ? String(fromDisplayWeight(value)) : value]; }));
}

window.abrirEditorMetodoSerie = (indexEx, indexSerie) => {
  const rotina = rotinasReais.find(r => r.id === rotinaAbertaId);
  const exercicio = rotina?.exercicios?.[indexEx];
  const serie = exercicio?.series?.[indexSerie];
  if (!serie) return;
  const method = setMethod(serie);
  const meta = methodMeta[method];
  if (!meta) return;
  const details = { ...defaultMethodDetails(method, serie), ...(serie.details || {}) };
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 z-[210] flex items-end bg-black/70 p-0';
  modal.innerHTML = `<form role="dialog" aria-modal="true" aria-labelledby="method-editor-title" class="mx-auto w-full max-w-md rounded-t-3xl mol-dialog-surface p-6 animate-slide-up" data-method-form><div class="mx-auto mb-5 h-1.5 w-11 rounded-full bg-white/20"></div><p class="text-xs font-bold uppercase tracking-wider text-neon">${meta.label}</p><h2 id="method-editor-title" class="mt-1 text-xl font-extrabold">${escapeHTML(exercicio.nome)}</h2><div data-method-fields class="mt-5 space-y-4"></div><label class="mt-4 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Observação<textarea name="note" maxlength="240" class="mt-1 min-h-20 w-full rounded-xl mol-field p-3 text-sm text-white outline-none focus:border-neon">${escapeHTML(details.note || '')}</textarea></label><div class="mt-6 grid grid-cols-2 gap-3"><button type="button" data-close class="min-h-12 rounded-2xl mol-soft text-sm font-bold text-gray-300">Fechar</button><button type="submit" class="min-h-12 rounded-2xl bg-neon text-sm font-bold text-black">Salvar</button></div></form>`;
  const fields = modal.querySelector('[data-method-fields]');
  if (method === SET_METHODS.DROP_SET) fields.innerHTML = `<section class="rounded-2xl mol-soft p-4"><p class="mb-3 text-xs font-bold uppercase tracking-wider text-neon">Série principal</p><div class="grid grid-cols-2 gap-2">${numberField('primaryKg', 'Carga inicial', details.primary?.kg, 'min="0" step="any"')}${numberField('primaryReps', 'Reps', details.primary?.reps, 'min="1" max="1000" step="1"')}</div></section><section class="rounded-2xl mol-soft p-4"><p class="mb-3 text-xs font-bold uppercase tracking-wider text-neon">Drops</p><div class="space-y-2">${[0,1,2].map(i => `<div class="grid grid-cols-2 gap-2">${numberField(`dropKg${i}`, `Drop ${i + 1} (${weightUnit()})`, details.drops?.[i]?.kg, 'min="0" step="any"')}${numberField(`dropReps${i}`, 'Reps', details.drops?.[i]?.reps, 'min="1" max="1000" step="1"')}</div>`).join('')}</div>${numberField('restSeconds', 'Descanso entre drops (s)', details.restSeconds ?? 0, 'min="0" max="3600" step="5"')}</section>`;
  if (method === SET_METHODS.REST_PAUSE || method === SET_METHODS.CLUSTER) fields.innerHTML = `<section class="rounded-2xl mol-soft p-4"><div class="grid grid-cols-2 gap-2">${numberField('kg', 'Carga', details.kg, 'min="0" step="any"')}${numberField('restSeconds', 'Descanso (s)', details.restSeconds, 'min="0" max="3600" step="5"')}</div><p class="mb-2 mt-4 text-xs font-bold uppercase tracking-wider text-neon">Blocos</p><div class="grid grid-cols-4 gap-2">${[0,1,2,3,4,5].map(i => numberField(`block${i}`, `${i + 1}`, details.blocks?.[i], 'min="1" max="1000" step="1"')).join('')}</div></section>`;
  if (method === SET_METHODS.MYO_REPS) fields.innerHTML = `<section class="rounded-2xl mol-soft p-4"><p class="mb-3 text-xs font-bold uppercase tracking-wider text-neon">Série de ativação</p><div class="grid grid-cols-2 gap-2">${numberField('activationKg', 'Carga', details.activation?.kg, 'min="0" step="any"')}${numberField('activationReps', 'Reps', details.activation?.reps, 'min="1" max="1000" step="1"')}</div>${numberField('restSeconds', 'Descanso (s)', details.restSeconds, 'min="0" max="3600" step="5"')}</section><section class="rounded-2xl mol-soft p-4"><p class="mb-3 text-xs font-bold uppercase tracking-wider text-neon">Mini-séries</p><div class="grid grid-cols-4 gap-2">${[0,1,2,3,4,5].map(i => numberField(`mini${i}`, `+${i + 1}`, details.miniSets?.[i], 'min="1" max="1000" step="1"')).join('')}</div></section>`;
  if (method === SET_METHODS.ISOMETRIC) fields.innerHTML = `<section class="rounded-2xl mol-soft p-4"><div class="grid grid-cols-3 gap-2">${numberField('kg', 'Carga', details.kg, 'min="0" step="any"')}${numberField('reps', 'Reps', details.reps, 'min="1" max="1000" step="1"')}${numberField('holdSeconds', 'Isometria (s)', details.holdSeconds, 'min="1" max="3600" step="1"')}</div></section>`;
  document.body.appendChild(modal);
  modal.querySelector('[data-close]').onclick = () => modal.remove();
  modal.addEventListener('click', event => { if (event.target === modal) modal.remove(); });
  modal.querySelector('form').onsubmit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const note = form.elements.note?.value?.trim().slice(0, 240) || '';
    if (method === SET_METHODS.DROP_SET) {
      const values = valuesFromForm(form, ['primaryKg', 'primaryReps', 'restSeconds', 'dropKg0', 'dropReps0', 'dropKg1', 'dropReps1', 'dropKg2', 'dropReps2']);
      serie.details = { primary: { kg: values.primaryKg, reps: values.primaryReps }, drops: [0,1,2].map(i => ({ kg: values[`dropKg${i}`], reps: values[`dropReps${i}`] })).filter(item => item.kg || item.reps), restSeconds: values.restSeconds || 0, note };
    } else if (method === SET_METHODS.REST_PAUSE || method === SET_METHODS.CLUSTER) {
      const values = valuesFromForm(form, ['kg', 'restSeconds', ...[0,1,2,3,4,5].map(i => `block${i}`)]);
      serie.details = { kg: values.kg, blocks: [0,1,2,3,4,5].map(i => values[`block${i}`]).filter(Boolean), restSeconds: values.restSeconds || (method === SET_METHODS.REST_PAUSE ? 20 : 15), note };
    } else if (method === SET_METHODS.MYO_REPS) {
      const values = valuesFromForm(form, ['activationKg', 'activationReps', 'restSeconds', ...[0,1,2,3,4,5].map(i => `mini${i}`)]);
      serie.details = { activation: { kg: values.activationKg, reps: values.activationReps }, miniSets: [0,1,2,3,4,5].map(i => values[`mini${i}`]).filter(Boolean), restSeconds: values.restSeconds || 15, note };
    } else if (method === SET_METHODS.ISOMETRIC) {
      const values = valuesFromForm(form, ['kg', 'reps', 'holdSeconds']);
      serie.details = { kg: values.kg, reps: values.reps, holdSeconds: values.holdSeconds, note };
    }
    const validacao = validateContextualSet(serie);
    if (!validacao.valid) return showToast(validacao.message);
    serie.details = validacao.values.details;
    syncSetLegacyFields(serie);
    salvarRascunho({ force: true });
    try { await updateDoc(doc(db, "treinos", rotinaAbertaId), { exercicios: exerciciosParaPersistir(rotina) }); modal.remove(); abrirRotina(rotinaAbertaId); showToast('Método salvo.', 'success'); }
    catch (error) { console.error(error); showToast('Não foi possível salvar o método.'); }
  };
  renderIcons(modal);
};

window.removerSerieAberta = () => {
  excluirSerie(editandoSerie.ex, editandoSerie.serie);
  fecharModalTipoSerie();
};

instalarOpcoesContextuais();
modalTipoSerie.querySelectorAll('[data-series-type]').forEach(button => button.addEventListener('click', () => window.mudarTipoSerie(button.dataset.seriesType)));
modalTipoSerie.querySelectorAll('[data-series-method]').forEach(button => button.addEventListener('click', () => window.mudarMetodoSerie(button.dataset.seriesMethod)));
modalTipoSerie.querySelector('[data-remove-series]')?.addEventListener('click', () => window.removerSerieAberta());

modalTipoSerie.addEventListener('click', (e) => {
  if (e.target === modalTipoSerie || e.target.closest('[data-close-series-type]')) {
    fecharModalTipoSerie();
  }
});

modalTipoSerie.addEventListener('touchmove', event => {
  if (!event.target.closest('#modal-tipo-serie-content')) event.preventDefault();
}, { passive: false });

modalTipoSerie.addEventListener('keydown', event => {
  if (event.key === 'Escape') { event.preventDefault(); fecharModalTipoSerie(); return; }
  if (event.key !== 'Tab') return;
  const controls = [...modalTipoSerie.querySelectorAll('button:not(:disabled)')];
  const first = controls[0]; const last = controls.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});

window.addEventListener('load', () => renderIcons(), { once: true });
