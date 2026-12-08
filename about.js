/* ─────────────────────────────────────────────
   About page: shared bits (links, reveal, clock, footer name, back to top)
   + the photo wall (folders → polaroids on strings).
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

  /* links */
  $$("[data-mailto]").forEach((el) => (el.href = "mailto:" + CONFIG.email));
  $$("[data-linkedin]").forEach((el) => (el.href = CONFIG.linkedin));
  $$("[data-resume]").forEach((el) => (el.href = CONFIG.resume));
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* reveal on scroll */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
    { threshold: 0.15 }
  );
  $$(".reveal").forEach((el) => io.observe(el));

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
      giant.style.fontSize = Math.min(250, (96 * w) / natural) + "px";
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
      { cap: "long rides", a: "#ffd1dc", b: "#ff8fab" },
      { cap: "sketchbook", a: "#fdf6e3", b: "#e8d9a8" },
      { cap: "quiet cafés", a: "#e2d4c4", b: "#b08968" },
      { cap: "skies", a: "#cfe7ff", b: "#6fa8ff" },
      { cap: "film photos", a: "#e5e5e5", b: "#9a9a94" },
    ],
  };
  const wall = $("[data-wall]");
  const line = $("[data-line]");
  const folders = $$("[data-folder]");
  if (!wall || !line) return;
  wall.addEventListener("scroll", () => { wall.scrollTop = 0; wall.scrollLeft = 0; }); // older browsers without overflow: clip

  function polaroid(p, i) {
    const f = document.createElement("figure");
    f.className = "pola";
    const img = p.src
      ? '<img src="' + p.src + '" alt="' + p.cap + '" loading="lazy" style="width:100%;height:100%;object-fit:cover" />'
      : "<span>photo " + String(i + 1).padStart(2, "0") + "</span>";
    f.innerHTML =
      '<i class="pola-string"></i><span class="pola-clip"></span>' +
      '<div class="pola-card"><div class="pola-img" style="--h1:' + (p.a || "#eee") + ";--h2:" + (p.b || "#ccc") + '">' + img + "</div>" +
      "<figcaption>" + p.cap + "</figcaption></div>";
    return f;
  }
  // vector from an element's centre to the folder's centre (for fly-in / fly-out)
  function toFolder(el, folder) {
    const a = el.getBoundingClientRect(), b = folder.getBoundingClientRect();
    return [b.left + b.width / 2 - (a.left + a.width / 2), b.top + b.height / 2 - (a.top + a.height / 2)];
  }

  let current = null, busy = false;
  function open(name, instant) {
    if (busy || name === current || !SETS[name]) return;
    const folder = folders.find((f) => f.dataset.folder === name);
    folders.forEach((f) => {
      const on = f === folder;
      f.classList.toggle("is-open", on);
      f.setAttribute("aria-selected", String(on));
    });
    const old = $$(".pola", line);
    const fresh = SETS[name].map(polaroid);
    current = name;
    if (instant || reduce) { old.forEach((o) => o.remove()); fresh.forEach((n) => line.appendChild(n)); return; }

    busy = true;
    // old set: tucked back into the folder it came from
    const prev = folders.find((f) => f.dataset.folder === old[0]?.dataset.from) || folder;
    const outs = old.map((o, i) => {
      const [dx, dy] = toFolder(o, prev);
      return o.animate(
        [{ translate: "0 0", scale: 1, opacity: 1 }, { translate: dx + "px " + dy + "px", scale: 0.2, opacity: 0 }],
        { duration: 380, delay: i * 35, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }
      ).finished;
    });
    Promise.all(outs).then(() => {
      old.forEach((o) => o.remove());
      fresh.forEach((n) => { n.dataset.from = name; line.appendChild(n); });
      // new set: flies out of the folder and clips onto its string
      fresh.forEach((n, i) => {
        const [dx, dy] = toFolder(n, folder);
        n.animate(
          [
            { translate: dx + "px " + dy + "px", scale: 0.2, opacity: 0 },
            { opacity: 1, offset: 0.25 },
            { translate: "0 0", scale: 1, opacity: 1 },
          ],
          { duration: 720, delay: i * 75, easing: "cubic-bezier(.3,1.35,.5,1)", fill: "backwards" }
        );
      });
      window.acFx?.thud?.();
      setTimeout(() => { busy = false; }, 720 + fresh.length * 75);
    });
    window.acFx?.tick?.();
  }
  folders.forEach((f) => f.addEventListener("click", () => open(f.dataset.folder)));
  open("personal", true);
  $$(".pola", line).forEach((n) => (n.dataset.from = "personal"));
})();
