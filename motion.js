/* Site motion (2026-12-23). Adds classes only; the looks live in motion.css.
   Each piece cleans up after itself, so finished elements are exactly as they were. */
(() => {
  if (!document.documentElement.classList.contains("js") || !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* start when a piece is a little way into the screen; anything already scrolled past just shows */
  const after = new Map();
  const seen = (es, o) => es.forEach((e) => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    const el = e.target, { ms, done } = after.get(el);
    o.unobserve(el); el.classList.add("go"); setTimeout(done, ms);
  });
  const io = new IntersectionObserver(seen, { rootMargin: "0px 0px -9% 0px" });
  const early = new IntersectionObserver(seen, { rootMargin: "0px 0px 6% 0px" });   // case study blocks start just before they reach the screen
  const watch = (el, ms, done, o = io) => { after.set(el, { ms, done }); o.observe(el); };
  const secs = (el) => (parseFloat(el.style.getPropertyValue("--delay")) || 0) * 1400;

  /* headlines: wrap each word, then put the original markup back once they have landed */
  function split(h) {
    const html = h.innerHTML; let n = 0;
    const walk = (node) => [...node.childNodes].forEach((c) => {
      if (c.nodeType === 1) return walk(c);
      if (c.nodeType !== 3 || !c.data.trim()) return;
      const f = document.createDocumentFragment();
      c.data.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (!t.trim()) return f.append(t);
        const w = document.createElement("span"), i = document.createElement("i");
        w.className = "mo-w"; i.textContent = t; i.style.setProperty("--w", n++); w.append(i); f.append(w);
      });
      c.replaceWith(f);
    });
    walk(h); h.classList.add("mo-split");
    if (h.matches("h1")) h.style.setProperty("--lag", "120ms");
    return { ms: 1300 + n * 60, done: () => { h.innerHTML = html; h.classList.remove("mo-split", "mo-r", "go"); h.style.removeProperty("--lag"); } };
  }

  /* phones: the first screen of About and Work comes in with the page, so its text must not move again (see motion.css) */
  const phone = matchMedia("(max-width: 599px)").matches;
  const still = ".ab-title, .page-note, .ab-portrait, .ab-lead, .ab-seek, #work > .wk-group:first-child, #work > .st-stage:first-child > .wk-group";

  /* switched here from another page of the site: whatever is on the first screen stays put */
  const hop = document.documentElement.classList.contains("hop");
  const first = new Set(hop ? $$(".reveal, .is-stack .cs-card").filter((el) => !el.closest(".contact") && el.getBoundingClientRect().top < innerHeight) : []);

  $$(".reveal").forEach((el) => {
    if (el.closest(".intro")) return;               // the Home hero has its own entrance
    if (first.has(el)) return;
    if (phone && el.matches(still)) return;
    el.classList.add("mo-r");
    if (el.matches("h1, h2")) { const s = split(el); watch(el, s.ms, s.done); }
    else watch(el, 1100 + secs(el), () => el.classList.remove("mo-r", "go"));
  });

  $$(".is-stack .cs-card").forEach((c) => {
    if (first.has(c) || (phone && c.getBoundingClientRect().top < innerHeight)) return;
    const body = c.querySelector(".st-body");
    body.classList.add("mo-card");
    $$(".cs-text > *", body).forEach((x) => x.classList.contains("cs-eyebrow") && x.style.setProperty("--mo-o", ".72"));
    watch(body, 1700, () => { body.classList.remove("mo-card", "go"); $$(".cs-eyebrow", body).forEach((x) => x.style.removeProperty("--mo-o")); });
  });

  /* case study pages: blocks below the first screen */
  $$("main.sc .sc-sec .sc-wrap").forEach((wrap) => [...wrap.children].forEach((el, i) => {
    const r = el.getBoundingClientRect(), pos = getComputedStyle(el).position;
    if (!r.height || r.top < innerHeight || pos === "absolute" || pos === "sticky" || pos === "fixed") return;
    el.classList.add("mo-b");
    if (getComputedStyle(wrap).display === "grid") el.style.setProperty("--d", Math.min(i, 4) * 0.05 + "s");
    watch(el, 1000, () => { el.classList.remove("mo-b", "go"); el.style.removeProperty("--d"); }, early);
  }));

  const giant = document.querySelector(".contact .giant");
  if (giant) {
    const foot = giant.parentElement, ch = $$(".ch", giant);
    ch.forEach((c, i) => c.style.setProperty("--w", i));
    foot.classList.add("mo-foot");
    const g = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      g.disconnect(); foot.classList.add("go");
      setTimeout(() => foot.classList.remove("mo-foot", "go"), 1000 + ch.length * 28);
    }, { threshold: 0.2 });
    g.observe(giant);
  }
})();
