/* Case study section index: quiet left rail, built from [data-toc] sections */
(() => {
  const secs = [...document.querySelectorAll("[data-toc]")];
  if (secs.length < 3) return;
  const nav = document.createElement("nav");
  nav.className = "toc";
  nav.setAttribute("aria-label", "On this page");
  const ol = document.createElement("ol");
  const links = secs.map((s, i) => {
    if (!s.id) s.id = "s-" + s.dataset.toc.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "#" + s.id;
    a.innerHTML = '<i aria-hidden="true"></i><span>' + s.dataset.toc + "</span>";
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", "#" + s.id);
    });
    li.append(a); ol.append(li);
    return a;
  });
  nav.append(ol);
  document.body.append(nav);
  const end = document.querySelector("footer.contact, #contact");
  let cur = -1, ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight, line = vh * 0.38;
    let idx = -1;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) idx = i; });
    const started = secs[0].getBoundingClientRect().top < vh * 0.7;
    const ended = end && end.getBoundingClientRect().top < vh * 0.8;
    nav.classList.toggle("is-on", started && !ended);
    if (idx !== cur) {
      cur = idx;
      links.forEach((a, i) => {
        a.classList.toggle("is-cur", i === idx);
        a.classList.toggle("is-past", i < idx);
        if (i === idx) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
    }
  };
  /* fit to the real gutter: centre ticks in the free space, labels only if they fit, hide if cramped */
  const wrap = document.querySelector("[data-toc] .sc-wrap");
  let labelW = 0;
  const fit = () => {
    if (!wrap || getComputedStyle(nav).display === "none") return;
    const cs = getComputedStyle(wrap);
    const free = wrap.getBoundingClientRect().left + parseFloat(cs.paddingLeft); // space left of content
    if (!labelW) { nav.classList.add("is-measure"); labelW = Math.ceil(nav.querySelector("ol").getBoundingClientRect().width); nav.classList.remove("is-measure"); }
    const labels = free >= labelW + 56;
    const room = free >= 64;
    nav.classList.toggle("is-labels", labels);
    nav.classList.toggle("no-room", !room);
    const w = labels ? labelW : 42; // rail box width (ticks + padding)
    nav.style.left = Math.max(8, Math.round((free - w) / 2)) + "px";
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("resize", fit);
  fit();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  update();
})();
