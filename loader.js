/* ─────────────────────────────────────────────
   Loader: blue cutting mat, "hi, i'm animesh" written by hand,
   a loading % tab, then the mat lifts and the hero assembles —
   ID card drops in on its lanyard, patches land one after another.
   Timers (not rAF) so it never stalls in background tabs.
   ───────────────────────────────────────────── */
(() => {
  const root = document.documentElement;
  const loader = document.querySelector("[data-loader]");
  const pct = loader && loader.querySelector("[data-load-pct]");

  // ruler numbers along the top and left edge of every mat
  document.querySelectorAll("[data-rulers]").forEach((r) => {
    let html = "";
    for (let i = 1; i <= 30; i++) html += '<span style="left:' + i * 96 + 'px">' + i + "</span>";
    for (let i = 1; i <= 14; i++) html += '<span class="v" style="top:' + i * 96 + 'px">' + i + "</span>";
    r.innerHTML = html;
  });

  // stagger the patches' landing
  document.querySelectorAll(".intro .patch").forEach((p, i) => p.style.setProperty("--in", (0.35 + i * 0.12).toFixed(2) + "s"));

  if (!loader) { root.classList.remove("is-loading"); return; }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try { seen = sessionStorage.getItem("ac-seen") === "1"; sessionStorage.setItem("ac-seen", "1"); } catch (_) {}
  const minTime = reduce ? 300 : seen ? 900 : 2300;
  const start = Date.now();
  let loaded = document.readyState === "complete";
  addEventListener("load", () => { loaded = true; });

  const draw = () => loader.classList.add("is-drawing");
  if (document.fonts && document.fonts.load) {
    Promise.race([document.fonts.load('150px "Reenie Beanie"'), new Promise((r) => setTimeout(r, 700))]).then(draw);
  } else draw();

  let shown = 0, finished = false;
  const tick = setInterval(() => {
    const t = Math.min(1, (Date.now() - start) / minTime);
    const target = loaded ? Math.round(t * 100) : Math.min(92, Math.round(t * 100));
    shown = Math.max(shown, target);
    if (pct) pct.textContent = shown;
    if (shown >= 100) finish();
  }, 40);

  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(tick);
    if (pct) pct.textContent = 100;
    setTimeout(() => {
      loader.classList.add("is-done");
      root.classList.remove("is-loading");
      setTimeout(() => loader.remove(), 1200);
    }, 180);
  }
  setTimeout(finish, 7000); // never trap the visitor behind the loader
})();
