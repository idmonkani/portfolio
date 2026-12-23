/* ─────────────────────────────────────────────
   Error-page safety net. Only page navigations go through here, and always
   to the network first: nothing on the site is served from this cache.
   When the network fails, answers 5xx, or is still silent after SLOW_MS,
   the visitor gets /404.html (kept in this cache) in the matching state:
   offline · slow · server. That page retries and reloads by itself.
   ───────────────────────────────────────────── */
const CACHE = "ac-error-v2";
const PAGE = "/404.html";
const SLOW_MS = 15000;
const ASSETS = [
  PAGE,
  "/img/card-dbe595f4.webp",
  "/favicon.ico",
  "/favicon-32.png",
  "/fonts/bricolagegrotesque-0a5ff3ae.woff2",
  "/fonts/instrumentserif-bd51d639.woff2",
  "/fonts/jetbrainsmono-340e696a.woff2",
  "/fonts/poppins-7e48d54b.woff2",
  "/fonts/poppins-bba020c0.woff2",
];

self.addEventListener("install", (e) => {
  // Only page navigations need this worker. Everything else (fonts, images, CSS, JS) goes straight
  // to the network, so a worker the browser has put to sleep can never hold up a page's files.
  if (e.addRoutes) {
    try { e.addRoutes([{ condition: { requestMode: "navigate" }, source: "fetch-event" }, { condition: { urlPattern: new URLPattern({}) }, source: "network" }]); } catch (_) {}
  }
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // the page itself: kept as plain text (Vercel may redirect /404.html → /404, or answer 404)
    const html = await (await fetch(PAGE, { cache: "reload" })).text();
    if (!html.includes('data-state="404"')) throw new Error("error page missing");
    await c.put(PAGE, new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
    await c.addAll(ASSETS.filter((u) => u !== PAGE).map((u) => new Request(u, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    Promise.resolve(self.registration.navigationPreload && self.registration.navigationPreload.enable()).catch(() => {})
      .then(() => caches.keys())
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("ac-error-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function errorPage(state) {
  const cached = await caches.match(PAGE);
  if (!cached) return Response.error();
  const html = (await cached.text()).replace('data-state="404"', 'data-state="' + state + '"');
  // 503, never 200: a page prefetched during a network blip would otherwise be kept as good and shown on the next click
  return new Response(html, { status: 503, statusText: "Service Unavailable", headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

async function navigate(request, preload) {
  let timer;
  const slow = new Promise((resolve) => { timer = setTimeout(() => resolve("slow"), SLOW_MS); });
  try {
    const res = await Promise.race([Promise.resolve(preload).catch(() => null).then((r) => r || fetch(request)), slow]);
    if (res === "slow") return errorPage("slow");
    clearTimeout(timer);
    if (res.status >= 500) return errorPage("server");
    return res;
  } catch (_) {
    clearTimeout(timer);
    return errorPage("offline");
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") { e.respondWith(navigate(req, e.preloadResponse)); return; }
  // the error page's own fonts and photo, when the network is gone
  const url = new URL(req.url);
  if (url.origin === location.origin && ASSETS.includes(url.pathname) && url.pathname !== PAGE) {
    e.respondWith(fetch(req).catch(() => caches.match(url.pathname)));
  }
});
