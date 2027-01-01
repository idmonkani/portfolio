/* Gets things ready just before they are needed. Made for Safari, which starts lazy images only as they
   reach the screen and ignores <link rel="prefetch"> and speculation rules. Other browsers lose nothing. */
(() => {
  if (navigator.connection && navigator.connection.saveData) return;

  /* lazy images: start them about a screen and a half early */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); e.target.loading = "eager";
  }), { rootMargin: "1400px 0px" });
  const images = () => {
    const lazy = [...document.querySelectorAll('img[loading="lazy"]')];
    lazy.forEach((i) => io.observe(i));
    /* the rest follows in page order, three at a time, so nothing is blank when you get to it */
    const next = () => {
      const i = lazy.shift(); if (!i) return;
      if (i.complete && i.naturalWidth) return next();
      io.unobserve(i);
      ["load", "error"].forEach((t) => i.addEventListener(t, next, { once: true }));
      i.loading = "eager";
    };
    next(); next(); next();
  };

  /* the other tabs: their files once, their pages again when the pointer or finger is on the link */
  const rel = document.createElement("link").relList;
  const get = (url) => fetch(url, { priority: "low", credentials: "same-origin" }).catch(() => {});
  const tabs = () => {
    if (rel && rel.supports && rel.supports("prefetch")) return;
    document.querySelectorAll('link[rel="prefetch"]').forEach((l) => get(l.href));
    const at = new Map();
    const page = (a) => {
      const url = a.href.split("#")[0];
      if (a.origin !== location.origin || url === location.href.split("#")[0] || Date.now() - (at.get(url) || 0) < 50000) return;
      at.set(url, Date.now()); get(url);                     // pages stay fresh for 60s
    };
    const links = document.querySelectorAll(".nav a");
    links.forEach((a) => { page(a); ["pointerenter", "touchstart"].forEach((t) => a.addEventListener(t, () => page(a), { passive: true })); });
  };

  const start = () => { images(); setTimeout(tabs, 600); };
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
})();
