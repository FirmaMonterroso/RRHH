const CACHE = 'monterroso-rrhh-0.15.7';
const BASE = ['./', 'index.html', 'rrhh.css', 'componentes.css', 'fechas.css', 'fechas.js', 'guia.js', 'guia.css', 'config.js', 'datos.js', 'app.js', 'buscador.js', 'pdf.js', 'planilla.js', 'prestaciones.js', 'igss.js', 'libros.js', 'documentos.js', 'tiempo.js', 'portal.js', 'indicadores.js', 'asistente.js', 'evaluaciones.js', 'reclutamiento.js', 'salarios.js', 'salarios.css', 'manifest.webmanifest', 'marca/monterroso-tokens.css', 'marca/monterroso-base.css', 'marca/monterroso-temas.js', 'marca/logo-am.png', 'marca/logo-firma-hd.png', 'marca/iconos/icono-192.png', 'marca/iconos/icono-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(r, copia)); } return res; }).catch(() => caches.match(r).then(x => x || caches.match('index.html'))));
});
