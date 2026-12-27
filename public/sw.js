// Service worker minimal : il permet seulement d'installer le jeu comme une appli.
// Il ne garde rien en cache : le jeu est toujours chargé à jour depuis Internet.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
