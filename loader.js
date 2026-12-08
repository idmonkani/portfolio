/* ─────────────────────────────────────────────
   Loader: blue cutting mat, a cinematic serif line + optional voiceover,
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
  const line = loader.querySelector(".loader-line");
  if (line && seen) line.style.setProperty("--k", ".3");
  let minTime = reduce ? 300 : seen ? 2200 : 4400;
  const start = Date.now();
  let loaded = document.readyState === "complete";
  addEventListener("load", () => { loaded = true; });

  const draw = () => loader.classList.add("is-drawing");
  if (document.fonts && document.fonts.load) {
    Promise.race([document.fonts.load("italic 120px \"Instrument Serif\""), new Promise((r) => setTimeout(r, 700))]).then(draw);
  } else draw();

  /* voiceover: plays if sound was left on (when the browser allows it),
     or when the visitor taps "play with sound". The words re-run in sync. */
  let shown = 0, finished = false;
  let voice = null, fallback = setTimeout(() => finish(), 7000);
  function playVoice() {
    if (voice || finished || !window.AC_VO) return;
    voice = new Audio(window.AC_VO);
    voice.volume = 0.95;
    voice.play().then(() => {
      loader.classList.add("is-voice");
      loader.classList.remove("is-drawing"); void loader.offsetWidth; draw();
      minTime = Date.now() - start + 7400;
      clearTimeout(fallback); fallback = setTimeout(() => finish(), 9800);
    }).catch(() => { voice = null; });
  }
  const voBtn = loader.querySelector("[data-vo]");
  if (voBtn) voBtn.addEventListener("click", () => { window.acFx?.setSound?.(true); playVoice(); });
  let soundOn = false;
  try { soundOn = localStorage.getItem("ac-sound") === "on"; } catch (_) {}
  if (soundOn && !reduce && !seen) playVoice();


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
    clearInterval(tick); clearTimeout(fallback);
    if (pct) pct.textContent = 100;
    setTimeout(() => {
      loader.classList.add("is-done");
      root.classList.remove("is-loading");
      setTimeout(() => loader.remove(), 1200);
    }, 180);
  }
})();
