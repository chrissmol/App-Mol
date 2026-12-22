import { tr } from './language-preference.js';
import { getPet, petImageSrc } from './pet.js';
import { auth, getDb } from '../config/firebase-config.js';
import { withTimeout } from './timeout.js';
import { getLocalItem, setLocalItem } from './storage.js';
import { getStoredAppModules } from './app-modules.js';
import { activeWorkoutFrom } from './active-workout.js';
const KEY = 'mol-reminders';
const COLLECTION = 'lembretes';
// Mesmo caminho fixo da logo nas páginas, para a marca poder trocá-la (brands/<marca>/public).
const notificationIcon = '/assets/mol-mark.svg';
const defaults = { enabled: false, workoutTime: '18:00', mealTime: '12:00' };
const sentInMemory = new Map();

export function normalizeReminderPreferences(value = {}) {
  const validTime = (time, fallback) => {
    const match = /^(\d{2}):(\d{2})$/.exec(String(time || ''));
    if (!match) return fallback;
    const hours = Number(match[1]); const minutes = Number(match[2]);
    return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59 ? `${match[1]}:${match[2]}` : fallback;
  };
  return {
    enabled: value.enabled === true,
    workoutTime: validTime(value.workoutTime, defaults.workoutTime),
    mealTime: validTime(value.mealTime, defaults.mealTime)
  };
}

export function getReminderPreferences() {
  try {
    return normalizeReminderPreferences(JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch { return { ...defaults }; }
}

export function saveReminderPreferences(prefs) {
  try {
    const saved = normalizeReminderPreferences({ ...getReminderPreferences(), ...prefs });
    localStorage.setItem(KEY, JSON.stringify(saved));
    pushReminderPreferences(saved);
    return true;
  } catch (error) {
    console.warn('Preferências de lembretes não armazenadas:', error.message);
    return false;
  }
}

// Espelho em lembretes/{uid} para os horários valerem em qualquer aparelho; a permissão de notificação continua por aparelho.
function pushReminderPreferences(value) {
  const user = auth.currentUser;
  if (!user) return;
  void Promise.all([getDb(), import('firebase/firestore')])
    .then(([db, { doc, setDoc }]) => setDoc(doc(db, COLLECTION, user.uid), { userId: user.uid, ...value }))
    .catch(error => console.warn('Lembretes não sincronizados:', error.message));
}

export async function syncRemindersForUser(user) {
  if (!user) return getReminderPreferences();
  const { doc, getDoc } = await import('firebase/firestore');
  const snapshot = await withTimeout(getDoc(doc(await getDb(), COLLECTION, user.uid)), 'Os lembretes');
  const remote = snapshot.exists() && snapshot.data();
  if (!remote) { pushReminderPreferences(getReminderPreferences()); return getReminderPreferences(); }
  const saved = normalizeReminderPreferences(remote);
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* sem armazenamento: vale só nesta sessão */ }
  return saved;
}

/** @param {string} title @param {string} body @param {{ petState?: string, vibrate?: number[], autoCloseMs?: number, url?: string, tag?: string }} [options] Com pet, o ícone é ele no estado do lembrete. Sem url, tocar no aviso só traz o Mol para a frente. */
export async function notify(title, body, { petState, vibrate, autoCloseMs, url, tag = `mol-${title}` } = {}) {
  if (!('Notification' in window)) throw new Error('Este navegador não oferece notificações.');
  if (Notification.permission !== 'granted') throw new Error('Permissão de notificações não concedida.');
  title = tr(title);
  const pet = getPet();
  const icon = petState && pet.id !== 'nenhum' ? new URL(petImageSrc(pet, petState), location.origin).href : notificationIcon;
  const options = { body: tr(body), icon, tag, renotify: false, data: { url }, ...(vibrate && { vibrate }) };
  const registration = await navigator.serviceWorker?.getRegistration?.().catch(() => null);
  if (registration?.showNotification) {
    // Um aviso por vez: some o anterior do Mol antes de mostrar o novo (iPhone empilhava um por série).
    (await registration.getNotifications?.() ?? []).forEach((n) => n.close());
    await registration.showNotification(title, options);
    // Some sozinho: no celular, fecha o aviso depois do prazo ou assim que o app volta à tela.
    if (autoCloseMs) {
      const close = async () => (await registration.getNotifications({ tag: options.tag })).forEach((n) => n.close());
      setTimeout(() => close().catch(() => {}), autoCloseMs);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) close().catch(() => {}); }, { once: true });
    }
    return;
  }
  try { new Notification(title, options); }
  catch { throw new Error('Instale o Mol para usar notificações neste dispositivo.'); }
}

export async function requestReminderPermission() {
  if (!('Notification' in window)) throw new Error('Este navegador n\u00e3o oferece notificações.');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Permiss\u00e3o de notificações n\u00e3o concedida.');
  return permission;
}

export async function sendTestReminder() {
  if (!('Notification' in window)) throw new Error('Este navegador não oferece notificações.');
  if (Notification.permission !== 'granted') await requestReminderPermission();
  await notify('Mol', 'Lembretes ativados. Seu pr\u00f3ximo aviso aparecer\u00e1 no hor\u00e1rio escolhido.');
}

const WINDOW_MINUTES = 60;
const dayStamp = now => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

// Janela de 1 h, não o minuto exato: em segundo plano o navegador atrasa o relógio e o aviso do dia se perdia.
function inWindow(time, now) {
  const [hours, minutes] = String(time || '').split(':').map(Number);
  const late = now.getHours() * 60 + now.getMinutes() - (hours * 60 + minutes);
  return late >= 0 && late < WINDOW_MINUTES;
}

/**
 * Lembretes que devem sair agora. Com rotinas marcadas na semana, o de treino só sai nos dias delas (e no horário delas, se houver).
 * @param {{ workoutTime: string, mealTime: string }} prefs
 * @param {{ now?: Date, modules?: Record<string, boolean>, routines?: any[], training?: boolean, sent?: string[] }} [context] sent: tipos já resolvidos hoje.
 * @returns {{ type: 'workout' | 'meal', routine?: string }[]}
 */
export function dueReminders(prefs, { now = new Date(), modules = {}, routines = [], training = false, sent = [] } = {}) {
  /** @type {{ type: 'workout' | 'meal', routine?: string }[]} */
  const list = [];
  if (modules.treino !== false && !training && !sent.includes('workout')) {
    const planned = routines.filter(item => item?.diasSemana?.length);
    const today = planned.filter(item => item.diasSemana.includes(now.getDay()));
    const routine = today.find(item => inWindow(item.horario || prefs.workoutTime, now));
    if (routine) list.push({ type: 'workout', routine: routine.nome });
    else if (!planned.length && inWindow(prefs.workoutTime, now)) list.push({ type: 'workout' });
  }
  if (modules.dieta !== false && !sent.includes('meal') && inWindow(prefs.mealTime, now)) list.push({ type: 'meal' });
  return list;
}

function sentToday(type, now) {
  const today = dayStamp(now);
  return sentInMemory.get(type) === today || getLocalItem(`mol-reminder-${type}`) === today;
}

function markSent(type, now) {
  sentInMemory.set(type, dayStamp(now));
  setLocalItem(`mol-reminder-${type}`, dayStamp(now));
}

/** Treino concluído: o lembrete de treino de hoje não precisa mais sair. */
export const skipWorkoutReminderToday = () => markSent('workout', new Date());

function savedRoutines(uid) {
  try { const { routines } = JSON.parse(getLocalItem(`mol-workout-routines-${uid}`) || '{}'); return Array.isArray(routines) ? routines : []; }
  catch { return []; }
}

export function startReminderMonitor() {
  if (window.__molReminderMonitor) return;
  window.__molReminderMonitor = true;
  let checking = false;
  const check = async () => {
    const uid = auth.currentUser?.uid;
    if (checking || !uid) return;
    const prefs = getReminderPreferences();
    if (!prefs.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
    checking = true;
    const now = new Date();
    try {
      const pet = getPet();
      const reminders = dueReminders(prefs, {
        now, modules: getStoredAppModules(uid), routines: savedRoutines(uid),
        training: Boolean(activeWorkoutFrom(getLocalItem(`mol-workout-draft-${uid}`))),
        sent: ['workout', 'meal'].filter(type => sentToday(type, now)),
      });
      for (const { type, routine } of reminders) {
        if (type === 'workout') await notify(pet.id === 'nenhum' ? 'Hora de treinar' : pet.name, `${routine ? `Hoje é ${routine}. ` : ''}${pet.lines.workoutReminder}`, { petState: 'pronto', url: '/v3/#/treino', tag: 'mol-treino' });
        else await notify(pet.id === 'nenhum' ? 'Hora da refeição' : pet.name, pet.lines.mealReminder, { petState: 'refeicao', url: '/v3/#/dieta', tag: 'mol-refeicao' });
        markSent(type, now);
      }
    } catch (error) { console.warn('Lembrete não enviado:', error.message); }
    finally { checking = false; }
  };
  void check();
  window.setInterval(() => void check(), 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void check(); });
}
