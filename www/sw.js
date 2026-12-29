// Só recebe os avisos. Não guarda páginas: o app sempre abre na versão mais nova.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.titulo || 'DropQuest', { body: d.corpo || 'Tem novidade no seu rolê', icon: 'icones/192.png', tag: d.tag, renotify: !!d.tag, data: { role: d.role, tela: d.tela }, vibrate: [200, 100, 200] }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const d = e.notification.data || {};
  e.waitUntil((async () => {
    const [w] = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (w) { w.postMessage(d); return w.focus(); }
    return clients.openWindow('./?' + new URLSearchParams({ role: d.role || '', tela: d.tela || '' }));
  })());
});
