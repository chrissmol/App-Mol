// Lembretes do Mol com o app fechado. O app manda a agenda e a inscrição do aparelho; aqui cada pessoa tem um
// Durable Object com o próprio despertador, que acorda na hora do lembrete e envia o push.
import { DurableObject } from 'cloudflare:workers';
import { cleanSchedule, cleanSubscription, messageFor, nextReminders } from './agenda.js';
import { uidFromToken } from './auth.js';
import { createVapid, sendPush } from './push.js';

const MAX_DEVICES = 10;
const MAX_BODY = 20000;
const LATE_LIMIT = 60 * 60 * 1000;
// Sem cookie nem segredo no navegador: quem protege é o token do login, então qualquer origem pode chamar.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, PUT', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' };
const json = (body, status = 200) => Response.json(body, { status, headers: CORS });
const box = (env, name) => env.LEMBRETES.get(env.LEMBRETES.idFromName(name));

export class Lembretes extends DurableObject {
  // Só na caixa "vapid": o par de chaves do servidor nasce no primeiro uso e nunca sai do Cloudflare.
  // shortcut: apagar esta caixa invalida todas as inscrições; aí o app precisa assinar de novo.
  async vapid() {
    return this.ctx.blockConcurrencyWhile(async () => {
      const saved = await this.ctx.storage.get('vapid');
      if (saved) return saved;
      const vapid = await createVapid();
      await this.ctx.storage.put('vapid', vapid);
      return vapid;
    });
  }

  async save(schedule, subscription) {
    const devices = (await this.ctx.storage.get('devices') || []).filter(item => item.endpoint !== subscription.endpoint);
    await this.ctx.storage.put({ schedule, devices: [...devices, subscription].slice(-MAX_DEVICES) });
    await this.plan(schedule);
  }

  async clear() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  async plan(schedule, after = Date.now()) {
    const next = nextReminders(schedule, after);
    if (!next) { await this.ctx.storage.delete('next'); return this.ctx.storage.deleteAlarm(); }
    await this.ctx.storage.put('next', next);
    return this.ctx.storage.setAlarm(next.at);
  }

  async alarm() {
    const { schedule, devices = [], next } = Object.fromEntries(await this.ctx.storage.get(['schedule', 'devices', 'next']));
    if (!schedule || !next) return;
    // Agenda o próximo antes de enviar: se algo falhar no meio, o de amanhã sai e o de hoje não repete.
    await this.plan(schedule, Math.max(Date.now(), next.at));
    if (Date.now() - next.at > LATE_LIMIT) return;
    const vapid = await box(this.env, 'vapid').vapid();
    const contact = `https://${this.env.FIREBASE_PROJECT}.web.app`;
    const results = await Promise.all(devices.map(async device => {
      const statuses = await Promise.all(next.items.map(item => sendPush(device, messageFor(item, schedule.texts), vapid, contact)
        .catch(error => { console.error('Push não enviado:', error.message); return 0; })));
      if (statuses.some(status => status < 200 || status > 299)) console.warn('Push recusado:', new URL(device.endpoint).hostname, statuses.join(','));
      return { endpoint: device.endpoint, dead: statuses.some(status => status === 404 || status === 410) };
    }));
    const dead = results.filter(item => item.dead).map(item => item.endpoint);
    if (!dead.length) return;
    // Lê de novo: um aparelho pode ter entrado enquanto os envios corriam.
    const alive = (await this.ctx.storage.get('devices') || []).filter(item => !dead.includes(item.endpoint));
    if (alive.length) await this.ctx.storage.put('devices', alive);
    else await this.clear();
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (request.method === 'GET' && pathname === '/chave') return json({ chave: (await box(env, 'vapid').vapid()).publicKey });
    if (request.method !== 'PUT' || pathname !== '/lembretes') return json({ erro: 'Não encontrado.' }, 404);
    const uid = await uidFromToken(request.headers.get('Authorization')?.replace(/^Bearer /, ''), env.FIREBASE_PROJECT);
    if (!uid) return json({ erro: 'Entre no Mol de novo.' }, 401);
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json({ erro: 'Agenda grande demais.' }, 413);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ erro: 'Pedido inválido.' }, 400); }
    const person = box(env, `uid:${uid}`);
    if (body?.enabled === false) { await person.clear(); return json({ ok: true }); }
    const schedule = cleanSchedule(body?.schedule);
    const subscription = cleanSubscription(body?.subscription);
    if (!schedule || !subscription) return json({ erro: 'Pedido inválido.' }, 400);
    await person.save(schedule, subscription);
    return json({ ok: true });
  }
};
