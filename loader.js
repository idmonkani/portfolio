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
  // Mobile patches are visible from first paint; desktop retains the slap-in sequence.
  if (intro && !matchMedia("(max-width: 720px)").matches) intro.classList.add("stick-ready");
  setTimeout(() => stickPatches(0), 7500); // safety net

  // coming back to Home: patches land in one quick burst instead of the full show
  if (!loader) { root.classList.remove("is-loading"); stickPatches(0, 40); return; }

  const duration = 740;
  const started = window.acIntroStart || performance.now();
  let finished = false, timer = 0;
  loader.classList.add("is-drawing");
  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(timer);
    if (pct) pct.textContent = 100;
    loader.classList.add("is-done");
    root.classList.remove("is-loading");
    stickPatches(80, 65);
    setTimeout(() => loader.remove(), 400);
  }
  timer = setInterval(() => {
    const elapsed = performance.now() - started;
    if (pct) pct.textContent = Math.min(100, Math.round(elapsed / duration * 100));
    if (elapsed >= duration) finish();
  }, 40);
  if (performance.now() - started >= duration || !root.classList.contains("is-loading")) finish();
})();
