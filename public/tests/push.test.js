import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const user = { uid: 'ana', getIdToken: async () => 'token' };
const schedule = { workoutTime: '18:00' };
let push, store, subscription, pushManager, fetchMock;

beforeEach(async () => {
  store = new Map();
  subscription = null;
  const created = { toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/x', keys: { p256dh: 'p', auth: 'a' } }), unsubscribe: vi.fn(async () => { subscription = null; }) };
  pushManager = { getSubscription: async () => subscription, subscribe: vi.fn(async () => (subscription = created)) };
  fetchMock = vi.fn(async url => Response.json(url.endsWith('/chave') ? { chave: 'publica' } : { ok: true }));
  vi.stubGlobal('window', { localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: key => store.delete(key) } });
  vi.stubGlobal('navigator', { serviceWorker: { getRegistration: async () => ({ active: {}, pushManager }) } });
  vi.stubGlobal('fetch', fetchMock);
  vi.resetModules();
  push = await import('../js/utils/push.js');
});
afterEach(() => vi.unstubAllGlobals());

const sent = () => fetchMock.mock.calls.filter(([, options]) => options?.method === 'PUT').map(([, options]) => JSON.parse(options.body));

describe('inscrição para lembretes com o Mol fechado', () => {
  it('manda a agenda uma vez e só repete quando ela muda', async () => {
    await push.syncPush(user, schedule);
    await push.syncPush(user, schedule);
    expect(sent()).toEqual([{ schedule, subscription: { endpoint: 'https://fcm.googleapis.com/x', keys: { p256dh: 'p', auth: 'a' } } }]);
    expect(push.pushActive('ana')).toBe(true);
    expect(push.pushActive('bia')).toBe(false);
    await push.syncPush(user, { workoutTime: '19:00' });
    expect(sent()).toHaveLength(2);
  });

  it('sem servidor ou sem push, o app continua avisando sozinho', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    fetchMock.mockRejectedValue(new Error('fora do ar'));
    await push.syncPush(user, schedule);
    await push.syncPush(user, schedule);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(push.pushActive('ana')).toBe(false);
  });

  it('push do aparelho que não responde não trava o app: desiste e segue com o aviso local', async () => {
    vi.useFakeTimers();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    pushManager.getSubscription = () => new Promise(() => {});
    const done = Promise.all([push.syncPush(user, schedule), push.dropPush()]);
    await vi.advanceTimersByTimeAsync(10000);
    await done;
    expect(push.pushActive('ana')).toBe(false);
    vi.useRealTimers();
  });

  it('desligar apaga do servidor; sair da conta só tira o aparelho', async () => {
    await push.syncPush(user, null);
    expect(sent()).toEqual([]);
    await push.syncPush(user, schedule);
    await push.syncPush(user, null);
    expect(sent().at(-1)).toEqual({ enabled: false });
    expect([subscription, push.pushActive('ana')]).toEqual([null, false]);
    await push.syncPush(user, schedule);
    await push.dropPush();
    expect(sent()).toHaveLength(3);
    expect([subscription, push.pushActive('ana')]).toEqual([null, false]);
  });
});
