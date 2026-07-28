/**
 * BakeFlow - Service Worker
 * Habilita funcionalidad offline para la PWA
 */

const CACHE_NAME = 'bakeflow-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/styles/style.css',
    '/scripts/app.js',
    '/scripts/storage.js',
    '/scripts/converter.js',
    '/scripts/timer.js',
    '/scripts/recipes.js',
    '/scripts/ui.js',
    '/manifest.json'
];

/**
 * Evento de instalación del Service Worker
 * Cachear todos los assets necesarios
 */
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Instalando...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Cachear assets');
                return cache.addAll(ASSETS_TO_CACHE);
            })
            .then(() => {
                console.log('[Service Worker] Instalación completada');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('[Service Worker] Error durante instalación:', error);
            })
    );
});

/**
 * Evento de activación del Service Worker
 * Limpiar caches antiguos
 */
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activando...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('[Service Worker] Eliminando cache antiguo:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('[Service Worker] Activación completada');
                return self.clients.claim();
            })
            .catch((error) => {
                console.error('[Service Worker] Error durante activación:', error);
            })
    );
});

/**
 * Evento de fetch
 * Estrategia: Cache First, luego Network
 */
self.addEventListener('fetch', (event) => {
    // Ignorar requests que no son GET
    if (event.request.method !== 'GET') {
        return;
    }
    
    // Ignorar requests de extensiones de Chrome
    if (event.request.url.startsWith('chrome-extension://')) {
        return;
    }
    
    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                // Si está en cache, retornarlo
                if (cachedResponse) {
                    console.log('[Service Worker] Sirviendo desde cache:', event.request.url);
                    return cachedResponse;
                }
                
                // Si no está en cache, hacer el request a la red
                console.log('[Service Worker] Fetching desde red:', event.request.url);
                return fetch(event.request)
                    .then((response) => {
                        // Verificar si la respuesta es válida
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        
                        // Clonar la respuesta para poder cachearla
                        const responseToCache = response.clone();
                        
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseToCache);
                            });
                        
                        return response;
                    })
                    .catch((error) => {
                        console.error('[Service Worker] Error en fetch:', error);
                        
                        // Si es una request de página y falla, retornar la página offline
                        if (event.request.destination === 'document') {
                            return caches.match('/index.html');
                        }
                        
                        // Para otros recursos, retornar un error
                        throw error;
                    });
            })
            .catch((error) => {
                console.error('[Service Worker] Error general:', error);
                throw error;
            })
    );
});

/**
 * Evento de mensaje
 * Permite comunicación con la aplicación
 */
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

/**
 * Evento de sincronización en segundo plano (para futuro uso)
 */
self.addEventListener('sync', (event) => {
    console.log('[Service Worker] Evento de sincronización:', event.tag);
    // Aquí se pueden implementar sincronizaciones cuando haya conexión
});

/**
 * Evento de notificación push (para futuro uso)
 */
self.addEventListener('push', (event) => {
    console.log('[Service Worker] Evento push recibido');
    
    const options = {
        body: event.data ? event.data.text() : 'Notificación de BakeFlow',
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        vibrate: [200, 100, 200]
    };
    
    event.waitUntil(
        self.registration.showNotification('BakeFlow', options)
    );
});
