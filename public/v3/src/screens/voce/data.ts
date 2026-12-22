// Leituras de Você (Histórico, Progresso, Evolução, Perfil): mesmas coleções e caches do app atual.
import { locale } from '../../../../js/utils/language-preference.js';
import { collection, doc, getCountFromServer, getDoc, getDocsFromServer, query, where } from 'firebase/firestore';
import { getDb } from '../../../../js/config/firebase-config.js';
import { withTimeout } from '../../../../js/utils/timeout.js';
import { getSessionItem, removeSessionItems, setSessionItem } from '../../../../js/utils/storage.js';
import { sortSessionsNewest } from '../../../../js/modules/history-analytics.js';

// Documento do Firestore, lido pelos módulos js/ já testados.
export type Doc = Record<string, any> & { id: string };

const TTL = 5 * 60 * 1000;
const historyKey = (uid: string) => `mol-history-cache-${uid}`;
const profileKey = (uid: string) => `mol-profile-cache-${uid}`;

function safeJSON<T>(value: string | null, fallback: T): T {
  try { return value ? JSON.parse(value) : fallback; } catch { return fallback; }
}

/** Sessões do cache da aba (5 min), para a tela abrir na hora. */
export function cachedSessions(uid: string): Doc[] | null {
  const value = safeJSON<{ updatedAt?: number; sessions?: Doc[] } | null>(getSessionItem(historyKey(uid)), null);
  return value && Date.now() - Number(value.updatedAt) < TTL && Array.isArray(value.sessions) ? sortSessionsNewest(value.sessions) : null;
}

// Mesma leitura para Hoje, Treino, Dieta e Você: trocar de tela não relê todo o histórico do banco (5 min).
// Quem grava treino, peso ou perfil chama clearCaches, e a próxima leitura vem do banco.
let memo = { uid: '', reads: {} as Record<string, { at: number; docs: Promise<Doc[]> } | undefined> };
function recent(uid: string, name: string, read: (uid: string) => Promise<Doc[]>) {
  if (memo.uid !== uid) memo = { uid, reads: {} };
  const known = memo.reads[name];
  if (known && Date.now() - known.at < TTL) return known.docs;
  const entry = { at: Date.now(), docs: read(uid) };
  memo.reads[name] = entry;
  entry.docs.catch(() => { if (memo.reads[name] === entry) delete memo.reads[name]; });
  return entry.docs;
}
export const recentSessions = (uid: string) => recent(uid, 'sessions', fetchSessions);
export const recentWeights = (uid: string) => recent(uid, 'weights', fetchWeights);

// getDocsFromServer: sem internet dá erro; getDocs devolveria lista vazia e apagaria o cache bom.
export async function fetchSessions(uid: string): Promise<Doc[]> {
  const snapshot = await withTimeout(getDocsFromServer(query(collection(await getDb(), 'sessoes'), where('userId', '==', uid))), 'O histórico');
  const sessions: Doc[] = sortSessionsNewest(snapshot.docs.map((item: { id: string; data: () => object }) => ({ id: item.id, ...item.data() })));
  setSessionItem(historyKey(uid), JSON.stringify({ updatedAt: Date.now(), sessions }));
  return sessions;
}

export async function fetchWeights(uid: string): Promise<Doc[]> {
  const snapshot = await withTimeout(getDocsFromServer(query(collection(await getDb(), 'pesos'), where('userId', '==', uid))), 'Os pesos');
  return snapshot.docs.map((item: { id: string; data: () => object }) => ({ id: item.id, ...item.data() }));
}

export const cachedProfile = (uid: string): Record<string, any> => safeJSON(getSessionItem(profileKey(uid)), {});

export async function fetchProfile(uid: string) {
  const snapshot = await withTimeout(getDoc(doc(await getDb(), 'users', uid)), 'O perfil');
  const profile = snapshot.data() || {};
  setSessionItem(profileKey(uid), JSON.stringify(profile));
  return profile;
}

export async function countSessions(uid: string) {
  const snapshot = await withTimeout(getCountFromServer(query(collection(await getDb(), 'sessoes'), where('userId', '==', uid))), 'As conquistas');
  return snapshot.data().count;
}

/** Depois de gravar algo, as outras telas leem de novo do Firestore. */
export function clearCaches(uid: string) {
  memo.reads = {};
  removeSessionItems(`mol-today-cache-${uid}`, historyKey(uid), profileKey(uid), `mol-progress-cache-${uid}`, `mol-evolution-cache-${uid}`, `mol-profile-dashboard-${uid}`);
}

export function formatDuration(seconds: unknown) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  if (!total) return '';
  if (total < 60) return `${total}s`;
  const minutes = Math.round(total / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h${minutes % 60 ? ` ${minutes % 60}min` : ''}`;
}

export const shortDate = (date: Date | null | undefined) => (date ? date.toLocaleDateString(locale(), { day: '2-digit', month: 'short' }) : '');
