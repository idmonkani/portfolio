/* ─────────────────────────────────────────────
   EDIT ME: your details live here.
   ───────────────────────────────────────────── */
const CONFIG = {
  name: "Animesh Chandra",
  firstName: "Animesh",
  footerName: "Animesh Chandra", // © line in the footer
  giantName: "Animesh", // the big word at the very bottom
  initials: "AC",
  email: "animeshc871@gmail.com",
  linkedin: "https://www.linkedin.com/in/animesh-chandra-45b0651a8",
  resume: "/resume.pdf",
  city: "Gurugram, India",
  timeZone: "Asia/Kolkata",
};

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ── Fill in config ── */
$$("[data-name]").forEach((el) => (el.textContent = CONFIG.name));
$$("[data-first]").forEach((el) => (el.textContent = CONFIG.firstName));
$$("[data-initials]").forEach((el) => (el.textContent = CONFIG.initials));
$$("[data-email]").forEach((el) => (el.textContent = CONFIG.email));
$$("[data-mailto]").forEach((el) => (el.href = "mailto:" + CONFIG.email));
$$("[data-linkedin]").forEach((el) => (el.href = CONFIG.linkedin));
$$("[data-resume]").forEach((el) => (el.href = CONFIG.resume));
$("[data-city]").textContent = CONFIG.city;
$("[data-year]").textContent = new Date().getFullYear();

/* ── Giant footer name: split into letters that hop on hover ── */
const giant = $(".giant");
$$("[data-footer-name]").forEach((el) => (el.textContent = CONFIG.footerName));
giant.innerHTML = [...CONFIG.giantName].map((c) => (c === " " ? " " : '<span class="ch">' + c + "</span>")).join("");
/* scale the giant name so it always fits one line; letters are stretched wide by --sx (CSS) */
const GIANT_SX = 1.18;
function fitGiant() {
  giant.style.fontSize = "100px";
  giant.style.width = "max-content";
  const natural = giant.offsetWidth; // untransformed width (ignores the scaleX stretch)
  giant.style.width = "";
  const ps = getComputedStyle(giant.parentElement);
  const w = giant.parentElement.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) - 4;
  giant.style.setProperty("--sx", GIANT_SX);
  giant.style.fontSize = Math.min(300, (96 * w * (matchMedia("(max-width: 599px)").matches ? 0.86 : 1)) / (natural * GIANT_SX)) + "px";
}
fitGiant();
addEventListener("resize", fitGiant);
document.fonts && document.fonts.ready.then(fitGiant);

/* ── Reveal on scroll ── */
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
  { threshold: 0.15 }
);
$$(".reveal").forEach((el) => io.observe(el));

/* ── Active nav link: Home stays selected; Contact only once the footer is reached ── */
const navLinks = $$(".nav a");
const navHome = navLinks.find((a) => a.classList.contains("is-active")) || navLinks[0];
const navContact = navLinks.find((a) => a.getAttribute("href") === "#contact"); // none now: Contact is a plain button outside the nav
const navFooter = $("footer#contact");
function setNav() {
  const atFooter = navFooter && navFooter.getBoundingClientRect().top < innerHeight * 0.6;
  const on = atFooter && navContact ? navContact : navHome;
  navLinks.forEach((a) => a.classList.toggle("is-active", a === on));
  if (navContact) navContact.classList.toggle("is-active", on === navContact);
}
addEventListener("scroll", setNav, { passive: true });
addEventListener("resize", setNav);
setNav();

/* ── Copy email ── */
const toast = $("[data-toast]");
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toast.classList.remove("show"), 1800);
}
$("[data-copy]")?.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(CONFIG.email); showToast("Email copied ✓"); }
  catch { showToast(CONFIG.email); }
});

/* ── Hero: parallax float layer + tilting ID card ── */
const hero = $("[data-intro]");
const card = $("[data-tilt]") || document.createElement("div");
if (!reduce && matchMedia("(pointer: fine)").matches) {
  const floats = $$(".tokens > *");
  // one layout read + style write per frame, not per mouse event
  let hx = 0, hy = 0, hraf = 0;
  hero.addEventListener("pointermove", (e) => {
    hx = e.clientX; hy = e.clientY;
    if (!hraf) hraf = requestAnimationFrame(parallax);
  }, { passive: true });
  function parallax() {
    hraf = 0;
    const r = hero.getBoundingClientRect();
    const nx = (hx - r.left) / r.width - 0.5;
    const ny = (hy - r.top) / r.height - 0.5;
    floats.forEach((el) => {
      if (el.classList.contains("is-dragging")) return;
      const d = +el.dataset.depth || 10;
      el.style.setProperty("--px", (-nx * d * 2).toFixed(1));
      el.style.setProperty("--py", (-ny * d * 2).toFixed(1));
    });
    card.style.setProperty("--ry", (nx * 16).toFixed(2) + "deg");
    card.style.setProperty("--rx", (-ny * 12).toFixed(2) + "deg");
  }
  hero.addEventListener("pointerleave", () => {
    cancelAnimationFrame(hraf); hraf = 0;
    floats.forEach((el) => { el.style.setProperty("--px", 0); el.style.setProperty("--py", 0); });
    card.style.setProperty("--ry", "0deg");
    card.style.setProperty("--rx", "0deg");
  });
}

/* "Hi" button swaps greetings */
const hiBtn = $("[data-hi]");
const greetings = ["Hi, I'm {n}", "Hola!", "Namaste 🙏", "Bonjour!", "Ciao!", "Hey there"];
let gi = 0;
if (hiBtn) hiBtn.addEventListener("click", () => {
  gi = (gi + 1) % greetings.length;
  $(".hi-text", hiBtn).textContent = greetings[gi].replace("{n}", CONFIG.firstName);
  hiBtn.animate([{ scale: 1 }, { scale: 1.15 }, { scale: 1 }], { duration: 400, easing: "cubic-bezier(.3,1.5,.5,1)" });
});

/* ── About: lines light up as you scroll ── */
const lines = $$("[data-lines] .line");
function lightLines() {
  const mid = innerHeight * 0.62;
  lines.forEach((l) => l.classList.toggle("lit", l.getBoundingClientRect().top < mid));
}
let llRaf = 0;
addEventListener("scroll", () => { if (!llRaf) llRaf = requestAnimationFrame(() => { llRaf = 0; lightLines(); }); }, { passive: true });
lightLines();

/* ── Work cards: soft tilt ── */
if (!reduce && matchMedia("(pointer: fine)").matches) {
  $$("[data-tilt-soft]").forEach((v) => {
    v.addEventListener("pointermove", (e) => {
      const r = v.getBoundingClientRect();
      v.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + "deg");
      v.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(2) + "deg");
    });
    v.addEventListener("pointerleave", () => { v.style.setProperty("--rx", "0deg"); v.style.setProperty("--ry", "0deg"); });
  });
}

/* ── Playground: a 20-second matching game ──
   The stickers drop into a pile at the bottom when the board comes into view. Each one leaves a
   dashed outline of its own shape on the wall; drag every sticker onto its outline before the
   20-second timer runs out. Win: they all glow, then fall back into the pile for another go. */
const play = $("[data-playground]");
const stickers = $$(".sticker", play);
(() => {
  if (!play || !stickers.length) return;
  const LIMIT = 20;
  const imgs = stickers.map((s) => $("img", s));
  imgs.forEach((im) => { im.loading = "eager"; });
  play.classList.add("is-game");

  const hud = document.createElement("div");
  hud.className = "pg-hud";
  hud.setAttribute("aria-live", "polite");
  hud.innerHTML = '<span class="pg-time">0:20</span><span class="pg-count">0/' + stickers.length + '</span><span class="pg-msg">Drag one to start</span>';
  play.appendChild(hud);
  const tEl = $(".pg-time", hud), cEl = $(".pg-count", hud), mEl = $(".pg-msg", hud);

  const sils = stickers.map((s) => {
    const c = document.createElement("canvas");
    c.className = "pg-sil";
    c.setAttribute("aria-hidden", "true");
    play.insertBefore(c, play.firstChild);
    return c;
  });

  let slots = [], placed = new Set(), state = "idle", t0 = 0, timer = 0, z = 20, dropped = false;
  const sz = (s) => [s.offsetWidth, s.offsetHeight];
  const rand = (a, b) => a + Math.random() * (b - a);

  // ── layout: hand-composed scatter of outlines (centre x, centre y as a share of the board, tilt) ──
  // order: books, gym, music, podcast, art, photography, writing, movies, cardio.
  // writing + cardio sit low on purpose, so the pile half-hides them.
  const WIDE = [[.12, .25, -8], [.32, .17, 5], [.53, .27, -6], [.73, .19, 7], [.89, .47, -5], [.22, .57, 6], [.07, .79, -7], [.47, .58, -3], [.69, .72, 8]];
  const NARROW = [[.25, .13, -8], [.71, .16, 6], [.49, .30, -5], [.19, .42, 6], [.79, .40, -6], [.35, .58, 5], [.74, .61, -4], [.15, .81, -7], [.63, .85, 7]];
  const PAD = 10;
  function layout() {
    const W = play.clientWidth, narrow = W < 600;
    const H = narrow ? 540 : Math.round(Math.max(520, Math.min(600, W * 0.48)));
    play.style.height = H + "px";
    const spots = narrow ? NARROW : WIDE;
    slots = stickers.map((s, i) => {
      const [w, h] = sz(s), [fx, fy, r] = spots[i];
      const x = Math.round(Math.max(8, Math.min(W - w - 8, fx * W - w / 2)));
      const y = Math.round(Math.max(narrow ? 46 : 54, Math.min(H - h - 8, fy * H - h / 2)));
      return { x, y, r };
    });
    sils.forEach((c, i) => {
      const [w, h] = sz(stickers[i]);
      c.style.left = slots[i].x - PAD + "px"; c.style.top = slots[i].y - PAD + "px";
      c.style.width = w + PAD * 2 + "px"; c.style.height = h + PAD * 2 + "px";
      c.style.rotate = slots[i].r + "deg";
    });
  }

  // ── outline: trace the sticker's own edge (Moore neighbour walk), smooth it, draw it as a
  //    pressed-in shape with round dashes ──
  function contour(im, w, h, grow) {
    const m = document.createElement("canvas"), W = w + PAD * 2, H = h + PAD * 2;
    m.width = W; m.height = H;
    const g = m.getContext("2d", { willReadFrequently: true });
    for (let a = 0; a < 16; a++) g.drawImage(im, PAD + Math.cos(a / 8 * Math.PI) * grow, PAD + Math.sin(a / 8 * Math.PI) * grow, w, h);
    const px = g.getImageData(0, 0, W, H).data;
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[(y * W + x) * 4 + 3] > 90;
    let sx = -1, sy = -1;
    for (let y = 0; y < H && sx < 0; y++) for (let x = 0; x < W; x++) if (inside(x, y)) { sx = x; sy = y; break; }
    if (sx < 0) return [];
    const dx = [1, 1, 0, -1, -1, -1, 0, 1], dy = [0, 1, 1, 1, 0, -1, -1, -1];
    const pts = [[sx, sy]];
    let cx = sx, cy = sy, dir = 7, guard = W * H;
    do {
      let found = false;
      for (let k = 0; k < 8; k++) {
        const d = (dir + 6 + k) % 8, nx = cx + dx[d], ny = cy + dy[d];
        if (inside(nx, ny)) { cx = nx; cy = ny; dir = d; found = true; break; }
      }
      if (!found) break;
      pts.push([cx, cy]);
    } while ((cx !== sx || cy !== sy) && --guard);
    // light smoothing: average each point with its neighbours, then keep every 3rd
    const n = pts.length, sm = [];
    for (let i = 0; i < n; i += 3) {
      let ax = 0, ay = 0;
      for (let k = -3; k <= 3; k++) { const p = pts[(i + k + n) % n]; ax += p[0]; ay += p[1]; }
      sm.push([ax / 7, ay / 7]);
    }
    return sm;
  }
  function pathOf(ctx, pts, d, keep) {
    if (!keep) ctx.beginPath();
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2 * d, (a[1] + b[1]) / 2 * d];
    let p = mid(pts[n - 1], pts[0]);
    ctx.moveTo(p[0], p[1]);
    for (let i = 0; i < n; i++) { const q = mid(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0] * d, pts[i][1] * d, q[0], q[1]); }
    ctx.closePath();
  }
  // engraved cavity: shaded floor, a deep shadow thrown in from the top-left wall,
  // a light catch on the bottom-right wall, and a bright lip on the mat around it
  function drawSil(i) {
    const im = imgs[i], c = sils[i], [w, h] = sz(stickers[i]);
    if (!im.naturalWidth || !w) return;
    const pts = contour(im, w, h, 2);
    if (pts.length < 8) return;
    const d = Math.min(2, devicePixelRatio || 1), W = Math.ceil((w + PAD * 2) * d), H = Math.ceil((h + PAD * 2) * d);
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    x.clearRect(0, 0, W, H);
    // lip: light rim just outside the bottom-right edge, faint dark rim at the top-left
    x.save(); x.translate(0.9 * d, 1.1 * d); pathOf(x, pts, d); x.lineWidth = 2 * d; x.strokeStyle = "rgba(255,255,255,.95)"; x.stroke(); x.restore();
    x.save(); x.translate(-0.6 * d, -0.7 * d); pathOf(x, pts, d); x.lineWidth = 1.4 * d; x.strokeStyle = "rgba(20,20,20,.10)"; x.stroke(); x.restore();
    // floor
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(20,20,20,.13)"); g.addColorStop(1, "rgba(20,20,20,.07)");
    pathOf(x, pts, d); x.fillStyle = g; x.fill();
    // walls: shadows cast inward by a frame around the cavity
    const wall = (col, blur, ox, oy) => {
      x.save(); pathOf(x, pts, d); x.clip();
      x.beginPath(); x.rect(-W, -H, W * 3, H * 3); pathOf(x, pts, d, true);
      x.shadowColor = col; x.shadowBlur = blur * d; x.shadowOffsetX = ox * d; x.shadowOffsetY = oy * d;
      x.fillStyle = "#000"; x.fill("evenodd"); x.restore();
    };
    wall("rgba(20,20,20,.42)", 7, 2.5, 3.5);
    wall("rgba(20,20,20,.25)", 2, 1, 1.4);
    wall("rgba(255,255,255,.7)", 3, -1.5, -2);
    // fine dotted guide on the wall so the shape still reads at a glance
    pathOf(x, pts, d);
    x.setLineDash([1 * d, 5.5 * d]); x.lineCap = "round"; x.lineWidth = 1.8 * d; x.strokeStyle = "rgba(20,20,20,.32)"; x.stroke(); x.setLineDash([]);
  }

  // ── pile: random spots along the bottom ──
  function pileSpot(i, k, n) {
    const W = play.clientWidth, H = play.clientHeight, [w, h] = sz(stickers[i]), narrow = W < 600;
    const x = Math.max(4, Math.min(W - w - 4, W * (k + 0.5) / n - w / 2 + rand(-w * 0.3, w * 0.3)));
    const y = H - h - 10 - rand(0, narrow ? h * 0.55 : 22);
    return { x: Math.round(x), y: Math.round(y), r: Math.round(rand(-22, 22)) };
  }
  function setPos(s, p, r) { s.style.left = p.x + "px"; s.style.top = p.y + "px"; if (r != null) s.style.setProperty("--r", r + "deg"); }
  function fall(s, delay, from) {
    if (reduce) return;
    s.animate([{ translate: "0 " + from + "px", opacity: 1 }, { translate: "0 0", offset: 0.72, easing: "ease-out" }, { translate: "0 -14px", offset: 0.86, easing: "ease-in" }, { translate: "0 0" }],
      { duration: 900, delay, easing: "cubic-bezier(.55,0,1,.45)", fill: "backwards" });
  }
  function pileAll(animate) {
    const order = stickers.map((_, i) => i).sort(() => Math.random() - 0.5);
    order.forEach((i, k) => {
      const s = stickers[i], from = -(s.offsetTop + s.offsetHeight + 40);
      s.classList.remove("placed"); s.classList.add("no-ease");
      const p = pileSpot(i, k, order.length);
      setPos(s, p, p.r); s.style.zIndex = 10 + k;
      if (animate) fall(s, k * 70, Math.min(-120, from - p.y + s.offsetTop));
      requestAnimationFrame(() => s.classList.remove("no-ease"));
    });
    placed.clear(); sils.forEach((c) => c.classList.remove("done", "near"));
    update();
  }

  // ── timer + hud ──
  function fmt(sec) { sec = Math.max(0, Math.ceil(sec)); return "0:" + String(sec).padStart(2, "0"); }
  function update() { cEl.textContent = placed.size + "/" + stickers.length; }
  function start() {
    state = "run"; t0 = performance.now(); play.classList.remove("is-won", "is-up"); mEl.textContent = "";
    clearInterval(timer);
    timer = setInterval(() => {
      const left = LIMIT - (performance.now() - t0) / 1000;
      tEl.textContent = fmt(left); play.classList.toggle("is-low", left <= 5);
      if (left <= 0) lose();
    }, 100);
  }
  function stop() { clearInterval(timer); play.classList.remove("is-low"); }
  // win: stickers glow in place, then a thank-you card; closing it (or 8s) drops them back for another go
  const card = document.createElement("div");
  card.className = "pg-win";
  card.setAttribute("role", "status");
  card.innerHTML = '<div class="pg-win-card"><span class="pg-win-chip mono"></span>' +
    '<p class="pg-win-h">Thanks for getting to <span class="serif">know me.</span></p>' +
    '<p class="pg-win-p"></p><button type="button" class="pg-win-btn">Play again</button></div>';
  play.appendChild(card);
  let winT = 0;
  function reset() {
    clearTimeout(winT); if (state !== "won") return;
    card.classList.remove("on"); play.classList.remove("is-won", "is-done");
    pileAll(true); state = "idle"; tEl.textContent = fmt(LIMIT); mEl.textContent = "Drag one to start";
  }
  $(".pg-win-btn", card).addEventListener("click", reset);
  card.addEventListener("pointerdown", (e) => e.stopPropagation());
  function win() {
    stop(); state = "won";
    const took = ((performance.now() - t0) / 1000).toFixed(1);
    tEl.textContent = took + "s"; mEl.textContent = "All matched";
    play.classList.add("is-won");
    $(".pg-win-chip", card).textContent = "9/9 · " + took + "s";
    $(".pg-win-p", card).textContent = "All nine in " + took + " seconds. That's the off-the-clock me, pieced together by you.";
    setTimeout(() => { if (state !== "won") return; play.classList.add("is-done"); card.classList.add("on"); $(".pg-win-btn", card).focus({ preventScroll: true }); }, 1100);
    winT = setTimeout(reset, 9000);
  }
  function lose() {
    stop(); state = "up"; tEl.textContent = "0:00"; mEl.textContent = "Time's up";
    play.classList.add("is-up");
    setTimeout(() => { play.classList.remove("is-up"); pileAll(true); state = "idle"; tEl.textContent = fmt(LIMIT); mEl.textContent = "Try again"; }, 1200);
  }

  // ── drag + snap ──
  stickers.forEach((s, i) => {
    s.addEventListener("pointerdown", (e) => {
      if (placed.has(i) || state === "won" || state === "up") return;
      e.preventDefault();
      if (state === "idle") start();
      try { s.setPointerCapture(e.pointerId); } catch (_) {}
      s.classList.add("dragging");
      s.style.zIndex = ++z;
      // use the untilted box (offsetLeft/Top), not the rotated bounding rect, so nothing jumps on pickup
      const pr = play.getBoundingClientRect(), bx = pr.left + play.clientLeft, by = pr.top + play.clientTop;
      const ox = e.clientX - bx - s.offsetLeft, oy = e.clientY - by - s.offsetTop, [w, h] = sz(s);
      const tol = Math.max(14, Math.min(w, h) * 0.2);
      let x = s.offsetLeft, y = s.offsetTop;
      const move = (ev) => {
        x = Math.max(0, Math.min(ev.clientX - bx - ox, play.clientWidth - w));
        y = Math.max(0, Math.min(ev.clientY - by - oy, play.clientHeight - h));
        s.style.left = x + "px"; s.style.top = y + "px";
        sils[i].classList.toggle("near", Math.hypot(x - slots[i].x, y - slots[i].y) < tol * 2.5);
      };
      const up = () => {
        s.classList.remove("dragging");
        s.removeEventListener("pointermove", move);
        s.removeEventListener("pointerup", up);
        s.removeEventListener("pointercancel", up);
        sils[i].classList.remove("near");
        if (state === "run" && Math.hypot(x - slots[i].x, y - slots[i].y) < tol) {
          placed.add(i); s.classList.add("placed");
          if (!reduce) $("img", s).animate([{ scale: 1.08 }, { scale: 0.97, offset: 0.6 }, { scale: 1 }], { duration: 380, easing: "ease-out" }); sils[i].classList.add("done");
          setPos(s, slots[i], slots[i].r); update();
          if (placed.size === stickers.length) win();
        }
      };
      s.addEventListener("pointermove", move);
      s.addEventListener("pointerup", up);
      s.addEventListener("pointercancel", up);
    });
  });

  // ── boot: lay out, trace outlines, drop when the board scrolls into view ──
  const ready = Promise.all(imgs.map((im) => (im.complete && im.naturalWidth ? Promise.resolve() : im.decode().catch(() => {}))));
  function relayout() {
    layout(); sils.forEach((_, i) => drawSil(i));
    stickers.forEach((s, i) => { if (placed.has(i)) setPos(s, slots[i], slots[i].r); });
    if (dropped) { const rest = stickers.map((_, i) => i).filter((i) => !placed.has(i)); rest.forEach((i, k) => { const p = pileSpot(i, k, rest.length); setPos(stickers[i], p); }); }
  }
  ready.then(() => {
    layout(); sils.forEach((_, i) => drawSil(i));
    const drop = () => { if (dropped) return; dropped = true; play.classList.add("is-dropped"); pileAll(true); };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { drop(); io.disconnect(); } }, { threshold: 0.35 });
      io.observe(play);
    } else drop();
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(relayout, 150); });
  });
})();

/* ── Kind words: a looping rail that drifts right-to-left on its own; arrows, drag and swipe still work,
   and a name cursor follows you around each card ── */
(() => {
  const rail = $("[data-kw-rail]");
  if (!rail) return;
  const orig = $$(".kw-card", rail), prev = $("[data-kw-prev]"), next = $("[data-kw-next]");
  // one copy of the set, so the loop never shows a gap
  orig.forEach((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); k.classList.add("kw-clone"); rail.appendChild(k); });
  const cards = $$(".kw-card", rail);
  const setW = () => cards[orig.length].offsetLeft - cards[0].offsetLeft;
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const wrap = () => { const w = setW(); if (rail.scrollLeft >= w) rail.scrollLeft -= w; else if (rail.scrollLeft <= 0) rail.scrollLeft += w; };

  // ── autoplay ──
  const SPEED = 91; // px per second (1.3x of 70)
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pos = 0, last = 0, holdUntil = 0, hovering = false, visible = false, mine = false, raf = 0;
  const hold = (ms = 2600) => { holdUntil = performance.now() + ms; };
  function tick(t) {
    const dt = last ? Math.min(64, t - last) : 0; last = t;
    if (visible && !hovering && !down && t > holdUntil && !document.hidden) {
      pos += (SPEED * dt) / 1000;
      const w = setW();
      if (pos >= w) pos -= w;
      mine = true; rail.scrollLeft = pos;
    } else pos = rail.scrollLeft;
    raf = visible ? requestAnimationFrame(tick) : 0;   // sleeps while the rail is off screen
  }
  rail.addEventListener("scroll", () => { if (mine) { mine = false; return; } wrap(); pos = rail.scrollLeft; }, { passive: true });
  if (!still) {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !raf) { last = 0; raf = requestAnimationFrame(tick); } }, { threshold: 0.2 }).observe(rail);
  }
  rail.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hovering = true; });
  rail.addEventListener("pointerleave", () => { hovering = false; hold(600); });
  rail.addEventListener("touchstart", () => hold(4000), { passive: true });
  rail.addEventListener("focusin", () => hold(6000));

  // ── arrows + keys ──
  const go = (dir) => {
    hold(3200);
    if (dir < 0 && rail.scrollLeft < step()) rail.scrollLeft += setW();
    rail.scrollBy({ left: dir * step(), behavior: "smooth" });
  };
  prev && prev.addEventListener("click", () => go(-1));
  next && next.addEventListener("click", () => go(1));
  rail.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  });

  // ── mouse drag (touch scrolls natively) ──
  let down = null;
  rail.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button !== 0) return; down = { x: e.clientX, s: rail.scrollLeft, moved: false }; });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (!down.moved && Math.abs(dx) > 5) { down.moved = true; rail.classList.add("is-drag"); }
    if (down.moved) rail.scrollLeft = down.s - dx;
  });
  addEventListener("pointerup", () => {
    if (!down) return;
    if (down.moved) rail.classList.remove("is-drag");
    down = null; hold(1800);
  });

  // ── name cursors ──
  const park = (c) => { c.style.setProperty("--w", c.offsetWidth + "px"); c.style.setProperty("--h", c.offsetHeight + "px"); };
  const fine = !matchMedia("(hover: none)").matches;
  cards.forEach((c) => {
    park(c);
    const cur = $(".kw-cur", c);
    if (!cur || !fine) return;
    c.addEventListener("pointermove", (e) => {
      if (rail.classList.contains("is-drag")) return;
      const r = c.getBoundingClientRect();
      // hover up-left of the real pointer, so it sits beside the site's own YOU tag instead of under it
      const x = Math.max(8, Math.min(r.width - 110, e.clientX - r.left - 96));
      const y = Math.max(8, Math.min(r.height - 50, e.clientY - r.top - 58));
      cur.style.translate = x + "px " + y + "px";
      c.classList.add("is-near");
    });
    c.addEventListener("pointerleave", () => { cur.style.translate = ""; c.classList.remove("is-near"); });
  });
  addEventListener("resize", () => cards.forEach(park));
})();

/* ── Live clock ── */
const clockEl = $("[data-clock]");
const statusEl = $("[data-status]");
function tick() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: CONFIG.timeZone });
  clockEl.textContent = fmt.format(now);
  const h = +new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: CONFIG.timeZone }).format(now);
  statusEl.textContent = h >= 9 && h < 19 ? "online" : h >= 19 && h < 23 ? "🍝 offline" : "😴 asleep";
}
tick();
setInterval(tick, 15000);

/* ── Hero: rotating word ("I design …") ── */
(() => {
  const word = $("[data-swap] .swap-word");
  if (!word || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const words = ["interfaces", "systems", "flows", "products", "emotions", "experiences"];
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    word.classList.add("is-out");
    setTimeout(() => {
      i = (i + 1) % words.length;
      word.textContent = words[i];
      word.classList.remove("is-out");
      word.classList.add("is-in");
      void word.offsetWidth;            // restart from below
      word.classList.remove("is-in");
    }, 450);
  }, 2200);
})();

/* ── Hero stickers: drag them anywhere on the blue hero (positions remembered) ── */
(() => {
  const layer = $(".intro .tokens");
  if (!layer) return;
  const stickers = $$(".stk-wrap", layer);
  const mq = matchMedia("(max-width: 599px)");
  const key = () => "ac-patches3-" + (mq.matches ? "m" : "d");
  const load = () => { try { return JSON.parse(localStorage.getItem(key())) || {}; } catch { return {}; } };
  const save = (all) => { try { localStorage.setItem(key(), JSON.stringify(all)); } catch {} };
  const place = (el, x, y) => {
    el.style.setProperty("--x", x.toFixed(2) + "%", "important");
    el.style.setProperty("--y", y.toFixed(2) + "%", "important");
  };
  const home = stickers.map((el) => [el.style.getPropertyValue("--x"), el.style.getPropertyValue("--y")]);
  const goHome = (el, i) => { el.style.setProperty("--x", home[i][0]); el.style.setProperty("--y", home[i][1]); };
  const restore = () => {
    const saved = load();
    stickers.forEach((el, i) => (saved[i] ? place(el, saved[i][0], saved[i][1]) : goHome(el, i)));
  };
  restore();
  mq.addEventListener("change", restore);

  let top = 10;
  stickers.forEach((el, i) => {
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const W = layer.clientWidth, H = layer.clientHeight;
      const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
      const w = el.offsetWidth, h = el.offsetHeight;
      let moved = false, x = 0, y = 0;
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
      el.style.zIndex = ++top;
      window.acFx?.pop();
      window.acFx?.haptic(10);
      const move = (ev) => {
        const nx = Math.min(Math.max(ox + ev.clientX - sx, -w * 0.4), W - w * 0.6);
        const ny = Math.min(Math.max(oy + ev.clientY - sy, -h * 0.2), H - h * 0.6);
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 3) moved = true;
        x = (nx / W) * 100; y = (ny / H) * 100;
        if (moved) place(el, x, y);
      };
      const up = () => {
        el.classList.remove("is-dragging");
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        el.classList.toggle("was-dragged", moved);
        setTimeout(() => el.classList.remove("was-dragged"), 0);
        if (moved) {
          const all = load(); all[i] = [x, y]; save(all);
          window.acFx?.thud();
          window.acFx?.haptic(18);
        }
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    });
    // double-click (or double-tap on touch) sends a sticker back to its default spot
    const reset = () => {
      const all = load();
      all[i] = null;
      save(all);
      goHome(el, i);
      window.acFx?.pop();
    };
    el.addEventListener("dblclick", reset);
    let lastTap = 0;
    el.addEventListener("pointerup", (e) => {
      if (e.pointerType === "mouse") return;
      setTimeout(() => {   // runs after the drag handler has marked whether this was a drag
        if (el.classList.contains("was-dragged")) { lastTap = 0; return; }
        const now = Date.now();
        if (now - lastTap < 350) { reset(); lastTap = 0; } else lastTap = now;
      }, 0);
    });
  });
})();

/* Patch sheen: the light streak on each woven patch follows the pointer,
   like a glossy thread catching light as you move around it. */
(() => {
  const wraps = [...document.querySelectorAll(".stk-wrap")];
  if (!wraps.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let raf = 0, px = 0, py = 0;
  const paint = () => {
    raf = 0;
    // measure every patch first, then write, so the page is laid out once; patches off screen are skipped
    const rects = wraps.map((w) => w.getBoundingClientRect());
    wraps.forEach((w, i) => {
      const r = rects[i];
      if (r.bottom < 0 || r.top > innerHeight) return;
      const dx = (px - (r.left + r.width / 2)) / innerWidth, dy = (py - (r.top + r.height / 2)) / innerHeight;
      w.style.setProperty("--sx", `${Math.max(0, Math.min(100, 50 - (dx + dy * 0.5) * 140))}%`);
    });
  };
  addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
})();

/* ── Back to top: show after the hero, smooth scroll up ── */
(() => {
  const btn = document.querySelector("[data-to-top]");
  if (!btn) return;
  let ticking = false;
  const update = () => { ticking = false; btn.classList.toggle("is-shown", scrollY > innerHeight * 0.9); };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    window.acFx?.pop?.();
  });
})();

/* ── arriving with /#contact (the Contact tab on any page): land on the footer ── */
(() => {
  // on Home itself: the Contact tab glides down to the footer (it sits behind the page, so a plain #anchor can't reach it)
  document.querySelectorAll('a[href="#contact"], a[href="/#contact"]').forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    history.replaceState(null, "", "#contact");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: reduce ? "instant" : "smooth" });
  }));
  if (location.hash !== "#contact") return;
  let moved = false;   // never yank someone who already started scrolling
  ["wheel", "touchstart", "keydown"].forEach((t) => addEventListener(t, () => (moved = true), { once: true, passive: true }));
  const toFooter = () => { if (moved) return; window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }); setNav(); };
  requestAnimationFrame(() => setTimeout(toFooter, 30));
  addEventListener("load", () => setTimeout(toFooter, 60), { once: true });
  // late images can grow the page: settle once more
  setTimeout(toFooter, 900);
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
