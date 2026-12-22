import { getLocalItem, setLocalItem } from './storage.js';

const KEY = 'mol-pending-sessions';
const running = new Map();

export const newSessionId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function read() {
  try { const list = JSON.parse(getLocalItem(KEY) || '[]'); return Array.isArray(list) ? list : []; }
  catch { return []; }
}
const write = list => setLocalItem(KEY, JSON.stringify(list));

export function pendingSessions(uid) {
  return read().filter(item => item?.session?.userId === uid);
}

/** O `id` é o do documento em sessoes: reenviar o mesmo treino não duplica o histórico. */
export function queueSession(entry) {
  return write([...read(), { id: newSessionId(), ...entry }]);
}

async function flush(uid, send) {
  // Treinos guardados por versões antigas não tinham id.
  if (pendingSessions(uid).some(item => !item.id)) write(read().map(item => (item?.id ? item : { id: newSessionId(), ...item })));
  let sent = 0;
  for (const entry of pendingSessions(uid)) {
    try { await send(entry); } catch { continue; }
    // Lê a fila de novo: outro treino pode ter entrado durante o envio.
    write(read().filter(item => item?.id !== entry.id));
    sent += 1;
  }
  return sent;
}

/** Envia cada treino guardado com `send(entry)`; o que falhar continua na fila. Um envio por vez. */
export async function flushPendingSessions(uid, send) {
  if (running.has(uid)) { await running.get(uid); return 0; }
  const task = flush(uid, send).finally(() => running.delete(uid));
  running.set(uid, task);
  return task;
}
