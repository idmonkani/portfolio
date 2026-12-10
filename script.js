/* ─────────────────────────────────────────────
   EDIT ME: your details live here.
   ───────────────────────────────────────────── */
const CONFIG = {
  name: "Animesh Chandra",
  firstName: "Animesh",
  footerName: "Animesh C", // shown big in the footer
  initials: "AC",
  email: "animeshc871@gmail.com",
  linkedin: "https://www.linkedin.com/in/animesh-chandra-45b0651a8",
  resume: "https://drive.google.com/file/d/1HTcobWKXWYX0NOkeEn69kQ4-WoP2hIgC/view",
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
document.title = CONFIG.name + " · Product Designer & Builder";

/* ── Giant footer name: split into letters that hop on hover ── */
const giant = $(".giant");
$$("[data-footer-name]").forEach((el) => (el.textContent = CONFIG.footerName));
giant.innerHTML = [...CONFIG.footerName].map((c) => (c === " " ? " " : '<span class="ch">' + c + "</span>")).join("");
/* scale the giant name so it always fits one line */
function fitGiant() {
  giant.style.fontSize = "100px";
  giant.style.width = "max-content";
  const natural = giant.getBoundingClientRect().width;
  giant.style.width = "";
  const ps = getComputedStyle(giant.parentElement);
  const w = giant.parentElement.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight) - 4;
  giant.style.fontSize = Math.min(250, (96 * w * (matchMedia("(max-width: 600px)").matches ? 0.78 : 1)) / natural) + "px";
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

/* ── Process board ── */
const STEPS = [
  {
    caption: "<b>Listen.</b> Talk to users, teammates and the data before touching pixels.",
    notes: [
      ["user", "“I never know where my settings are.”", 6, 12, -3],
      ["PM", "Signups dropped 4% after the redesign.", 38, 8, 2, "blue"],
      ["support", "Top ticket: how do I export?", 70, 14, -2],
      ["user", "“Feels slow on my phone.”", 14, 52, 3],
      ["analytics", "62% of visits are mobile.", 46, 48, -1, "lime"],
      ["eng", "Old API, but we can cache it.", 74, 56, 2],
    ],
  },
  {
    caption: "<b>Sketch.</b> Many rough ideas, quickly. Throw most away, keep the obvious one.",
    notes: [
      ["idea A", "Settings in a ⌘K command bar", 8, 14, -2, "blue"],
      ["idea B", "One-tap export on every table", 42, 10, 3],
      ["idea C", "Skeleton loaders on mobile", 72, 18, -3],
      ["cut", "Onboarding tour (nobody reads it)", 16, 56, 2, "ink"],
      ["keep", "Bottom nav for mobile", 50, 54, -2, "lime"],
    ],
  },
  {
    caption: "<b>Build.</b> Prototype in real code so we can feel it, not just look at it.",
    notes: [
      ["component", "&lt;CommandBar /&gt;", 10, 12, -2, "ink"],
      ["tokens", "space: 4 · 8 · 16 · 24", 44, 16, 2],
      ["a11y", "Focus rings + 4.5:1 contrast", 72, 10, -3, "lime"],
      ["perf", "LCP 2.8s → 1.3s", 18, 56, 3, "blue"],
      ["review", "Tested with 5 users ✓", 54, 58, -1],
    ],
  },
  {
    caption: "<b>Ship.</b> Release, measure, iterate. Then do it again.",
    notes: [
      ["release", "v2.0 is live 🚀", 30, 14, -2, "blue"],
      ["metric", "Signups +11% in 2 weeks", 62, 20, 3, "lime"],
      ["support", "Export tickets −40%", 10, 52, 2],
      ["next", "What do we learn next?", 52, 58, -3, "ink"],
    ],
  },
];
const board = $("[data-board]");
const caption = $("[data-caption]");
const badge = $("[data-badge]");
const stepBtns = $$("[data-step]");
let step = 0, autoplay;

function renderStep(i) {
  step = i;
  stepBtns.forEach((b, j) => {
    b.classList.toggle("is-active", j === i);
    b.classList.toggle("pill", j === i);
    b.setAttribute("aria-selected", j === i);
  });
  const s = STEPS[i];
  board.innerHTML = s.notes
    .map(([who, text, x, y, r, tone = ""], k) =>
      '<div class="note ' + tone + '" style="--x:' + x + "%;--y:" + y + "%;--r:" + r + "deg;--d:" + k * 0.08 + 's"><small>' + who + "</small>" + text + "</div>")
    .join("");
  caption.innerHTML = s.caption;
  badge.textContent = s.notes.length + " notes";
}
stepBtns.forEach((b) =>
  b.addEventListener("click", () => { clearInterval(autoplay); renderStep(+b.dataset.step); })
);
renderStep(0);
if (!reduce) {
  const boardIO = new IntersectionObserver(([e]) => {
    clearInterval(autoplay);
    if (e.isIntersecting) autoplay = setInterval(() => renderStep((step + 1) % STEPS.length), 4200);
  }, { threshold: 0.4 });
  boardIO.observe(board);
}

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

/* ── Playground: drag stickers, double-click to tidy ── */
const play = $("[data-playground]");
const stickers = $$(".sticker", play);
const home = stickers.map((s) => [s.style.getPropertyValue("--x"), s.style.getPropertyValue("--y")]);
let z = 10;
stickers.forEach((s) => {
  s.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    s.setPointerCapture(e.pointerId);
    s.classList.add("dragging");
    s.style.zIndex = ++z;
    const pr = play.getBoundingClientRect();
    const sr = s.getBoundingClientRect();
    const ox = e.clientX - sr.left, oy = e.clientY - sr.top;
    const move = (ev) => {
      const x = Math.max(0, Math.min(ev.clientX - pr.left - ox, pr.width - sr.width));
      const y = Math.max(0, Math.min(ev.clientY - pr.top - oy, pr.height - sr.height));
      s.style.left = x + "px";
      s.style.top = y + "px";
    };
    const up = () => {
      s.classList.remove("dragging");
      s.removeEventListener("pointermove", move);
      s.removeEventListener("pointerup", up);
    };
    s.addEventListener("pointermove", move);
    s.addEventListener("pointerup", up);
  });
});
const tidy = () => stickers.forEach((s, i) => { s.style.left = home[i][0]; s.style.top = home[i][1]; });
play.addEventListener("dblclick", tidy);
/* touch: two quick taps on the empty mat tidy up too (phones don't always send dblclick) */
let lastMatTap = 0;
play.addEventListener("pointerup", (e) => {
  if (e.pointerType === "mouse" || e.target !== play) return;
  const now = Date.now();
  if (now - lastMatTap < 320) { tidy(); lastMatTap = 0; } else lastMatTap = now;
});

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
  const mq = matchMedia("(max-width: 720px)");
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
    wraps.forEach((w) => {
      const r = w.getBoundingClientRect();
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
