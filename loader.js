/* ─────────────────────────────────────────────
   Loader: blue cutting mat, a cinematic serif line (silent),
   a loading % tab, then the mat lifts and the hero assembles —
   ID card drops in on its lanyard, patches land one after another.
   Timers (not rAF) so it never stalls in background tabs.
   ───────────────────────────────────────────── */
(() => {
  const root = document.documentElement;
  let loader = document.querySelector("[data-loader]");
  // already played this session: drop the loader and go straight to the hero
  if (loader && root.classList.contains("intro-seen")) { loader.remove(); loader = null; }
  else { try { sessionStorage.setItem("ac-intro", "1"); } catch (_) {} }
  const pct = loader && loader.querySelector("[data-load-pct]");

  // ruler numbers along the top and left edge of every mat
  document.querySelectorAll("[data-rulers]").forEach((r) => {
    let html = "";
    for (let i = 1; i <= 30; i++) html += '<span style="left:' + i * 96 + 'px">' + i + "</span>";
    for (let i = 1; i <= 14; i++) html += '<span class="v" style="top:' + i * 96 + 'px">' + i + "</span>";
    r.innerHTML = html;
  });

  // patches get slapped onto the blue mat one after another, left → right
  const intro = document.querySelector(".intro");
  let stuck = false;
  function stickPatches(delay, step = 110) {
    if (stuck || !intro) return;
    stuck = true;
    const wraps = [...intro.querySelectorAll(".stk-wrap")].filter((w) => w.offsetParent !== null);
    wraps.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { intro.querySelectorAll(".stk-wrap").forEach((w) => w.classList.add("is-stuck")); return; }
    wraps.forEach((w, i) => setTimeout(() => { w.classList.add("is-stuck"); window.acFx?.thud?.(); }, delay + i * step));
    setTimeout(() => intro.querySelectorAll(".stk-wrap").forEach((w) => w.classList.add("is-stuck")), delay + wraps.length * step + 200);
  }
  if (intro) intro.classList.add("stick-ready");
  setTimeout(() => stickPatches(0), 7500); // safety net

  // coming back to Home: patches land in one quick burst instead of the full show
  if (!loader) { root.classList.remove("is-loading"); stickPatches(0, 40); return; }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const minTime = reduce ? 300 : 2600;                     // letters run ~2.6s (CSS --k speeds them up)
  let loaded = document.readyState === "complete";
  addEventListener("load", () => { loaded = true; });
  let shown = 0, finished = false, t0 = 0;
  const fallback = setTimeout(() => finish(), 4200);

  // silent intro: the letters write themselves in, no typewriter sound
  const draw = () => { t0 = Date.now(); loader.classList.add("is-drawing"); };
  if (document.fonts && document.fonts.load) {
    Promise.race([document.fonts.load("italic 120px \"Instrument Serif\""), new Promise((r) => setTimeout(r, 400))]).then(draw);
  } else draw();

  const tick = setInterval(() => {
    const t = t0 ? Math.min(1, (Date.now() - t0) / minTime) : 0; // timed from when the letters start
    const target = loaded ? Math.round(t * 100) : Math.min(92, Math.round(t * 100));
    shown = Math.max(shown, target);
    if (pct) pct.textContent = shown;
    if (shown >= 100) finish();
  }, 40);

  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(tick); clearTimeout(fallback);
    if (pct) pct.textContent = 100;
    setTimeout(() => {
      loader.classList.add("is-done");
      root.classList.remove("is-loading");
      stickPatches(380);
      setTimeout(() => loader.remove(), 900);
    }, 100);
  }
})();
