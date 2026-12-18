/** Fotos possíveis da conta, sem repetir: a da conta, a do provedor Google (some do `user` em alguns logins) e a salva no perfil. */
export function photoCandidates(user, profile = {}) {
  const urls = [user?.photoURL, ...(user?.providerData || []).map(p => p?.photoURL), profile?.photoURL];
  return [...new Set(urls.filter(url => typeof url === 'string' && /^https:\/\//.test(url)))];
}

/** Mostra a primeira foto que carregar; se todas falharem, chama onFail. */
export function loadAvatar(img, urls, onFail) {
  const queue = [...urls];
  img.referrerPolicy = 'no-referrer';
  img.onerror = () => { const next = queue.shift(); if (next) img.src = next; else onFail(); };
  img.onerror();
}
