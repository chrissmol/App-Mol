// Gravação do diário por diferença: lê o dia na conta, aplica o que mudou aqui e grava.
// A mudança fica no aparelho até a conta confirmar, então sem internet nada se perde.
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDb } from '../config/firebase-config.js';
import { applyDiaryChange, dayKey, diaryChange, diaryDocId, normalizeDiary } from '../modules/food-diary.js';
import { getLocalItem, setLocalItem } from './storage.js';
import { withTimeout } from './timeout.js';

const storeKey = uid => `mol-diary-pending-${uid}`;
function read(uid) {
  try { const list = JSON.parse(getLocalItem(storeKey(uid)) || '[]'); return Array.isArray(list) ? list : []; }
  catch { return []; }
}
const drop = (uid, done) => setLocalItem(storeKey(uid), JSON.stringify(read(uid).filter(item => !done.some(entry => entry.id === item.id))));

export const hasPendingDiary = uid => read(uid).length > 0;
/** Diário do dia com o que ainda não chegou na conta. */
export const withPendingDiary = (uid, day, diary) => read(uid).filter(item => item.day === day).reduce((current, item) => applyDiaryChange(current, item.change), normalizeDiary(diary));

async function send(uid) {
  let result = null;
  for (const day of new Set(read(uid).map(item => item.day))) {
    if (!navigator.onLine) throw new Error('Sem internet.');
    const reference = doc(await getDb(), 'diario', diaryDocId(uid, day));
    const snapshot = await withTimeout(getDoc(reference), 'O diário');
    const mine = read(uid).filter(item => item.day === day);
    const diary = mine.reduce((current, item) => applyDiaryChange(current, item.change), normalizeDiary(snapshot.data()));
    try { await setDoc(reference, { userId: uid, data: day, ...diary, atualizadoEm: serverTimestamp() }); }
    catch (error) { if (error?.code === 'permission-denied') drop(uid, mine); throw error; }
    drop(uid, mine);
    if (day === dayKey()) result = diary;
  }
  return result;
}

let chain = Promise.resolve(null);
/** Envia o que está guardado, uma gravação por vez; devolve o diário de hoje como ficou na conta (ou null). */
export function flushDiary(uid) {
  chain = chain.catch(() => null).then(() => send(uid));
  return chain;
}

/** Registra no diário de hoje o que mudou de `before` para `after`. `saved: false` = guardado no aparelho para enviar depois. */
export async function recordDiaryChange(uid, before, after) {
  const entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, day: dayKey(), change: diaryChange(before, after) };
  const kept = setLocalItem(storeKey(uid), JSON.stringify([...read(uid), entry]));
  if (!kept) throw new Error('Armazenamento do aparelho indisponível.');
  try { return { saved: true, diary: await withTimeout(flushDiary(uid), 'O diário') }; }
  catch (error) {
    if (error?.code === 'permission-denied') throw error;
    return { saved: false, diary: null };
  }
}
