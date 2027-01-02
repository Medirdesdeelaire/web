const CACHE = "altura120-v44";
const FICHEROS = ["./", "./index.html", "./manifest.webmanifest", "./manifest-aula.webmanifest", "./icon-192.png", "./icon-512.png", "../../assets/correo.js", "./fuentes.css", "../../assets/fuentes/ibm-plex-serif-latin-600-normal.woff2", "../../assets/fuentes/barlow-latin-400-normal.woff2", "../../assets/fuentes/barlow-latin-500-normal.woff2", "../../assets/fuentes/barlow-latin-600-normal.woff2", "../../assets/fuentes/barlow-condensed-latin-500-normal.woff2", "../../assets/fuentes/barlow-condensed-latin-600-normal.woff2", "../../assets/fuentes/barlow-condensed-latin-700-normal.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHEROS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((r) => {
      if (r) return r;
      return fetch(e.request)
        .then((resp) => {
          const copia = resp.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copia)).catch(() => {});
          return resp;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
