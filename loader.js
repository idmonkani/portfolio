/* ─────────────────────────────────────────────
   Loader: blue cutting mat, a cinematic serif line + optional voiceover,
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
  setTimeout(() => stickPatches(0), 7500); // safety net

  if (!loader) { root.classList.remove("is-loading"); stickPatches(150); return; }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // phones and touch screens: no voice, no key clicks, no AudioContext at all
  const quiet = reduce || !matchMedia("(hover: hover) and (pointer: fine) and (min-width: 721px)").matches;
  // voice (5.1s of speech at 2.13x) and letters end together, ~2.6s in all
  const RATE = 2.13;                                       // 40% shorter intro: voice + letters both run faster
  const minTime = reduce ? 300 : 2600;
  let loaded = document.readyState === "complete";
  addEventListener("load", () => { loaded = true; });
  let shown = 0, finished = false;
  let fallback = setTimeout(() => finish(), 4200);

  /* voiceover + typewriter start by themselves on every load, in sync with the letters */
  const voice = !quiet && window.AC_VO ? new Audio(window.AC_VO) : null;
  let t0 = 0;
  if (voice) { voice.preload = "auto"; voice.playbackRate = RATE; voice.preservesPitch = true; }
  /* typewriter: one soft key click per letter, at the exact moment its blur-in starts */
  const K = 1 / RATE;                                     // same factor as the CSS --k
  const keyTimes = [...loader.querySelectorAll(".loader-line i")]
    .map((el) => parseFloat(el.style.getPropertyValue("--t")) * K)
    .filter((n) => !isNaN(n)).sort((a, b) => a - b);
  let ac = null, keyBufs = [], master = null, keySrcs = [];
  if (!quiet && keyTimes.length) {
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
  function typeFrom(elapsed) {                           // (re)schedule every key not yet reached
    if (!ac || ac.state !== "running" || finished) return;
    keySrcs.forEach((s) => { try { s.stop(); } catch (_) {} });
    keySrcs = [];
    const now = ac.currentTime + 0.02;
    keyTimes.forEach((kt, i) => {
      if (kt < elapsed - 0.01) return;
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = keyBufs[i % keyBufs.length];
      s.playbackRate.value = 0.92 + Math.random() * 0.16;
      g.gain.value = 0.65 + Math.random() * 0.35;
      s.connect(g); g.connect(master);
      s.start(now + Math.max(0, kt - elapsed));
      keySrcs.push(s);
    });
  }
  const sinceStart = () => (Date.now() - t0) / 1000;
  function startClicks() {
    if (!ac) return;
    if (ac.state === "running") typeFrom(sinceStart());
    else ac.resume().then(() => typeFrom(sinceStart())).catch(() => {});
  }

  /* sound pill + blocked autoplay. The loader never waits. If the browser blocks
     sound, the pill reads "Hear me say it": tapping it replays the line from the
     start with the voice; tapping anywhere else joins the voice in at the same
     moment. While playing, the pill shows live bars and mutes/unmutes on tap. */
  const btn = loader.querySelector("[data-load-sound]");
  const btnTxt = btn && btn.querySelector("[data-load-sound-txt]");
  let blocked = false, muted = false, lastGesture = 0;
  function setState(s) {                                 // "blocked" | "on" | "muted"
    loader.classList.toggle("sound-blocked", s === "blocked");
    loader.classList.toggle("sound-on", s === "on");
    loader.classList.toggle("sound-muted", s === "muted");
    if (btnTxt) btnTxt.textContent = s === "blocked" ? (voice ? "Hear me say it" : "Tap for sound") : s === "on" ? "Sound on" : "Sound off";
    if (btn) btn.setAttribute("aria-label", s === "blocked" ? "Play the intro with sound" : s === "on" ? "Mute the intro" : "Unmute the intro");
  }
  const gestures = ["mousedown", "pointerup", "touchend", "keydown", "click"];
  const arm = () => gestures.forEach((ev) => addEventListener(ev, onGesture, true));
  const unarm = () => gestures.forEach((ev) => removeEventListener(ev, onGesture, true));
  function onBlocked() {
    if (blocked || finished) return;
    blocked = true;
    setState("blocked");
    arm();
  }
  function restart() {                                   // replay the line from the first letter
    loader.classList.add("is-reset");
    void loader.offsetWidth;
    loader.classList.remove("is-reset");
    t0 = Date.now(); shown = 0;
    clearTimeout(fallback);
    fallback = setTimeout(() => finish(), minTime + 1800);
  }
  function onGesture(e) {
    if (finished) { unarm(); return; }
    lastGesture = Date.now();
    const fromBtn = !!(btn && e && e.target && btn.contains(e.target));
    if (ac && ac.state !== "running") ac.resume().catch(() => {});
    let p;
    if (voice) {
      const at = fromBtn ? 0 : sinceStart() * RATE;
      if (!fromBtn && voice.duration && at >= voice.duration - 0.25) { unarm(); startClicks(); return; }
      try { voice.currentTime = at; } catch (_) {}
      voice.playbackRate = RATE;
      p = voice.play();
    } else p = ac ? ac.resume() : Promise.resolve();
    Promise.resolve(p).then(() => {
      if (!blocked || finished) return;
      blocked = false;
      unarm();
      if (fromBtn) restart();
      startClicks();
      setState(muted ? "muted" : "on");
    }).catch(() => {});                                  // not an activating event yet: keep listening
  }
  if (btn) btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (blocked || Date.now() - lastGesture < 700) return; // this tap just turned the sound on
    muted = !muted;
    if (voice) voice.muted = muted;
    if (master) master.gain.value = muted ? 0 : 0.32;
    setState(muted ? "muted" : "on");
  });
  const draw = () => {
    t0 = Date.now();
    loader.classList.add("is-drawing");
    if (reduce) return;
    startClicks();
    if (voice) voice.play().then(() => { if (!blocked) setState("on"); }).catch(onBlocked);
    else if (ac) setTimeout(() => { if (ac.state !== "running") onBlocked(); else setState("on"); }, 150);
  };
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
    clearInterval(tick); clearTimeout(fallback); unarm();
    if (pct) pct.textContent = 100;
    setTimeout(() => {
      loader.classList.add("is-done");
      root.classList.remove("is-loading");
      stickPatches(380);
      setTimeout(() => { loader.remove(); if (ac) setTimeout(() => ac.close().catch(() => {}), 2000); }, 900);
    }, 100);
  }
})();
