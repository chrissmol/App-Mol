// Lembrete enviado pelo servidor (workers/lembretes) com o Mol fechado. O iPhone exige um aviso visível a cada push.
self.addEventListener('push', event => {
  const { title = 'Mol', body = '', icon, tag, url } = event.data?.json() ?? {};
  event.waitUntil(self.registration.showNotification(title, { body, icon, tag, data: { url } }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const requested = event.notification.data?.url;
  const page = typeof requested === 'string' && requested.startsWith('/') ? requested : '';
  const target = new URL(page || '/', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windows => {
    const openApp = windows.find(client => new URL(client.url).origin === self.location.origin);
    // Sem página pedida (fim do descanso): só volta para o app, sem recarregar o treino em andamento.
    if (openApp && !page) return openApp.focus();
    if (openApp) {
      return openApp.navigate(target).then(client => (client || openApp).focus());
    }
    return self.clients.openWindow(target);
  }));
});
