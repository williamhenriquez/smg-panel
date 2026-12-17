// SMG · Service worker: muestra los avisos push y abre el panel al tocarlos.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch { d = { titulo: 'SMG', cuerpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'SMG', {
    body: d.cuerpo || '',
    icon: 'icono-192.png',
    badge: 'icono-192.png',
    tag: d.tag,
    data: { url: d.url || './' },
    requireInteraction: !!d.urgente,          // las urgentes (robo, corte, fuera de zona) no se quitan solas
    vibrate: d.urgente ? [300, 100, 300, 100, 300] : [200]
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ventanas => {
    for (const v of ventanas) if (v.url.startsWith(self.registration.scope)) { v.navigate(url); return v.focus(); }
    return self.clients.openWindow(url);
  }));
});
