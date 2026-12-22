// Ações de conta e de aparelho usadas pelo app atual (Configurações) e pelo Mol novo (/v3 Ajustes).
import { EmailAuthProvider, reauthenticateWithCredential, reauthenticateWithPopup } from 'firebase/auth';
import { collection, doc, getDoc, getDocsFromServer, query, where, writeBatch } from 'firebase/firestore';
import { googleProvider } from '../config/firebase-config.js';
import { forgetPush } from '../utils/push.js';
import { removeLocalItemsWithPrefix } from '../utils/storage.js';

const USER_COLLECTIONS = ['treinos', 'sessoes', 'pesos', 'diario'];
// Um documento por pessoa, com o uid como id.
const USER_DOCUMENTS = ['lembretes', 'treinoRascunho', 'assistenteConversa', 'presence', 'users'];
// getDocsFromServer: sem conexão o getDocs devolve lista vazia sem erro, e a exportação sairia sem os dados.
const userDocs = (db, uid) => Promise.all([
  ...USER_COLLECTIONS.map(name => getDocsFromServer(query(collection(db, name), where('userId', '==', uid)))),
  getDocsFromServer(collection(db, 'users', uid, 'customFoods'))
]);

export async function deleteUserData(db, user) {
  const dietReference = doc(db, 'dietas', user.uid);
  // Todas as leituras terminam antes da primeira exclusão, evitando apagar só parte dos dados por falha de consulta.
  const [snapshots, diet] = await Promise.all([
    userDocs(db, user.uid),
    getDoc(dietReference)
  ]);
  for (const snapshot of snapshots) {
    for (let index = 0; index < snapshot.docs.length; index += 450) {
      const batch = writeBatch(db);
      snapshot.docs.slice(index, index + 450).forEach(item => batch.delete(item.ref));
      await batch.commit();
    }
  }
  const finalBatch = writeBatch(db);
  if (diet.exists()) finalBatch.delete(dietReference);
  USER_DOCUMENTS.forEach(name => finalBatch.delete(doc(db, name, user.uid)));
  await finalBatch.commit();
  // Servidor fora do ar não pode impedir a exclusão da conta.
  await forgetPush(user).catch(error => console.warn('Lembretes não apagados do servidor:', error.message));
}

export async function exportUserData(db, user) {
  const [collections, profile, diet] = await Promise.all([
    userDocs(db, user.uid),
    getDoc(doc(db, 'users', user.uid)),
    getDoc(doc(db, 'dietas', user.uid))
  ]);
  const toDocs = snapshot => snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
  const payload = {
    exportadoEm: new Date().toISOString(),
    conta: { uid: user.uid, email: user.email },
    perfil: profile.exists() ? profile.data() : null,
    dieta: diet.exists() ? diet.data() : null,
    treinos: toDocs(collections[0]),
    sessoes: toDocs(collections[1]),
    pesos: toDocs(collections[2]),
    diario: toDocs(collections[3]),
    alimentosProprios: toDocs(collections[4])
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `mol-dados-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** askPassword: () => Promise<string>; vazio cancela. */
export async function reauthenticate(user, askPassword) {
  if (user.providerData.some(provider => provider.providerId === 'google.com')) {
    await reauthenticateWithPopup(user, googleProvider);
    return;
  }
  if (user.providerData.some(provider => provider.providerId === 'password')) {
    const password = await askPassword();
    if (!password) throw new Error('Exclusão cancelada.');
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
    return;
  }
  throw new Error('Entre novamente antes de excluir sua conta.');
}

export function accountErrorMessage(error, fallback) {
  if (error?.code === 'auth/wrong-password' || error?.code === 'auth/invalid-credential') return 'Senha incorreta.';
  if (error?.code === 'auth/popup-closed-by-user') return 'Confirmação cancelada.';
  if (error?.code === 'auth/popup-blocked') return 'O navegador bloqueou a confirmação. Libere pop-ups para o Mol e tente novamente.';
  if (error?.code === 'auth/requires-recent-login') return 'Entre novamente e tente de novo.';
  return error?.message || fallback;
}

export async function updateApplication() {
  if (!navigator.onLine) throw new Error('Conecte-se à internet para atualizar o aplicativo.');
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));
  }
  const registration = await navigator.serviceWorker?.getRegistration?.();
  await registration?.unregister?.();
  location.reload();
}

export function clearTemporaryData() {
  removeLocalItemsWithPrefix('mol-profile-cache-');
  removeLocalItemsWithPrefix('mol-progress-cache-');
  removeLocalItemsWithPrefix('mol-history-cache-');
  removeLocalItemsWithPrefix('mol-today-cache-');
  try { window.sessionStorage.clear(); } catch { /* armazenamento pode estar indisponível */ }
}

export const isStandalone = () => window.matchMedia?.('(display-mode: standalone)')?.matches || /** @type {any} */ (navigator).standalone === true;
export const isIosDevice = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
