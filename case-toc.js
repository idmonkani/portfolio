/* Case study chapter index, built from [data-toc] sections.
   Wide screens: a calm left column that sits beside the content and sticks below the top bar.
   Narrow screens: a small "Section" button that opens the chapter list. */
(() => {
  const secs = [...document.querySelectorAll("[data-toc]")];
  if (secs.length < 3) return;
  const main = document.querySelector("main");
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const nav = document.createElement("nav");
  nav.className = "toc";
  nav.setAttribute("aria-label", "Case study chapters");

  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "toc-fab";
  fab.setAttribute("aria-expanded", "false");
  fab.setAttribute("aria-controls", "toc-list");
  fab.innerHTML = '<span class="toc-fab-k">Section</span><span class="toc-fab-cur"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  const fabCur = fab.querySelector(".toc-fab-cur");
  const close = () => { nav.classList.remove("is-open"); fab.setAttribute("aria-expanded", "false"); };
  fab.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    fab.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => { if (!nav.contains(e.target)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  const ol = document.createElement("ol");
  ol.id = "toc-list";
  const links = secs.map((s) => {
    if (!s.id) s.id = "s-" + s.dataset.toc.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "#" + s.id;
    a.innerHTML = '<i aria-hidden="true"></i><span>' + s.dataset.toc + "</span>";
    a.addEventListener("click", (e) => {
      e.preventDefault();
      s.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", "#" + s.id);
      close();
    });
    li.append(a); ol.append(li);
    return a;
  });
  nav.append(ol, fab);
  document.body.append(nav);

  const wide = matchMedia("(min-width: 1200px)");
  const footer = document.querySelector("footer.contact, #contact");
  const nextSec = document.querySelector(".sc-next-sec"); // navy: the index leaves before it
  const firstWrap = secs[0].querySelector(".sc-wrap") || secs[0];
  let cur = -1, ticking = false;

  const update = () => {
    ticking = false;
    const vh = innerHeight, line = vh * 0.38;
    let idx = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) idx = i; });
    if (idx !== cur) {
      cur = idx;
      links.forEach((a, i) => {
        a.classList.toggle("is-cur", i === idx);
        if (i === idx) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
      fabCur.textContent = secs[idx].dataset.toc;
    }
    const startTop = firstWrap.getBoundingClientRect().top;
    if (wide.matches) {
      /* sit in line with the first chapter, stick below the top bar, leave with the end of the case study */
      const endBottom = nextSec ? nextSec.getBoundingClientRect().top - 48 : main.getBoundingClientRect().bottom - 96;
      const top = Math.min(Math.max(104, startTop), endBottom - nav.offsetHeight);
      nav.style.top = Math.round(top) + "px";
      nav.classList.add("is-on");
    } else {
      nav.style.top = "";
      const started = startTop < vh * 0.9;
      const end = nextSec || footer, ended = end && end.getBoundingClientRect().top < vh;
      nav.classList.toggle("is-on", started && !ended);
      if (!started || ended) close();
    }
  };

  /* line the column up with the content's left edge */
  const fit = () => {
    if (!wide.matches) { nav.style.left = ""; return; }
    const contentLeft = firstWrap.getBoundingClientRect().left + parseFloat(getComputedStyle(firstWrap).paddingLeft);
    /* centre the list in the gutter between the screen edge and the content */
    const w = Math.max(...[...nav.querySelectorAll("ol a")].map(a => { const r = document.createRange(); r.selectNodeContents(a); return r.getBoundingClientRect().width; }), 0) || nav.offsetWidth;
    nav.style.left = Math.max(24, Math.round((contentLeft - w) / 2)) + "px";
  };

  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { fit(); onScroll(); });
  addEventListener("load", () => { fit(); update(); });
  fit();
  update();
})();

/* Case-study images: lazy by default, warmed later on fast desktops, and retry
   any image that fails or stalls so nothing stays blank until a reload. */
(() => {
  const imgs = [...document.querySelectorAll("main img")];
  const bust = (u, n) => u.replace(/([?&])r=\d+/, "").replace(/(\.\w+)(\?|$)/, "$1?r=" + n + "$2");
  const retry = (img) => {
    const n = (+img.dataset.retry || 0) + 1;
    if (n > 3) return;
    img.dataset.retry = n;
    if (img.srcset) img.srcset = img.srcset.split(",").map((s) => { const [u, w] = s.trim().split(/\s+/); return bust(u, n) + (w ? " " + w : ""); }).join(", ");
    img.src = bust(img.getAttribute("src"), n);
  };
  imgs.forEach((img) => img.addEventListener("error", () => setTimeout(() => retry(img), 600)));
  /* a request that hangs: if a visible image has not loaded 6s after it came into view, ask again */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const img = e.target;
      if (!e.isIntersecting || img.complete) return;
      clearTimeout(img._t);
      img._t = setTimeout(() => { if (!img.complete || !img.naturalWidth) retry(img); }, 6000);
    }), { rootMargin: "200px" });
    imgs.forEach((img) => io.observe(img));
  }
  /* Warm the rest of the images only on a fast desktop connection, well after the
     first screen has settled, two at a time. Phones and data saver rely on native lazy loading. */
  const c = navigator.connection || {};
  const fast = !c.saveData && (!c.effectiveType || c.effectiveType === "4g") && matchMedia("(min-width: 900px)").matches;
  const warm = () => {
    if (!fast) return;
    const lazy = imgs.filter((i) => i.loading === "lazy" && !i.complete);
    let k = 0;
    const step = () => { lazy.slice(k, k + 2).forEach((i) => (i.loading = "eager")); k += 2; if (k < lazy.length) setTimeout(step, 600); };
    step();
  };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  const later = () => setTimeout(() => idle(warm), 4000);
  if (document.readyState === "complete") later(); else addEventListener("load", later);
})();
