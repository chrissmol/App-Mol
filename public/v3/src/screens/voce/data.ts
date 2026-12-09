// Leituras de Você (Histórico, Progresso, Evolução, Perfil): mesmas coleções e caches do app atual.
import { collection, doc, getCountFromServer, getDoc, getDocs, query, where } from 'firebase/firestore';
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

export async function fetchSessions(uid: string): Promise<Doc[]> {
  const snapshot = await withTimeout(getDocs(query(collection(await getDb(), 'sessoes'), where('userId', '==', uid))), 'O histórico');
  const sessions: Doc[] = sortSessionsNewest(snapshot.docs.map((item: { id: string; data: () => object }) => ({ id: item.id, ...item.data() })));
  setSessionItem(historyKey(uid), JSON.stringify({ updatedAt: Date.now(), sessions }));
  return sessions;
}

export async function fetchWeights(uid: string): Promise<Doc[]> {
  const snapshot = await withTimeout(getDocs(query(collection(await getDb(), 'pesos'), where('userId', '==', uid))), 'Os pesos');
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
  removeSessionItems(historyKey(uid), profileKey(uid), `mol-progress-cache-${uid}`, `mol-evolution-cache-${uid}`, `mol-profile-dashboard-${uid}`);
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

export const shortDate = (date: Date | null | undefined) => (date ? date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : '');
