/* ─────────────────────────────────────────────
   Sound + haptics
   · Ambient music is generated live with Web Audio (no audio files):
     a slow lo-fi chord pad, sparse plucks through an echo, and a soft breeze.
   · UI sounds: tick (nav/buttons), pop (pick up a patch), thud (drop it), flip (ID card).
   · Haptics: navigator.vibrate on Android; the iOS 18+ switch-input trick on iPhone.
   Sound is off by default and only starts after the visitor turns it on.
   ───────────────────────────────────────────── */
(() => {
  const KEY = "ac-sound";
  const btn = document.querySelector("[data-sound]");
  const label = btn && btn.querySelector(".sound-label");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ctx = null, master, musicBus, sfxBus, echo, musicTimer = null, pluckTimer = null, breeze = null;
  let on = false;

  /* ── haptics ── */
  let iosSwitch = null;
  const canVibrate = typeof navigator.vibrate === "function";
  if (!canVibrate && /iP(hone|ad|od)/.test(navigator.userAgent)) {
    const l = document.createElement("label");
    l.className = "haptic-switch"; l.setAttribute("aria-hidden", "true");
    const i = document.createElement("input");
    i.type = "checkbox"; i.setAttribute("switch", ""); i.tabIndex = -1;
    l.appendChild(i); document.body.appendChild(l);
    iosSwitch = l;
  }
  function haptic(ms = 10) {
    try {
      if (canVibrate) navigator.vibrate(ms);
      else if (iosSwitch) iosSwitch.click();
    } catch (_) {}
  }

  /* ── audio engine ── */
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  function boot() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC({ latencyHint: "playback" }); } catch (_) { ctx = new AC(); }
    // a gentle limiter stops the summed voices from ever clipping (clipping is what crackles)
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -12; limit.knee.value = 8; limit.ratio.value = 12; limit.attack.value = 0.003; limit.release.value = 0.25;
    limit.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(limit);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
    // echo for plucks
    echo = ctx.createDelay(1); echo.delayTime.value = 0.36;
    const fb = ctx.createGain(); fb.gain.value = 0.34;
    const wet = ctx.createGain(); wet.gain.value = 0.5;
    const tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 2400;
    echo.connect(tone); tone.connect(fb); fb.connect(echo); tone.connect(wet); wet.connect(musicBus);
    return ctx;
  }
  function noiseBuffer(sec = 1) {
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  // D-major-ish lo-fi progression: Dmaj9 → Bm7 → Gmaj7 → A6
  const CHORDS = [[50, 57, 61, 64, 69], [47, 54, 57, 62, 66], [43, 55, 59, 62, 66], [45, 57, 61, 64, 66]];
  const PENTA = [74, 76, 78, 81, 83, 86, 88];
  let step = 0;
  function playChord(at) {
    const t = at || ctx.currentTime, dur = 4.6;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 950; lp.Q.value = 0.4;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.02, t + 1.4); g.gain.linearRampToValueAtTime(0.016, t + dur - 1.2);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.8);
    lp.connect(g); g.connect(musicBus);
    CHORDS[step++ % CHORDS.length].forEach((n, i) => {
      [-4, 4].forEach((cents) => {
        const o = ctx.createOscillator();
        o.type = i === 0 ? "sine" : "triangle";
        o.frequency.value = midi(n); o.detune.value = cents;
        o.connect(lp); o.start(t); o.stop(t + dur + 1);
      });
    });
  }
  function pluck(at) {
    if (Math.random() < 0.45) return;
    const t = at || ctx.currentTime;
    const o = ctx.createOscillator(); o.type = "sine";
    o.frequency.value = midi(PENTA[(Math.random() * PENTA.length) | 0]);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.04, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o.connect(g); g.connect(musicBus); g.connect(echo);
    o.start(t); o.stop(t + 1.5);
  }
  function startBreeze() {
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(3); src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 520; bp.Q.value = 0.6;
    const g = ctx.createGain(); g.gain.value = 0.012;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoAmt = ctx.createGain(); lfoAmt.gain.value = 0.009;
    lfo.connect(lfoAmt); lfoAmt.connect(g.gain);
    src.connect(bp); bp.connect(g); g.connect(musicBus);
    src.start(); lfo.start();
    breeze = [src, lfo];
  }
  function startMusic() {
    if (!boot()) return;
    ctx.resume();
    const t = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setValueAtTime(musicBus.gain.value, t);
    musicBus.gain.linearRampToValueAtTime(1, t + 1.5);
    // schedule on the audio clock with a short lookahead, so busy pages never bunch notes together
    if (!musicTimer) {
      let nextChord = ctx.currentTime + 0.05, nextPluck = ctx.currentTime + 0.4;
      musicTimer = setInterval(() => {
        const now = ctx.currentTime;
        if (nextChord < now - 1) nextChord = now + 0.05;
        if (nextPluck < now - 1) nextPluck = now + 0.05;
        while (nextChord < now + 0.6) { playChord(nextChord); nextChord += 4.6; }
        while (nextPluck < now + 0.6) { pluck(nextPluck); nextPluck += 0.82; }
      }, 200);
      pluckTimer = 1;
    }
    if (!breeze) startBreeze();
  }
  function stopMusic() {
    if (!ctx) return;
    const t = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(t);
    musicBus.gain.setValueAtTime(musicBus.gain.value, t);
    musicBus.gain.linearRampToValueAtTime(0, t + 0.6);
    clearInterval(musicTimer); musicTimer = pluckTimer = null;
    setTimeout(() => { if (!on && breeze) { breeze.forEach((n) => n.stop()); breeze = null; } }, 700);
  }

  /* ── one-shot UI sounds (only while sound is on) ── */
  function env(g, t, peak, len) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  }
  const sfx = {
    tick() {
      if (!on || !ctx) return;
      const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noiseBuffer(0.05);
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 2600;
      const g = ctx.createGain(); env(g, t, 0.35, 0.035);
      s.connect(hp); hp.connect(g); g.connect(sfxBus); s.start(t); s.stop(t + 0.05);
    },
    pop() {
      if (!on || !ctx) return;
      const t = ctx.currentTime, o = ctx.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(880, t + 0.06);
      const g = ctx.createGain(); env(g, t, 0.3, 0.12);
      o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.14);
    },
    thud() {
      if (!on || !ctx) return;
      const t = ctx.currentTime, o = ctx.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.14);
      const g = ctx.createGain(); env(g, t, 0.55, 0.18);
      const s = ctx.createBufferSource(); s.buffer = noiseBuffer(0.1);
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
      const g2 = ctx.createGain(); env(g2, t, 0.25, 0.07);
      o.connect(g); g.connect(sfxBus); s.connect(lp); lp.connect(g2); g2.connect(sfxBus);
      o.start(t); o.stop(t + 0.2); s.start(t); s.stop(t + 0.1);
    },
    flip() {
      if (!on || !ctx) return;
      const t = ctx.currentTime, s = ctx.createBufferSource(); s.buffer = noiseBuffer(0.3);
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(2600, t + 0.2);
      const g = ctx.createGain(); env(g, t, 0.3, 0.24);
      s.connect(bp); bp.connect(g); g.connect(sfxBus); s.start(t); s.stop(t + 0.3);
    },
  };

  /* ── toggle ── */
  function render() {
    if (!btn) return;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", on ? "Sound on — turn off" : "Sound off — turn on");
    if (label) label.textContent = on ? "Sound on" : "Sound off";
  }
  function setSound(v) {
    on = v;
    try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (_) {}
    render();
    if (on) startMusic(); else stopMusic();
  }
  if (btn) btn.addEventListener("click", () => { setSound(!on); haptic(12); if (on) setTimeout(() => sfx.tick(), 30); });

  // remember the choice; browsers need a gesture before audio can start
  let wanted = false;
  try { wanted = localStorage.getItem(KEY) === "on"; } catch (_) {}
  if (wanted && !reduce) {
    on = true; render();
    const kick = (e) => {
      if (btn && btn.contains(e.target)) return; // the button handles itself
      if (on) startMusic();
      ["pointerdown", "keydown"].forEach((ev) => removeEventListener(ev, kick, true));
    };
    ["pointerdown", "keydown"].forEach((ev) => addEventListener(ev, kick, true));
  }
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (on) ctx.resume();
  });

  /* ── wire up the page ── */
  const fine = matchMedia("(pointer: fine)").matches;
  document.querySelectorAll(".nav a, .hero-ctas a, .logo").forEach((a) => {
    if (fine) a.addEventListener("pointerenter", () => sfx.tick());
    a.addEventListener("click", () => { sfx.tick(); haptic(8); });
  });
  const pass = document.querySelector("[data-pass]");
  if (pass) {
    pass.addEventListener("pointerdown", () => haptic(6));
    pass.addEventListener("click", () => { sfx.flip(); haptic(14); });
  }

  window.acFx = { ...sfx, haptic, setSound, isOn: () => on };
})();
