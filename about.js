/* ─────────────────────────────────────────────
   About page: shared bits (links, reveal, clock, footer name, back to top)
   + the photo wall (folders → polaroids dealt onto the mat).
   ───────────────────────────────────────────── */
(() => {
  const CONFIG = {
    footerName: "Animesh Chandra",
    giantName: "Animesh",
    email: "animeshc871@gmail.com",
    linkedin: "https://www.linkedin.com/in/animesh-chandra-45b0651a8",
    resume: "/resume.pdf",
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
    giant.innerHTML = [...CONFIG.giantName].map((c) => (c === " " ? " " : '<span class="ch">' + c + "</span>")).join("");
    const fit = () => {
      giant.style.fontSize = "100px"; giant.style.width = "max-content";
      const natural = giant.offsetWidth; // untransformed width (ignores the scaleX stretch)
      giant.style.width = "";
      const ps = getComputedStyle(giant.parentElement);
      const w = giant.parentElement.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) - 4;
      const SX = 1.18; giant.style.setProperty("--sx", SX);
      giant.style.fontSize = Math.min(300, (96 * w * (matchMedia("(max-width: 599px)").matches ? 0.86 : 1)) / (natural * SX)) + "px";
    };
    // measured only when the footer is getting close: measuring it earlier would download the footer's fonts at the top of the page
    const near = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      near.disconnect(); fit(); addEventListener("resize", fit);
      document.fonts && document.fonts.load('800 100px "Bricolage Grotesque"').then(fit, fit);
    }, { rootMargin: "1600px 0px" });
    near.observe(giant.closest(".contact"));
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
    const foot = document.querySelector(".contact"), phone = matchMedia("(max-width: 599px)");
    // phones: step aside once the last line of the footer is on screen, so it never covers it
    const atEnd = () => phone.matches && foot && foot.getBoundingClientRect().bottom - 86 < innerHeight;
    const show = () => top.classList.toggle("is-shown", scrollY > innerHeight * 0.9 && !atEnd());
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
    people: [
      { cap: "family night out", ph: "ph-ppl-1" },
      { cap: "the weekend crew", ph: "ph-ppl-2" },
      { cap: "a little film photo", ph: "ph-ppl-3" },
      { cap: "slow afternoons", ph: "ph-ppl-4" },
      { cap: "all dressed up", ph: "ph-ppl-5" },
      { cap: "the boys", ph: "ph-ppl-6" },
      { cap: "festive fits", ph: "ph-sol-2" },
      { cap: "a few rounds with the bag", ph: "ph-sol-1" },
    ],
    places: [
      { cap: "Taj Mahal, Agra", ph: "ph-place-1" },
      { cap: "Hawa Mahal, Jaipur", ph: "ph-place-2" },
      { cap: "Bangla Sahib at night", ph: "ph-place-3" },
      { cap: "City Palace, Udaipur", ph: "ph-place-4" },
      { cap: "the Beatles Ashram, Rishikesh", ph: "ph-place-5" },
      { cap: "the city from up high", ph: "ph-place-6" },
      { cap: "campus under big clouds", ph: "ph-place-7" },
      { cap: "Qutub Minar, Delhi", ph: "ph-place-8" },
    ],
    food: [
      { cap: "home cooked", ph: "ph-food-1" },
      { cap: "a Vietnamese spread", ph: "ph-food-2" },
      { cap: "cafe lunch", ph: "ph-food-3" },
      { cap: "home cooked, round two", ph: "ph-food-4" },
      { cap: "too pretty to eat", ph: "ph-food-5" },
      { cap: "dinner, plated", ph: "ph-food-6" },
      { cap: "grill night", ph: "ph-food-7" },
      { cap: "a bowl of noodle soup", ph: "ph-food-8" },
    ],
    art: [
      { cap: "pen and ink, no. 1", ph: "ph-art-1" },
      { cap: "pen and ink, no. 2", ph: "ph-art-2" },
      { cap: "pen and ink, no. 3", ph: "ph-art-3" },
      { cap: "pen and ink, no. 4", ph: "ph-art-4" },
      { cap: "pen and ink, no. 5", ph: "ph-art-5" },
      { cap: "pen and ink, no. 6", ph: "ph-art-6" },
      { cap: "pen and ink, no. 7", ph: "ph-art-7" },
      { cap: "pen and ink, no. 8", ph: "ph-art-8" },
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

  /* where the prints land, by how many a folder holds (up to 8): [x %, y %, tilt°] on the wide mat.
     On a phone they pair up in two loose columns, one row per pair, and the mat grows to fit. */
  const SPREAD = {
    1: [[50, 18, -3]],
    2: [[34, 14, -6], [66, 30, 5]],
    3: [[22, 12, -7], [50, 36, 4], [78, 8, -4]],
    4: [[18, 10, -7], [40, 44, 5], [62, 8, -3], [82, 40, 6]],
    5: [[15, 9, -8], [32, 42, 5], [50, 6, -2], [68, 39, 7], [85, 10, -5]],
    6: [[12, 8, -7], [27, 44, 5], [43, 6, -3], [58, 46, 6], [73, 9, -5], [88, 42, 4]],
    7: [[12, 4, -8], [37, 11, 5], [62, 2, -3], [87, 9, 6], [25, 50, 4], [50, 43, -6], [75, 52, 3]],
    8: [[11, 3, -8], [35, 11, 5], [59, 1, -3], [83, 9, 7], [18, 51, 4], [42, 43, -6], [66, 53, 3], [89, 45, -5]],
  };
  const phoneMQ = matchMedia("(max-width: 599px)");
  function lay(cards) {
    const n = Math.min(cards.length, 8), phone = phoneMQ.matches;
    const row = phone ? Math.round(innerWidth * 0.4 * 1.27) + 14 : 0;   // a print is ~1.27× as tall as it is wide
    cards.forEach((c, i) => {
      let x, y, r;
      if (phone) {
        const lone = i === n - 1 && n % 2;                               // an odd last print sits in the middle
        x = lone ? 50 : i % 2 ? 72 : 28;
        y = Math.floor(i / 2) * row + (i % 2 ? 26 : 6) + "px";
        r = [-7, 6, 4, -5, -3, 6, 5, -4][i];
      } else {
        [x, y, r] = SPREAD[n][i];
        y += "%";
      }
      c.style.setProperty("--x", x + "%");
      c.style.setProperty("--y", y);
      c.style.setProperty("--r", r + "deg");
      c.style.setProperty("--z", i + 1);   // each print lies on the one before it, so no photo hides under a paper edge
    });
    line.style.height = phone ? Math.ceil(n / 2) * row + 40 + "px" : "";
  }
  phoneMQ.addEventListener?.("change", () => lay($$(".pola", line)));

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
    // phone: the folders are a swipeable row; bring the picked one to the middle
    const desk = folder.parentElement;
    if (desk.scrollWidth > desk.clientWidth + 1)
      desk.scrollTo({ left: folder.offsetLeft - (desk.clientWidth - folder.offsetWidth) / 2, behavior: instant || reduce ? "auto" : "smooth" });
    const old = $$(".pola", line);
    const prev = folders.find((f) => f.dataset.folder === current);
    const fresh = SETS[name].map(polaroid);
    current = name;
    if (instant || reduce) { old.forEach((o) => o.remove()); lay(fresh); fresh.forEach((n) => line.appendChild(n)); return; }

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
      lay(fresh);
      fresh.forEach((n) => line.appendChild(n));
      bump(folder, 0);
      // 2 · a deck rises out of the folder, fans open, then each print is dealt along an arc
      //     onto its spot, turning in the air and settling as its shadow meets the mat
      const order = fresh.slice().sort((a, b) => (+getComputedStyle(a).zIndex || 0) - (+getComputedStyle(b).zIndex || 0));
      const lift = Math.min(170, line.offsetHeight * 0.32);
      let end = 0;
      order.forEach((n, k) => {
        const [dx, dy] = toFolder(n, folder), r = deg(n);
        const fan = (fresh.indexOf(n) - (fresh.length - 1) / 2) * 9, s = r >= 0 ? 1 : -1;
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
  // first visit: deal the People set the moment the mat comes into view
  if (reduce || !("IntersectionObserver" in window)) open("people", true);
  else {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(() => open("people"), 250); }
    }, { threshold: 0.35 });
    io.observe(line);
  }
})();

/* ── Faster page switches: fetch the next page's HTML before the click ──
   Main nav pages warm up once this page is idle; any other internal link warms
   on hover or touch. The browser keeps that HTML for a minute (vercel.json),
   so the click is answered from cache instead of a fresh trip to the server. */
(() => {
  const seen = new Set([location.pathname]);
  const warm = (href) => {
    let u; try { u = new URL(href, location.href); } catch (_) { return; }
    if (u.origin !== location.origin || /\.[a-z0-9]+$/i.test(u.pathname) || seen.has(u.pathname)) return;
    seen.add(u.pathname);
    fetch(u.pathname, { credentials: "same-origin", priority: "low" }).catch(() => {});
  };
  const c = navigator.connection;
  if (!(c && (c.saveData || /2g/.test(c.effectiveType || "")))) {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
    const go = () => idle(() => document.querySelectorAll('nav a[href^="/"]').forEach((a) => warm(a.href)));
    document.readyState === "complete" ? go() : addEventListener("load", go, { once: true });
  }
  const intent = (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (a) warm(a.href); };
  addEventListener("pointerover", intent, { passive: true });
  addEventListener("touchstart", intent, { passive: true });
})();
