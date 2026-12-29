// Guarda as páginas no aparelho para abrir o site sem internet (LV SST · SP-123).
// Páginas: busca primeiro na internet (para receber atualizações); sem sinal, usa a cópia guardada.
// Biblioteca do banco (CDN): usa a cópia guardada e atualiza em segundo plano.
// Os dados do banco (Supabase) nunca passam por aqui.
const CACHE = "lvsst-teste-v10i";
const PAGINAS = ["./", "index.html", "lv.html", "avulso.html", "usuarios.html", "word.js", "nuvem.js", "prefs.js", "eixo.js", "kmpicker.js", "cadastros.js", "obspdf.js"];
const CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js";
// bibliotecas usadas pelo Word, pelo .zip e pelo mapa (guardadas para funcionar também sem internet)
const LIBS = ["https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js", "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    for (const p of [...PAGINAS, CDN, ...LIBS]) { try { await c.add(new Request(p, { cache: "reload" })); } catch {} }
  }));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // páginas do site: rede primeiro, cópia guardada se estiver sem sinal
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const r = await fetch(req);
        if (r.ok) c.put(url.pathname.endsWith("/") ? "./" : url.pathname.split("/").pop() || "./", r.clone());
        return r;
      } catch {
        return (await c.match(req, { ignoreSearch: true })) || (await c.match(url.pathname.split("/").pop() || "./")) || (await c.match("index.html")) || Response.error();
      }
    })());
  } else if (req.url.startsWith("https://cdn.jsdelivr.net/")) {
    // biblioteca do banco: cópia guardada primeiro, atualiza em segundo plano
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req);
      const rede = fetch(req).then((r) => { if (r.ok) c.put(req, r.clone()); /* Rev. 10: só respostas CORS completas (a verificação SRI recusa as opacas) */ return r; }).catch(() => null);
      return hit || (await rede) || Response.error();
    })());
  }
});
