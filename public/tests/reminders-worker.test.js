import { describe, expect, it } from 'vitest';
import { cleanSchedule, cleanSubscription, messageFor, nextReminders } from '../../workers/lembretes/src/agenda.js';
import { uidFromToken } from '../../workers/lembretes/src/auth.js';
import { encrypt, fromBase64Url, toBase64Url } from '../../workers/lembretes/src/push.js';
import { dueReminders, reminderSchedule } from '../js/utils/reminders.js';

const prefs = { workoutTime: '18:00', mealTime: '12:00' };
const schedule = extra => cleanSchedule(reminderSchedule(prefs, { timeZone: 'America/Sao_Paulo', ...extra }));
const next = (value, iso) => { const result = nextReminders(value, Date.parse(iso)); return result && [new Date(result.at).toISOString(), result.items]; };
const upper = { nome: 'Upper', diasSemana: [2], horario: '' };

describe('agenda dos lembretes no servidor', () => {
  it('acha o próximo no fuso da pessoa', () => {
    // 22/12/2026 é terça; São Paulo está em UTC-3.
    expect(next(schedule(), '2026-12-22T14:00:00Z')).toEqual(['2026-12-22T15:00:00.000Z', [{ type: 'meal' }]]);
    expect(next(schedule(), '2026-12-22T15:00:00Z')).toEqual(['2026-12-22T21:00:00.000Z', [{ type: 'workout' }]]);
    expect(next(schedule(), '2026-12-23T01:30:00Z')).toEqual(['2026-12-23T15:00:00.000Z', [{ type: 'meal' }]]);
    // Nova York entra no horário de verão em 14/03/2027: o meio-dia muda de 17h para 16h UTC.
    const newYork = schedule({ timeZone: 'America/New_York', modules: { treino: false } });
    expect(next(newYork, '2027-03-13T12:00:00Z')?.[0]).toBe('2027-03-13T17:00:00.000Z');
    expect(next(newYork, '2027-03-13T18:00:00Z')?.[0]).toBe('2027-03-14T16:00:00.000Z');
  });

  it('segue rotinas, módulos e treino já feito', () => {
    const only = extra => schedule({ modules: { dieta: false }, routines: [upper], ...extra });
    expect(next(only(), '2026-12-22T22:00:00Z')).toEqual(['2026-12-29T21:00:00.000Z', [{ type: 'workout', routine: 'Upper' }]]);
    expect(next(only({ skipWorkoutOn: '2026-12-22' }), '2026-12-22T14:00:00Z')?.[0]).toBe('2026-12-29T21:00:00.000Z');
    expect(next(only({ routines: [{ ...upper, horario: '19:00' }, { nome: 'Cedo', diasSemana: [2], horario: '07:00' }] }), '2026-12-22T03:00:00Z')).toEqual(['2026-12-22T10:00:00.000Z', [{ type: 'workout', routine: 'Cedo' }]]);
    expect(next(schedule({ modules: { treino: false, dieta: false } }), '2026-12-22T14:00:00Z')).toBeNull();
  });

  it('avisa nos mesmos horários que o app aberto', () => {
    const routines = [upper, { nome: 'Lower', diasSemana: [4, 6], horario: '06:30' }];
    const value = schedule({ timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, routines });
    let at = new Date(2026, 11, 20).getTime();
    for (let count = 0; count < 10; count += 1) {
      const result = nextReminders(value, at);
      expect(dueReminders(prefs, { now: new Date(result.at), routines })).toEqual(result.items);
      at = result.at;
    }
  });

  it('recusa agenda e aparelho inválidos', () => {
    expect(cleanSchedule({ ...prefs, timeZone: 'Marte/Base' })).toBeNull();
    expect(cleanSchedule({ workoutTime: '25:00', mealTime: '12:00', timeZone: 'UTC' })).toBeNull();
    const keys = { p256dh: 'B'.repeat(87), auth: 'a'.repeat(22) };
    expect(cleanSubscription({ endpoint: 'https://web.push.apple.com/abc', keys })).toEqual({ endpoint: 'https://web.push.apple.com/abc', keys });
    for (const endpoint of ['https://interno.exemplo.com/x', 'http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.exemplo.com/x', 'https://fcm.googleapis.com:8443/x']) expect(cleanSubscription({ endpoint, keys })).toBeNull();
  });

  it('monta o aviso com o nome da rotina e a tela certa', () => {
    const { texts } = schedule();
    expect(messageFor({ type: 'workout', routine: 'Upper' }, texts)).toMatchObject({ body: expect.stringMatching(/^Hoje é Upper\. /), tag: 'mol-treino', url: '/v3/#/treino' });
    expect(messageFor({ type: 'meal' }, texts)).toMatchObject({ tag: 'mol-refeicao', url: '/v3/#/dieta' });
  });
});

describe('segurança do envio', () => {
  it('cifra igual ao exemplo oficial da RFC 8291', async () => {
    const pub = fromBase64Url('BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8');
    const jwk = { kty: 'EC', crv: 'P-256', x: toBase64Url(pub.slice(1, 33)), y: toBase64Url(pub.slice(33)), d: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw' };
    const curve = { name: 'ECDH', namedCurve: 'P-256' };
    const keys = { privateKey: await crypto.subtle.importKey('jwk', jwk, curve, true, ['deriveBits']), publicKey: await crypto.subtle.importKey('raw', pub, curve, true, []) };
    const body = await encrypt('When I grow up, I want to be a watermelon', { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' }, { keys, salt: fromBase64Url('DGv6ra1nlYgDCS1FRnbzlw') });
    expect(toBase64Url(body)).toBe('DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
  });

  it('só aceita token do login deste projeto, assinado e no prazo', async () => {
    const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
    const pair = await crypto.subtle.generateKey({ ...algorithm, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify']);
    const load = async () => [{ ...await crypto.subtle.exportKey('jwk', pair.publicKey), kid: 'k1' }];
    const part = value => toBase64Url(new TextEncoder().encode(JSON.stringify(value)));
    const token = async (claims = {}, header = {}) => {
      const now = Math.floor(Date.now() / 1000);
      const unsigned = `${part({ alg: 'RS256', kid: 'k1', ...header })}.${part({ iss: 'https://securetoken.google.com/proj', aud: 'proj', sub: 'ana', iat: now, exp: now + 3600, ...claims })}`;
      return `${unsigned}.${toBase64Url(await crypto.subtle.sign(algorithm, pair.privateKey, new TextEncoder().encode(unsigned)))}`;
    };
    expect(await uidFromToken(await token(), 'proj', load)).toBe('ana');
    const [head, , sign] = (await token()).split('.');
    const forged = `${head}.${part({ iss: 'https://securetoken.google.com/proj', aud: 'proj', sub: 'bia', iat: 0, exp: 9e9 })}.${sign}`;
    for (const bad of ['', 'x.y.z', forged, await token({ exp: 1 }), await token({ aud: 'outro' }), await token({ iss: 'https://outro' }), await token({}, { alg: 'none' }), await token({}, { kid: 'k2' })]) expect(await uidFromToken(bad, 'proj', load)).toBeNull();
  });
});
