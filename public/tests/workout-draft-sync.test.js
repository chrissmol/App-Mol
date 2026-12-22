import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const remote = { value: null, online: true };
vi.mock('../js/config/firebase-config.js', () => ({ getDb: async () => ({}) }));
vi.mock('firebase/firestore', () => ({
  doc: () => ({}),
  getDoc: async () => ({ data: () => remote.value }),
  setDoc: async (_, value) => { if (!remote.online) throw new Error('sem internet'); remote.value = value; }
}));
const { clearWorkoutDraftRemote, pullWorkoutDraft } = await import('../js/utils/workout-draft-sync.js');

let store;
const draft = at => JSON.stringify({ atualizadoEm: new Date(at).toISOString() });
beforeEach(() => {
  store = new Map(); remote.online = true;
  vi.stubGlobal('window', { localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: key => store.delete(key) } });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('treino encerrado sem internet não volta como "em andamento" quando ela volta', async () => {
  remote.value = { draft: draft(Date.now() - 5000), atualizadoEm: new Date().toISOString() };
  remote.online = false;
  clearWorkoutDraftRemote('u');
  await new Promise(resolve => setTimeout(resolve, 5));
  remote.online = true;
  await pullWorkoutDraft('u');
  expect(store.has('mol-workout-draft-u')).toBe(false);
  expect(remote.value.draft).toBeNull();
});

it('treino começado depois em outro aparelho continua chegando', async () => {
  clearWorkoutDraftRemote('u');
  await new Promise(resolve => setTimeout(resolve, 5));
  remote.value = { draft: draft(Date.now() + 1000), atualizadoEm: new Date().toISOString() };
  await pullWorkoutDraft('u');
  expect(store.get('mol-workout-draft-u')).toBe(remote.value.draft);
});
