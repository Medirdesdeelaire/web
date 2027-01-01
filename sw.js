/* Medir desde el aire · trabajo sin conexión.
   Páginas: primero la red y, sin cobertura, la copia guardada de la última visita.
   Estilos, scripts e imágenes propias: la copia guardada y se actualiza por detrás.
   No guarda las descargas (ZIP, PDF, instaladores) ni nada de otros dominios. */
const V = "mda-v1", PAGINAS = V + "-paginas", ESTATICOS = V + "-estaticos", MAX_PAG = 80, MAX_EST = 200;
const OFFLINE = "/sin-conexion.html";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(PAGINAS).then(c => c.addAll([OFFLINE, "/", "/assets/estilo.css", "/assets/icono.svg"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !k.startsWith(V)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function recorta(nombre, max) {
  const c = await caches.open(nombre), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.startsWith("/descargas/") || u.pathname.startsWith("/altura-120/app/") || /\.(zip|pdf|exe|xlsx|docx|tif|gpkg)$/i.test(u.pathname)) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(PAGINAS).then(c => c.put(r, copia)).then(() => recorta(PAGINAS, MAX_PAG)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match(OFFLINE))));
    return;
  }
  if (/\.(css|js|svg|png|jpg|jpeg|webp|woff2?)$/i.test(u.pathname)) {
    e.respondWith(caches.match(r).then(m => {
      const red = fetch(r).then(res => {
        if (res.ok) { const copia = res.clone(); caches.open(ESTATICOS).then(c => c.put(r, copia)).then(() => recorta(ESTATICOS, MAX_EST)); }
        return res;
      }).catch(() => m);
      return m || red;
    }));
  }
});
