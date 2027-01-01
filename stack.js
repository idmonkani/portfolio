/* Case study cards as stacked folders (experiment, 2026-12-23). Styles in stack.css. */
(() => {
  const NAMES = { "/cx": "CX", "/alfred": "Alfred", "/comms": "Comms", "/karbon": "Karbon", "/cng": "CNG",
    "/chowk-bazaar": "Chowk", "/pet": "Pet", "/pill": "Pill", "/scooter": "Scooter" };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const el = (cls, html) => { const e = document.createElement("span"); e.className = cls; e.setAttribute("aria-hidden", "true"); e.innerHTML = html; return e; };
  let no = 0;

  const stacks = [...document.querySelectorAll(".cs-list")].map((list) => {
    const cards = [...list.querySelectorAll(":scope > .cs-card")];
    if (cards.length < 2) return null;
    const label = cards.map((c) => `<b>${String(++no).padStart(2, "0")}</b>${NAMES[c.getAttribute("href")] || ""}`);
    const s = { list, cards, bodies: [], top: 0, h: 0, gap: 0 };
    const go = (i) => (e) => { e.preventDefault(); e.stopPropagation(); jump(s, i); };
    cards.forEach((card, i) => {
      card.classList.remove("reveal");
      if (card.getAttribute("href") === "/cx") card.classList.add("cs-cx");
      card.style.setProperty("--i", i);
      const body = document.createElement("div"); body.className = "st-body";
      const inner = document.createElement("div"); inner.className = "st-in";
      inner.append(...card.childNodes); body.append(inner);
      const tab = el("st-tab" + (i === cards.length - 1 ? " st-last" : ""), label[i]);
      tab.addEventListener("click", go(i));
      card.append(tab, body);
      s.bodies.push(body);
      card.addEventListener("focus", () => { if (card.matches(":focus-visible")) jump(s, i); });
    });
    /* dashed slots sit behind everything, inside the first folder */
    cards.slice(1).forEach((_, k) => {
      const slot = el("st-slot" + (k === cards.length - 2 ? " st-last" : ""), label[k + 1]); slot.style.setProperty("--i", k + 1);
      slot.addEventListener("click", go(k + 1)); cards[0].prepend(slot);
    });
    list.style.setProperty("--n", cards.length);
    /* the heading above and its cards share one frame, so they pin and let go together */
    const head = list.previousElementSibling;
    if (head && head.matches(".section-head, .wk-group")) {
      const stage = document.createElement("div"); stage.className = "st-stage";
      head.before(stage); stage.append(head, list); head.classList.add("st-head"); s.head = head; s.stage = stage;
    }
    return s;
  }).filter(Boolean);
  if (!stacks.length) return;

  function jump(s, i) {
    const y = s.list.getBoundingClientRect().top + scrollY + i * (s.cards[0].offsetHeight + s.gap) - s.top;
    scrollTo({ top: Math.round(y), behavior: calm.matches ? "instant" : "smooth" });
  }

  /* one height per stack: tall enough for the longest text, never taller than the space under the nav */
  function measure() {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;height:100svh;visibility:hidden"; document.body.append(probe);
    const vh = probe.offsetHeight; probe.remove();
    const nav = document.querySelector(".header .nav"), narrow = innerWidth < 900;
    const bottom = nav ? nav.getBoundingClientRect().bottom : 0;
    const top = Math.round((bottom > 0 && bottom < 120 ? bottom : 60) + (narrow ? 8 : 16));
    stacks.forEach((s) => {
      s.list.classList.add("is-stack");
      const cs = getComputedStyle(s.list), tab = parseFloat(cs.getPropertyValue("--tab-h"));
      s.gap = parseFloat(cs.rowGap);
      /* tabs fill the whole width: the last one then sits flush with the right edge (see .is-full) */
      s.list.classList.toggle("is-full", innerWidth < 600 || s.cards.length * 196 >= s.list.clientWidth - 16);
      const text = Math.max(...s.bodies.map((b) => { const t = b.querySelector(".cs-text"); t.style.cssText = narrow ? "height:auto" : "height:auto;align-self:start"; const h = t.offsetHeight; t.style.cssText = ""; return h; }));
      /* narrow: the cover is 6:5 on phones and 4:3 on tablets. Wide: the whole folder is 2:1 */
      const w = s.list.clientWidth, pad = parseFloat(getComputedStyle(s.bodies[0].querySelector(".cs-text")).paddingLeft);
      const ideal = narrow ? text + pad + (w - 2 * pad) * (innerWidth < 600 ? 5 / 6 : 3 / 4) : Math.min(580, w / 2);
      const fit = (from) => { const room = vh - from - tab - 16; return { room, h: Math.max(text + (narrow ? 160 : 0), Math.min(room, ideal)) }; };
      /* heading pinned under the nav, folders right below it. Roomy spacing first, tighter on short screens */
      let pin = 0;
      if (s.head) {
        const hh = s.head.offsetHeight, least = text + (narrow ? 112 : 0);
        for (const [above, below] of narrow ? [[12, 20], [8, 12]] : [[24, 32], [12, 20], [4, 12]]) {
          const from = Math.round((top - (narrow ? 8 : 16)) + above + hh + below), room = vh - from - tab - 16;
          pin = room >= least ? from : 0;
          if (pin) { s.gapHead = below; s.headTop = from - below - hh; }
          if (room >= (narrow ? text + 200 : Math.min(500, ideal))) break;
        }
      }
      if (pin) { s.top = pin; s.h = Math.max(text + (narrow ? 112 : 0), Math.min(vh - pin - tab - 16, ideal)); }
      else {
        s.h = fit(top).h;
        /* a folder taller than the screen pins higher, so its button is never cut off */
        s.top = Math.min(top, vh - tab - s.h - 12);
      }
      if (s.stage) {
        s.stage.classList.toggle("is-pinned", !!pin);
        s.stage.style.setProperty("--hd-top", (s.headTop || 0) + "px");
        s.stage.style.setProperty("--hd-gap", (s.gapHead || 0) + "px");
        s.stage.style.setProperty("--hd-hold", Math.round(s.h) + tab + "px");
      }
      s.list.style.setProperty("--st-h", Math.round(s.h) + "px");
      s.list.style.setProperty("--st-top", Math.round(s.top) + "px");
    });
    draw();
  }

  let queued = false;
  function draw() {
    queued = false;
    stacks.forEach((s) => {
      const tops = s.cards.map((c) => c.getBoundingClientRect().top);
      s.bodies.forEach((b, i) => {
        const p = i === tops.length - 1 ? 0 : Math.min(1, Math.max(0, 1 - (tops[i + 1] - tops[i]) / (s.cards[i].offsetHeight + s.gap)));
        if (b._p !== p) { b._p = p; b.style.setProperty("--p", p.toFixed(3)); }
        /* the next folder casts its shadow only while it overlaps this one */
        const next = s.cards[i + 1];
        if (next) {
          const left = tops[i + 1] - tops[i], over = s.h - left, k = Math.max(0, Math.min(1, over / 80, left / 60)).toFixed(2);
          if (next._s !== k) { next._s = k; next.style.setProperty("--s", k); }
        }
      });
    });
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  let w = innerWidth, h = innerHeight;
  addEventListener("resize", () => {
    /* phones resize when the address bar hides: ignore height-only changes there */
    if (innerWidth === w && (innerWidth < 900 || innerHeight === h)) return;
    w = innerWidth; h = innerHeight; measure();
  });
  measure();
  if (document.fonts) document.fonts.ready.then(measure);
})();
