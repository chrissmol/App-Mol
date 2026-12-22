// Inscrição deste aparelho no servidor de lembretes (workers/lembretes), para o aviso sair com o Mol fechado.
import brand from '@brand';
import { getLocalItem, removeLocalItems, setLocalItem } from './storage.js';
import { withTimeout } from './timeout.js';

const SERVER = brand.remindersUrl;
// O último estado aceito pelo servidor, por conta: só manda de novo quando algo muda.
const KEY = 'mol-push-state';
const RETRY_MS = 10 * 60 * 1000;
let retryAt = 0;

const savedState = () => { try { return JSON.parse(getLocalItem(KEY) || 'null'); } catch { return null; } };
/** O servidor já tem a agenda desta conta para este aparelho. */
export const pushActive = uid => savedState()?.uid === uid;

const registrationOf = () => navigator.serviceWorker?.getRegistration?.();

async function call(path, options) {
  const response = await fetch(`${SERVER}${path}`, { ...options, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`servidor de lembretes respondeu ${response.status}`);
  return response.json();
}

// keepalive: o pedido termina mesmo se o Mol for fechado no meio.
const send = async (user, body) => call('/lembretes', {
  method: 'PUT', keepalive: true,
  headers: { Authorization: `Bearer ${await user.getIdToken()}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

async function subscribe(registration) {
  const current = await registration.pushManager.getSubscription();
  if (current) return current;
  const { chave } = await call('/chave');
  return registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chave });
}

// O push do navegador pode não responder nunca (visto no app instalado do iPhone simulado): sem teto, o app
// ficava esperando e não avisava nem com o Mol aberto.
const answered = promise => withTimeout(promise, 'pushManager');

async function unsubscribe() {
  try { await answered((async () => (await (await registrationOf())?.pushManager?.getSubscription())?.unsubscribe())()); }
  catch (error) { console.warn('Inscrição de avisos não removida:', error.message); }
}

/** Sair da conta: tira este aparelho dos avisos sem precisar de internet; o servidor descobre no próximo envio e apaga. */
export async function dropPush() {
  removeLocalItems(KEY);
  await unsubscribe();
}

/** Lembretes desligados ou conta excluída: apaga do servidor a agenda e todos os aparelhos da conta. Lança se não conseguir. */
export async function forgetPush(user) {
  if (!SERVER) return;
  // Primeiro neste aparelho: sem internet ele para de avisar na hora, e o servidor fica para a próxima tentativa.
  await unsubscribe();
  await send(user, { enabled: false });
  removeLocalItems(KEY);
}

/**
 * Deixa o servidor igual a este aparelho. `schedule` null = lembretes desligados: apaga tudo da conta lá.
 * Falha não interrompe o app: tenta de novo em 10 minutos e, até lá, vale o aviso com o Mol aberto.
 */
export async function syncPush(user, schedule) {
  if (!SERVER || (!schedule && !pushActive(user.uid))) return;
  if (Date.now() < retryAt) return;
  try {
    if (!schedule) return await forgetPush(user);
    const registration = await registrationOf();
    // Sem service worker ativo ou sem push (TV, navegador antigo): fica o aviso com o Mol aberto.
    if (!registration?.active || !registration.pushManager) return;
    const subscription = (await answered(subscribe(registration))).toJSON();
    const state = JSON.stringify({ uid: user.uid, endpoint: subscription.endpoint, schedule });
    if (state === getLocalItem(KEY)) return;
    await send(user, { schedule, subscription: { endpoint: subscription.endpoint, keys: subscription.keys } });
    setLocalItem(KEY, state);
  } catch (error) {
    retryAt = Date.now() + RETRY_MS;
    console.warn('Lembretes com o Mol fechado indisponíveis:', error.message);
  }
}
