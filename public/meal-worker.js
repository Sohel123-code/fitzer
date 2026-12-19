self.addEventListener('push', (event) => {
  const { meal, body } = event.data.json()
  event.waitUntil(
    self.registration.showNotification('Fitzer · Meal reminder', {
      body,
      icon: '/fitzer-notification.png',
      badge: '/fitzer-badge.png',
      tag: 'fitzer-' + meal,
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL('/diet.html', self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const diet = windows.find((client) => client.url.split('?')[0].split('#')[0] === target)
      return diet ? diet.focus() : self.clients.openWindow(target)
    }),
  )
})
