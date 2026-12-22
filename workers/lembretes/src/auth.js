import { fromBase64Url } from './push.js';

const KEYS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let keys = [];

const parse = part => JSON.parse(new TextDecoder().decode(fromBase64Url(part)));

/** Uid de quem mandou o pedido, pelo token do login do Firebase; null se for inválido ou vencido. */
export async function uidFromToken(token, project, loadKeys = async () => (await (await fetch(KEYS_URL)).json()).keys) {
  let header, claims, signature;
  const [head, body, sign] = String(token || '').split('.');
  try { header = parse(head); claims = parse(body); signature = fromBase64Url(sign); } catch { return null; }
  const now = Date.now() / 1000;
  if (header.alg !== 'RS256' || claims.aud !== project || claims.iss !== `https://securetoken.google.com/${project}` || !(claims.exp > now) || !(claims.iat <= now + 300) || typeof claims.sub !== 'string' || !claims.sub) return null;
  // O Google troca as chaves de tempos em tempos: chave desconhecida busca a lista de novo.
  if (!keys.some(key => key.kid === header.kid)) keys = await loadKeys();
  const jwk = keys.find(key => key.kid === header.kid);
  if (!jwk) return null;
  const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const key = await crypto.subtle.importKey('jwk', jwk, algorithm, false, ['verify']);
  return await crypto.subtle.verify(algorithm, key, signature, new TextEncoder().encode(`${head}.${body}`)) ? claims.sub : null;
}
