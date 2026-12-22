// Web Push só com o WebCrypto: mensagem cifrada (RFC 8291/8188) e assinatura do servidor (VAPID, RFC 8292).
const utf8 = new TextEncoder();
export const toBase64Url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const fromBase64Url = value => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
const join = (...parts) => new Uint8Array(parts.flatMap(part => [...new Uint8Array(part)]));
const CURVE = { name: 'ECDH', namedCurve: 'P-256' };

async function hkdf(secret, salt, info, length) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

/** Corpo aes128gcm que só o aparelho dono da inscrição consegue abrir. `fixed` existe para o exemplo oficial da RFC no teste. */
export async function encrypt(message, { p256dh, auth }, fixed = {}) {
  const device = fromBase64Url(p256dh);
  const own = fixed.keys || await crypto.subtle.generateKey(CURVE, true, ['deriveBits']);
  const salt = fixed.salt || crypto.getRandomValues(new Uint8Array(16));
  const ownPublic = new Uint8Array(await crypto.subtle.exportKey('raw', own.publicKey));
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', device, CURVE, false, []) }, own.privateKey, 256);
  const secret = await hkdf(shared, fromBase64Url(auth), join(utf8.encode('WebPush: info\0'), device, ownPublic), 32);
  const key = await crypto.subtle.importKey('raw', await hkdf(secret, salt, utf8.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const iv = await hkdf(secret, salt, utf8.encode('Content-Encoding: nonce\0'), 12);
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, join(utf8.encode(message), [2]));
  return join(salt, [0, 0, 16, 0], [ownPublic.length], ownPublic, sealed);
}

const SIGN = { name: 'ECDSA', namedCurve: 'P-256' };

export async function createVapid() {
  const { publicKey, privateKey } = await crypto.subtle.generateKey(SIGN, true, ['sign', 'verify']);
  return { publicKey: toBase64Url(await crypto.subtle.exportKey('raw', publicKey)), privateKey: await crypto.subtle.exportKey('jwk', privateKey) };
}

async function vapidHeader(endpoint, vapid, contact) {
  const part = value => toBase64Url(utf8.encode(JSON.stringify(value)));
  const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contact })}`;
  const key = await crypto.subtle.importKey('jwk', vapid.privateKey, SIGN, false, ['sign']);
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, utf8.encode(unsigned));
  return `vapid t=${unsigned}.${toBase64Url(signature)}, k=${vapid.publicKey}`;
}

/** Envia e devolve o status do serviço de push (404/410 = inscrição morta). */
export async function sendPush(subscription, message, vapid, contact) {
  const response = await fetch(subscription.endpoint, {
    method: 'POST',
    // Aparelho sem internet recebe em até 1 hora; depois disso o lembrete não serve mais.
    headers: { Authorization: await vapidHeader(subscription.endpoint, vapid, contact), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '3600', Urgency: 'high' },
    body: await encrypt(JSON.stringify(message), subscription.keys),
    redirect: 'manual',
    signal: AbortSignal.timeout(10000)
  });
  return response.status;
}
