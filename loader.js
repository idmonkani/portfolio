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

  // patches get slapped onto the blue mat one after another, left → right
  const intro = document.querySelector(".intro");
  let stuck = false;
  function stickPatches(delay) {
    if (stuck || !intro) return;
    stuck = true;
    const wraps = [...intro.querySelectorAll(".stk-wrap")].filter((w) => w.offsetParent !== null);
    wraps.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { intro.querySelectorAll(".stk-wrap").forEach((w) => w.classList.add("is-stuck")); return; }
    wraps.forEach((w, i) => setTimeout(() => { w.classList.add("is-stuck"); window.acFx?.thud?.(); }, delay + i * 110));
    setTimeout(() => intro.querySelectorAll(".stk-wrap").forEach((w) => w.classList.add("is-stuck")), delay + wraps.length * 110 + 200);
  }
  if (intro) intro.classList.add("stick-ready");
  setTimeout(() => stickPatches(0), 12000); // safety net

  if (!loader) { root.classList.remove("is-loading"); stickPatches(150); return; }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try { seen = sessionStorage.getItem("ac-seen") === "1"; sessionStorage.setItem("ac-seen", "1"); } catch (_) {}
  const line = loader.querySelector(".loader-line");
  if (line && seen) line.style.setProperty("--k", ".4");
  // 4s on first visit: voice (5.1s of speech at 1.28x) and letters end together
  const RATE = 1.28;
  const minTime = reduce ? 300 : seen ? 2300 : 4300;
  const start = Date.now();
  let loaded = document.readyState === "complete";
  addEventListener("load", () => { loaded = true; });
  let shown = 0, finished = false;
  const fallback = setTimeout(() => finish(), 7000);

  /* voiceover starts with the letters. Browsers may block sound until the
     visitor interacts: then it starts on their first tap/key, seeking to the
     same moment the letters have reached, so the two stay in sync. */
  let soundOff = false;
  try { soundOff = localStorage.getItem("ac-sound") === "off"; } catch (_) {}
  const voice = !seen && !reduce && !soundOff && window.AC_VO ? new Audio(window.AC_VO) : null;
  let t0 = 0;
  if (voice) { voice.preload = "auto"; voice.playbackRate = RATE; voice.preservesPitch = true; }
  /* typewriter: one soft key click per letter, at the exact moment its blur-in starts */
  const K = seen ? 0.4 : 1 / RATE;                        // same factor as the CSS --k
  const keyTimes = [...loader.querySelectorAll(".loader-line i")]
    .map((el) => parseFloat(el.style.getPropertyValue("--t")) * K)
    .filter((n) => !isNaN(n)).sort((a, b) => a - b);
  let ac = null, keyBufs = [], master = null;
  // typing clicks are part of the intro: they play even if the ambient-sound toggle was left off
  if (!reduce && keyTimes.length) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ac = new AC();
      master = ac.createGain(); master.gain.value = 0.32; master.connect(ac.destination);
      const sr = ac.sampleRate;
      for (let v = 0; v < 4; v++) {                       // 4 slightly different keys
        const len = Math.floor(sr * 0.06), b = ac.createBuffer(1, len, sr), d = b.getChannelData(0);
        const tone = 1500 + v * 260, body = 120 + v * 18;
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          d[i] = (Math.random() * 2 - 1) * Math.exp(-t / 0.0035) * 0.55   // strike
               + Math.sin(2 * Math.PI * tone * t) * Math.exp(-t / 0.005) * 0.22  // metal tick
               + Math.sin(2 * Math.PI * body * t) * Math.exp(-t / 0.018) * 0.4;  // key bottoming out
        }
        keyBufs.push(b);
      }
    } catch (_) { ac = null; }
  }
  let typed = false;
  function typeFrom(elapsed) {                           // schedule every key not yet reached
    if (!ac || typed || ac.state !== "running") return;
    typed = true;
    const now = ac.currentTime + 0.02;
    keyTimes.forEach((kt, i) => {
      if (kt < elapsed - 0.01) return;
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = keyBufs[i % keyBufs.length];
      s.playbackRate.value = 0.92 + Math.random() * 0.16;
      g.gain.value = 0.65 + Math.random() * 0.35;
      s.connect(g); g.connect(master);
      s.start(now + Math.max(0, kt - elapsed));
    });
  }

  const gestures = ["pointerdown", "keydown", "touchstart"];
  const arm = () => gestures.forEach((ev) => addEventListener(ev, onGesture, true));
  const unarm = () => gestures.forEach((ev) => removeEventListener(ev, onGesture, true));
  let voiceBlocked = false;
  function onGesture() {
    unarm();
    if (finished) return;
    const el = (Date.now() - t0) / 1000;
    if (ac && !typed) ac.resume().then(() => typeFrom((Date.now() - t0) / 1000)).catch(() => {});
    if (!voice || !voiceBlocked) return;
    const at = el * RATE;
    if (at >= voice.duration - 0.25) return;
    try { voice.currentTime = at; } catch (_) {}
    voice.playbackRate = RATE;
    voice.play().catch(() => {});
  }
  const draw = () => {
    t0 = Date.now();
    loader.classList.add("is-drawing");
    if (ac) {
      if (ac.state === "running") typeFrom(0);
      else { ac.resume().then(() => typeFrom((Date.now() - t0) / 1000)).catch(() => {}); setTimeout(() => { if (!typed) arm(); }, 120); }
    }
    if (voice) voice.play().then(() => { if (!ac || typed) unarm(); }).catch(() => { voiceBlocked = true; arm(); });
  };
  if (document.fonts && document.fonts.load) {
    Promise.race([document.fonts.load("italic 120px \"Instrument Serif\""), new Promise((r) => setTimeout(r, 700))]).then(draw);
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
    clearInterval(tick); clearTimeout(fallback); unarm();
    if (pct) pct.textContent = 100;
    setTimeout(() => {
      loader.classList.add("is-done");
      root.classList.remove("is-loading");
      stickPatches(620);
      setTimeout(() => { loader.remove(); if (ac) setTimeout(() => ac.close().catch(() => {}), 2000); }, 1200);
    }, 180);
  }
})();
