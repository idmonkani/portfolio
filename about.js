/* ─────────────────────────────────────────────
   About page: shared bits (links, reveal, clock, footer name, back to top)
   + the photo wall (folders → polaroids dealt onto the mat).
   ───────────────────────────────────────────── */
(() => {
  const CONFIG = {
    footerName: "Animesh C",
    email: "animeshc871@gmail.com",
    linkedin: "https://www.linkedin.com/in/animesh-chandra-45b0651a8",
    resume: "https://drive.google.com/file/d/1HTcobWKXWYX0NOkeEn69kQ4-WoP2hIgC/view",
    timeZone: "Asia/Kolkata",
  };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  /* you've already met the site: Home skips its intro after any page here */
  try { sessionStorage.setItem("ac-intro", "1"); } catch (_) {}

  /* Contact button: glide down to this page's own footer */
  $$("[data-contact]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    history.replaceState(null, "", "#contact");
    scrollTo({ top: document.documentElement.scrollHeight, behavior: reduce ? "instant" : "smooth" });
  }));

  /* links */
  $$("[data-mailto]").forEach((el) => (el.href = "mailto:" + CONFIG.email));
  $$("[data-linkedin]").forEach((el) => (el.href = CONFIG.linkedin));
  $$("[data-resume]").forEach((el) => (el.href = CONFIG.resume));
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* reveal on scroll */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
    { threshold: 0.05, rootMargin: "0px 0px 8% 0px" }
  );
  // anything already on screen shows at once; the rest fades in as you scroll
  $$(".reveal").forEach((el) => (el.getBoundingClientRect().top < innerHeight ? el.classList.add("in") : io.observe(el)));

  /* giant footer name: letters that hop, scaled to fit one line */
  const giant = $(".giant");
  if (giant) {
    giant.innerHTML = [...CONFIG.footerName].map((c) => (c === " " ? " " : '<span class="ch">' + c + "</span>")).join("");
    const fit = () => {
      giant.style.fontSize = "100px"; giant.style.width = "max-content";
      const natural = giant.getBoundingClientRect().width;
      giant.style.width = "";
      const ps = getComputedStyle(giant.parentElement);
      const w = giant.parentElement.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) - 4;
      giant.style.fontSize = Math.min(250, (96 * w * (matchMedia("(max-width: 600px)").matches ? 0.78 : 1)) / natural) + "px";
    };
    fit(); addEventListener("resize", fit);
    document.fonts && document.fonts.ready.then(fit);
  }

  /* live clock */
  const clockEl = $("[data-clock]"), statusEl = $("[data-status]");
  if (clockEl) {
    const tick = () => {
      const now = new Date();
      clockEl.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: CONFIG.timeZone }).format(now);
      const h = +new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: CONFIG.timeZone }).format(now);
      if (statusEl) statusEl.textContent = h >= 9 && h < 19 ? "online" : h >= 19 && h < 23 ? "🍝 offline" : "😴 asleep";
    };
    tick(); setInterval(tick, 15000);
  }

  /* back to top */
  const top = $("[data-to-top]");
  if (top) {
    const show = () => top.classList.toggle("is-shown", scrollY > innerHeight * 0.9);
    addEventListener("scroll", show, { passive: true }); show();
    top.addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
  }

  /* soft tilt on the portrait */
  if (!reduce && fine) {
    $$("[data-tilt-soft]").forEach((v) => {
      v.addEventListener("pointermove", (e) => {
        const r = v.getBoundingClientRect();
        v.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(2) + "deg");
        v.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - 0.5) * 10).toFixed(2) + "deg");
      });
      v.addEventListener("pointerleave", () => { v.style.setProperty("--rx", "0deg"); v.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ruler numbers on the mat */
  $$("[data-rulers]").forEach((r) => {
    let html = "";
    for (let i = 1; i <= 16; i++) html += '<span style="left:' + i * 96 + 'px">' + i + "</span>";
    for (let i = 1; i <= 9; i++) html += '<span class="v" style="top:' + i * 96 + 'px">' + i + "</span>";
    r.innerHTML = html;
  });

  /* ───────── Photo wall ─────────
     PLACEHOLDERS: swap each { cap, a, b } for { cap, src: "photos/xyz.jpg" } when the real photos arrive. */
  const SETS = {
    personal: [
      { cap: "family", a: "#ffd6a5", b: "#ff9f6e" },
      { cap: "home", a: "#c8f560", b: "#7fcf4a" },
      { cap: "friends", a: "#ffc2e2", b: "#ff7ab8" },
      { cap: "on the road", a: "#a5d8ff", b: "#5c9dff" },
      { cap: "weekends", a: "#fff3a6", b: "#ffcf4a" },
    ],
    professional: [
      { cap: "the team", a: "#dfe4ff", b: "#8c9cff" },
      { cap: "whiteboard", a: "#f5f5f3", b: "#c6c6c0" },
      { cap: "launch day", a: "#c8f560", b: "#9ee23a" },
      { cap: "user visits", a: "#ffe0c2", b: "#ffb27a" },
      { cap: "desk setup", a: "#d9f2ff", b: "#7cc4ff" },
    ],
    solitude: [
      { cap: "jamming on a quiet afternoon", ph: "ph-sol-1" },
      { cap: "festive fits", ph: "ph-sol-2" },
      { cap: "guitar and a Marshall", ph: "ph-sol-3" },
      { cap: "at the Beatles Ashram", ph: "ph-sol-4" },
      { cap: "gym evenings", ph: "ph-sol-5" },
    ],
  };
  const wall = $("[data-wall]");
  const line = $("[data-line]");
  const folders = $$("[data-folder]");
  if (!wall || !line) return;
  wall.addEventListener("scroll", () => { wall.scrollTop = 0; wall.scrollLeft = 0; }); // older browsers without overflow: clip

  function polaroid(p) {
    const f = document.createElement("figure");
    f.className = "pola";
    const img = p.ph ? '<i class="pola-ph ' + p.ph + '"></i>' : p.src ? '<img src="' + p.src + '" alt="' + p.cap + '" loading="lazy" draggable="false" />' : "";
    f.innerHTML =
      '<div class="pola-card"><div class="pola-img" role="img" aria-label="' + p.cap + '" style="--h1:' + (p.a || "#eee") + ";--h2:" + (p.b || "#ccc") + '">' + img + "</div></div>";
    return f;
  }
  // vector from an element's resting centre to the folder's centre
  function toFolder(el, folder) {
    const a = el.getBoundingClientRect(), b = folder.getBoundingClientRect();
    return [b.left + b.width / 2 - (a.left + a.width / 2), b.top + b.height * 0.45 - (a.top + a.height / 2)];
  }
  const deg = (el) => parseFloat(getComputedStyle(el).rotate) || 0;
  const AIR = "drop-shadow(0 34px 22px rgba(4,8,60,.34))", FLAT = "drop-shadow(0 0 0 rgba(4,8,60,0))";
  const bump = (folder, delay) =>
    folder.animate([{ scale: 1 }, { scale: 1.07, offset: 0.4 }, { scale: 1 }], { duration: 420, delay, easing: "cubic-bezier(.3,1.4,.5,1)" });

  let current = null, busy = false, queued = null;
  function open(name, instant) {
    if (busy) { queued = name; return; }
    if (name === current || !SETS[name]) return;
    const folder = folders.find((f) => f.dataset.folder === name);
    folders.forEach((f) => {
      const on = f === folder;
      f.classList.toggle("is-open", on);
      f.setAttribute("aria-selected", String(on));
    });
    const old = $$(".pola", line);
    const prev = folders.find((f) => f.dataset.folder === current);
    const fresh = SETS[name].map(polaroid);
    current = name;
    if (instant || reduce) { old.forEach((o) => o.remove()); fresh.forEach((n) => line.appendChild(n)); return; }

    busy = true;
    // 1 · the spread gathers up and slides back into the folder it came from
    const outs = old.map((o, i) => {
      const [dx, dy] = toFolder(o, prev || folder), r = deg(o);
      return o.animate(
        [
          { translate: "0 0", rotate: r + "deg", scale: 1, opacity: 1, filter: FLAT, easing: "cubic-bezier(.3,0,.3,1)" },
          { offset: 0.3, translate: "0 -16px", rotate: r * 0.4 + "deg", scale: 1.04, filter: AIR, easing: "cubic-bezier(.55,0,.8,.3)" },
          { offset: 0.85, opacity: 1 },
          { translate: dx + "px " + dy + "px", rotate: "0deg", scale: 0.22, opacity: 0, filter: FLAT },
        ],
        { duration: 560, delay: (old.length - 1 - i) * 45, fill: "forwards" }
      ).finished;
    });
    if (prev && old.length) bump(prev, 380);
    Promise.all(outs).then(() => {
      old.forEach((o) => o.remove());
      fresh.forEach((n) => line.appendChild(n));
      bump(folder, 0);
      // 2 · a deck rises out of the folder, fans open, then each print is dealt along an arc
      //     onto its spot, turning in the air and settling as its shadow meets the mat
      const order = fresh.slice().sort((a, b) => (+getComputedStyle(a).zIndex || 0) - (+getComputedStyle(b).zIndex || 0));
      const lift = Math.min(170, line.offsetHeight * 0.32);
      let end = 0;
      order.forEach((n, k) => {
        const [dx, dy] = toFolder(n, folder), r = deg(n);
        const fan = (fresh.indexOf(n) - 2) * 9, s = r >= 0 ? 1 : -1;
        const delay = 120 + k * 130, dur = 1250;
        end = Math.max(end, delay + dur);
        n.animate(
          [
            { translate: dx + "px " + dy + "px", rotate: "0deg", scale: 0.3, opacity: 0, filter: FLAT, easing: "cubic-bezier(.3,0,.25,1)" },
            { offset: 0.1, opacity: 1 },
            { offset: 0.3, translate: dx * 0.94 + "px " + (dy - lift) + "px", rotate: fan + "deg", scale: 0.62, filter: AIR, easing: "cubic-bezier(.25,.75,.35,1)" },
            { offset: 0.76, translate: "0 -20px", rotate: r + s * 7 + "deg", scale: 1.08, filter: AIR, easing: "cubic-bezier(.5,0,.6,1)" },
            { offset: 0.88, translate: "0 2px", rotate: r - s * 1.5 + "deg", scale: 0.985, filter: FLAT, easing: "ease-out" },
            { translate: "0 0", rotate: r + "deg", scale: 1, opacity: 1, filter: FLAT },
          ],
          { duration: dur, delay, fill: "backwards" }
        );
        setTimeout(() => window.acFx?.tick?.(), delay + dur * 0.86);
      });
      setTimeout(() => {
        busy = false;
        if (queued) { const q = queued; queued = null; open(q); }
      }, end);
    });
    window.acFx?.tick?.();
  }
  folders.forEach((f) => f.addEventListener("click", () => open(f.dataset.folder)));
  // first visit: deal the Personal set the moment the mat comes into view
  if (reduce || !("IntersectionObserver" in window)) open("personal", true);
  else {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(() => open("personal"), 250); }
    }, { threshold: 0.35 });
    io.observe(line);
  }
})();
